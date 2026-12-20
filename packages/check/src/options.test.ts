import {
  and,
  assign,
  atLeast,
  atMost,
  compose,
  guard,
  integer,
  less,
  program,
  repetition,
  skip,
  subtract,
  add,
  variable,
} from '@nuenen/calculus';
import { toSmtLib, type SolverSeam } from '@nuenen/smt';
import { describe, expect, it } from 'vitest';
import { check, type CheckOptions } from './index.ts';

const x = variable('x');

// x >= 1 gives x >= 0: no rule reduces it, so it needs the solver.
const weakening = program({
  variables: { x: 'integer' },
  precondition: atLeast(x, integer(1n)),
  body: skip(),
  postcondition: atLeast(x, integer(0n)),
});

const i = variable('i');
const n = variable('n');

// A loop whose step never moves: only the variant obligations can show that it does not end.
const stuck = program({
  variables: { i: 'integer', n: 'integer' },
  precondition: atLeast(n, integer(0n)),
  body: compose(
    assign(['i'], [integer(0n)]),
    repetition([guard(less(i, n), assign(['i'], [add(i, integer(0n))]))], {
      invariant: and(atMost(integer(0n), i), atMost(i, n)),
      variant: subtract(n, i),
    }),
  ),
  postcondition: atLeast(i, n),
});

const small = { i: { min: 0n, max: 2n }, n: { min: 0n, max: 2n } };

// A solver stand-in that proves everything and records each budget it is given and each load.
function recordingSolver() {
  const budgets: number[] = [];
  const loads: string[] = [];
  const seam: SolverSeam = {
    toSmtLib,
    createZ3Adapter: () => ({
      decide: (_smtLib, budgetMs) => {
        budgets.push(budgetMs);

        return Promise.resolve({ status: 'unsat' });
      },
      dispose: () => Promise.resolve(),
    }),
  };
  const loadSolver = () => {
    loads.push('loaded');

    return Promise.resolve(seam);
  };

  return { loadSolver, budgets, loads };
}

// Options as a caller without TypeScript could pass them: a value the types do not allow.
function untyped(name: string, value: unknown): CheckOptions {
  const options: CheckOptions = {};
  Reflect.set(options, name, value);

  return options;
}

describe('the time budget', () => {
  it.each([0, 1, 2_147_482_647])(
    'accepts %d ms and hands it to the solver',
    async (budgetMs) => {
      const { loadSolver, budgets } = recordingSolver();

      const results = await check(weakening, { loadSolver, budgetMs });

      expect([results.map(({ kind }) => kind), budgets]).toStrictEqual([
        ['proved by the solver'],
        [budgetMs],
      ]);
    },
  );

  it.each([-1, 1.5, Number.NaN, 2_147_482_648])(
    'rejects %d ms with a RangeError naming budgetMs, before loading the solver',
    async (budgetMs) => {
      const { loadSolver, loads } = recordingSolver();

      const rejected = check(weakening, { loadSolver, budgetMs });

      await expect(rejected).rejects.toThrow(RangeError);
      await expect(rejected).rejects.toThrow(/budgetMs/v);
      expect(loads).toStrictEqual([]);
    },
  );
});

describe('the sample budget', () => {
  it.each([0, -1, 1.5, Number.NaN])(
    'rejects %d samples with a RangeError naming samples, as budgetMs is rejected',
    async (samples) => {
      const rejected = check(weakening, { samples });

      await expect(rejected).rejects.toThrow(RangeError);
      await expect(rejected).rejects.toThrow(/samples/v);
    },
  );
});

describe('the seed', () => {
  it.each([Number.NaN, 1.5, 2 ** 40, 2 ** 31, -(2 ** 31) - 1])(
    'rejects seed %d with a RangeError naming seed',
    async (seed) => {
      const rejected = check(weakening, { samples: 10, seed });

      await expect(rejected).rejects.toThrow(RangeError);
      await expect(rejected).rejects.toThrow(/seed/v);
    },
  );

  it.each([-(2 ** 31), 0, 2 ** 31 - 1])(
    'reports seed %d as given',
    async (seed) => {
      const results = await check(weakening, { samples: 10, seed });

      expect(results).toStrictEqual([
        {
          kind: 'checked by sampling',
          obligation: 'postcondition',
          samples: 10,
          seed,
        },
      ]);
    },
  );
});

describe('options that pick a decider', () => {
  it('rejects a domain together with samples, naming both options', async () => {
    await expect(
      check(weakening, { domain: { x: { min: 0n, max: 1n } }, samples: 10 }),
    ).rejects.toThrow(/domain.*samples/v);
  });

  it('rejects a seed without samples, naming both options', async () => {
    await expect(check(weakening, { seed: 7 })).rejects.toThrow(
      /seed.*samples/v,
    );
  });

  it('rejects a correctness other than total or partial, naming correctness', async () => {
    await expect(
      check(stuck, { ...untyped('correctness', 'Total'), domain: small }),
    ).rejects.toThrow(/correctness/v);
  });

  it('refutes the variant step of a loop that never ends under total correctness', async () => {
    const results = await check(stuck, { correctness: 'total', domain: small });

    expect(
      results.find(({ obligation }) => obligation === 'step lowers the variant')
        ?.kind,
    ).toBe('refuted');
  });

  it('decides in the calling thread with the given loadSolver when workers are asked for too', async () => {
    const { loadSolver, loads } = recordingSolver();

    const results = await check(weakening, { loadSolver, workers: 2 });

    expect([results.map(({ kind }) => kind), loads]).toStrictEqual([
      ['proved by the solver'],
      ['loaded'],
    ]);
  });

  it('enumerates a domain under any valid budget, which only the solver applies', async () => {
    const results = await check(weakening, {
      domain: { x: { min: -2n, max: 2n } },
      budgetMs: 1,
    });

    expect(results.map(({ kind }) => kind)).toStrictEqual([
      'proved over a domain',
    ]);
  });
});
