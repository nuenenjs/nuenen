import {
  and,
  bool,
  cand,
  equal,
  forall,
  implies,
  integer,
  mod,
  notEqual,
  or,
  type Expression,
  type Obligation,
} from '@nuenen/calculus';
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
  div: 'div',
  mod: 'mod',
  // Defined only where the divisor divides the dividend, so Euclidean div gives the exact quotient.
  exactDivide: 'div',
  less: '<',
  atMost: '<=',
  greater: '>',
  atLeast: '>=',
} as const;

const booleanOperators = {
  and: 'and',
  or: 'or',
  implies: '=>',
  // Conditional and differs from and only in where its operands must be defined.
  cand: 'and',
  cor: 'or',
} as const;

export function toSmtLib(obligation: Obligation): string {
  const sorts: Sorts = new Map();
  const { predicate } = obligation;
  const defined = wellDefined(predicate);
  const negated = settle(
    isTrue(defined) ? predicate : and(defined, predicate),
    sorts,
  );

  return [
    ...[...sorts].map(
      // A name only ever compared with names of unknown sort is read as an integer.
      ([name, sort]) => `(declare-const ${symbol(name)} ${sort ?? 'Int'})`,
    ),
    `(assert (not ${negated}))`,
  ].join('\n');
}

// Where every partial term of the predicate is defined, as calculus definedness reads it. Cand and cor ask for their
// right operand to be defined only where their left operand lets evaluation reach it.
function wellDefined(expression: Expression): Expression {
  switch (expression.kind) {
    case 'variable':
    case 'constant':
    case 'entry':
    case 'integer':
    case 'boolean': {
      return bool(true);
    }
    case 'forall':
    case 'exists': {
      const { dummy, range } = expression;

      if (!isTrue(wellDefined(range))) {
        return forall(
          dummy,
          bool(true),
          wellDefined(cand(range, expression.term)),
        );
      }

      const term = wellDefined(expression.term);

      return isTrue(term) ? term : forall(dummy, range, term);
    }
    case 'negate':
    case 'not': {
      return wellDefined(expression.operand);
    }
    case 'cand':
    case 'cor': {
      const { kind, left } = expression;
      const right = wellDefined(expression.right);
      const reached = kind === 'cor' ? or(left, right) : implies(left, right);

      return conjoin(wellDefined(left), isTrue(right) ? right : reached);
    }
    case 'div':
    case 'mod':
    case 'quot':
    case 'rem':
    case 'exactDivide': {
      const { kind, left, right } = expression;

      return conjoin(
        wellDefined(left),
        wellDefined(right),
        notEqual(right, integer(0n)),
        kind === 'exactDivide'
          ? equal(mod(left, right), integer(0n))
          : bool(true),
      );
    }
    default: {
      return conjoin(
        wellDefined(expression.left),
        wellDefined(expression.right),
      );
    }
  }
}

function isTrue(expression: Expression): boolean {
  // Stryker disable next-line LogicalOperator,ConditionalExpression: isTrue sees only wellDefined's results and their conjuncts, which are never false and never a term with a value
  return expression.kind === 'boolean' && expression.value;
}

function conjoin(...conjuncts: readonly Expression[]): Expression {
  const [first, ...rest] = conjuncts.filter((conjunct) => !isTrue(conjunct));

  return first === undefined
    ? bool(true)
    : rest.reduce<Expression>((all, conjunct) => and(all, conjunct), first);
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
    case 'div':
    case 'mod':
    case 'quot':
    case 'rem':
    case 'exactDivide':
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
    case 'div':
    case 'mod':
    case 'exactDivide':
    case 'less':
    case 'atMost':
    case 'greater':
    case 'atLeast': {
      return `(${integerOperators[expression.kind]} ${term(expression.left, 'Int', sorts)} ${term(expression.right, 'Int', sorts)})`;
    }
    case 'quot':
    case 'rem': {
      const left = term(expression.left, 'Int', sorts);
      // Stryker disable next-line StringLiteral: the definedness conjunct right ≠ 0, emitted before the predicate, has already given the divisor's names their sort
      const right = term(expression.right, 'Int', sorts);
      const euclidean = expression.kind === 'quot' ? 'div' : 'mod';

      return `(ite (>= ${left} 0) (${euclidean} ${left} ${right}) (- (${euclidean} (- ${left}) ${right})))`;
    }
    case 'and':
    case 'or':
    case 'implies':
    case 'cand':
    case 'cor': {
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
    case 'forall':
    case 'exists': {
      const { kind, dummy } = expression;
      // shortcut: every dummy is an Int; infer its sort when a quantifier over booleans is needed.
      const scoped: Sorts = new Map([...sorts, [dummy, 'Int']]);
      const range = term(expression.range, 'Bool', scoped);
      const body = term(expression.term, 'Bool', scoped);

      scoped.forEach((sort, name) => {
        if (name !== dummy) {
          sorts.set(name, sort);
        }
      });

      return kind === 'forall'
        ? `(forall ((${symbol(dummy)} Int)) (=> ${range} ${body}))`
        : `(exists ((${symbol(dummy)} Int)) (and ${range} ${body}))`;
    }
    case 'entry': {
      throw new TypeError(
        `toSmtLib cannot emit entry(${expression.name}): an obligation reads entry values as the variables that hold them`,
      );
    }
  }
}
