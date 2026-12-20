import type { Obligation, VariableType } from '@nuenen/calculus';
import type { SolverAnswer, SolverSeam, Z3Adapter } from '@nuenen/smt';
import type { RefusalReason } from './results.ts';

export type LoadSolver = () => Promise<SolverSeam>;

export const loadSmt: LoadSolver = () => import('@nuenen/smt');

export type SolverSession = {
  readonly decide: (
    obligation: Obligation,
    budgetMs: number,
    declared: ReadonlyMap<string, VariableType>,
  ) => Promise<SolverAnswer | RefusalReason>;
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
    // A refusal reason instead of an answer when the solver cannot be loaded, as when the optional z3-solver is
    // missing or the seam fails to create its adapter, when the obligation cannot be written as SMT-LIB, or when the loaded solver fails to decide.
    decide: async (obligation, budgetMs, declared) => {
      started ??= loadSolver()
        .then((seam) => ({ seam, adapter: seam.createZ3Adapter() }))
        .catch(() => undefined);
      const solver = await started;

      if (solver === undefined) {
        return 'solver not available';
      }

      let smtLib: string;

      try {
        smtLib = solver.seam.toSmtLib(obligation, declared);
      } catch {
        return 'obligation not expressible in SMT-LIB';
      }

      return solver.adapter
        .decide(smtLib, budgetMs)
        .catch((): RefusalReason => 'solver failed');
    },
    dispose: async () => {
      const solver = await started;
      // Every obligation is decided by now, so a failed disposal changes no result.
      await solver?.adapter.dispose().catch(() => undefined);
    },
  };
}
