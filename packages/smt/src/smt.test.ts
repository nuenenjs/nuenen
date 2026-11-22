import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Predicate } from '../../calculus/src/index.ts';
import { decide } from '../../check/src/index.ts';
import type { Solver, SolverVerdict } from '../src/index.ts';
import {
  emit,
  emitCounterexampleQuery,
  solve,
  translate,
} from '../src/index.ts';

const nVar = { kind: 'int-var', name: 'n' } as const;
const mVar = { kind: 'int-var', name: 'm' } as const;
const bVar = { kind: 'bool-var', name: 'b' } as const;
const lit = (value: bigint) => ({ kind: 'int-lit', value }) as const;

/** The emitted text, failing loudly if emission refused: a refused query is not a script to compare. */
const text = (value: string | object): string => {
  if (typeof value !== 'string') {
    assert.fail(`emission refused: ${JSON.stringify(value)}`);
  }

  return value;
};

describe('SMT-LIB emission is a golden snapshot', () => {
  // A golden snapshot is the alarm the design wants: if the predicate normal form changes, every snapshot moves with
  // it, which is exactly the signal that the interface was not stable.
  it('emits a linear assertion', () => {
    assert.equal(
      emit({ kind: 'le', left: lit(0n), right: nVar }),
      [
        '(set-logic QF_LIA)',
        '(declare-const n Int)',
        '(assert',
        '  (<= 0 n)',
        ')',
        '(check-sat)',
      ].join('\n'),
    );
  });

  it('emits a counterexample query as the negated assertion', () => {
    const query = emitCounterexampleQuery({
      kind: 'eq',
      left: nVar,
      right: lit(2n),
    });

    assert.equal(
      query,
      [
        '(set-logic QF_LIA)',
        '(declare-const n Int)',
        '(assert',
        '  (not (= n 2))',
        ')',
        '(check-sat)',
        '(get-model)',
      ].join('\n'),
    );
  });

  it('declares a boolean variable as Bool, not Int', () => {
    const query = emitCounterexampleQuery({ kind: 'not', expr: bVar });

    assert.match(text(query), /\(declare-const b Bool\)/u);
    assert.match(text(query), /\(not b\)/u);
  });

  it('declares variables in sorted order, so the text is deterministic', () => {
    const query = text(
      emitCounterexampleQuery({ kind: 'eq', left: nVar, right: mVar }),
    );

    assert.ok(
      query.indexOf('(declare-const m Int)') <
        query.indexOf('(declare-const n Int)'),
    );
  });

  it('writes a negative literal in SMT-LIB form', () => {
    assert.match(
      text(emit({ kind: 'eq', left: nVar, right: lit(-7n) })),
      /\(- 7\)/u,
    );
  });
});

describe('emission refuses the fragment it does not cover', () => {
  it('refuses a quantifier, which has no declared binder domain', () => {
    const query = emitCounterexampleQuery({
      kind: 'forall',
      binders: [{ name: 'i', sort: 'Int' }],
      body: {
        kind: 'le',
        left: { kind: 'int-var', name: 'i' },
        right: lit(2n),
      },
    });

    assert.ok(typeof query !== 'string');
    assert.equal(query.code, 'quantifier');
  });

  it('refuses a product of two variables', () => {
    const query = emitCounterexampleQuery({
      kind: 'eq',
      left: { kind: 'int-mul', left: nVar, right: nVar },
      right: lit(4n),
    });

    assert.ok(typeof query !== 'string');
    assert.equal(query.code, 'nonlinearTerm');
  });
});

describe('a solver answer is translated without overreaching', () => {
  const fake = (verdict: SolverVerdict): Solver => ({
    name: 'fake',
    solve: () => Promise.resolve(verdict),
  });

  it('unsat becomes proved, because the negation had no model', async () => {
    const verdict = await solve(fake({ kind: 'unsat' }), {
      kind: 'bool-lit',
      value: true,
    });

    assert.equal(verdict.kind, 'proved');
  });

  it('sat becomes refuted, and the model is the counterexample', async () => {
    const verdict = await solve(fake({ kind: 'sat', model: { n: 5n } }), {
      kind: 'lt',
      left: lit(0n),
      right: nVar,
    });

    assert.equal(verdict.kind, 'refuted');
    assert.deepEqual(verdict.counterexample.state, { n: 5n });
  });

  it('unknown NEVER becomes proved, which is the one translation that would make this harmful', async () => {
    const verdict = await solve(
      fake({ kind: 'unknown', reason: 'the solver timed out' }),
      { kind: 'bool-lit', value: true },
    );

    assert.equal(verdict.kind, 'unknown', 'a spent budget is not a pass');
  });

  it('an uninstalled solver reports a reason rather than throwing', () => {
    assert.equal(
      translate({ kind: 'unknown', reason: 'no solver' }).kind,
      'unknown',
    );
  });
});

describe('the solver and the enumerator agree on small linear obligations', () => {
  // A differential test on the LINEAR fragment, which is the only part both can answer: the emitter refuses `int-mul`,
  // so a nonlinear case is left for the enumerator alone (see the test after this one).
  const cases: readonly {
    readonly formula: Predicate;
    readonly solver: SolverVerdict;
    readonly expected: 'proved' | 'refuted';
  }[] = [
    {
      // 0 <= x + 1 over a domain starting at 0, so it holds everywhere and its negation has no model.
      formula: {
        kind: 'le',
        left: lit(0n),
        right: {
          kind: 'int-add',
          left: { kind: 'int-var', name: 'x' },
          right: lit(1n),
        },
      },
      solver: { kind: 'unsat' },
      expected: 'proved',
    },
    {
      // x < 0 fails at x = 0, so a model exists for the negation and enumeration finds the same state.
      formula: {
        kind: 'lt',
        left: { kind: 'int-var', name: 'x' },
        right: lit(0n),
      },
      solver: { kind: 'sat', model: { x: 0n } },
      expected: 'refuted',
    },
  ];

  for (const { formula, solver, expected } of cases) {
    it(`enumeration and the solver both report ${expected}`, async () => {
      const enumerated = decide(formula, {
        domain: { x: { min: 0n, max: 3n } },
      });
      const solved = await solve(
        { name: 'fake', solve: () => Promise.resolve(solver) },
        formula,
      );

      assert.equal(
        enumerated.kind,
        expected,
        'enumeration agrees with the known truth',
      );
      assert.equal(
        solved.kind,
        expected,
        'and so does the solver, through the same translation',
      );
    });
  }

  it('a nonlinear formula is left to the enumerator, because the emitter refuses it', () => {
    const nonlinear: Predicate = {
      kind: 'le',
      left: lit(0n),
      right: {
        kind: 'int-mul',
        left: { kind: 'int-var', name: 'x' },
        right: { kind: 'int-var', name: 'x' },
      },
    };

    assert.equal(
      decide(nonlinear, { domain: { x: { min: -3n, max: 3n } } }).kind,
      'proved',
    );
    assert.ok(
      typeof emitCounterexampleQuery(nonlinear) !== 'string',
      'the emitter declines it',
    );
  });
});
