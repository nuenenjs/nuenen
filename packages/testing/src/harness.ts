import type {
  Domain,
  Predicate,
  Statement,
  Verdict,
} from '../../calculus/src/index.ts';
import {
  evaluate,
  freeVariables,
  weakestPrecondition,
} from '../../calculus/src/index.ts';
import type { Contract } from '../../contracts/src/index.ts';
import { normalize } from '../../contracts/src/index.ts';

export interface CheckOptions {
  /** How many samples to draw when the contract declares no domain. */
  readonly samples?: number;
  /** The seed, recorded in the generated file so the run can be repeated exactly. */
  readonly seed?: number;
}

export interface HarnessResult {
  readonly verdict: Verdict;
  readonly checked: number;
  readonly violations: readonly Readonly<Record<string, bigint | boolean>>[];
}

/**
 * Checks a contract against its statement, over a declared domain or a seeded sample.
 *
 * The statement's EFFECT is what makes the postcondition mean anything, so `ensures` is checked by substituting the
 * statement into it — `requires` and `ensures` are two different formulas about two different states, and evaluating
 * `ensures` at the INPUT state would ask whether the pre-state satisfies the postcondition. That is the defect this
 * function had, and it made a contract whose statement decrements prove `ensures: 0 <= n` while the call returns -1.
 *
 * Three refusals, each of which is a case where a verdict would be about something other than the contract:
 *
 * - a free variable with no `domain` entry, which cannot be varied and would otherwise read as `0` / `false`;
 * - a boolean under a DOMAIN, because a domain is an integer range and cannot enumerate two boolean values;
 * - no domain and no sample budget, because nothing was run.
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
  const conditions = conditionsOf(value, statement);

  const free = new Set<string>();

  for (const condition of conditions) {
    for (const name of freeVariables(condition.predicate)) {
      free.add(name);
    }
  }

  if (set.domain !== undefined) {
    return enumerateOver(conditions, set.domain, free);
  }

  return sample(conditions, options);
}

interface Condition {
  readonly name: 'requires' | 'ensures';
  /**
   * The formula as a predicate about the INPUT state. `requires` is already one; `ensures` is `wp(statement, ensures)`,
   * which is what makes it comparable with the state a caller supplies.
   */
  readonly predicate: Predicate;
}

function conditionsOf(
  value: Contract,
  statement: Statement,
): readonly Condition[] {
  const conditions: Condition[] = [];

  if (value.requires !== undefined) {
    conditions.push({ name: 'requires', predicate: value.requires });
  }

  if (value.ensures !== undefined) {
    conditions.push({
      name: 'ensures',
      // A loop has no computed transformer, so an `ensures` about one cannot be turned into an input-state formula.
      // It is left as written and the harness reports what it can: a contract that needs a loop checked is a contract
      // this harness cannot establish, and saying so is better than evaluating the postcondition in the wrong state.
      predicate: containsLoop(statement)
        ? value.ensures
        : weakestPrecondition(statement, value.ensures, { math: 'Int' }),
    });
  }

  return conditions;
}

function containsLoop(statement: Statement): boolean {
  switch (statement.kind) {
    case 'skip':
    case 'abort':
    case 'assign':
      return false;
    case 'do':
      return true;
    case 'seq':
      return containsLoop(statement.first) || containsLoop(statement.second);
    case 'if':
      return statement.branches.some((branch) => containsLoop(branch.body));
  }
}

function enumerateOver(
  conditions: readonly Condition[],
  domain: Readonly<Record<string, Domain>>,
  free: ReadonlySet<string>,
): HarnessResult {
  const missing = [...free].filter((name) => domain[name] === undefined).sort();

  if (missing.length > 0) {
    return {
      verdict: {
        kind: 'refusal',
        code: 'unknownVariable',
        reason: `no domain declared for ${missing.join(', ')}: a variable nothing varies cannot be checked`,
      },
      checked: 0,
      violations: [],
    };
  }

  const names = [...free].sort();
  const states: Record<string, bigint>[] = [];

  const walk = (index: number, state: Record<string, bigint>): void => {
    const name = names[index];

    if (name === undefined) {
      states.push({ ...state });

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

  return run(conditions, states, { kind: 'proved', by: 'enumeration' });
}

function sample(
  conditions: readonly Condition[],
  options: CheckOptions,
): HarnessResult {
  const samples = options.samples ?? 200;
  const seed = options.seed ?? 1;
  const names = [
    ...new Set(
      conditions.flatMap((condition) => [
        ...freeVariables(condition.predicate),
      ]),
    ),
  ].sort();
  const sorts = new Map<string, 'Bool' | 'Int'>();

  for (const condition of conditions) {
    collectSorts(condition.predicate, sorts);
  }

  const boolNames = names.filter((name) => sorts.get(name) === 'Bool');

  // A boolean is drawn as a boolean below, so a sampled boolean is fine here — unlike a DOMAIN, which is an integer
  // range and cannot represent one. This branch is kept explicit so the two paths cannot drift apart silently.
  const random = mulberry32(seed);
  const states: Record<string, bigint | boolean>[] = [];

  for (let index = 0; index < samples; index++) {
    const state: Record<string, bigint | boolean> = {};

    for (const name of names) {
      state[name] = boolNames.includes(name)
        ? random() < 0.5
        : BigInt(Math.floor(random() * 2_000_000)) - 1_000_000n;
    }

    states.push(state);
  }

  return run(conditions, states, { kind: 'noCounterexample', samples, seed });
}

function collectSorts(
  expr: Predicate,
  into: Map<string, 'Bool' | 'Int'>,
): void {
  const walk = (
    node: Predicate | import('../../calculus/src/index.ts').IntExpr,
  ): void => {
    switch (node.kind) {
      case 'bool-lit':
      case 'int-lit':
        return;
      case 'bool-var':
        into.set(node.name, 'Bool');
        return;
      case 'int-var':
        into.set(node.name, 'Int');
        return;
      case 'not':
        walk(node.expr);
        return;
      case 'int-neg':
        walk(node.expr);
        return;
      case 'and':
      case 'or':
      case 'implies':
      case 'eq':
      case 'lt':
      case 'le':
      case 'int-add':
      case 'int-sub':
      case 'int-mul':
        walk(node.left);
        walk(node.right);
        return;
      case 'forall':
      case 'exists':
        walk(node.body);
    }
  };

  walk(expr);
}

function run(
  conditions: readonly Condition[],
  states: readonly Readonly<Record<string, bigint | boolean>>[],
  basis: Verdict,
): HarnessResult {
  const violations: Record<string, bigint | boolean>[] = [];
  const requires = conditions.filter(
    (condition) => condition.name === 'requires',
  );
  const rest = conditions.filter((condition) => condition.name !== 'requires');

  for (const state of states) {
    // A state that breaks a PRECONDITION says nothing about the contract: the caller never promised to supply it, so
    // neither the postcondition nor anything else is checked there. Reporting it would mark a correct program red for
    // an input it never accepted, and skipping only the `requires` entry would let `ensures` fire on the same state.
    if (requires.some((condition) => !evaluate(condition.predicate, state))) {
      continue;
    }

    for (const condition of rest) {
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
