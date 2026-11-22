import type {
  BoolExpr,
  Counterexample,
  Domain,
  IntExpr,
  Predicate,
  VarDecl,
  Verdict,
} from '../../calculus/src/index.ts';
import { freeVariables } from '../../calculus/src/index.ts';

export interface DecideOptions {
  readonly domain?: Readonly<Record<string, Domain>>;
  readonly samples?: number;
  readonly seed?: number;
}

export interface Refusal {
  readonly kind: 'refusal';
  readonly code:
    | 'noSamplerInstalled'
    | 'unboundedQuantifier'
    | 'domainTooLarge'
    | 'unknownVariable';
  readonly reason: string;
}

const MAX_ENUMERATION = 1_000_000;

export function decide(
  formula: Predicate,
  options: DecideOptions = {},
): Verdict {
  const free = freeVariables(formula);

  if (free.size === 0) {
    return evaluateClosed(formula);
  }

  const { domain, samples, seed } = options;

  if (domain !== undefined) {
    return enumerate(formula, domain, free);
  }

  if (samples !== undefined && seed !== undefined) {
    return sample(formula, samples, seed, free);
  }

  return {
    kind: 'unknown',
    reason: 'noSamplerInstalled: declare a domain, or pass samples and seed',
  };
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
      kind: 'unknown',
      reason: `noSamplerInstalled: no domain for ${missing.join(', ')}`,
    };
  }

  const sizes = names.map((name) => {
    const range = domain[name];

    return range === undefined ? 1n : sizeOf(range);
  });
  const total = sizes.reduce<bigint>((left, right) => left * right, 1n);

  if (total > BigInt(MAX_ENUMERATION)) {
    return {
      kind: 'unknown',
      reason: `domainTooLarge: ${String(total)} states exceeds ${String(MAX_ENUMERATION)}`,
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

function sample(
  formula: Predicate,
  samples: number,
  seed: number,
  free: ReadonlySet<string>,
): Verdict {
  const names = sortedNames(free);
  const random = mulberry32(seed);

  for (let index = 0; index < samples; index++) {
    const state: Record<string, bigint | boolean> = {};

    for (const name of names) {
      state[name] = BigInt(Math.floor(random() * 2_000_000)) - 1_000_000n;
    }

    if (!evaluate(formula, state)) {
      return { kind: 'refuted', counterexample: { state } };
    }
  }

  return { kind: 'noCounterexample', samples, seed };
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

export function evaluate(
  formula: Predicate,
  state: Readonly<Record<string, bigint | boolean>>,
): boolean {
  return evalBool(formula, state);
}

function evalBool(
  expr: BoolExpr,
  state: Readonly<Record<string, bigint | boolean>>,
): boolean {
  switch (expr.kind) {
    case 'bool-lit':
      return expr.value;
    case 'bool-var': {
      const value = state[expr.name];

      return typeof value === 'boolean' ? value : false;
    }
    case 'not':
      return !evalBool(expr.expr, state);
    case 'and':
      return evalBool(expr.left, state) && evalBool(expr.right, state);
    case 'or':
      return evalBool(expr.left, state) || evalBool(expr.right, state);
    case 'implies':
      return !evalBool(expr.left, state) || evalBool(expr.right, state);
    case 'eq':
      return evalInt(expr.left, state) === evalInt(expr.right, state);
    case 'lt':
      return evalInt(expr.left, state) < evalInt(expr.right, state);
    case 'le':
      return evalInt(expr.left, state) <= evalInt(expr.right, state);
    case 'forall':
      return binders(expr.binders).every((value) =>
        evalBool(expr.body, { ...state, ...value }),
      );
    case 'exists':
      return binders(expr.binders).some((value) =>
        evalBool(expr.body, { ...state, ...value }),
      );
  }
}

function binders(
  declarations: readonly VarDecl[],
): readonly Readonly<Record<string, bigint>>[] {
  return declarations.reduce<readonly Readonly<Record<string, bigint>>[]>(
    (states, declaration) =>
      states.flatMap((current) =>
        [-1n, 0n, 1n].map((value) => ({
          ...current,
          [declaration.name]: value,
        })),
      ),
    [{}],
  );
}

function evalInt(
  expr: IntExpr,
  state: Readonly<Record<string, bigint | boolean>>,
): bigint {
  switch (expr.kind) {
    case 'int-lit':
      return expr.value;
    case 'int-var': {
      const value = state[expr.name];

      return typeof value === 'bigint' ? value : 0n;
    }
    case 'int-neg':
      return -evalInt(expr.expr, state);
    case 'int-add':
      return evalInt(expr.left, state) + evalInt(expr.right, state);
    case 'int-sub':
      return evalInt(expr.left, state) - evalInt(expr.right, state);
    case 'int-mul':
      return evalInt(expr.left, state) * evalInt(expr.right, state);
  }
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}
