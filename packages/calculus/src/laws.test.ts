import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type {
  BoolExpr,
  GuardedBranch,
  IntExpr,
  Predicate,
  Statement,
  VarDecl,
  WpOptions,
} from '../src/index.ts';
import {
  LoopUncomputed,
  and,
  conjunction,
  disjunction,
  freeVariables,
  implies,
  substBoolPredicate,
  substIntPredicate,
  weakestLiberalPrecondition,
  weakestPrecondition,
} from '../src/index.ts';

const options: WpOptions = { math: 'Int' };

// A concrete evaluator: the laws are checked against real execution, not only against each other.
type State = Readonly<Record<string, bigint | boolean>>;

function evalInt(expr: IntExpr, state: State): bigint {
  switch (expr.kind) {
    case 'int-lit':
      return expr.value;
    case 'int-var': {
      const value = state[expr.name];

      return typeof value === 'bigint' ? value : 0n;
    }
    case 'int-neg':
      return -evalInt(expr.expr, state);
    case 'int-add':
      return evalInt(expr.left, state) + evalInt(expr.right, state);
    case 'int-sub':
      return evalInt(expr.left, state) - evalInt(expr.right, state);
    case 'int-mul':
      return evalInt(expr.left, state) * evalInt(expr.right, state);
  }
}

function evalBool(expr: BoolExpr, state: State): boolean {
  switch (expr.kind) {
    case 'bool-lit':
      return expr.value;
    case 'bool-var': {
      const value = state[expr.name];

      return typeof value === 'boolean' ? value : false;
    }
    case 'not':
      return !evalBool(expr.expr, state);
    case 'and':
      return evalBool(expr.left, state) && evalBool(expr.right, state);
    case 'or':
      return evalBool(expr.left, state) || evalBool(expr.right, state);
    case 'implies':
      return !evalBool(expr.left, state) || evalBool(expr.right, state);
    case 'eq':
      return evalInt(expr.left, state) === evalInt(expr.right, state);
    case 'lt':
      return evalInt(expr.left, state) < evalInt(expr.right, state);
    case 'le':
      return evalInt(expr.left, state) <= evalInt(expr.right, state);
    case 'forall':
      return everyTuple(expr.binders, state, (next) =>
        evalBool(expr.body, next),
      );
    case 'exists':
      return someTuple(expr.binders, state, (next) =>
        evalBool(expr.body, next),
      );
  }
}

function tuples(binders: readonly VarDecl[], state: State): readonly State[] {
  return binders.reduce<readonly State[]>(
    (states, binder) =>
      states.flatMap((current) =>
        [-1n, 0n, 1n, 2n].map((value) => ({
          ...current,
          [binder.name]: value,
        })),
      ),
    [state],
  );
}

function everyTuple(
  binders: readonly VarDecl[],
  state: State,
  predicate: (state: State) => boolean,
): boolean {
  return tuples(binders, state).every(predicate);
}

function someTuple(
  binders: readonly VarDecl[],
  state: State,
  predicate: (state: State) => boolean,
): boolean {
  return tuples(binders, state).some(predicate);
}

// Structural equality by a canonical key: JSON cannot carry a bigint through a replacer cleanly.
function keyOf(value: unknown): string {
  if (typeof value === 'bigint') {
    return `${String(value)}n`;
  }

  if (Array.isArray(value)) {
    return `[${value.map(keyOf).join(',')}]`;
  }

  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

    return `{${entries.map(([k, v]) => `${k}:${keyOf(v)}`).join(',')}}`;
  }

  return JSON.stringify(value);
}

const sameTerm = (left: unknown, right: unknown): boolean =>
  keyOf(left) === keyOf(right);

const STATES: readonly State[] = [
  { x: -2n, y: 0n, b: false },
  { x: -1n, y: 1n, b: true },
  { x: 0n, y: 2n, b: false },
  { x: 1n, y: -1n, b: true },
  { x: 2n, y: 3n, b: false },
];

const alpha = (expr: Predicate): readonly boolean[] =>
  STATES.map((state) => evalBool(expr, state));

const q: Predicate = {
  kind: 'lt',
  left: { kind: 'int-var', name: 'x' },
  right: { kind: 'int-lit', value: 3n },
};
const p: Predicate = {
  kind: 'le',
  left: { kind: 'int-lit', value: 0n },
  right: { kind: 'int-var', name: 'y' },
};

const xVar: IntExpr = { kind: 'int-var', name: 'x' };
const yVar: IntExpr = { kind: 'int-var', name: 'y' };

const assignX = (expr: IntExpr): Statement => ({
  kind: 'assign',
  name: 'x',
  expr,
});

describe('the laws the representation must satisfy', () => {
  it('law 1: wp(skip, Q) = wlp(skip, Q) = Q', () => {
    assert.ok(sameTerm(weakestPrecondition({ kind: 'skip' }, q, options), q));
    assert.ok(
      sameTerm(weakestLiberalPrecondition({ kind: 'skip' }, q, options), q),
    );
  });

  it('law 2: wp(abort) is false and wlp(abort) is true, so the two differ', () => {
    const total = weakestPrecondition({ kind: 'abort' }, q, options);
    const partial = weakestLiberalPrecondition({ kind: 'abort' }, q, options);

    assert.ok(sameTerm(total, { kind: 'bool-lit', value: false }));
    assert.ok(sameTerm(partial, { kind: 'bool-lit', value: true }));
    assert.ok(!sameTerm(total, partial));
  });

  it('law 3: assignment substitutes, and the result agrees with execution', () => {
    const expressions: readonly IntExpr[] = [
      { kind: 'int-lit', value: 7n },
      yVar,
      { kind: 'int-add', left: xVar, right: yVar },
    ];

    for (const expression of expressions) {
      const statement = assignX(expression);
      const post: Predicate = q;
      const total = weakestPrecondition(statement, post, options);

      assert.ok(
        sameTerm(total, weakestLiberalPrecondition(statement, post, options)),
      );

      for (const state of STATES) {
        assert.equal(
          evalBool(total, state),
          evalBool(post, { ...state, x: evalInt(expression, state) }),
          `law 3 disagrees with execution at ${keyOf(state)}`,
        );
      }
    }
  });

  it('law 4: a sequence composes the transformers, and agrees with execution', () => {
    const sequence: Statement = {
      kind: 'seq',
      first: assignX({
        kind: 'int-add',
        left: xVar,
        right: { kind: 'int-lit', value: 1n },
      }),
      second: assignX({
        kind: 'int-mul',
        left: xVar,
        right: { kind: 'int-lit', value: 2n },
      }),
    };

    const composed = weakestPrecondition(sequence, q, options);
    const stepwise = weakestPrecondition(
      sequence.first,
      weakestPrecondition(sequence.second, q, options),
      options,
    );

    assert.ok(sameTerm(composed, stepwise));

    const post: Predicate = {
      kind: 'lt',
      left: xVar,
      right: { kind: 'int-lit', value: 100n },
    };
    const total = weakestPrecondition(sequence, post, options);

    for (const state of STATES) {
      const once = evalInt(
        { kind: 'int-add', left: xVar, right: { kind: 'int-lit', value: 1n } },
        state,
      );
      const twice = once * 2n;

      assert.equal(
        evalBool(total, state),
        twice < 100n,
        `law 4 disagrees with execution at ${keyOf(state)}`,
      );
    }
  });

  it('law 5: wp(if) carries the disjunction of the guards, and law 6 does not', () => {
    const branches: readonly GuardedBranch[] = [
      {
        guard: {
          kind: 'lt',
          left: xVar,
          right: { kind: 'int-lit', value: 0n },
        },
        body: assignX({ kind: 'int-lit', value: 1n }),
      },
      {
        guard: {
          kind: 'lt',
          left: { kind: 'int-lit', value: 0n },
          right: xVar,
        },
        body: assignX({ kind: 'int-lit', value: 2n }),
      },
    ];
    const guardDisjunction = disjunction(
      branches.map((branch) => branch.guard),
    );
    const body = conjunction(
      branches.map(
        (branch): BoolExpr =>
          implies(branch.guard, weakestPrecondition(branch.body, p, options)),
      ),
    );

    assert.ok(
      sameTerm(
        weakestPrecondition({ kind: 'if', branches }, p, options),
        and(guardDisjunction, body),
      ),
    );
    assert.ok(
      sameTerm(
        weakestLiberalPrecondition({ kind: 'if', branches }, p, options),
        conjunction(
          branches.map((branch) => ({
            kind: 'implies',
            left: branch.guard,
            right: weakestLiberalPrecondition(branch.body, p, options),
          })),
        ),
      ),
    );
  });

  it('law 5 vs 6 differ at a state where no guard holds', () => {
    const branches: readonly GuardedBranch[] = [
      {
        guard: {
          kind: 'lt',
          left: xVar,
          right: { kind: 'int-lit', value: -5n },
        },
        body: { kind: 'abort' },
      },
    ];
    const deadlock: State = { x: 0n };

    const total = weakestPrecondition({ kind: 'if', branches }, p, options);
    const partial = weakestLiberalPrecondition(
      { kind: 'if', branches },
      p,
      options,
    );

    assert.equal(
      evalBool(total, deadlock),
      false,
      'no guard holds, so a total run has no path',
    );
    assert.equal(
      evalBool(partial, deadlock),
      true,
      'partial correctness is vacuous without a terminal',
    );
    assert.ok(!sameTerm(total, partial));
  });

  it('law 7: monotonicity, on sampled states', () => {
    const statements: readonly Statement[] = [
      { kind: 'skip' },
      assignX({
        kind: 'int-add',
        left: xVar,
        right: { kind: 'int-lit', value: 1n },
      }),
      {
        kind: 'if',
        branches: [
          {
            guard: {
              kind: 'lt',
              left: xVar,
              right: { kind: 'int-lit', value: 0n },
            },
            body: assignX({ kind: 'int-lit', value: 0n }),
          },
        ],
      },
    ];

    // The premise must be a semantic implication, not one that happens to hold on five sampled states. A conjunction
    // implies each of its conjuncts by construction, so these pairs are semantically ordered and need no sampling
    // to justify them. Filtering sampled pairs instead reports false violations: `0 <= y` and `x < 3` can both hold
    // at a sampled state without one implying the other.
    const ordered: readonly (readonly [Predicate, Predicate])[] = [
      [and(q, p), q],
      [and(q, p), p],
      [q, disjunction([q, p])],
      [p, disjunction([q, p])],
      [and(q, p), disjunction([q, p])],
    ];

    for (const statement of statements) {
      for (const [stronger, weaker] of ordered) {
        for (const state of STATES) {
          assert.ok(
            evalBool(
              {
                kind: 'implies',
                left: weakestPrecondition(statement, stronger, options),
                right: weakestPrecondition(statement, weaker, options),
              },
              state,
            ),
            'law 7 fails: a weaker postcondition must give a weaker precondition',
          );
        }
      }
    }
  });

  it('law 8: conjunctivity holds semantically', () => {
    const statements: readonly Statement[] = [
      { kind: 'skip' },
      assignX({ kind: 'int-add', left: xVar, right: yVar }),
      {
        kind: 'if',
        branches: [
          {
            guard: {
              kind: 'le',
              left: { kind: 'int-lit', value: 0n },
              right: xVar,
            },
            body: assignX({ kind: 'int-neg', expr: xVar }),
          },
        ],
      },
    ];

    for (const statement of statements) {
      const combined = weakestPrecondition(statement, and(q, p), options);
      const split = and(
        weakestPrecondition(statement, q, options),
        weakestPrecondition(statement, p, options),
      );

      assert.deepEqual(
        alpha(combined),
        alpha(split),
        'law 8 fails: the transformer is not conjunctive',
      );
    }
  });

  it('law 9: the excluded miracle, including at abort', () => {
    const statements: readonly Statement[] = [
      { kind: 'skip' },
      assignX({ kind: 'int-lit', value: 0n }),
      { kind: 'abort' },
      { kind: 'seq', first: { kind: 'skip' }, second: assignX(yVar) },
    ];

    for (const statement of statements) {
      assert.deepEqual(
        alpha(
          weakestPrecondition(
            statement,
            { kind: 'bool-lit', value: false },
            options,
          ),
        ),
        STATES.map(() => false),
        'law 9 fails: wp of false must be false',
      );
    }
  });

  it('law 10: substituting a non-free variable changes nothing', () => {
    const notFree = substIntPredicate(q, 'nothing', {
      kind: 'int-lit',
      value: 1n,
    });

    assert.ok(sameTerm(notFree, q));
    assert.ok(!freeVariables(q).has('nothing'));

    const free = substIntPredicate(q, 'x', { kind: 'int-lit', value: 3n });

    assert.ok(
      !sameTerm(free, q),
      'substituting a free variable must change it',
    );
    assert.ok(freeVariables(q).has('x'));
  });

  it('law 12: a loop has no computed transformer, and it throws rather than guessing', () => {
    const loop: Statement = {
      kind: 'do',
      branches: [
        {
          guard: {
            kind: 'lt',
            left: { kind: 'int-lit', value: 0n },
            right: xVar,
          },
          body: assignX(xVar),
        },
      ],
      invariant: { kind: 'bool-lit', value: true },
      bound: xVar,
    };

    assert.throws(() => weakestPrecondition(loop, q, options), LoopUncomputed);
    assert.throws(
      () => weakestLiberalPrecondition(loop, q, options),
      LoopUncomputed,
    );
    assert.throws(
      () => weakestPrecondition(loop, q, options),
      (error: unknown) =>
        error instanceof Error && error.message === 'loopUncomputed',
    );
  });

  it('substitution reaches every occurrence, including under a quantifier body', () => {
    const quantified: Predicate = {
      kind: 'forall',
      binders: [{ name: 'z', sort: 'Int' }],
      body: {
        kind: 'le',
        left: { kind: 'int-lit', value: 0n },
        right: { kind: 'int-add', left: yVar, right: xVar },
      },
    };
    const substituted = substIntPredicate(quantified, 'y', {
      kind: 'int-lit',
      value: 4n,
    });

    assert.ok(!freeVariables(substituted).has('y'));
    assert.ok(freeVariables(substituted).has('x'));
  });

  it('bool substitution lands only where a bool is expected', () => {
    const bools: Predicate = { kind: 'bool-var', name: 'b' };
    const replaced = substBoolPredicate(bools, 'b', {
      kind: 'bool-lit',
      value: true,
    });

    assert.ok(sameTerm(replaced, { kind: 'bool-lit', value: true }));
  });
});
