import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IntExpr, Predicate, Statement } from '../src/index.ts';
import { evaluate, obligations, snapshotName } from '../src/index.ts';

const xVar: IntExpr = { kind: 'int-var', name: 'x' };
const nVar: IntExpr = { kind: 'int-var', name: 'n' };
const lit = (value: bigint): IntExpr => ({ kind: 'int-lit', value });

const guard: Predicate = { kind: 'lt', left: xVar, right: nVar };
const invariant: Predicate = { kind: 'le', left: lit(0n), right: xVar };
const post: Predicate = { kind: 'eq', left: xVar, right: nVar };

// do x < n -> x := x + 1 od, invariant 0 <= x, bound n - x
const countUp: Statement = {
  kind: 'do',
  branches: [
    {
      guard,
      body: {
        kind: 'assign',
        name: 'x',
        expr: { kind: 'int-add', left: xVar, right: lit(1n) },
      },
    },
  ],
  invariant,
  bound: { kind: 'int-sub', left: nVar, right: xVar },
};

// A stable text form. `JSON.stringify` alone cannot carry a bigint and its replacer is typed `any`.
function render(value: unknown): string {
  if (typeof value === 'bigint') {
    return `${String(value)}n`;
  }

  if (Array.isArray(value)) {
    return `[${value.map(render).join(',')}]`;
  }

  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value).filter(
      ([, item]) => item !== undefined,
    );

    return `{${entries.map(([name, item]) => `${name}:${render(item)}`).join(',')}}`;
  }

  return typeof value === 'string' ? `"${value}"` : String(value);
}

const origins = (
  statement: Statement,
  correctness: 'partial' | 'total',
): readonly string[] =>
  obligations(statement, post, correctness).map(
    (obligation) => obligation.origin.kind,
  );

describe('loop obligations', () => {
  it('a total loop emits all five obligations', () => {
    assert.deepEqual(origins(countUp, 'total'), [
      'loop-invariant-init',
      'loop-invariant-preserve',
      'loop-bound-nonnegative',
      'loop-bound-decrease',
      'loop-postcondition',
    ]);
  });

  it('a partial loop omits the two bound obligations, rather than reporting them as proved', () => {
    assert.deepEqual(origins(countUp, 'partial'), [
      'loop-invariant-init',
      'loop-invariant-preserve',
      'loop-postcondition',
    ]);
  });

  it('every obligation id is unique, so a report can name one', () => {
    const ids = obligations(countUp, post, 'total').map(
      (obligation) => obligation.id,
    );

    assert.equal(new Set(ids).size, ids.length);
  });

  it('ids are stable across calls, so a stored verdict can be re-checked', () => {
    assert.deepEqual(
      obligations(countUp, post, 'total').map((obligation) => obligation.id),
      obligations(countUp, post, 'total').map((obligation) => obligation.id),
    );
  });

  it('the decrease obligation compares the bound against its PRE-state snapshot', () => {
    const decrease = obligations(countUp, post, 'total').find(
      (obligation) => obligation.origin.kind === 'loop-bound-decrease',
    );

    assert.ok(
      decrease !== undefined,
      'a total loop must carry a decrease obligation',
    );

    // After x := x + 1, the bound n - x becomes n - (x + 1). The snapshot is bound to the PRE-state bound, so the
    // obligation must mention the incremented bound on the left and the original on the right.
    const key = render(decrease.formula);

    assert.ok(
      !key.includes(snapshotName),
      'the snapshot must be substituted away, not left free',
    );
    assert.ok(key.includes('int-add'), 'the bound must show the body effect');
    assert.ok(
      key.includes('int-sub'),
      'the bound must compare against the pre-state bound',
    );
  });

  it('the decrease obligation is true where the bound goes down and false where it goes up', () => {
    // The test above matches subexpressions, so it passes on a REVERSED comparison too: `n - x < n - (x + 1)` and
    // `n - (x + 1) < n - x` contain the same shapes. Direction is a semantic property, so evaluate it.
    const statement: Statement = {
      kind: 'do',
      branches: [
        {
          guard,
          body: {
            kind: 'assign',
            name: 'x',
            expr: { kind: 'int-add', left: xVar, right: lit(1n) },
          },
        },
      ],
      invariant,
      bound: { kind: 'int-sub', left: nVar, right: xVar },
    };

    const decreasing = obligations(statement, post, 'total').find(
      (obligation) => obligation.origin.kind === 'loop-bound-decrease',
    );

    assert.ok(decreasing !== undefined, 'a total loop must carry a decrease');

    // x = 2, n = 5: the bound starts at 3 and becomes 2, so it decreased and the obligation holds.
    assert.equal(
      evaluate(decreasing.formula, { x: 2n, n: 5n }),
      true,
      'a loop whose bound goes down must satisfy its decrease obligation',
    );

    const increasing: Statement = {
      ...statement,
      branches: [
        {
          guard,
          body: {
            kind: 'assign',
            name: 'x',
            expr: { kind: 'int-sub', left: xVar, right: lit(1n) },
          },
        },
      ],
    };

    const bar = obligations(increasing, post, 'total').find(
      (obligation) => obligation.origin.kind === 'loop-bound-decrease',
    );

    assert.ok(bar !== undefined);

    // A body that makes the bound grow must falsify its decrease obligation, not satisfy it.
    assert.equal(
      evaluate(bar.formula, { x: 2n, n: 5n }),
      false,
      'a loop whose bound grows must not satisfy its decrease obligation',
    );
  });

  it('a nested loop is reported with a distinct id per nesting level', () => {
    const nested: Statement = {
      kind: 'do',
      branches: [{ guard, body: countUp }],
      invariant,
      bound: { kind: 'int-sub', left: nVar, right: xVar },
    };
    const ids = obligations(nested, post, 'total').map(
      (obligation) => obligation.id,
    );

    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.some((id) => id.startsWith('loop.0.')));
    assert.ok(ids.some((id) => id.startsWith('loop.')));
  });

  it('a loop-free statement emits no obligation', () => {
    assert.deepEqual(obligations({ kind: 'skip' }, post, 'total'), []);
    assert.deepEqual(
      obligations({ kind: 'assign', name: 'x', expr: lit(0n) }, post, 'total'),
      [],
    );
  });

  it('the postcondition obligation carries the negation of every guard', () => {
    const exit = obligations(countUp, post, 'total').find(
      (obligation) => obligation.origin.kind === 'loop-postcondition',
    );

    assert.ok(exit !== undefined);

    // I ∧ ¬(x < n) => x = n, so the formula must contain a negation.
    assert.ok(
      render(exit.formula).includes('"not"'),
      'the postcondition obligation must require that no guard holds',
    );
  });
});
