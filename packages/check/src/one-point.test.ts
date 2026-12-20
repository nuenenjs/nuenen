import {
  add,
  and,
  atLeast,
  bool,
  div,
  entry,
  equal,
  integer,
  program,
  specificationStatement,
  variable,
  type Expression,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';

const x = variable('x');

function specifying(
  precondition: Expression,
  statementPostcondition: Expression,
  postcondition: Expression,
) {
  return program({
    variables: { x: 'integer' },
    precondition,
    body: specificationStatement({
      frame: ['x'],
      precondition: bool(true),
      postcondition: statementPostcondition,
    }),
    postcondition,
  });
}

describe('the one-point rule', () => {
  it('still rewrites a frame whose term is defined everywhere, so the obligation is proved by rule', async () => {
    const increment = specifying(
      equal(x, integer(0n)),
      equal(x, add(entry('x'), integer(1n))),
      equal(x, integer(1n)),
    );

    const results = await check(increment);

    expect(results).toMatchObject([
      {
        kind: 'proved by rule',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }, { number: 3 }, { number: 4 }],
      },
    ]);
  });

  // z3 gives sat on this obligation as written; through the rewrite it was proved by the solver.
  it('leaves a frame whose term is undefined somewhere as written, so x = 1 and 10 div x >= 0 is not proved by the solver', async () => {
    const probe = specifying(
      bool(true),
      and(equal(x, integer(1n)), atLeast(div(integer(10n), x), integer(0n))),
      equal(x, integer(1n)),
    );

    const results = await check(probe);

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'quantifier range not declared',
      },
    ]);
  });
});
