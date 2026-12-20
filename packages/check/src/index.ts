import type { Program } from '@nuenen/calculus';
import { decideObligations } from './decide.ts';
import { refuseInvalidOptions } from './options.ts';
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
  refuseInvalidOptions(options);

  const { workers = 0 } = options;

  // A caller's loadSolver is a function, which no Worker can receive, so such a check stays in this thread.
  if (workers === 0 || options.loadSolver !== undefined) {
    return decideObligations(program, options);
  }

  return decideInWorkers(program, options, workers);
}
