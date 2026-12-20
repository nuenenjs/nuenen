import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  bool,
  compose,
  constant,
  entry,
  equal,
  guard,
  integer,
  less,
  program,
  repetition,
  specificationStatement,
  subtract,
  variable,
  type Expression,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';

// Each test runs one example of the package README with the result its comment gives.
const x = variable('x');
const y = variable('y');
const i = variable('i');
const n = variable('n');
const bothPremises = [{ number: 1 }, { number: 2 }];

const counting = (next: Expression, variant: Expression) =>
  program({
    variables: { i: 'integer', n: 'integer' },
    precondition: atLeast(n, integer(0n)),
    body: compose(
      assign(['i'], [integer(0n)]),
      repetition([guard(less(i, n), assign(['i'], [next]))], {
        invariant: and(atMost(integer(0n), i), atMost(i, n)),
        variant,
      }),
    ),
    postcondition: equal(i, n),
  });
const small = { i: { min: 0n, max: 3n }, n: { min: 0n, max: 3n } };

describe('the README', () => {
  it('proves the walking skeleton by rule, with premises 1 to 3', async () => {
    const increment = program({
      variables: { x: 'integer' },
      precondition: equal(x, integer(0n)),
      body: assign(['x'], [add(x, integer(1n))]),
      postcondition: equal(x, integer(1n)),
    });

    const [skeleton] = await check(increment);

    expect(skeleton?.kind).toBe('proved by rule');
    expect(skeleton?.obligation).toBe('postcondition');
    expect(
      skeleton?.kind === 'proved by rule'
        ? skeleton.premises.map(({ number }) => number)
        : [],
    ).toStrictEqual([1, 2, 3]);
  });

  describe('decides one program by each decider', () => {
    const step = program({
      variables: { x: 'integer' },
      precondition: atLeast(x, integer(0n)),
      body: assign(['x'], [add(x, integer(1n))]),
      postcondition: atLeast(x, integer(1n)),
    });

    it('proves it over a domain', async () => {
      expect(
        await check(step, { domain: { x: { min: -3n, max: 3n } } }),
      ).toMatchObject([
        {
          kind: 'proved over a domain',
          obligation: 'postcondition',
          premises: bothPremises,
          domain: { x: { min: -3n, max: 3n } },
        },
      ]);
    });

    it('checks it by sampling, with the sample count and seed', async () => {
      expect(await check(step, { samples: 100, seed: 42 })).toStrictEqual([
        {
          kind: 'checked by sampling',
          obligation: 'postcondition',
          samples: 100,
          seed: 42,
        },
      ]);
    });

    it('refuses it when the solver cannot be loaded', async () => {
      expect(
        await check(step, {
          loadSolver: () => Promise.reject(new Error('no solver here')),
        }),
      ).toStrictEqual([
        {
          kind: 'refused',
          obligation: 'postcondition',
          reason: 'solver not available',
        },
      ]);
    });
  });

  it('reports a step that does not lower the variant with both states and both variant values', async () => {
    const stuck = await check(counting(add(i, integer(0n)), subtract(n, i)), {
      domain: small,
    });

    expect(
      stuck.find(({ obligation }) => obligation === 'step lowers the variant'),
    ).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: 0n, n: 1n },
      variantBefore: 1n,
      variantAfter: 1n,
    });
  });

  it('reports a variant that goes negative with its value', async () => {
    const low = await check(
      counting(add(i, integer(1n)), subtract(subtract(n, i), integer(2n))),
      { domain: small },
    );

    expect(
      low.find(
        ({ obligation }) =>
          obligation === 'variant positive while a guard holds',
      ),
    ).toStrictEqual({
      kind: 'refuted',
      obligation: 'variant positive while a guard holds',
      counterexample: { i: 0n, n: 1n },
      variantBefore: -1n,
    });
  });

  it('proves an increment specified with entry by rule', async () => {
    const specifiedIncrement = program({
      variables: { x: 'integer' },
      precondition: equal(x, integer(0n)),
      body: specificationStatement({
        frame: ['x'],
        precondition: bool(true),
        postcondition: equal(x, add(entry('x'), integer(1n))),
      }),
      postcondition: equal(x, integer(1n)),
    });

    expect(await check(specifiedIncrement)).toMatchObject([
      {
        kind: 'proved by rule',
        obligation: 'postcondition',
        premises: [...bothPremises, { number: 3 }, { number: 4 }],
      },
    ]);
  });

  it('proves a swap specified with entry over a domain', async () => {
    const swap = program({
      variables: { x: 'integer', y: 'integer' },
      precondition: and(equal(x, constant('X')), equal(y, constant('Y'))),
      body: specificationStatement({
        frame: ['x', 'y'],
        precondition: bool(true),
        postcondition: and(equal(x, entry('y')), equal(y, entry('x'))),
      }),
      postcondition: and(equal(x, constant('Y')), equal(y, constant('X'))),
    });
    const values = { min: 0n, max: 2n };

    expect(
      await check(swap, {
        domain: { x: values, y: values, X: values, Y: values },
      }),
    ).toMatchObject([
      {
        kind: 'proved over a domain',
        obligation: 'postcondition',
        premises: [...bothPremises, { number: 3 }],
        domain: { x: values, y: values, X: values, Y: values },
      },
    ]);
  });

  it('refutes a postcondition naming an unpinned logical constant, with the constant’s value', async () => {
    const settingXToZero = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [integer(0n)]),
      postcondition: equal(x, constant('X')),
    });

    expect(
      await check(settingXToZero, {
        domain: { x: { min: 0n, max: 1n }, X: { min: 0n, max: 1n } },
      }),
    ).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { X: 1n },
      },
    ]);
  });
});
