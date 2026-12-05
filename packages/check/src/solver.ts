import type { Obligation } from '@nuenen/calculus';
import type { SolverAnswer, SolverSeam, Z3Adapter } from '@nuenen/smt';

export type LoadSolver = () => Promise<SolverSeam>;

export const loadSmt: LoadSolver = () => import('@nuenen/smt');

export type SolverSession = {
  readonly decide: (
    obligation: Obligation,
    budgetMs: number,
  ) => Promise<SolverAnswer | undefined>;
  readonly dispose: () => Promise<void>;
};

type Started = {
  readonly seam: SolverSeam;
  readonly adapter: Z3Adapter;
};

// Loads the solver on the first obligation that needs it, so a check that needs none loads nothing.
export function solverSession(loadSolver: LoadSolver): SolverSession {
  let started: Promise<Started | undefined> | undefined;

  return {
    // No answer when the solver cannot be loaded or fails to decide, as when the optional z3-solver is missing.
    decide: async (obligation, budgetMs) => {
      started ??= loadSolver().then(
        (seam) => ({ seam, adapter: seam.createZ3Adapter() }),
        () => undefined,
      );
      const solver = await started;

      if (solver === undefined) {
        return undefined;
      }

      return solver.adapter
        .decide(solver.seam.toSmtLib(obligation), budgetMs)
        .catch(() => undefined);
    },
    dispose: async () => {
      const solver = await started;
      await solver?.adapter.dispose();
    },
  };
}
