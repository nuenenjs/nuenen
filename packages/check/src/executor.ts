import type { CheckResult, Obligation } from '../../calculus/src/index.ts';
import type { DecideOptions } from './decide.ts';
import { decide } from './decide.ts';

/**
 * One unit of work that can cross a thread boundary.
 *
 * It is a NAME plus plain data, never a function: structured cloning refuses a closure, so a chunk carrying one could
 * not be dispatched at all. The registry in {@link WORK} is what a child process resolves the name against, which is
 * also why adding work means adding a registry entry rather than passing a callback.
 */
export interface WorkChunk {
  readonly work: WorkId;
  readonly obligation: Obligation;
}

/** The work a chunk names. A closed union, so a chunk naming work nothing implements fails to typecheck. */
export type WorkId = 'decide';

/**
 * The registry a child resolves a chunk against. A `WorkChunk` carries only the name, because a function cannot be
 * cloned across a `Worker` boundary in either runtime — measured, not assumed.
 */
export const WORK = {
  decide: (obligation: Obligation, options: DecideOptions): CheckResult => ({
    obligation,
    verdict: decide(obligation.formula, options),
  }),
} as const satisfies Record<WorkId, unknown>;

/**
 * The seam. A sequential executor is the default and is what every other function in this package already is; a
 * threaded executor is an OPTIMISATION that must be indistinguishable from it.
 *
 * The seam exists so that indistinguishability is a testable property rather than a claim: `equivalence.test.ts` checks
 * the same obligation set through both and compares the rendered verdicts.
 */
export interface Executor {
  readonly name: string;
  run(
    chunks: readonly WorkChunk[],
    options: DecideOptions,
  ): Promise<readonly CheckResult[]>;
}

/** Runs every chunk in order, in this thread. The reference implementation. */
export const sequential: Executor = {
  name: 'sequential',
  run(chunks, options) {
    return Promise.resolve(
      chunks.map((chunk) => WORK[chunk.work](chunk.obligation, options)),
    );
  },
};

/**
 * Splits obligations into chunks. The order is the obligation order, so a result carries the index it came from and
 * the merge is by INDEX rather than by completion: a merge by completion reports whichever worker finished first, which
 * is how parallel checking would silently change which counterexample is reported.
 */
export function chunk(
  obligations: readonly Obligation[],
): readonly WorkChunk[] {
  return obligations.map((obligation) => ({ work: 'decide', obligation }));
}

/**
 * Merges chunks' results back into obligation order. Each result keeps its own obligation, so the merge cannot reorder
 * a report even if the worker completed out of order.
 */
export function merge(
  chunks: readonly WorkChunk[],
  results: readonly CheckResult[],
): readonly CheckResult[] {
  const byId = new Map(results.map((result) => [result.obligation.id, result]));

  return chunks.flatMap((entry) => {
    const found = byId.get(entry.obligation.id);

    return found === undefined ? [] : [found];
  });
}
