import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  bool,
  compose,
  entry,
  equal,
  guard,
  integer,
  less,
  program,
  repetition,
  skip,
  specificationStatement,
  subrange,
  subtract,
  variable,
} from '@nuenen/calculus';
import { toSmtLib, type SolverSeam } from '@nuenen/smt';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';
import { premisesWith } from './results.ts';

const x = variable('x');

describe('the premises of a proved result', () => {
  it('name the rules when the rules reduced the obligation to true', async () => {
    const results = await check(
      program({
        variables: { x: 'integer' },
        precondition: equal(x, integer(0n)),
        body: assign(['x'], [add(x, integer(1n))]),
        postcondition: equal(x, integer(1n)),
      }),
    );

    expect(results).toMatchObject([
      {
        kind: 'proved by rule',
        premises: premisesWith(['rules']),
      },
    ]);
  });

  it('name the one-point rule when it rewrote a specification statement’s frame', async () => {
    const results = await check(
      program({
        variables: { x: 'integer' },
        precondition: equal(x, integer(0n)),
        body: specificationStatement({
          frame: ['x'],
          precondition: bool(true),
          postcondition: equal(x, add(entry('x'), integer(1n))),
        }),
        postcondition: equal(x, integer(1n)),
      }),
    );

    expect(results).toMatchObject([
      {
        kind: 'proved by rule',
        premises: premisesWith(['one-point rule', 'rules']),
      },
    ]);
  });

  it('name the pinned variant when the step obligation was stated over the variant itself', async () => {
    const i = variable('i');
    const n = variable('n');
    const counting = program({
      variables: { i: 'integer', n: 'integer' },
      precondition: atLeast(n, integer(0n)),
      body: compose(
        assign(['i'], [integer(0n)]),
        repetition([guard(less(i, n), assign(['i'], [add(i, integer(1n))]))], {
          invariant: and(atMost(integer(0n), i), atMost(i, n)),
          variant: subtract(n, i),
        }),
      ),
      postcondition: equal(i, n),
    });
    const small = { min: 0n, max: 3n };

    const results = await check(counting, { domain: { i: small, n: small } });

    expect(
      results.find(
        ({ obligation }) => obligation === 'step lowers the variant',
      ),
    ).toMatchObject({
      kind: 'proved over a domain',
      premises: premisesWith(['pinned variant']),
    });
  });

  it('name the subrange assumption when the solver read a subrange name inside its subrange', async () => {
    const y = variable('y');
    // A solver stand-in that proves everything, so the test runs in a browser too.
    const seam: SolverSeam = {
      toSmtLib,
      createZ3Adapter: () => ({
        decide: () => Promise.resolve({ status: 'unsat' }),
        dispose: () => Promise.resolve(),
      }),
    };

    const results = await check(
      program({
        variables: { y: subrange(0n, 1n) },
        precondition: bool(true),
        body: skip(),
        postcondition: atMost(y, integer(1n)),
      }),
      { loadSolver: () => Promise.resolve(seam) },
    );

    expect(results).toMatchObject([
      {
        kind: 'proved by the solver',
        premises: premisesWith(['subrange assumption']),
      },
    ]);
  });
});
