import {
  evaluate,
  type GuardedCommand,
  type State,
  type Statement,
} from '@nuenen/calculus';

// Every state the statement can end in from `state`; none when it cannot run there, as for abort, an undefined value,
// a false assertion, a specification statement or a nested loop that ends in no state within the step bound.
export function run(statement: Statement, state: State): readonly State[] {
  switch (statement.kind) {
    case 'skip': {
      return [state];
    }
    case 'assertion': {
      return evaluate(statement.predicate, state) === true ? [state] : [];
    }
    case 'compose': {
      return statement.statements.reduce<readonly State[]>(
        (reached, next) => reached.flatMap((each) => run(next, each)),
        [state],
      );
    }
    case 'alternative': {
      return (openCommands(statement.commands, state) ?? []).flatMap(
        ({ body }) => run(body, state),
      );
    }
    case 'repetition': {
      return repeated(statement, state);
    }
    case 'local': {
      const { declarations } = statement;
      const declared = Object.entries(declarations).map(
        ([name, { value }]) => [name, evaluate(value, state)] as const,
      );

      if (!declared.every(hasValue)) {
        return [];
      }

      return run(statement.body, {
        ...state,
        ...Object.fromEntries(declared),
      }).map((inner) => withScopeClosed(inner, state, declarations));
    }
    case 'assign': {
      const values = statement.assignments.map(
        ([target, value]) => [target, evaluate(value, state)] as const,
      );

      return values.every(hasValue)
        ? [{ ...state, ...Object.fromEntries(values) }]
        : [];
    }
    case 'abort':
    case 'specification': {
      return [];
    }
  }
}

// The commands whose guard holds in `state`, or none at all when a guard is undefined there.
function openCommands(
  commands: readonly GuardedCommand[],
  state: State,
): readonly GuardedCommand[] | undefined {
  const guards = commands.map(({ guard }) => evaluate(guard, state));

  return guards.every((value) => typeof value === 'boolean')
    ? commands.filter((_, index) => guards[index] === true)
    : undefined;
}

// A nested loop visits at most this many states, so a report never waits on it; the states it ended in by then are kept.
const stepBound = 1000;

type Repetition = Extract<Statement, { readonly kind: 'repetition' }>;

// Every state the loop can end in, following every open guard from each state it reaches, breadth first. Each state is
// visited once, so a path that returns to a visited state ends there with no state of its own. A loop, not recursion,
// so nested loops never stack their steps on the call stack.
function repeated(loop: Repetition, state: State): readonly State[] {
  const reached: State[] = [state];
  const seen = new Set([keyOf(state)]);
  const ended: State[] = [];

  for (
    let visited = 0;
    visited < reached.length && visited < stepBound;
    visited += 1
  ) {
    const current = reached[visited];

    // Stryker disable next-line BlockStatement: the loop condition keeps visited below reached.length, so current is never undefined here
    if (current === undefined) {
      break;
    }

    const open = openCommands(loop.commands, current);

    if (open === undefined) {
      continue;
    }

    if (open.length === 0) {
      ended.push(current);
      continue;
    }

    open
      .flatMap(({ body }) => run(body, current))
      .forEach((next) => {
        const key = keyOf(next);

        if (!seen.has(key)) {
          seen.add(key);
          reached.push(next);
        }
      });
  }

  return ended;
}

function keyOf(state: State): string {
  return Object.entries(state)
    .map(([name, value]) => `${name}=${String(value)}`)
    .sort()
    .join(',');
}

// The state after a local block: its declared names dropped, and the outer value back for each name it shadowed.
function withScopeClosed(
  inner: State,
  outer: State,
  declarations: Readonly<Record<string, unknown>>,
): State {
  const isDeclared = ([name]: readonly [string, unknown]) =>
    Object.hasOwn(declarations, name);

  return {
    ...Object.fromEntries(
      Object.entries(inner).filter((named) => !isDeclared(named)),
    ),
    ...Object.fromEntries(Object.entries(outer).filter(isDeclared)),
  };
}

function hasValue(
  named: readonly [string, bigint | boolean | undefined],
): named is readonly [string, bigint | boolean] {
  return named[1] !== undefined;
}
