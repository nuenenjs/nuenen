import {
  equal,
  integer,
  local,
  program,
  skip,
  subrange,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';

const k = variable('k');

// The precondition's k is a free name the program never declares; the block's k is another variable that the block
// drops on leaving, so the obligation k = 7 implies k = 0 is false at k = 7.
const shadowedByABlock = program({
  variables: {},
  precondition: equal(k, integer(7n)),
  body: local({ k: { type: subrange(0n, 3n), value: integer(0n) } }, skip()),
  postcondition: equal(k, integer(0n)),
});

describe('a local block subrange read outside its block', () => {
  // Node.js only: z3 is not offered in a browser.
  it.skipIf('window' in globalThis)(
    'is not assumed by the solver, which refutes the obligation at k = 7',
    async () => {
      const results = await check(shadowedByABlock);

      expect(results).toStrictEqual([
        {
          kind: 'refuted',
          obligation: 'postcondition',
          counterexample: { k: 7n },
        },
      ]);
    },
  );

  it('is not cut into the domain, which refutes the obligation at k = 7', async () => {
    const results = await check(shadowedByABlock, {
      domain: { k: { min: 0n, max: 10n } },
    });

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { k: 7n },
      },
    ]);
  });
});
