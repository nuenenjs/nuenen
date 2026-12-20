import { describe, expect, it } from 'vitest';
import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  bool,
  compose,
  constant,
  equal,
  guard,
  implies,
  integer,
  less,
  local,
  not,
  obligations,
  program,
  repetition,
  subrange,
  subtract,
  variable,
  type Expression,
  type ObligationName,
  type Program,
} from './index.ts';

const i = variable('i');
const n = variable('n');
const s = variable('s');
const invariant = and(atMost(integer(0n), i), atMost(i, n));

function summation() {
  return program({
    variables: { i: 'integer', n: 'integer', s: 'integer' },
    precondition: atLeast(n, integer(0n)),
    body: compose(
      assign(['i', 's'], [integer(0n), integer(0n)]),
      repetition(
        [
          guard(
            less(i, n),
            assign(['i', 's'], [add(i, integer(1n)), add(s, i)]),
          ),
        ],
        { invariant, variant: subtract(n, i) },
      ),
    ),
    postcondition: equal(i, n),
  });
}

function predicateOf(name: ObligationName, correctness?: 'partial') {
  return obligations(summation(), correctness).find(
    (obligation) => obligation.name === name,
  )?.predicate;
}

describe('the obligations of a loop', () => {
  it('ask that the precondition give the invariant on entry, through the statements before the loop', () => {
    expect(predicateOf('invariant on entry')).toStrictEqual(
      implies(
        atLeast(n, integer(0n)),
        and(atMost(integer(0n), integer(0n)), atMost(integer(0n), n)),
      ),
    );
  });

  it('ask that each step under its guard keep the invariant', () => {
    const next = add(i, integer(1n));

    expect(predicateOf('step keeps the invariant')).toStrictEqual(
      implies(
        and(atLeast(n, integer(0n)), invariant),
        implies(less(i, n), and(atMost(integer(0n), next), atMost(next, n))),
      ),
    );
  });

  it('ask that the invariant with every guard false give what must hold after the loop', () => {
    expect(
      predicateOf('invariant and negated guards give the goal'),
    ).toStrictEqual(
      implies(
        and(and(atLeast(n, integer(0n)), invariant), not(less(i, n))),
        equal(i, n),
      ),
    );
  });

  it('ask that the variant be at least zero while the invariant and a guard hold', () => {
    expect(predicateOf('variant positive while a guard holds')).toStrictEqual(
      implies(
        and(and(atLeast(n, integer(0n)), invariant), less(i, n)),
        atLeast(subtract(n, i), integer(0n)),
      ),
    );
  });

  it('ask that each step under its guard lower the variant below its value before the step, held in a fresh logical constant', () => {
    const before = constant('variant1');

    expect(predicateOf('step lowers the variant')).toStrictEqual(
      implies(
        and(
          and(atLeast(n, integer(0n)), invariant),
          equal(subtract(n, i), before),
        ),
        implies(less(i, n), less(subtract(n, add(i, integer(1n))), before)),
      ),
    );
  });

  it('are the five loop obligations by name, in their fixed order, numbered by loop', () => {
    const result = obligations(summation());

    expect(result.map(({ name, loop }) => [name, loop])).toStrictEqual([
      ['postcondition', undefined],
      ['invariant on entry', 1],
      ['step keeps the invariant', 1],
      ['invariant and negated guards give the goal', 1],
      ['variant positive while a guard holds', 1],
      ['step lowers the variant', 1],
    ]);
  });

  it('assume no precondition fact about a name the loop body assigns', () => {
    const counting = program({
      variables: { i: 'integer', n: 'integer' },
      precondition: and(atLeast(n, integer(0n)), equal(i, integer(0n))),
      body: repetition(
        [guard(less(i, n), assign(['i'], [add(i, integer(1n))]))],
        { invariant, variant: subtract(n, i) },
      ),
      postcondition: equal(i, n),
    });

    const step = obligations(counting).find(
      ({ name }) => name === 'step keeps the invariant',
    );

    expect(step?.predicate).toStrictEqual(
      implies(
        and(atLeast(n, integer(0n)), invariant),
        implies(
          less(i, n),
          and(
            atMost(integer(0n), add(i, integer(1n))),
            atMost(add(i, integer(1n)), n),
          ),
        ),
      ),
    );
  });

  it('assume every precondition fact about logical constants alone', () => {
    const bounded = program({
      variables: { i: 'integer', n: 'integer' },
      precondition: atLeast(constant('N'), integer(0n)),
      body: repetition(
        [guard(less(i, n), assign(['i'], [add(i, integer(1n))]))],
        { invariant: atMost(i, n), variant: subtract(n, i) },
      ),
      postcondition: equal(i, n),
    });

    const goal = obligations(bounded).find(
      ({ name }) => name === 'invariant and negated guards give the goal',
    );

    expect(goal?.predicate).toStrictEqual(
      implies(
        and(
          and(atLeast(constant('N'), integer(0n)), atMost(i, n)),
          not(less(i, n)),
        ),
        equal(i, n),
      ),
    );
  });

  it('are numbered by loop in program order', () => {
    const loop = () =>
      repetition([guard(less(i, n), assign(['i'], [add(i, integer(1n))]))], {
        invariant,
        variant: subtract(n, i),
      });
    const twice = program({
      variables: { i: 'integer', n: 'integer' },
      precondition: atLeast(n, integer(0n)),
      body: compose(loop(), loop()),
      postcondition: equal(i, n),
    });

    const loops = obligations(twice).map(({ loop: number }) => number);

    expect(loops).toStrictEqual([undefined, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2]);
  });

  const counting = (step: Expression) =>
    repetition([guard(less(i, n), assign(['i'], [add(i, step)]))], {
      invariant,
      variant: subtract(n, i),
    });
  const stepKeeps = (step: Expression) =>
    implies(
      less(i, n),
      and(atMost(integer(0n), add(i, step)), atMost(add(i, step), n)),
    );

  function obligationOf(parts: Program, name: ObligationName) {
    return obligations(parts).find((obligation) => obligation.name === name)
      ?.predicate;
  }

  it.each([
    [
      'a declared variable',
      { i: 'integer', n: 'integer', variant1: 'integer' } as const,
      integer(1n),
    ],
    [
      'a name the loop body reads',
      { i: 'integer', n: 'integer' } as const,
      variable('variant1'),
    ],
  ])(
    'hold the variant’s value before the step in a constant named apart from %s',
    (_, variables, step) => {
      const before = constant('variant2');

      const predicate = obligationOf(
        {
          variables,
          precondition: atLeast(n, integer(0n)),
          body: counting(step),
          postcondition: equal(i, n),
        },
        'step lowers the variant',
      );

      expect(predicate).toStrictEqual(
        implies(
          and(
            and(atLeast(n, integer(0n)), invariant),
            equal(subtract(n, i), before),
          ),
          implies(less(i, n), less(subtract(n, add(i, step)), before)),
        ),
      );
    },
  );

  it('are numbered counting loops only, not the obligations before them', () => {
    const result = obligations({
      variables: { i: 'integer', n: 'integer', s: subrange(0n, 3n) },
      precondition: bool(true),
      body: compose(assign(['s'], [n]), counting(integer(1n))),
      postcondition: equal(i, n),
    });

    expect(result.map(({ name, loop }) => [name, loop])).toStrictEqual([
      ['postcondition', undefined],
      ['subrange narrowing', undefined],
      ['invariant on entry', 1],
      ['step keeps the invariant', 1],
      ['invariant and negated guards give the goal', 1],
      ['variant positive while a guard holds', 1],
      ['step lowers the variant', 1],
    ]);
  });

  it('assume only the invariant under a precondition of true', () => {
    const predicate = obligationOf(
      {
        variables: { i: 'integer', n: 'integer' },
        precondition: bool(true),
        body: counting(integer(1n)),
        postcondition: equal(i, n),
      },
      'step keeps the invariant',
    );

    expect(predicate).toStrictEqual(implies(invariant, stepKeeps(integer(1n))));
  });

  const k = variable('k');

  it.each([
    [
      'a statement before the loop assigns',
      compose(assign(['k'], [integer(1n)]), counting(integer(1n))),
    ],
    [
      'a local block around the loop declares',
      local(
        { k: { type: 'integer', value: integer(1n) } },
        counting(integer(1n)),
      ),
    ],
  ])('assume no precondition fact about a name %s', (_, body) => {
    const predicate = obligationOf(
      {
        variables: { i: 'integer', n: 'integer', k: 'integer' },
        precondition: and(atLeast(n, integer(0n)), equal(k, integer(0n))),
        body,
        postcondition: equal(i, n),
      },
      'step keeps the invariant',
    );

    expect(predicate).toStrictEqual(
      implies(and(atLeast(n, integer(0n)), invariant), stepKeeps(integer(1n))),
    );
  });

  it('ask a narrowing inside the body under the invariant and the guard', () => {
    const predicate = obligationOf(
      {
        variables: { i: 'integer', n: 'integer', s: subrange(0n, 3n) },
        precondition: bool(true),
        body: repetition(
          [guard(less(i, n), assign(['i', 's'], [add(i, integer(1n)), i]))],
          { invariant, variant: subtract(n, i) },
        ),
        postcondition: bool(true),
      },
      'subrange narrowing',
    );

    expect(predicate).toStrictEqual(
      implies(
        and(invariant, less(i, n)),
        and(atMost(integer(0n), i), atMost(i, integer(3n))),
      ),
    );
  });

  it('are none for a loop with no guarded commands', () => {
    const result = obligations({
      variables: { i: 'integer', n: 'integer' },
      precondition: bool(true),
      body: repetition([], { invariant, variant: subtract(n, i) }),
      postcondition: invariant,
    });

    expect(result.map(({ name }) => name)).toStrictEqual(['postcondition']);
  });

  it('leave out the two variant obligations under partial correctness', () => {
    const result = obligations(summation(), 'partial');

    expect(result.map(({ name }) => name)).toStrictEqual([
      'postcondition',
      'invariant on entry',
      'step keeps the invariant',
      'invariant and negated guards give the goal',
    ]);
  });
});
