import type {
  Domain,
  Predicate,
  Statement,
  Verdict,
} from '../../calculus/src/index.ts';
import { evaluate, freeVariables } from '../../calculus/src/index.ts';
import type { Contract } from '../../contracts/src/index.ts';
import { normalize } from '../../contracts/src/index.ts';

export interface CheckOptions {
  /** How many samples to draw when the contract declares no domain. */
  readonly samples?: number;
  /** The seed, recorded in the generated file so the run can be repeated exactly. */
  readonly seed?: number;
}

/**
 * The state a contract's formula is evaluated at, with every free variable bound.
 *
 * A contract speaks about variables by name and a generator has no call to take arguments from, so the harness
 * enumerates the variables the formulas mention and binds each to a value from the domain. A variable the domain does
 * not cover makes the contract uncheckable rather than silently zero, which is why it is reported instead of defaulted.
 */
export interface HarnessResult {
  readonly verdict: Verdict;
  readonly checked: number;
  readonly violations: readonly Readonly<Record<string, bigint | boolean>>[];
}

/**
 * Enumerates a declared domain, or samples a seeded budget, and reports what it found.
 *
 * This is what a generated file calls. It is one small function rather than a template full of inlined predicates,
 * because a template is where a generator silently stops checking something.
 */
export function harness(
  value: Contract,
  statement: Statement,
  options: CheckOptions = {},
): HarnessResult {
  const set = normalize(
    value,
    statement,
    value.ensures ?? { kind: 'bool-lit', value: true },
  );
  const conditions = conditionsOf(value);

  if (set.domain !== undefined) {
    const states = enumerate(set.domain);

    return run(conditions, states, { kind: 'proved', by: 'enumeration' });
  }

  const names = [
    ...new Set(
      conditions.flatMap((condition) => [
        ...freeVariables(condition.predicate),
      ]),
    ),
  ].sort();
  const samples = options.samples ?? 200;
  const seed = options.seed ?? 1;
  const states = sample(names, samples, seed);

  return run(conditions, states, { kind: 'noCounterexample', samples, seed });
}

interface Condition {
  readonly name: 'requires' | 'ensures';
  readonly predicate: Predicate;
}

function conditionsOf(value: Contract): readonly Condition[] {
  const conditions: Condition[] = [];

  if (value.requires !== undefined) {
    conditions.push({ name: 'requires', predicate: value.requires });
  }

  if (value.ensures !== undefined) {
    conditions.push({ name: 'ensures', predicate: value.ensures });
  }

  return conditions;
}

function run(
  conditions: readonly Condition[],
  states: readonly Readonly<Record<string, bigint | boolean>>[],
  basis: Verdict,
): HarnessResult {
  const violations: Record<string, bigint | boolean>[] = [];

  for (const state of states) {
    for (const condition of conditions) {
      if (!evaluate(condition.predicate, state)) {
        violations.push({ ...state });
      }
    }
  }

  if (violations.length > 0) {
    return {
      verdict: {
        kind: 'refuted',
        counterexample: { state: violations[0] ?? {} },
      },
      checked: states.length,
      violations,
    };
  }

  return { verdict: basis, checked: states.length, violations };
}

function enumerate(
  domain: Readonly<Record<string, Domain>>,
): readonly Readonly<Record<string, bigint>>[] {
  const names = Object.keys(domain).sort();
  const out: Record<string, bigint>[] = [];

  const walk = (index: number, state: Record<string, bigint>): void => {
    const name = names[index];

    if (name === undefined) {
      out.push({ ...state });

      return;
    }

    const range = domain[name];

    if (range === undefined) {
      return;
    }

    for (let value = range.min; value <= range.max; value++) {
      state[name] = value;
      walk(index + 1, state);
    }
  };

  walk(0, {});

  return out;
}

function sample(
  names: readonly string[],
  count: number,
  seed: number,
): readonly Readonly<Record<string, bigint>>[] {
  const random = mulberry32(seed);
  const out: Record<string, bigint>[] = [];

  for (let index = 0; index < count; index++) {
    const state: Record<string, bigint> = {};

    for (const name of names) {
      state[name] = BigInt(Math.floor(random() * 2_000_000)) - 1_000_000n;
    }

    out.push(state);
  }

  return out;
}

// A deterministic PRNG, so a generated file's sampled run is reproducible from its recorded seed.
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;

    let mixed = state;

    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}
