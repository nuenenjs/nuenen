import { obligations, type Program } from '@nuenen/calculus';
import type { CheckOptions, ObligationResult } from './results.ts';
import { resultsFrom } from './transfer.ts';
import { answerFromWorker } from './worker-channel.ts';

// Deals the obligations' positions round robin to at most `workers` Workers and puts each answer back at its
// position, so the results come in the order of the obligations whichever Worker finishes first.
export async function decideInWorkers(
  { variables, precondition, body, postcondition }: Program,
  options: Omit<CheckOptions, 'loadSolver'>,
  workers: number,
): Promise<readonly ObligationResult[]> {
  const program = { variables, precondition, body, postcondition };
  const names = obligations(program, options.correctness).map(
    ({ name }) => name,
  );
  const count = Math.min(workers, names.length);
  const shares = Array.from({ length: count }, (_, share) =>
    names.flatMap((name, position) =>
      position % count === share ? [{ name, position }] : [],
    ),
  );
  const answers = await Promise.all(
    shares.map(async (share) =>
      resultsFrom(
        await answerFromWorker({
          program,
          options,
          positions: share.map(({ position }) => position),
        }),
        share,
      ),
    ),
  );

  return answers
    .flat()
    .sort((one, other) => one.position - other.position)
    .map(({ result }) => result);
}
