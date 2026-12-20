import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  forall,
  implies,
  less,
  not,
  bool,
  constant,
  div,
  equal,
  exists,
  integer,
  multiply,
  program,
  skip,
  subrange,
  variable,
  type Expression,
  type VariableType,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';

function postconditionOnly(
  variables: Readonly<Record<string, VariableType>>,
  postcondition: Expression,
) {
  return program({
    variables,
    precondition: bool(true),
    body: skip(),
    postcondition,
  });
}

const xSquared = multiply(variable('x'), variable('x'));

describe('deciding over a declared domain', () => {
  it('required test 9: proves the nonlinear x * x >= 0 over the domain -3 to 3 by enumeration, with premises 1 and 2', async () => {
    const results = await check(
      postconditionOnly({ x: 'integer' }, atLeast(xSquared, integer(0n))),
      { domain: { x: { min: -3n, max: 3n } } },
    );

    expect(results).toMatchObject([
      {
        kind: 'proved over a domain',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }],
      },
    ]);
  });

  it('required test 9: refutes the nonlinear x * x = 2 over the domain -3 to 3, with a counterexample in the domain', async () => {
    const results = await check(
      postconditionOnly({ x: 'integer' }, equal(xSquared, integer(2n))),
      { domain: { x: { min: -3n, max: 3n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { x: -3n },
      },
    ]);
  });

  it('required test 9: enumerates the whole domain under a time budget of 0 ms, since only the solver path applies the budget', async () => {
    const results = await check(
      postconditionOnly({ x: 'integer' }, atLeast(xSquared, integer(0n))),
      { domain: { x: { min: -3n, max: 3n } }, budgetMs: 0 },
    );

    expect(results).toMatchObject([
      { kind: 'proved over a domain', obligation: 'postcondition' },
    ]);
  });

  it('required test 3: refuses an inverted domain, never proving over it', async () => {
    const results = await check(
      postconditionOnly({ x: 'integer' }, equal(xSquared, integer(2n))),
      { domain: { x: { min: 1n, max: 0n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'empty or inverted domain',
      },
    ]);
  });

  it('required test 5: enumerates a boolean as false and true, refuting not b at b = true', async () => {
    const results = await check(
      postconditionOnly({ b: 'boolean' }, not(variable('b'))),
      { domain: { b: 'boolean' } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { b: true },
      },
    ]);
  });

  it('required test 4: refuses a quantifier whose range is not declared, never deciding it over an invented range', async () => {
    const results = await check(
      postconditionOnly(
        { x: 'integer' },
        exists('i', bool(true), equal(variable('i'), variable('x'))),
      ),
      { domain: { x: { min: 0n, max: 2n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'quantifier range not declared',
      },
    ]);
  });

  it('refuses, and never proves or refutes, an obligation that is not defined in some state of the domain', async () => {
    const results = await check(
      postconditionOnly(
        { x: 'integer', y: 'integer' },
        atLeast(div(variable('x'), variable('y')), integer(0n)),
      ),
      { domain: { x: { min: 0n, max: 1n }, y: { min: 0n, max: 1n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'undefined in a checked state',
      },
    ]);
  });

  it('refutes an obligation that is false in one state of the domain and undefined in another', async () => {
    const results = await check(
      postconditionOnly(
        { x: 'integer', y: 'integer' },
        atLeast(div(variable('x'), variable('y')), integer(1n)),
      ),
      { domain: { x: { min: 0n, max: 0n }, y: { min: 0n, max: 1n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { x: 0n, y: 1n },
      },
    ]);
  });

  it('required test 1: renames a quantifier dummy that the substituted expression would capture, so the obligation of y := i is refuted, not proved', async () => {
    const capturable = program({
      variables: { i: 'integer', y: 'integer' },
      precondition: bool(true),
      body: assign(['y'], [variable('i')]),
      postcondition: forall(
        'i',
        and(
          atMost(integer(0n), variable('i')),
          less(variable('i'), integer(3n)),
        ),
        atMost(variable('i'), variable('y')),
      ),
    });

    const results = await check(capturable, {
      domain: { i: { min: 0n, max: 1n }, y: { min: 0n, max: 1n } },
    });

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { i: 0n },
      },
    ]);
  });

  it('required test 2: leaves a quantifier over the assigned name unchanged, so the obligation of i := 5 for all i in [0, 1) with i <= 0 is proved', async () => {
    const bound = program({
      variables: { i: 'integer' },
      precondition: bool(true),
      body: assign(['i'], [integer(5n)]),
      postcondition: forall(
        'i',
        and(
          atMost(integer(0n), variable('i')),
          less(variable('i'), integer(1n)),
        ),
        atMost(variable('i'), integer(0n)),
      ),
    });

    const results = await check(bound, { domain: { i: { min: 0n, max: 1n } } });

    expect(results).toMatchObject([
      {
        kind: 'proved over a domain',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }],
      },
    ]);
  });

  it('refuses an obligation that names a variable the domain leaves out', async () => {
    const results = await check(
      postconditionOnly(
        { x: 'integer', y: 'integer' },
        atLeast(add(xSquared, variable('y')), integer(0n)),
      ),
      { domain: { x: { min: -3n, max: 3n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'name without a finite domain',
      },
    ]);
  });
});

describe('deciding by sampling', () => {
  it('required test 5: samples a boolean as a boolean, refuting not b at b = true', async () => {
    const results = await check(
      postconditionOnly({ b: 'boolean' }, not(variable('b'))),
      { samples: 100, seed: 1 },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { b: true },
      },
    ]);
  });

  it('reports an obligation that holds in every sample as checked by sampling, with the sample count and seed, never as proved', async () => {
    const results = await check(
      postconditionOnly({ x: 'integer' }, atLeast(xSquared, integer(0n))),
      { samples: 50, seed: 7 },
    );

    expect(results).toStrictEqual([
      {
        kind: 'checked by sampling',
        obligation: 'postcondition',
        samples: 50,
        seed: 7,
      },
    ]);
  });

  it('reports the seed it chose when the caller gives none', async () => {
    const results = await check(
      postconditionOnly({ x: 'integer' }, atLeast(xSquared, integer(0n))),
      { samples: 10 },
    );

    const seeds = results.map((result) =>
      result.kind === 'checked by sampling' ? result.seed : result.kind,
    );

    expect(results).toMatchObject([
      { kind: 'checked by sampling', obligation: 'postcondition', samples: 10 },
    ]);
    expect(seeds).toHaveLength(1);
    expect(Number.isSafeInteger(seeds[0])).toBe(true);
  });

  it('required test 7: refuses a sample budget of zero, never reporting it as checked by sampling', async () => {
    const results = await check(
      postconditionOnly({ x: 'integer' }, atLeast(xSquared, integer(0n))),
      { samples: 0, seed: 7 },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'sample budget not a positive integer',
      },
    ]);
  });

  it('refuses, and never reports as checked, an obligation that is not defined in some sampled state', async () => {
    const quotient = div(variable('x'), variable('y'));
    const results = await check(
      postconditionOnly(
        { x: 'integer', y: subrange(0n, 1n) },
        equal(quotient, quotient),
      ),
      { samples: 100, seed: 7 },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'undefined in a checked state',
      },
    ]);
  });
});

describe('logical constants', () => {
  const namesConstant = program({
    variables: { x: 'integer' },
    precondition: bool(true),
    body: skip(),
    postcondition: equal(constant('X'), integer(0n)),
  });

  it('reports the value of a logical constant in a counterexample found over a domain', async () => {
    const results = await check(namesConstant, {
      domain: { X: { min: 0n, max: 1n } },
    });

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { X: 1n },
      },
    ]);
  });

  it('reports the value of a logical constant in a counterexample found by sampling', async () => {
    const results = await check(namesConstant, { samples: 100, seed: 7 });

    const constantValues = results.map((result) =>
      result.kind === 'refuted' ? result.counterexample['X'] : result.kind,
    );

    expect(results).toMatchObject([
      { kind: 'refuted', obligation: 'postcondition' },
    ]);
    expect(constantValues).toHaveLength(1);
    expect(typeof constantValues[0]).toBe('bigint');
    expect(constantValues[0]).not.toBe(0n);
  });

  it('keeps a constant the precondition pins a variable to, so x := x + 1 is refuted with the values of both', async () => {
    const x = variable('x');
    const results = await check(
      program({
        variables: { x: 'integer' },
        precondition: equal(x, constant('X')),
        body: assign(['x'], [add(x, integer(1n))]),
        postcondition: equal(x, constant('X')),
      }),
      { domain: { x: { min: 0n, max: 1n }, X: { min: 0n, max: 1n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { x: 0n, X: 0n },
      },
    ]);
  });
});

describe('a domain of several names', () => {
  it('is refused as a whole when one name has an inverted range', async () => {
    const results = await check(
      postconditionOnly(
        { x: 'integer', y: 'integer' },
        atLeast(add(variable('x'), variable('y')), integer(0n)),
      ),
      { domain: { x: { min: 1n, max: 0n }, y: { min: 0n, max: 1n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'empty or inverted domain',
      },
    ]);
  });

  it('enumerates a boolean from false, refuting b at b = false', async () => {
    const results = await check(
      postconditionOnly({ b: 'boolean' }, variable('b')),
      { domain: { b: 'boolean' } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { b: false },
      },
    ]);
  });
});

describe('a sample budget of one', () => {
  it('is a positive integer, so the obligation is checked by one sample', async () => {
    const results = await check(
      postconditionOnly({ x: 'integer' }, atLeast(xSquared, integer(0n))),
      { samples: 1, seed: 7 },
    );

    expect(results).toStrictEqual([
      {
        kind: 'checked by sampling',
        obligation: 'postcondition',
        samples: 1,
        seed: 7,
      },
    ]);
  });
});

describe('the range of a quantifier', () => {
  const i = variable('i');
  const y = variable('y');

  it.each([
    ['bounds another name', and(atMost(integer(0n), y), less(y, integer(3n)))],
    [
      'has a strict lower bound',
      and(less(integer(0n), i), less(i, integer(3n))),
    ],
    [
      'has an inclusive upper bound',
      and(atMost(integer(0n), i), atMost(i, integer(3n))),
    ],
  ])('is refused as not declared when it %s', async (_, range) => {
    const results = await check(
      postconditionOnly(
        { y: 'integer' },
        forall('i', range, atLeast(i, integer(-1n))),
      ),
      { domain: { y: { min: 0n, max: 1n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'quantifier range not declared',
      },
    ]);
  });

  it('is refused as not declared under a negation too', async () => {
    const results = await check(
      postconditionOnly(
        { x: 'integer' },
        not(exists('i', bool(true), equal(i, variable('x')))),
      ),
      { domain: { x: { min: 0n, max: 1n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'quantifier range not declared',
      },
    ]);
  });
});

describe('the one-point rule', () => {
  const d = variable('d');
  const x = variable('x');
  const xIsFive = implies(equal(d, integer(5n)), equal(x, d));
  const domain = { x: { min: 0n, max: 1n } };

  it('removes a quantifier under a negation, so not (for all d, d = 5 implies x = d) is proved over a domain', async () => {
    const results = await check(
      postconditionOnly(
        { x: 'integer' },
        not(forall('d', bool(true), xIsFive)),
      ),
      { domain },
    );

    expect(results).toMatchObject([
      { kind: 'proved over a domain', obligation: 'postcondition' },
    ]);
  });

  it('leaves a quantifier with a declared range to enumeration, which proves it when the range leaves out the point', async () => {
    const results = await check(
      postconditionOnly(
        { x: 'integer' },
        forall('d', and(atMost(integer(0n), d), less(d, integer(3n))), xIsFive),
      ),
      { domain },
    );

    expect(results).toMatchObject([
      { kind: 'proved over a domain', obligation: 'postcondition' },
    ]);
  });

  it.each([
    ['a false range', forall('d', bool(false), xIsFive)],
    ['a range that is a number', forall('d', integer(1n), xIsFive)],
    [
      'a condition on d that is not an equation',
      forall('d', bool(true), implies(less(d, integer(5n)), equal(x, d))),
    ],
    [
      'a term that is not an implication',
      forall('d', bool(true), and(equal(d, integer(5n)), equal(x, d))),
    ],
  ])(
    'does not fit a quantifier with %s, which is refused for its range',
    async (_, postcondition) => {
      const results = await check(
        postconditionOnly({ x: 'integer' }, postcondition),
        { domain },
      );

      expect(results).toStrictEqual([
        {
          kind: 'refused',
          obligation: 'postcondition',
          reason: 'quantifier range not declared',
        },
      ]);
    },
  );
});

describe('proving by rule', () => {
  const x = variable('x');

  function fromPrecondition(
    variables: Readonly<Record<string, VariableType>>,
    precondition: Expression,
    postcondition: Expression,
  ) {
    return program({ variables, precondition, body: skip(), postcondition });
  }

  it('puts the boolean a precondition gives a variable in its place', async () => {
    const results = await check(
      fromPrecondition(
        { b: 'boolean' },
        equal(variable('b'), bool(true)),
        variable('b'),
      ),
      { loadSolver: () => Promise.reject(new Error('no solver here')) },
    );

    expect(results).toMatchObject([
      {
        kind: 'proved by rule',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }, { number: 3 }],
      },
    ]);
  });

  it.each([
    [
      'a value that is a sum, not a number',
      fromPrecondition(
        { x: 'integer' },
        equal(x, add(integer(1n), integer(1n))),
        equal(x, integer(2n)),
      ),
      { x: { min: 0n, max: 3n } },
    ],
    [
      'an equation whose left side is a number, not a variable',
      fromPrecondition(
        {},
        equal(integer(2n), integer(2n)),
        equal(integer(1n), integer(1n)),
      ),
      {},
    ],
  ])(
    'puts nothing in place for %s, leaving the obligation to the domain',
    async (_, checked, domain) => {
      const results = await check(checked, { domain });

      expect(results).toMatchObject([
        { kind: 'proved over a domain', obligation: 'postcondition' },
      ]);
    },
  );

  it('reduces only sums and equations of numbers, so 1 + y = 1 + z is refuted over the domain', async () => {
    const results = await check(
      fromPrecondition(
        { x: 'integer', y: 'integer', z: 'integer' },
        equal(x, integer(0n)),
        equal(add(integer(1n), variable('y')), add(integer(1n), variable('z'))),
      ),
      {
        domain: {
          x: { min: 0n, max: 1n },
          y: { min: 0n, max: 1n },
          z: { min: 0n, max: 1n },
        },
      },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { x: 0n, y: 0n, z: 1n },
      },
    ]);
  });

  it('never proves a postcondition that is a number, not a predicate', async () => {
    const results = await check(
      fromPrecondition({ x: 'integer' }, equal(x, integer(0n)), integer(1n)),
      { domain: { x: { min: 0n, max: 1n } } },
    );

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'undefined in a checked state',
      },
    ]);
  });
});
