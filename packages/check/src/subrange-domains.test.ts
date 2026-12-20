import {
  add,
  and,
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

describe('a domain entry and its subrange', () => {
  it('is refused with a reason of its own when the two are disjoint, never proved over no state', async () => {
    const results = await check(aboutY(atMost(y, integer(1n))), {
      domain: { y: { min: 5n, max: 7n } },
    });

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'domain entry outside its subrange',
      },
    ]);
  });

  it('enumerates only an entry narrower than its subrange, so y >= 1 and y <= 2 is proved over 1..2', async () => {
    const narrow = program({
      variables: { y: subrange(0n, 5n) },
      precondition: bool(true),
      body: skip(),
      postcondition: and(atLeast(y, integer(1n)), atMost(y, integer(2n))),
    });

    const results = await check(narrow, {
      domain: { y: { min: 1n, max: 2n } },
    });

    expect(results).toMatchObject([
      {
        kind: 'proved over a domain',
        obligation: 'postcondition',
        domain: { y: { min: 1n, max: 2n } },
      },
    ]);
  });

  it('refuses a subrange name the domain leaves out as a name without a finite domain', async () => {
    const results = await check(aboutY(atMost(y, integer(1n))), {
      domain: { z: { min: 0n, max: 1n } },
    });

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'name without a finite domain',
      },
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
