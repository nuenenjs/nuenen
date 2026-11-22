import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IntExpr, Predicate, Statement } from '../src/index.ts';
import {
  evaluate,
  toPassive,
  UnpassiveConditional,
  UnpassiveLoop,
  weakestPrecondition,
} from '../src/index.ts';

const xVar = { kind: 'int-var', name: 'x' } as const;
const yVar = { kind: 'int-var', name: 'y' } as const;
const lit = (value: bigint): IntExpr => ({ kind: 'int-lit', value });

const assign = (name: string, expr: IntExpr): Statement => ({
  kind: 'assign',
  name,
  expr,
});
const seq = (first: Statement, second: Statement): Statement => ({
  kind: 'seq',
  first,
  second,
});

const options = { math: 'Int' } as const;

describe('law 11: passive form preserves meaning', () => {
  // wp(toPassive(S), Q) is equivalent to wp(S, Q) for the SAME Q. This is the law, so it is checked by evaluating
  // both preconditions over a grid of states rather than by comparing shapes.
  const sameMeaning = (
    statement: Statement,
    post: Predicate,
    states: readonly Readonly<Record<string, bigint>>[],
  ): void => {
    const before = weakestPrecondition(statement, post, options);
    const after = weakestPrecondition(toPassive(statement), post, options);

    for (const state of states) {
      assert.equal(
        evaluate(after, state),
        evaluate(before, state),
        `the passive form changed the meaning at ${Object.entries(state)
          .map(([k, v]) => `${k}=${String(v)}`)
          .join(', ')}`,
      );
    }
  };

  const states = [0n, 1n, 2n, 3n, 5n].flatMap((x) =>
    [0n, 1n, 2n, 5n].map((y) => ({ x, y })),
  );

  it('two assignments to the same variable', () => {
    // x := 1; x := x + 1   with   Q = (x = 2)   must stay true at every state, because the result is always 2.
    sameMeaning(
      seq(
        assign('x', lit(1n)),
        assign('x', { kind: 'int-add', left: xVar, right: lit(1n) }),
      ),
      { kind: 'eq', left: xVar, right: lit(2n) },
      states,
    );
  });

  it('three assignments in a row', () => {
    sameMeaning(
      seq(
        assign('x', lit(1n)),
        seq(
          assign('x', { kind: 'int-add', left: xVar, right: lit(1n) }),
          assign('x', { kind: 'int-mul', left: xVar, right: lit(2n) }),
        ),
      ),
      { kind: 'eq', left: xVar, right: lit(4n) },
      states,
    );
  });

  it('interleaved variables', () => {
    sameMeaning(
      seq(
        assign('x', lit(1n)),
        seq(
          assign('y', xVar),
          assign('x', { kind: 'int-add', left: yVar, right: lit(3n) }),
        ),
      ),
      { kind: 'eq', left: xVar, right: lit(4n) },
      states,
    );
  });

  it('renames all but the last assignment of each variable', () => {
    const passive = toPassive(
      seq(
        assign('x', lit(1n)),
        assign('x', { kind: 'int-add', left: xVar, right: lit(1n) }),
      ),
    );

    assert.equal(passive.kind, 'seq');

    // The LAST assignment keeps the source name, so the postcondition's `x` is still the one assigned.
    assert.notEqual(
      passive.first.kind === 'assign' ? passive.first.name : '',
      'x',
    );
    assert.equal(
      passive.second.kind === 'assign' ? passive.second.name : '',
      'x',
    );
  });

  it('renames a boolean assignment too, since an assignment binds either sort', () => {
    // b := true; b := not b   must stay equivalent, so the SECOND binding of b keeps the name b.
    const passive = toPassive(
      seq(
        { kind: 'assign', name: 'b', expr: { kind: 'bool-lit', value: true } },
        {
          kind: 'assign',
          name: 'b',
          expr: { kind: 'not', expr: { kind: 'bool-var', name: 'b' } },
        },
      ),
    );

    assert.equal(passive.kind, 'seq');

    assert.notEqual(
      passive.first.kind === 'assign' ? passive.first.name : '',
      'b',
    );
    assert.equal(
      passive.second.kind === 'assign' ? passive.second.name : '',
      'b',
    );
  });

  it('numbers fresh names per variable, not by prefix of the physical names', () => {
    // `x` and `xy` are distinct variables, and `xy` starts with `x`. Counting renames by prefix would fold the two
    // together and could give them the same fresh name.
    const passive = toPassive(
      seq(
        assign('x', lit(1n)),
        seq(assign('x', lit(2n)), assign('xy', lit(3n))),
      ),
    );
    const names: string[] = [];

    const walk = (node: Statement): void => {
      if (node.kind === 'assign') {
        names.push(node.name);

        return;
      }

      if (node.kind === 'seq') {
        walk(node.first);
        walk(node.second);
      }
    };

    walk(passive);
    assert.equal(
      new Set(names).size,
      names.length,
      `names must stay distinct, got ${names.join(', ')}`,
    );
  });

  it('assigns every physical variable at most once', () => {
    const passive = toPassive(
      seq(
        assign('x', lit(1n)),
        seq(
          assign('x', { kind: 'int-add', left: xVar, right: lit(1n) }),
          assign('x', lit(9n)),
        ),
      ),
    );

    const names: string[] = [];

    const walk = (node: Statement): void => {
      if (node.kind === 'assign') {
        names.push(node.name);

        return;
      }

      if (node.kind === 'seq') {
        walk(node.first);
        walk(node.second);
      }
    };

    walk(passive);

    assert.equal(
      new Set(names).size,
      names.length,
      'a variable assigned twice would not be passive',
    );
  });
});

describe('what passive form refuses', () => {
  it('refuses a conditional, because two branches may assign one variable', () => {
    assert.throws(
      () =>
        toPassive({
          kind: 'if',
          branches: [
            {
              guard: { kind: 'bool-lit', value: true },
              body: assign('x', lit(1n)),
            },
            {
              guard: { kind: 'bool-lit', value: true },
              body: assign('x', lit(2n)),
            },
          ],
        }),
      UnpassiveConditional,
    );
  });

  it('refuses a repetition for the reason wp refuses one', () => {
    assert.throws(
      () =>
        toPassive({
          kind: 'do',
          branches: [],
          invariant: { kind: 'bool-lit', value: true },
          bound: lit(0n),
        }),
      UnpassiveLoop,
    );
  });

  it('leaves skip and abort alone', () => {
    assert.deepEqual(toPassive({ kind: 'skip' }), { kind: 'skip' });
    assert.deepEqual(toPassive({ kind: 'abort' }), { kind: 'abort' });
  });
});
