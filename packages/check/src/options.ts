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

  if (domain !== undefined) {
    refuseInvalidDomain(domain);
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

// A caller without TypeScript can pass any entry, and one without two bigint bounds would enumerate no state.
function refuseInvalidDomain(domain: unknown): void {
  if (typeof domain !== 'object' || domain === null) {
    throw new TypeError(
      `check: domain must be an object of entries, got ${String(domain)}`,
    );
  }

  Object.entries(domain).forEach(([name, entry]: [string, unknown]) => {
    const isRange =
      typeof entry === 'object' &&
      entry !== null &&
      typeof Reflect.get(entry, 'min') === 'bigint' &&
      typeof Reflect.get(entry, 'max') === 'bigint';

    if (entry !== 'boolean' && !isRange) {
      throw new TypeError(
        `check: domain entry ${name} must be 'boolean' or { min, max } with two bigints`,
      );
    }
  });
}
