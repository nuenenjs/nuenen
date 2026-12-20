import type { CheckOptions } from './results.ts';

// The largest budget z3's timeout and the watchdog's timer, set at the budget plus 1000 ms, both accept.
const maxBudgetMs = 2_147_482_647;

// fast-check reads a seed as a 32-bit integer, so a seed outside that range would be reported as another one.
const minSeed = -(2 ** 31);
const maxSeed = 2 ** 31 - 1;

// A numeric option that is not a whole number from min to max, inclusive, throws a RangeError naming the option.
function refuseOutOfRange(
  name: string,
  value: number | undefined,
  min: number,
  max: number,
  allowed: string,
): void {
  if (
    value !== undefined &&
    !(Number.isSafeInteger(value) && value >= min && value <= max)
  ) {
    throw new RangeError(
      `check: ${name} must be ${allowed}, got ${String(value)}`,
    );
  }
}

// Throws, before anything is decided, for a numeric option outside its range, an unknown correctness, a domain entry
// that is not 'boolean' or two bigint bounds, a domain together with samples, and a seed without samples.
export function refuseInvalidOptions({
  correctness,
  domain,
  samples,
  seed,
  budgetMs,
  workers,
}: CheckOptions): void {
  refuseOutOfRange(
    'budgetMs',
    budgetMs,
    0,
    maxBudgetMs,
    `0 (no time limit) or a whole number from 1 to ${String(maxBudgetMs)}`,
  );
  refuseOutOfRange(
    'workers',
    workers,
    0,
    Number.MAX_SAFE_INTEGER,
    'a whole number of zero or more',
  );
  refuseOutOfRange(
    'samples',
    samples,
    1,
    Number.MAX_SAFE_INTEGER,
    'a whole number of 1 or more',
  );
  refuseOutOfRange(
    'seed',
    seed,
    minSeed,
    maxSeed,
    `a whole number from ${String(minSeed)} to ${String(maxSeed)}`,
  );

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
