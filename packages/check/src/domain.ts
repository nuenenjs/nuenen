import { evaluate, type Expression } from '@nuenen/calculus';

export type DomainEntry =
  | { readonly min: bigint; readonly max: bigint }
  | 'boolean';

type State = Readonly<Record<string, bigint | boolean>>;

export function hasEntry(
  named: readonly [string, DomainEntry | undefined],
): named is readonly [string, DomainEntry] {
  return named[1] !== undefined;
}

export function isEmptyEntry(entry: DomainEntry): boolean {
  // Stryker disable next-line StringLiteral: for 'boolean' the comparison reads undefined > undefined, which is false as well
  return entry !== 'boolean' && entry.min > entry.max;
}

function* entryValues(entry: DomainEntry): Generator<bigint | boolean> {
  if (entry === 'boolean') {
    yield false;
    yield true;

    return;
  }

  for (let value = entry.min; value <= entry.max; value += 1n) {
    yield value;
  }
}

// Generators, not arrays: a domain's states are its entries' product and may not fit in memory.
function* statesOver(
  entries: readonly (readonly [string, DomainEntry])[],
  state: State = {},
): Generator<State> {
  const [first, ...rest] = entries;

  if (first === undefined) {
    yield state;

    return;
  }

  const [name, entry] = first;

  for (const value of entryValues(entry)) {
    yield* statesOver(rest, { ...state, [name]: value });
  }
}

export type Verdict =
  | 'holds'
  | 'undefined in a checked state'
  | { readonly counterexample: State };

// A state where the predicate is false refutes it even when it is undefined in another state.
export function decideOverDomain(
  predicate: Expression,
  entries: readonly (readonly [string, DomainEntry])[],
): Verdict {
  let undefinedSomewhere = false;

  for (const state of statesOver(entries)) {
    const value = evaluate(predicate, state);

    if (value === false) {
      return { counterexample: state };
    }

    undefinedSomewhere ||= value !== true;
  }

  return undefinedSomewhere ? 'undefined in a checked state' : 'holds';
}
