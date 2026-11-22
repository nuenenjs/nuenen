import type { CheckResult, Obligation } from '../../calculus/src/index.ts';
import { evaluate } from '../../calculus/src/index.ts';
export { evaluate };
import type { DecideOptions } from './decide.ts';
import { decide } from './decide.ts';

export type { DecideOptions } from './decide.ts';
export { decide } from './decide.ts';

export type { Executor, WorkChunk, WorkId } from './executor.ts';
export { chunk, merge, sequential, WORK } from './executor.ts';
export { execute, threaded } from './threaded.ts';

/**
 * Decides every obligation's formula. `check` is `decide` applied to a set, so the two cannot disagree: one answers
 * a formula, the other answers the formulas an obligation set carries.
 */
export function check(
  obligations: readonly Obligation[],
  options: DecideOptions = {},
): readonly CheckResult[] {
  return obligations.map((obligation) => ({
    obligation,
    verdict:
      obligation.origin.kind === 'loop-entry-uncomputed'
        ? {
            kind: 'refusal',
            code: 'uncomputedEntryState',
            reason:
              'a preceding loop leaves no computed entry state, so this loop has nothing to be checked against',
          }
        : decide(obligation.formula, options),
  }));
}

/**
 * True only when every obligation was PROVED. A `noCounterexample` is not a proof and an `unknown` is not a pass, so
 * neither can satisfy this: it is the one summary a caller cannot misread.
 */
export function allProved(results: readonly CheckResult[]): boolean {
  return results.every((result) => result.verdict.kind === 'proved');
}

export interface Summary {
  readonly proved: number;
  readonly refuted: number;
  readonly unknown: number;
  readonly noCounterexample: number;
  /** A count is a count: omitting refusals made a report with three of them look like a report with none. */
  readonly refusal: number;
}

/** Counts each verdict kind separately, so a report never collapses "not proved" into one number. */
export function summarize(results: readonly CheckResult[]): Summary {
  let proved = 0;
  let refuted = 0;
  let unknown = 0;
  let noCounterexample = 0;
  let refusal = 0;

  for (const { verdict } of results) {
    switch (verdict.kind) {
      case 'proved':
        proved++;
        break;
      case 'refuted':
        refuted++;
        break;
      case 'unknown':
        unknown++;
        break;
      case 'noCounterexample':
        noCounterexample++;
        break;
      case 'refusal':
        refusal++;
        break;
    }
  }

  return { proved, refuted, unknown, noCounterexample, refusal };
}
