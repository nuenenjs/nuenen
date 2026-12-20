import {
  add,
  assign,
  atLeast,
  atMost,
  bool,
  greater,
  guard,
  integer,
  less,
  local,
  program,
  repetition,
  skip,
  subrange,
  variable,
  type Expression,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';

const y = variable('y');

// y is declared 0..1, so only y = 0 and y = 1 are states of the program.
function aboutY(postcondition: Expression) {
  return program({
    variables: { y: subrange(0n, 1n) },
    precondition: bool(true),
    body: skip(),
    postcondition,
  });
}

const wider = { domain: { y: { min: -3n, max: 3n } } };

describe('a subrange over a domain wider than it', () => {
  it('refutes a false obligation with a counterexample inside the subrange', async () => {
    const results = await check(aboutY(atLeast(y, integer(1n))), wider);

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { y: 0n },
      },
    ]);
  });

  it('proves an obligation that is false only outside the subrange', async () => {
    const results = await check(aboutY(atMost(y, integer(1n))), wider);

    expect(results.map(({ kind }) => kind)).toStrictEqual([
      'proved over a domain',
    ]);
  });
});

describe('a subrange in a local block, sampled', () => {
  const k = variable('k');
  // Inside the block k is 0 or 1, so k + 1 is positive wherever k < 1 holds; an unbounded k = -1 would break it.
  const counting = program({
    variables: {},
    precondition: bool(true),
    body: local(
      { k: { type: subrange(0n, 1n), value: integer(0n) } },
      repetition(
        [guard(less(k, integer(1n)), assign(['k'], [add(k, integer(1n))]))],
        {
          invariant: bool(true),
          variant: add(k, integer(1n)),
        },
      ),
    ),
    postcondition: bool(true),
  });

  it('draws only values inside the subrange', async () => {
    const results = await check(counting, { samples: 200, seed: 1 });

    expect(
      results.find(
        ({ obligation }) =>
          obligation === 'variant positive while a guard holds',
      ),
    ).toMatchObject({ kind: 'checked by sampling' });
  });
});

// Node.js only: z3 is not offered in a browser.
describe.skipIf('window' in globalThis)('a subrange through z3', () => {
  it('proves an obligation that is false only outside the subrange', async () => {
    const results = await check(aboutY(atMost(y, integer(1n))));

    expect(results).toMatchObject([
      {
        kind: 'proved by the solver',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }, { number: 3 }],
      },
    ]);
  });

  it('refutes a false obligation with a counterexample inside the subrange', async () => {
    const results = await check(aboutY(greater(y, integer(0n))));

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { y: 0n },
      },
    ]);
  });
});
