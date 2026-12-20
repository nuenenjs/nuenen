import type { CheckOptions } from './results.ts';

// The largest budget z3's timeout and the watchdog's timer, set at the budget plus 1000 ms, both accept.
const maxBudgetMs = 2_147_482_647;

// Throws for options that `check` would otherwise read by a silent precedence or not at all.
export function refuseInvalidOptions({
  correctness,
  domain,
  samples,
  seed,
  budgetMs,
  workers,
}: CheckOptions): void {
  if (
    budgetMs !== undefined &&
    !(Number.isInteger(budgetMs) && budgetMs >= 0 && budgetMs <= maxBudgetMs)
  ) {
    throw new RangeError(
      `check: budgetMs must be 0 (no time limit) or a whole number from 1 to ${String(maxBudgetMs)}, got ${String(budgetMs)}`,
    );
  }

  if (
    workers !== undefined &&
    !(Number.isSafeInteger(workers) && workers >= 0)
  ) {
    throw new RangeError(
      `check: workers must be a whole number of zero or more, got ${String(workers)}`,
    );
  }

  // A caller without TypeScript can pass any value, so the known ones are read as unknown.
  const knownCorrectness: readonly unknown[] = [undefined, 'total', 'partial'];

  if (!knownCorrectness.includes(correctness)) {
    throw new TypeError(
      `check: correctness must be 'total' or 'partial', got ${String(correctness)}`,
    );
  }

  if (domain !== undefined && samples !== undefined) {
    throw new TypeError(
      'check: domain and samples each choose a decider; give one of them',
    );
  }

  if (seed !== undefined && samples === undefined) {
    throw new TypeError(
      'check: seed is read only with samples; give samples too',
    );
  }
}
