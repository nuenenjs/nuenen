import {
  and,
  atMost,
  cor,
  integer,
  not,
  variable,
  type Expression,
  type Program,
  type Statement,
  type VariableType,
} from '@nuenen/calculus';
import { freeNames } from './names.ts';

function localDeclarations(
  statement: Statement,
): readonly (readonly [string, VariableType])[] {
  switch (statement.kind) {
    case 'compose': {
      return statement.statements.flatMap(localDeclarations);
    }
    case 'alternative':
    case 'repetition': {
      return statement.commands.flatMap(({ body }) => localDeclarations(body));
    }
    case 'local': {
      return [
        ...Object.entries(statement.declarations).map(
          ([name, { type }]) => [name, type] as const,
        ),
        ...localDeclarations(statement.body),
      ];
    }
    default: {
      return [];
    }
  }
}

function sameType(left: VariableType, right: VariableType): boolean {
  return typeof left === 'object' && typeof right === 'object'
    ? left.min === right.min && left.max === right.max
    : left === right;
}

// The type of each name the program declares, a local block's included. A name declared twice with different types
// is left out, so every decider reads it for every integer value.
// shortcut: an obligation names no scope, so a shadowing local block loses its type; give obligations scopes to keep it.
export function declaredTypes(
  program: Program,
): ReadonlyMap<string, VariableType> {
  const types = new Map<string, VariableType>();
  const clashes = new Set<string>();

  [
    ...Object.entries(program.variables),
    ...localDeclarations(program.body),
  ].forEach(([name, type]) => {
    const known = types.get(name);

    if (known !== undefined && !sameType(known, type)) {
      clashes.add(name);
    }

    types.set(name, type);
  });
  clashes.forEach((name) => types.delete(name));

  return types;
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
