import {
  alternative,
  assign,
  bool,
  compose,
  equal,
  guard,
  integer,
  local,
  not,
  program,
  repetition,
  skip,
  subrange,
  subtract,
  variable,
  type Statement,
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

// Inside the block k is 0 or 1, so the guard k != 0 leaves k = 1 and the variant k is positive; read for every
// integer, k = -1 would meet the guard with a negative variant.
function countingDown(): Statement {
  return local(
    { k: { type: subrange(0n, 1n), value: integer(1n) } },
    repetition(
      [
        guard(
          not(equal(k, integer(0n))),
          assign(['k'], [subtract(k, integer(1n))]),
        ),
      ],
      { invariant: bool(true), variant: k },
    ),
  );
}

function around(body: Statement) {
  return program({
    variables: {},
    precondition: bool(true),
    body,
    postcondition: bool(true),
  });
}

async function boundKinds(body: Statement): Promise<readonly string[]> {
  const results = await check(around(body), {
    domain: { k: { min: -3n, max: 3n } },
  });

  return results
    .filter(
      ({ obligation }) => obligation === 'variant positive while a guard holds',
    )
    .map(({ kind }) => kind);
}

describe('a loop inside a local block', () => {
  it('reads the block subrange after a statement before the block in a composition', async () => {
    expect(await boundKinds(compose(skip(), countingDown()))).toStrictEqual([
      'proved over a domain',
    ]);
  });

  it('reads the block subrange inside an alternative', async () => {
    expect(
      await boundKinds(alternative([guard(bool(true), countingDown())])),
    ).toStrictEqual(['proved over a domain']);
  });

  it('reads the block subrange inside the body of an outer loop', async () => {
    expect(
      await boundKinds(
        repetition([guard(bool(false), countingDown())], {
          invariant: bool(true),
          variant: integer(1n),
        }),
      ),
    ).toStrictEqual(['proved over a domain', 'proved over a domain']);
  });

  it('reads the innermost of two blocks that declare the same name', async () => {
    expect(
      await boundKinds(
        local(
          { k: { type: subrange(-5n, 5n), value: integer(0n) } },
          countingDown(),
        ),
      ),
    ).toStrictEqual(['proved over a domain']);
  });
});
