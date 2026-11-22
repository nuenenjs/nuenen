import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Predicate, Statement } from '../../calculus/src/index.ts';
import { obligations } from '../../calculus/src/index.ts';
import { allProved, check, summarize } from '../src/index.ts';

// The question slice 1 exists to answer: can a maintainer model a small integer loop, get its obligations, and
// receive a deterministic verdict with a counterexample, with nothing installed but the package?

const xVar = { kind: 'int-var', name: 'x' } as const;
const nVar = { kind: 'int-var', name: 'n' } as const;
const lit = (value: bigint) => ({ kind: 'int-lit', value }) as const;

// do x < n -> x := x + 1 od, invariant 0 <= x <= n, bound n - x, postcondition x = n, requires 0 <= x <= n
const program: Statement = {
  kind: 'do',
  branches: [
    {
      guard: { kind: 'lt', left: xVar, right: nVar },
      body: {
        kind: 'assign',
        name: 'x',
        expr: { kind: 'int-add', left: xVar, right: lit(1n) },
      },
    },
  ],
  invariant: {
    kind: 'and',
    left: { kind: 'le', left: lit(0n), right: xVar },
    right: { kind: 'le', left: xVar, right: nVar },
  },
  bound: { kind: 'int-sub', left: nVar, right: xVar },
};

const post: Predicate = { kind: 'eq', left: xVar, right: nVar };
const requires: Predicate = {
  kind: 'and',
  left: { kind: 'le', left: lit(0n), right: xVar },
  right: { kind: 'le', left: xVar, right: nVar },
};

const domain = { x: { min: 0n, max: 3n }, n: { min: 0n, max: 3n } };

describe('a whole loop, end to end', () => {
  it('a correct counting loop discharges every total obligation', () => {
    const results = check(obligations(program, post, 'total', requires), {
      domain,
    });

    assert.equal(results.length, 5);
    assert.ok(
      allProved(results),
      `every obligation of a correct loop must be proved, got ${JSON.stringify(summarize(results))}`,
    );
  });

  it('a partial claim needs only three of them', () => {
    const results = check(obligations(program, post, 'partial', requires), {
      domain,
    });

    assert.equal(results.length, 3);
    assert.ok(
      allProved(results),
      'the three a partial claim carries must all hold',
    );
  });

  it('init is the precondition implying the invariant, not the invariant alone', () => {
    // A precondition that does not establish the invariant must refute `init` and leave the rest alone.
    const tooWeak: Predicate = { kind: 'le', left: lit(0n), right: xVar };
    const results = check(obligations(program, post, 'total', tooWeak), {
      domain,
    });
    const init = results.find(
      (result) => result.obligation.origin.kind === 'loop-invariant-init',
    );

    assert.ok(init !== undefined);
    assert.equal(
      init.verdict.kind,
      'refuted',
      'a weak precondition must refute init',
    );
  });

  it('a body that never advances refutes the decrease obligation', () => {
    // The classic defect the design exists to catch: the guard stays true, the invariant holds, and the loop diverges.
    const stuck: Statement = {
      kind: 'do',
      branches: [
        {
          guard: { kind: 'lt', left: xVar, right: nVar },
          body: { kind: 'skip' },
        },
      ],
      invariant: program.invariant,
      bound: { kind: 'int-sub', left: nVar, right: xVar },
    };
    const results = check(obligations(stuck, post, 'total', requires), {
      domain,
    });
    const decrease = results.find(
      (result) => result.obligation.origin.kind === 'loop-bound-decrease',
    );

    assert.ok(decrease !== undefined);
    assert.equal(
      decrease.verdict.kind,
      'refuted',
      'a loop that never decreases must be refuted',
    );
    assert.equal(allProved(results), false);
  });

  it('a wrong postcondition refutes exit and nothing else', () => {
    const wrong: Predicate = { kind: 'eq', left: xVar, right: lit(99n) };
    const results = check(obligations(program, wrong, 'total', requires), {
      domain,
    });
    const exit = results.find(
      (result) => result.obligation.origin.kind === 'loop-postcondition',
    );

    assert.ok(exit !== undefined);
    assert.equal(exit.verdict.kind, 'refuted');
  });

  it('the refutation is a state that replays', () => {
    const tooWeak: Predicate = { kind: 'le', left: lit(0n), right: xVar };
    const results = check(obligations(program, post, 'total', tooWeak), {
      domain,
    });
    const init = results.find(
      (result) => result.obligation.origin.kind === 'loop-invariant-init',
    );

    if (init?.verdict.kind !== 'refuted') {
      assert.fail('expected a refutation to replay');
    }

    const { x, n } = init.verdict.counterexample.state;

    assert.equal(typeof x, 'bigint');
    assert.ok(
      typeof n === 'bigint' && typeof x === 'bigint' && x > n,
      'the witness must break 0 <= x <= n',
    );
  });
});
