import {
  add,
  assign,
  bool,
  equal,
  integer,
  program,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';

describe('the walking skeleton', () => {
  it('proves the single assignment x := x + 1 from x = 0 to x = 1 by rule, with premises 1 to 3', async () => {
    const increment = program({
      variables: { x: 'integer' },
      precondition: equal(variable('x'), integer(0n)),
      body: assign(['x'], [add(variable('x'), integer(1n))]),
      postcondition: equal(variable('x'), integer(1n)),
    });

    const results = await check(increment);

    // toMatchObject holds arrays to their exact length, so this is one result with exactly premises 1 to 3.
    expect(results).toMatchObject([
      {
        kind: 'proved by rule',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }, { number: 3 }],
      },
    ]);
  });

  it('states the premises a proof by rule rests on in full', async () => {
    const increment = program({
      variables: { x: 'integer' },
      precondition: equal(variable('x'), integer(0n)),
      body: assign(['x'], [add(variable('x'), integer(1n))]),
      postcondition: equal(variable('x'), integer(1n)),
    });

    const results = await check(increment);

    expect(results).toStrictEqual([
      {
        kind: 'proved by rule',
        obligation: 'postcondition',
        premises: [
          {
            number: 1,
            statement:
              'The transformers of calculus, the SMT-LIB emitter of smt and the solver are right. Each is tested, not proved.',
          },
          {
            number: 2,
            statement:
              'Integers are bigint, so the arithmetic of the proof is the arithmetic that runs. The proof is about a machine without limits.',
          },
          {
            number: 3,
            statement:
              'The rules reduced the obligation to true by putting in each value an antecedent x = c fixes and computing with integer literals.',
          },
        ],
      },
    ]);
  });

  // Runs in the browser too, where the z3 adapter is not offered: a solver that fails to load stands in for it.
  it('refuses, and never proves, an obligation that no rule reduces to true when the solver cannot be loaded', async () => {
    const unspecifiedStart = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [add(variable('x'), integer(1n))]),
      postcondition: equal(variable('x'), integer(1n)),
    });

    const results = await check(unspecifiedStart, {
      loadSolver: () => Promise.reject(new Error('no solver here')),
    });

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'solver not available',
      },
    ]);
  });
});
