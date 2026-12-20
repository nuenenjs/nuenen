import { describe, expect, it } from 'vitest';
import {
  add,
  alternative,
  compose,
  skip,
  and,
  assign,
  atMost,
  bool,
  constant,
  evaluate,
  greater,
  guard,
  implies,
  integer,
  local,
  obligations,
  program,
  subrange,
  variable,
  type Expression,
  type Statement,
} from './index.ts';

describe('subrange', () => {
  it('builds a frozen subrange type with its bounds', () => {
    const type = subrange(0n, 10n);

    expect(type).toStrictEqual({ kind: 'subrange', min: 0n, max: 10n });
    expect(Object.isFrozen(type)).toBe(true);
  });
});

describe('an assignment to a subrange variable', () => {
  const inRange = (value: Expression) =>
    and(atMost(integer(0n), value), atMost(value, integer(10n)));

  function narrowing(body: Statement) {
    return program({
      variables: { x: subrange(0n, 10n), n: 'integer' },
      precondition: bool(true),
      body,
      postcondition: bool(true),
    });
  }

  it('that narrows yields its subrange narrowing obligation', () => {
    const result = obligations(narrowing(assign(['x'], [variable('n')])));

    expect(result).toStrictEqual([
      { name: 'postcondition', predicate: implies(bool(true), bool(true)) },
      {
        name: 'subrange narrowing',
        predicate: implies(bool(true), inRange(variable('n'))),
      },
    ]);
  });

  it('after other statements states its obligation about the state before them', () => {
    const body = compose(
      skip(),
      assign(['n'], [add(variable('n'), integer(1n))]),
      compose(assign(['x'], [variable('n')])),
    );

    const result = obligations(narrowing(body));

    expect(result[1]).toStrictEqual({
      name: 'subrange narrowing',
      predicate: implies(bool(true), inRange(add(variable('n'), integer(1n)))),
    });
  });

  it('before a statement that changes its value states its obligation about the state before that statement', () => {
    const body = compose(
      assign(['x'], [variable('n')]),
      assign(['n'], [integer(50n)]),
    );

    const result = obligations(narrowing(body));

    expect(result[1]).toStrictEqual({
      name: 'subrange narrowing',
      predicate: implies(bool(true), inRange(variable('n'))),
    });
  });

  it.each([
    ['an undeclared variable', variable('u')],
    ['a logical constant named like a subrange variable', constant('y')],
  ])('from %s narrows', (_, value) => {
    const body: Statement = { kind: 'assign', assignments: [['x', value]] };

    const result = obligations({
      variables: { x: subrange(0n, 100n), y: subrange(0n, 10n) },
      precondition: bool(true),
      body,
      postcondition: bool(true),
    });

    expect(result.map(({ name }) => name)).toStrictEqual([
      'postcondition',
      'subrange narrowing',
    ]);
  });

  it('to a local variable of a subrange type yields its obligation', () => {
    const body = local(
      { t: { type: subrange(0n, 3n), value: integer(0n) } },
      assign(['t'], [variable('n')]),
    );

    const result = obligations(narrowing(body));

    expect(result[1]).toStrictEqual({
      name: 'subrange narrowing',
      predicate: implies(
        bool(true),
        and(
          atMost(integer(0n), variable('n')),
          atMost(variable('n'), integer(3n)),
        ),
      ),
    });
  });

  it('inside a guarded command states its obligation under the guard', () => {
    const guarded = greater(variable('n'), integer(0n));
    const body = alternative([guard(guarded, assign(['x'], [variable('n')]))]);

    const result = obligations(narrowing(body));

    expect(result[1]).toStrictEqual({
      name: 'subrange narrowing',
      predicate: implies(bool(true), implies(guarded, inRange(variable('n')))),
    });
  });

  it('inside a local block states its obligation with the declared values in place', () => {
    const body = local(
      { t: { type: 'integer', value: add(variable('n'), integer(1n)) } },
      assign(['x'], [variable('t')]),
    );

    const result = obligations(narrowing(body));

    expect(result[1]).toStrictEqual({
      name: 'subrange narrowing',
      predicate: implies(bool(true), inRange(add(variable('n'), integer(1n)))),
    });
  });

  it('that widens from a subrange inside its own yields no obligation', () => {
    const widening = program({
      variables: { x: subrange(0n, 100n), y: subrange(0n, 10n) },
      precondition: bool(true),
      body: assign(['x'], [variable('y')]),
      postcondition: bool(true),
    });

    const result = obligations(widening);

    expect(result.map(({ name }) => name)).toStrictEqual(['postcondition']);
  });

  it.each([
    ['a subrange reaching below its own', subrange(-1n, 10n), true],
    ['a subrange reaching above its own', subrange(0n, 101n), true],
    ['a subrange sharing its bounds', subrange(0n, 100n), false],
  ])('from %s narrows: %s', (_, sourceType, narrows) => {
    const assignment = program({
      variables: { x: subrange(0n, 100n), y: sourceType },
      precondition: bool(true),
      body: assign(['x'], [variable('y')]),
      postcondition: bool(true),
    });

    const names = obligations(assignment).map(({ name }) => name);

    expect(names.includes('subrange narrowing')).toBe(narrows);
  });

  it('to an integer variable never narrows', () => {
    const widening = program({
      variables: { x: 'integer', y: subrange(0n, 10n) },
      precondition: bool(true),
      body: assign(['x'], [variable('y')]),
      postcondition: bool(true),
    });

    const result = obligations(widening);

    expect(result.map(({ name }) => name)).toStrictEqual(['postcondition']);
  });

  it.each([
    [0n, true],
    [10n, true],
    [-1n, false],
    [11n, false],
  ])(
    'yields a narrowing obligation that at n = %d evaluates to %s',
    (value, holds) => {
      const [, narrowingObligation] = obligations(
        narrowing(assign(['x'], [variable('n')])),
      );

      expect(narrowingObligation).toBeDefined();
      expect(
        evaluate(narrowingObligation?.predicate ?? bool(false), { n: value }),
      ).toBe(holds);
    },
  );
});
