import { describe, expect, it } from 'vitest';
import {
  assign,
  bool,
  integer,
  obligations,
  program,
  specificationStatement,
  subrange,
  variable,
  type Expression,
  type Statement,
  type VariableType,
} from './index.ts';

const names = ['__proto__', 'toString', 'constructor'];

function integerValues(expression: Expression): readonly unknown[] {
  switch (expression.kind) {
    case 'integer': {
      return [expression.value];
    }
    case 'variable':
    case 'constant':
    case 'entry':
    case 'boolean': {
      return [];
    }
    case 'negate':
    case 'not': {
      return integerValues(expression.operand);
    }
    case 'forall':
    case 'exists': {
      return [
        ...integerValues(expression.range),
        ...integerValues(expression.term),
      ];
    }
    default: {
      return [
        ...integerValues(expression.left),
        ...integerValues(expression.right),
      ];
    }
  }
}

function obligationsOf(
  body: Statement,
  variables: Readonly<Record<string, VariableType>> = {},
) {
  return obligations(
    program({
      variables,
      precondition: bool(true),
      body,
      postcondition: bool(true),
    }),
  );
}

describe('a name that only an object prototype holds', () => {
  it.each(names)(
    'reads an assignment to an undeclared %s as asking no narrowing',
    (name) => {
      expect(
        obligationsOf(assign([name], [integer(5n)])).map(
          ({ name: each }) => each,
        ),
      ).toStrictEqual(['postcondition']);
    },
  );

  it.each(names)(
    'reads an undeclared %s in a specification statement’s frame as asking no narrowing',
    (name) => {
      const body = specificationStatement({
        frame: [name],
        precondition: bool(true),
        postcondition: bool(true),
      });

      expect(obligationsOf(body).map(({ name: each }) => each)).toStrictEqual([
        'postcondition',
      ]);
    },
  );

  it.each(names)(
    'reads an undeclared %s given to a subrange variable as a value of no known subrange, every bound written',
    (name) => {
      const found = obligationsOf(assign(['x'], [variable(name)]), {
        x: subrange(0n, 3n),
      });

      expect([
        found.map(({ name: each }) => each),
        found.flatMap(({ predicate }) => integerValues(predicate)),
      ]).toStrictEqual([
        ['postcondition', 'subrange narrowing'],
        [0n, 3n],
      ]);
    },
  );

  it('still asks a narrowing of a program that declares __proto__ as its own name', () => {
    const variables = Object.fromEntries([['__proto__', subrange(0n, 3n)]]);

    expect(
      obligationsOf(assign(['__proto__'], [integer(5n)]), variables).map(
        ({ name }) => name,
      ),
    ).toStrictEqual(['postcondition', 'subrange narrowing']);
  });
});
