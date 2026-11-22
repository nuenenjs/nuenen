import type {
  BoolExpr,
  Counterexample,
  Domain,
  IntExpr,
  Predicate,
  Verdict,
} from '../../calculus/src/index.ts';
import { evaluate, freeVariables } from '../../calculus/src/index.ts';

export interface DecideOptions {
  readonly domain?: Readonly<Record<string, Domain>>;
  readonly samples?: number;
  readonly seed?: number;
}

const MAX_ENUMERATION = 1_000_000;

export function decide(
  formula: Predicate,
  options: DecideOptions = {},
): Verdict {
  // A quantifier's binder set is declared nowhere in this API, so its truth cannot be decided here. Evaluating it
  // over an invented binder domain and reporting `proved by rule` is a false proof: `forall i. i <= 2` would be
  // reported proved while `i = 3` refutes it over the integers. Refuse instead of laundering a sample into a rule.
  const unbounded = firstQuantifier(formula);

  if (unbounded !== undefined) {
    return {
      kind: 'refusal',
      code: 'unboundedQuantifier',
      reason: `the binder set of \`${unbounded}\` is not declared: enumerate it explicitly or pass a domain`,
    };
  }

  const free = freeVariables(formula);

  if (free.size === 0) {
    return evaluateClosed(formula);
  }

  const { domain, samples, seed } = options;

  if (domain !== undefined) {
    return enumerate(formula, domain, free);
  }

  if (samples !== undefined && seed !== undefined) {
    return sample(formula, samples, seed);
  }

  return {
    kind: 'refusal',
    code: 'noSamplerInstalled',
    reason: 'declare a domain, or pass samples and seed',
  };
}

function firstQuantifier(expr: BoolExpr | IntExpr): string | undefined {
  switch (expr.kind) {
    case 'forall':
    case 'exists':
      return expr.binders.map((binder) => binder.name).join(', ');
    case 'bool-lit':
    case 'bool-var':
    case 'int-lit':
    case 'int-var':
      return undefined;
    case 'not':
      return firstQuantifier(expr.expr);
    case 'and':
    case 'or':
    case 'implies':
    case 'eq':
    case 'lt':
    case 'le':
      return firstQuantifier(expr.left) ?? firstQuantifier(expr.right);
    case 'int-neg':
      return firstQuantifier(expr.expr);
    case 'int-add':
    case 'int-sub':
    case 'int-mul':
      return firstQuantifier(expr.left) ?? firstQuantifier(expr.right);
  }
}

function evaluateClosed(formula: Predicate): Verdict {
  const empty: Readonly<Record<string, bigint | boolean>> = {};

  return evaluate(formula, empty)
    ? { kind: 'proved', by: 'rule' }
    : { kind: 'refuted', counterexample: { state: empty } };
}

function enumerate(
  formula: Predicate,
  domain: Readonly<Record<string, Domain>>,
  free: ReadonlySet<string>,
): Verdict {
  const names = sortedNames(free);
  const missing = names.filter((name) => domain[name] === undefined);

  if (missing.length > 0) {
    return {
      kind: 'refusal',
      code: 'unknownVariable',
      reason: `no domain declared for ${missing.join(', ')}`,
    };
  }

  const sizes = names.map((name) => {
    const range = domain[name];

    return range === undefined ? 1n : sizeOf(range);
  });

  // An empty range proves nothing: `x < 0` over `x in [5, 1]` visits no state, so `every` holds vacuously and the
  // formula would be reported proved. A caller who swapped the bounds made a modelling error, not a proof.
  if (sizes.some((size) => size === 0n)) {
    const empty = names.filter((name) => {
      const range = domain[name];

      return range !== undefined && sizeOf(range) === 0n;
    });

    return {
      kind: 'refusal',
      code: 'emptyDomain',
      reason: `empty range for ${empty.join(', ')}: min exceeds max`,
    };
  }

  const total = sizes.reduce<bigint>((left, right) => left * right, 1n);

  if (total > BigInt(MAX_ENUMERATION)) {
    return {
      kind: 'refusal',
      code: 'domainTooLarge',
      reason: `the domain holds ${String(total)} states, over the ${String(MAX_ENUMERATION)} budget`,
    };
  }

  const sorts = sortsOf(formula);

  // A boolean variable cannot be enumerated as an integer. `b` declared over `0..1` would visit `0n` and `1n`, and
  // `evalBool` coerces both to `false`, so `not b` was reported proved from two states that both gave `false`.
  const boolNames = names.filter((name) => sorts.get(name) === 'Bool');

  if (boolNames.length > 0) {
    return {
      kind: 'refusal',
      code: 'unknownVariable',
      reason: `a domain is an integer range, so it cannot enumerate the boolean ${boolNames.join(', ')}: pass samples and seed`,
    };
  }

  // A counterexample is a state where the formula is FALSE. Inverting this counts the states a formula holds as
  // violations, so a formula true everywhere is reported as refuted.
  let found = 0;
  let minimum: Counterexample | undefined;

  forEachState(names, domain, (state) => {
    if (!evaluate(formula, state)) {
      found++;

      if (minimum === undefined || lessThan(state, minimum.state, names)) {
        minimum = { state };
      }
    }
  });

  return found === 0
    ? { kind: 'proved', by: 'enumeration' }
    : { kind: 'refuted', counterexample: minimumState(minimum) };
}

function minimumState(found: Counterexample | undefined): Counterexample {
  return found ?? { state: {} };
}

function sample(formula: Predicate, samples: number, seed: number): Verdict {
  // A budget of zero visits no state, so `noCounterexample` would be a claim about a run that never happened.
  if (samples <= 0) {
    return {
      kind: 'refusal',
      code: 'noSamplerInstalled',
      reason: `samples must be positive, got ${String(samples)}: nothing was run`,
    };
  }

  const free = freeVariables(formula);
  const names = sortedNames(free);
  const sorts = sortsOf(formula);
  const random = mulberry32(seed);

  for (let index = 0; index < samples; index++) {
    const state: Record<string, bigint | boolean> = {};

    for (const name of names) {
      // A boolean variable drawn as a bigint is coerced to `false` forever by `evalBool`, so a refutable formula
      // would sample as if it held and a `true` state would be unreachable.
      state[name] =
        sorts.get(name) === 'Bool'
          ? random() < 0.5
          : BigInt(Math.floor(random() * 2_000_000)) - 1_000_000n;
    }

    if (!evaluate(formula, state)) {
      return { kind: 'refuted', counterexample: { state } };
    }
  }

  return { kind: 'noCounterexample', samples, seed };
}

function sortsOf(
  expr: BoolExpr | IntExpr,
): ReadonlyMap<string, 'Bool' | 'Int'> {
  const sorts = new Map<string, 'Bool' | 'Int'>();

  const walk = (node: BoolExpr | IntExpr): void => {
    switch (node.kind) {
      case 'bool-lit':
      case 'int-lit':
        return;
      case 'bool-var':
        sorts.set(node.name, 'Bool');
        return;
      case 'int-var':
        sorts.set(node.name, 'Int');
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
        return;
    }
  };

  walk(expr);

  return sorts;
}

function sizeOf(domain: Domain): bigint {
  const span = domain.max - domain.min + 1n;

  return span > 0n ? span : 0n;
}

function sortedNames(free: ReadonlySet<string>): readonly string[] {
  return [...free].sort((left, right) =>
    left < right ? -1 : left > right ? 1 : 0,
  );
}

function forEachState(
  names: readonly string[],
  domain: Readonly<Record<string, Domain>>,
  visit: (state: Readonly<Record<string, bigint>>) => void,
): void {
  const walk = (index: number, state: Record<string, bigint>): void => {
    if (index === names.length) {
      // A COPY: `state` is one mutable object reused across the whole walk, so a caller that stores it would find
      // every stored "witness" aliased to the last state visited, and a minimum over them would compare a state
      // with itself.
      visit({ ...state });

      return;
    }

    const name = names[index];
    const range = name === undefined ? undefined : domain[name];

    if (name === undefined || range === undefined) {
      return;
    }

    for (let value = range.min; value <= range.max; value++) {
      state[name] = value;
      walk(index + 1, state);
    }
  };

  walk(0, {});
}

function lessThan(
  left: Readonly<Record<string, bigint | boolean>>,
  right: Readonly<Record<string, bigint | boolean>>,
  order: readonly string[],
): boolean {
  for (const name of order) {
    const a = left[name];
    const b = right[name];

    if (a === b) {
      continue;
    }

    return numeric(a) < numeric(b);
  }

  return false;
}

function numeric(value: bigint | boolean | undefined): bigint {
  return typeof value === 'bigint' ? value : 0n;
}

// A deterministic PRNG, so a sampled verdict is reproducible from its recorded seed.
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;

    let mixed = state;

    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}
