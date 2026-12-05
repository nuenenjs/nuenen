import type { Expression, Obligation } from '@nuenen/calculus';
import { createZ3Adapter } from './z3-adapter.ts';

export {
  createZ3Adapter,
  type SolverAnswer,
  type Z3Adapter,
} from './z3-adapter.ts';

export type SolverSeam = {
  readonly toSmtLib: typeof toSmtLib;
  readonly createZ3Adapter: typeof createZ3Adapter;
};

type Sort = 'Int' | 'Bool';

type Sorts = Map<string, Sort | undefined>;

const integerOperators = {
  add: '+',
  subtract: '-',
  multiply: '*',
  less: '<',
  atMost: '<=',
  greater: '>',
  atLeast: '>=',
} as const;

const booleanOperators = {
  and: 'and',
  or: 'or',
  implies: '=>',
} as const;

export function toSmtLib(obligation: Obligation): string {
  const sorts: Sorts = new Map();
  const negated = settle(obligation.predicate, sorts);

  return [
    ...[...sorts].map(
      // A name only ever compared with names of unknown sort is read as an integer.
      ([name, sort]) => `(declare-const ${symbol(name)} ${sort ?? 'Int'})`,
    ),
    `(assert (not ${negated}))`,
  ].join('\n');
}

// An equality learns its sides' sort from uses elsewhere, so emission repeats until no name gains a sort.
function settle(predicate: Expression, sorts: Sorts): string {
  const known = knownSorts(sorts);
  const emitted = term(predicate, 'Bool', sorts);

  return knownSorts(sorts) === known ? emitted : settle(predicate, sorts);
}

function knownSorts(sorts: Sorts): number {
  return [...sorts.values()].filter(Boolean).length;
}

function symbol(name: string): string {
  return `|${name}|`;
}

function sortOf(expression: Expression, sorts: Sorts): Sort | undefined {
  switch (expression.kind) {
    case 'variable':
    case 'constant': {
      return sorts.get(expression.name);
    }
    case 'integer':
    case 'add':
    case 'subtract':
    case 'multiply':
    case 'negate': {
      return 'Int';
    }
    default: {
      return 'Bool';
    }
  }
}

// Writes the expression as an SMT-LIB term and records the sort each name is used at.
function term(
  expression: Expression,
  expected: Sort | undefined,
  sorts: Sorts,
): string {
  switch (expression.kind) {
    case 'variable':
    case 'constant': {
      if (sorts.get(expression.name) === undefined) {
        sorts.set(expression.name, expected);
      }

      return symbol(expression.name);
    }
    case 'integer': {
      const { value } = expression;

      return value < 0n ? `(- ${String(-value)})` : String(value);
    }
    case 'boolean': {
      return String(expression.value);
    }
    case 'add':
    case 'subtract':
    case 'multiply':
    case 'less':
    case 'atMost':
    case 'greater':
    case 'atLeast': {
      return `(${integerOperators[expression.kind]} ${term(expression.left, 'Int', sorts)} ${term(expression.right, 'Int', sorts)})`;
    }
    case 'and':
    case 'or':
    case 'implies': {
      return `(${booleanOperators[expression.kind]} ${term(expression.left, 'Bool', sorts)} ${term(expression.right, 'Bool', sorts)})`;
    }
    case 'equal':
    case 'notEqual': {
      const { kind, left, right } = expression;
      const sides = sortOf(left, sorts) ?? sortOf(right, sorts);

      return `(${kind === 'equal' ? '=' : 'distinct'} ${term(left, sides, sorts)} ${term(right, sides, sorts)})`;
    }
    case 'negate': {
      return `(- ${term(expression.operand, 'Int', sorts)})`;
    }
    case 'not': {
      return `(not ${term(expression.operand, 'Bool', sorts)})`;
    }
    default: {
      throw new Error(`toSmtLib does not emit ${expression.kind} yet`);
    }
  }
}
