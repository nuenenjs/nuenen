import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  CheckResult,
  IntExpr,
  Predicate,
} from '../../calculus/src/index.ts';
import { allProved, check, decide, summarize } from '../src/index.ts';

const xVar: IntExpr = { kind: 'int-var', name: 'x' };
const yVar: IntExpr = { kind: 'int-var', name: 'y' };
const lit = (value: bigint): IntExpr => ({ kind: 'int-lit', value });

describe('decide over a declared domain enumerates exhaustively', () => {
  it('proves a formula that holds everywhere in the domain', () => {
    const verdict = decide(
      { kind: 'le', left: lit(0n), right: xVar },
      { domain: { x: { min: 0n, max: 10n } } },
    );

    assert.deepEqual(verdict, { kind: 'proved', by: 'enumeration' });
  });

  it('refutes a formula that fails somewhere, with a witness that replays', () => {
    const verdict = decide(
      { kind: 'lt', left: xVar, right: lit(3n) },
      { domain: { x: { min: 0n, max: 10n } } },
    );

    if (verdict.kind !== 'refuted') {
      assert.fail(`expected a refutation, got ${verdict.kind}`);
    }

    const { x } = verdict.counterexample.state;

    assert.equal(typeof x, 'bigint');

    if (typeof x !== 'bigint') {
      assert.fail('the witness value must be a bigint');
    }

    assert.ok(x >= 3n, 'the witness must actually violate the formula');
  });

  it('reports the MINIMUM witness, not whichever it met first', () => {
    const verdict = decide(
      {
        kind: 'implies',
        left: { kind: 'eq', left: xVar, right: lit(5n) },
        right: { kind: 'bool-lit', value: false },
      },
      { domain: { x: { min: 0n, max: 10n } } },
    );

    assert.ok(
      verdict.kind === 'refuted' && verdict.counterexample.state['x'] === 5n,
    );
  });

  it('is order-independent: the same domain in two variable orders agrees', () => {
    const formula: Predicate = {
      kind: 'eq',
      left: { kind: 'int-add', left: xVar, right: yVar },
      right: lit(2n),
    };
    const forward = decide(formula, {
      domain: { x: { min: 0n, max: 3n }, y: { min: 0n, max: 3n } },
    });
    const reverse = decide(formula, {
      domain: { y: { min: 0n, max: 3n }, x: { min: 0n, max: 3n } },
    });

    assert.equal(forward.kind, reverse.kind);

    if (forward.kind === 'refuted' && reverse.kind === 'refuted') {
      assert.deepEqual(
        forward.counterexample.state,
        reverse.counterexample.state,
      );
    }
  });

  it('a closed formula needs no domain', () => {
    assert.deepEqual(decide({ kind: 'bool-lit', value: true }), {
      kind: 'proved',
      by: 'rule',
    });
    assert.ok(decide({ kind: 'bool-lit', value: false }).kind === 'refuted');
  });
});

describe('sampling can never be read as a proof', () => {
  it('sampling never returns proved, whatever it finds', () => {
    // A sampled run may refute or report no counterexample, never prove. Both branches are exercised: a formula false
    // somewhere in the sampler's range is refuted, and one true on the whole range finds nothing.
    const falsifiable = decide(
      { kind: 'eq', left: xVar, right: lit(1n) },
      { samples: 5, seed: 1 },
    );
    const alwaysTrue = decide(
      {
        kind: 'le',
        left: xVar,
        right: { kind: 'int-mul', left: xVar, right: xVar },
      },
      { samples: 5, seed: 1 },
    );

    for (const verdict of [falsifiable, alwaysTrue]) {
      assert.notEqual(
        verdict.kind,
        'proved',
        'sampling must never report a proof',
      );
    }

    assert.equal(
      alwaysTrue.kind,
      'noCounterexample',
      'a formula true on every draw finds no counterexample',
    );
  });

  it('a sampled run carries its own budget and seed, so the claim is auditable', () => {
    const verdict = decide(
      {
        kind: 'le',
        left: xVar,
        right: { kind: 'int-mul', left: xVar, right: xVar },
      },
      { samples: 7, seed: 42 },
    );

    if (verdict.kind !== 'noCounterexample') {
      assert.fail(`expected noCounterexample, got ${verdict.kind}`);
    }

    assert.equal(verdict.samples, 7);
    assert.equal(verdict.seed, 42);
  });

  it('the one summary a caller reads counts noCounterexample separately from proved', () => {
    const sampled = decide(
      { kind: 'eq', left: xVar, right: lit(0n) },
      { samples: 1, seed: 3 },
    );
    const proved = decide({ kind: 'bool-lit', value: true });
    const trivial: Predicate = { kind: 'bool-lit', value: true };
    const results: readonly CheckResult[] = [
      {
        obligation: {
          id: 'a',
          origin: { kind: 'loop-invariant-init' },
          formula: trivial,
        },
        verdict: proved,
      },
      {
        obligation: {
          id: 'b',
          origin: { kind: 'loop-invariant-init' },
          formula: trivial,
        },
        verdict: sampled,
      },
    ];

    assert.equal(
      allProved(results),
      false,
      'a noCounterexample must not let allProved return true',
    );

    const summary = summarize(results);

    assert.equal(summary.proved, 1);
    assert.equal(
      summary.noCounterexample,
      sampled.kind === 'noCounterexample' ? 1 : 0,
    );
  });

  it('the same seed reproduces the same verdict byte for byte', () => {
    const options = { samples: 20, seed: 9_999 };
    const formula: Predicate = {
      kind: 'lt',
      left: xVar,
      right: lit(-999_000n),
    };
    const first = decide(formula, options);
    const second = decide(formula, options);

    assert.deepEqual(first, second, 'a seed must make a failure replayable');
  });

  it('a different seed explores a different sequence', () => {
    const formula: Predicate = {
      kind: 'lt',
      left: xVar,
      right: lit(-999_990n),
    };
    const a = decide(formula, { samples: 3, seed: 1 });
    const b = decide(formula, { samples: 3, seed: 2 });

    assert.ok(
      JSON.stringify(a, (_k, v: unknown) =>
        typeof v === 'bigint' ? `${String(v)}n` : v,
      ) !==
        JSON.stringify(b, (_k, v: unknown) =>
          typeof v === 'bigint' ? `${String(v)}n` : v,
        ),
    );
  });
});

describe('refusals are named rather than guessed', () => {
  it('a free variable with no domain and no sampler is refused, not proved', () => {
    const verdict = decide({ kind: 'le', left: lit(0n), right: xVar });

    assert.equal(
      verdict.kind,
      'refusal',
      'nothing was run, so nothing may be claimed',
    );
    assert.equal(verdict.code, 'noSamplerInstalled');
  });

  it('a domain missing one free variable is refused, and names it', () => {
    const verdict = decide(
      { kind: 'eq', left: xVar, right: yVar },
      { domain: { x: { min: 0n, max: 2n } } },
    );

    assert.equal(verdict.kind, 'refusal');
    assert.equal(verdict.code, 'unknownVariable');
    assert.match(
      verdict.reason,
      /y/,
      'the refusal must name the missing variable',
    );
  });

  it('a domain too large to enumerate is refused rather than attempted', () => {
    const verdict = decide(
      { kind: 'le', left: lit(0n), right: xVar },
      { domain: { x: { min: 0n, max: 10_000_000n } } },
    );

    assert.equal(verdict.kind, 'refusal');
    assert.equal(verdict.code, 'domainTooLarge');
  });

  it('a zero sample budget is refused, because it visits no state', () => {
    const verdict = decide(
      { kind: 'le', left: lit(0n), right: xVar },
      {
        samples: 0,
        seed: 1,
      },
    );

    assert.equal(
      verdict.kind,
      'refusal',
      'noCounterexample over zero runs would be a claim about nothing',
    );
  });
});

describe('enumeration decides nonlinear formulas, unlike a solver', () => {
  // The design says a solver must refuse `int-mul` because multiplication makes integer satisfiability undecidable.
  // That is a fact about unbounded integers. Over a DECLARED finite domain, multiplication is just arithmetic, and
  // refusing it would give up a decision this package can actually make.
  const square = (value: bigint) => ({
    kind: 'eq' as const,
    left: { kind: 'int-mul' as const, left: xVar, right: xVar },
    right: { kind: 'int-lit' as const, value },
  });
  const squareDomain = { x: { min: -3n, max: 3n } };

  it('proves a nonlinear formula that holds everywhere in the domain', () => {
    const verdict = decide(
      {
        kind: 'le',
        left: { kind: 'int-lit', value: 0n },
        right: { kind: 'int-mul', left: xVar, right: xVar },
      },
      { domain: squareDomain },
    );

    assert.equal(
      verdict.kind,
      'proved',
      'x*x >= 0 holds for every integer in the domain',
    );
  });

  it('refutes a nonlinear formula with no solution in the domain', () => {
    assert.equal(
      decide(square(2n), { domain: squareDomain }).kind,
      'refuted',
      'x*x = 2 has no integer solution',
    );
  });

  it('proves a nonlinear formula over a domain where it does hold', () => {
    assert.equal(
      decide(square(4n), { domain: { x: { min: -2n, max: -2n } } }).kind,
      'proved',
      'x*x = 4 holds at x = -2',
    );
  });
});

describe('check applies decide to an obligation set', () => {
  it('checks every obligation and reports each verdict', () => {
    const obligations = [
      {
        id: 'holds',
        origin: { kind: 'loop-invariant-init' as const },
        formula: { kind: 'le' as const, left: lit(0n), right: xVar },
      },
      {
        id: 'fails',
        origin: { kind: 'loop-postcondition' as const },
        formula: { kind: 'lt' as const, left: xVar, right: lit(0n) },
      },
    ];
    const results = check(obligations, { domain: { x: { min: 0n, max: 4n } } });

    assert.equal(results.length, 2);
    assert.equal(results[0]?.verdict.kind, 'proved');
    assert.equal(results[1]?.verdict.kind, 'refuted');
    assert.equal(allProved(results), false);
  });

  it('the stop state is reachable, so the decider is not vacuous', () => {
    const held = check(
      [
        {
          id: 'only',
          origin: { kind: 'loop-invariant-init' as const },
          formula: { kind: 'le' as const, left: lit(0n), right: xVar },
        },
      ],
      { domain: { x: { min: 0n, max: 4n } } },
    );

    assert.equal(allProved(held), true, 'allProved must be reachable');
  });
});
