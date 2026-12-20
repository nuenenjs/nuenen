import { atLeast, integer, program, skip, variable } from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';

const x = variable('x');

// x >= 1 gives x >= 0: no rule reduces it, so it needs the solver.
const weakening = program({
  variables: { x: 'integer' },
  precondition: atLeast(x, integer(1n)),
  body: skip(),
  postcondition: atLeast(x, integer(0n)),
});

// The one test that starts z3 inside a Worker: each z3 reserves about 2 GB of address space.
describe('checking over Workers through z3', () => {
  it('proves in a Worker that loads smt itself what the calling thread proves, with premises 1 and 2', async () => {
    const sequential = await check(weakening);
    const parallel = await check(weakening, { workers: 1 });

    expect(parallel).toStrictEqual(sequential);
    expect(parallel).toMatchObject([
      {
        kind: 'proved by the solver',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }],
      },
    ]);
  });
});
