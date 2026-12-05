import {
  evaluate,
  type GuardedCommand,
  type State,
  type Statement,
} from '@nuenen/calculus';

// Every state the statement can end in from `state`; none when it cannot run there, as for abort, an undefined value,
// a false assertion, a specification statement or a nested loop that passes the step bound.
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

// A nested loop runs at most this many steps; one that would run longer gives no state, so a report never waits on it.
const stepBound = 1000;

type Repetition = Extract<Statement, { readonly kind: 'repetition' }>;

// One run of the loop, taking the first open guard at each step. A loop, not recursion, so nested loops never stack
// their steps on the call stack.
function repeated(loop: Repetition, state: State): readonly State[] {
  let current = state;

  for (let steps = 0; ; steps += 1) {
    const open = openCommands(loop.commands, current);

    if (open === undefined) {
      return [];
    }

    const [first] = open;

    if (first === undefined) {
      return [current];
    }

    if (steps === stepBound) {
      return [];
    }

    const [next] = run(first.body, current);

    if (next === undefined) {
      return [];
    }

    current = next;
  }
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
