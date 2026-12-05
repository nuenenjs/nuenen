import { obligations, type Program } from '@nuenen/calculus';
import type { CheckOptions, ObligationResult } from './results.ts';
import { resultFrom } from './transfer.ts';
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
    names.flatMap((_, position) =>
      position % count === share ? [position] : [],
    ),
  );
  const answers = await Promise.all(
    shares.map(async (positions) =>
      resultsFrom(
        await answerFromWorker({ program, options, positions }),
        positions,
      ),
    ),
  );
  const byPosition = new Map(answers.flat());

  return names.map((name, position) =>
    resultFrom(byPosition.get(position), name),
  );
}

function resultsFrom(
  reply: unknown,
  positions: readonly number[],
): readonly (readonly [number, unknown])[] {
  const failure: unknown =
    typeof reply === 'object' && reply !== null && 'failure' in reply
      ? reply.failure
      : undefined;

  if (typeof failure === 'string') {
    throw new Error(`a Worker could not decide its obligations: ${failure}`);
  }

  const results: unknown =
    typeof reply === 'object' && reply !== null && 'results' in reply
      ? reply.results
      : undefined;

  if (!Array.isArray(results) || results.length !== positions.length) {
    throw new Error('a Worker answered with the wrong number of results');
  }

  return positions.map((position, index): readonly [number, unknown] => [
    position,
    results[index],
  ]);
}
