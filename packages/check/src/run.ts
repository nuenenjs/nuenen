import { evaluate, type State, type Statement } from '@nuenen/calculus';

// shortcut: runs only an assignment; give it the other statement forms when a report needs them.
export function run(statement: Statement, state: State): State | undefined {
  if (statement.kind !== 'assign') {
    return undefined;
  }

  const values = statement.assignments.map(
    ([target, value]) => [target, evaluate(value, state)] as const,
  );

  return values.every(hasValue)
    ? { ...state, ...Object.fromEntries(values) }
    : undefined;
}

function hasValue(
  named: readonly [string, bigint | boolean | undefined],
): named is readonly [string, bigint | boolean] {
  return named[1] !== undefined;
}
