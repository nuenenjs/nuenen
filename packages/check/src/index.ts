import type { Program } from '@nuenen/calculus';
import { decideObligations } from './decide.ts';
import type { CheckOptions, ObligationResult } from './results.ts';
import { decideInWorkers } from './workers.ts';

export type {
  CheckOptions,
  ObligationResult,
  Premise,
  RefusalReason,
  State,
} from './results.ts';

export async function check(
  program: Program,
  options: CheckOptions = {},
): Promise<readonly ObligationResult[]> {
  const { workers = 0 } = options;

  if (!Number.isSafeInteger(workers) || workers < 0) {
    throw new RangeError(
      `check: workers must be a whole number of zero or more, got ${String(workers)}`,
    );
  }

  // A caller's loadSolver is a function, which no Worker can receive, so such a check stays in this thread.
  if (workers === 0 || options.loadSolver !== undefined) {
    return decideObligations(program, options);
  }

  return decideInWorkers(program, options, workers);
}
