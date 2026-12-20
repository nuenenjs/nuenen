import {
  and,
  atMost,
  cor,
  integer,
  not,
  variable,
  type Expression,
  type Obligation,
  type Program,
  type Statement,
  type VariableType,
} from '@nuenen/calculus';
import { freeNames } from './names.ts';

type Types = ReadonlyMap<string, VariableType>;

// The names in scope at each loop, in the order calculus numbers loops: the program's variables, with each enclosing
// local block's declarations over them.
function loopScopes(statement: Statement, scope: Types): readonly Types[] {
  switch (statement.kind) {
    case 'compose': {
      return statement.statements.flatMap((each) => loopScopes(each, scope));
    }
    case 'alternative': {
      return statement.commands.flatMap(({ body }) => loopScopes(body, scope));
    }
    case 'repetition': {
      return [
        scope,
        ...statement.commands.flatMap(({ body }) => loopScopes(body, scope)),
      ];
    }
    case 'local': {
      return loopScopes(
        statement.body,
        new Map([
          ...scope,
          ...Object.entries(statement.declarations).map(
            ([name, { type }]) => [name, type] as const,
          ),
        ]),
      );
    }
    default: {
      return [];
    }
  }
}

// The declared type of each name an obligation reads, in the scope the obligation speaks in. A loop's obligations
// speak at the loop, inside every local block around it, except its entry obligation, which speaks where the loop is
// reached from. Every other obligation is read with the program's variables alone: a local block's name in it may be
// a free name of the same spelling, which the block's type does not bound.
// shortcut: an obligation inside a loop body (an inner entry, a narrowing) also loses the loop's local types; give
// obligations their scope to keep them.
export function scopedTypes(
  program: Program,
): (obligation: Obligation) => Types {
  const programTypes: Types = new Map(Object.entries(program.variables));
  const scopes = loopScopes(program.body, programTypes);

  return ({ name, loop }) =>
    loop === undefined || name === 'invariant on entry'
      ? programTypes
      : (scopes[loop - 1] ?? programTypes);
}

// The predicate read only in states where each subrange name it reads lies in its subrange. Cor, not implies, so the
// predicate need not be defined outside the subranges.
export function withinSubranges(
  predicate: Expression,
  types: ReadonlyMap<string, VariableType>,
): Expression {
  const ranges = [...freeNames(predicate)].flatMap((name) => {
    const type = types.get(name);

    return typeof type === 'object'
      ? [
          and(
            atMost(integer(type.min), variable(name)),
            atMost(variable(name), integer(type.max)),
          ),
        ]
      : [];
  });
  const [first, ...rest] = ranges;

  return first === undefined
    ? predicate
    : cor(not(rest.reduce(and, first)), predicate);
}
