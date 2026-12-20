import { atLeast, integer, program, skip, variable } from '@nuenen/calculus';
import { toSmtLib, type SolverSeam } from '@nuenen/smt';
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

describe('a solver seam that fails', () => {
  it('answers solver not available when creating its adapter throws', async () => {
    const seam: SolverSeam = {
      toSmtLib,
      createZ3Adapter: () => {
        throw new Error('boom');
      },
    };

    const results = await check(weakening, {
      loadSolver: () => Promise.resolve(seam),
    });

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'solver not available',
      },
    ]);
  });

  it('still resolves with its results when disposing of its adapter rejects', async () => {
    const seam: SolverSeam = {
      toSmtLib,
      createZ3Adapter: () => ({
        decide: () => Promise.resolve({ status: 'unsat' }),
        dispose: () => Promise.reject(new Error('dispose failed')),
      }),
    };

    const results = await check(weakening, {
      loadSolver: () => Promise.resolve(seam),
    });

    expect(results).toMatchObject([
      { kind: 'proved by the solver', obligation: 'postcondition' },
    ]);
  });
});
