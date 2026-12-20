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
  type VariableType,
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

type Sorts = ReadonlyMap<string, Sort | undefined>;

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

export function toSmtLib(
  obligation: Obligation,
  declared: ReadonlyMap<string, VariableType> = new Map(),
): string {
  const { predicate } = obligation;
  const defined = wellDefined(predicate);
  const asserted = isTrue(defined) ? predicate : and(defined, predicate);
  const sorts = sortsOf(asserted, declared);

  return [
    ...[...sorts].map(
      // A name only ever compared with names of unknown sort is read as an integer.
      ([name, sort]) => `(declare-const ${symbol(name)} ${sort ?? 'Int'})`,
    ),
    `(assert (not ${term(asserted)}))`,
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

// Works out each free name's sort in one walk, in the order the names first appear. An equality between two names of
// unknown sort joins them into one group, so a sort learnt later for either one reaches both; a group keeps the sort of
// its first use.
function sortsOf(
  predicate: Expression,
  declared: ReadonlyMap<string, VariableType>,
): Sorts {
  const parents = new Map<string, string>();
  const groupSorts = new Map<string, Sort>(
    [...declared].map(([name, type]) => [
      name,
      type === 'boolean' ? 'Bool' : 'Int',
    ]),
  );

  function groupOf(name: string): string {
    const parent = parents.get(name) ?? name;

    return parent === name ? name : groupOf(parent);
  }

  function sideSort(
    side: Expression,
    bound: ReadonlySet<string>,
  ): Sort | undefined {
    if (side.kind !== 'variable' && side.kind !== 'constant') {
      return sortOf(side);
    }

    // shortcut: every dummy is an Int; infer its sort when a quantifier over booleans is needed.
    return bound.has(side.name) ? 'Int' : groupSorts.get(groupOf(side.name));
  }

  function visit(
    expression: Expression,
    expected: Sort | undefined,
    bound: ReadonlySet<string>,
  ): void {
    switch (expression.kind) {
      case 'variable':
      case 'constant': {
        const { name } = expression;

        if (bound.has(name)) {
          return;
        }

        if (!parents.has(name)) {
          parents.set(name, name);
        }

        const group = groupOf(name);
        const fixed = declared.has(name) ? groupSorts.get(name) : undefined;

        if (
          expected !== undefined &&
          fixed !== undefined &&
          expected !== fixed
        ) {
          throw new TypeError(
            `toSmtLib cannot declare ${name} as ${fixed}: the obligation uses it as ${expected}`,
          );
        }

        if (expected !== undefined && !groupSorts.has(group)) {
          groupSorts.set(group, expected);
        }

        return;
      }
      case 'integer':
      case 'boolean':
      // term refuses entry once the sorts are known.
      case 'entry': {
        return;
      }
      case 'add':
      case 'subtract':
      case 'multiply':
      case 'div':
      case 'mod':
      case 'quot':
      case 'rem':
      case 'exactDivide':
      case 'less':
      case 'atMost':
      case 'greater':
      case 'atLeast': {
        visit(expression.left, 'Int', bound);
        visit(expression.right, 'Int', bound);

        return;
      }
      case 'and':
      case 'or':
      case 'implies':
      case 'cand':
      case 'cor': {
        visit(expression.left, 'Bool', bound);
        visit(expression.right, 'Bool', bound);

        return;
      }
      case 'equal':
      case 'notEqual': {
        const { left, right } = expression;
        const leftSort = sideSort(left, bound);
        const rightSort = sideSort(right, bound);

        // Each side is visited with the other's sort, so a declared name meets the sort it is compared with.
        visit(left, rightSort, bound);
        visit(right, leftSort, bound);

        // Both sides are free names of unknown sort here, since every other side has a sort.
        if (leftSort === undefined && rightSort === undefined) {
          join(left, right);
        }

        return;
      }
      case 'negate': {
        visit(expression.operand, 'Int', bound);

        return;
      }
      case 'not': {
        visit(expression.operand, 'Bool', bound);

        return;
      }
      case 'forall':
      case 'exists': {
        const scoped = new Set([...bound, expression.dummy]);

        visit(expression.range, 'Bool', scoped);
        visit(expression.term, 'Bool', scoped);

        return;
      }
    }
  }

  function join(left: Expression, right: Expression): void {
    // Stryker disable ConditionalExpression,LogicalOperator: join is called only when neither side has a sort, and then both are free names
    if (
      (left.kind === 'variable' || left.kind === 'constant') &&
      (right.kind === 'variable' || right.kind === 'constant')
    ) {
      // Stryker restore ConditionalExpression,LogicalOperator
      parents.set(groupOf(right.name), groupOf(left.name));
    }
  }

  visit(predicate, 'Bool', new Set());

  return new Map(
    [...parents.keys()].map((name) => [name, groupSorts.get(groupOf(name))]),
  );
}

// SMT-LIB gives a quoted symbol no escape, so a name holding | or \ is refused rather than escaped.
function symbol(name: string): string {
  if (/[\|\\]/v.test(name)) {
    throw new TypeError(
      `toSmtLib cannot emit the name ${name}: an SMT-LIB quoted symbol cannot hold | or \\`,
    );
  }

  return `|${name}|`;
}

// The sort of a term that is not a name.
function sortOf(expression: Expression): Sort {
  switch (expression.kind) {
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

// Writes the expression as an SMT-LIB term.
function term(expression: Expression): string {
  switch (expression.kind) {
    case 'variable':
    case 'constant': {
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
      return `(${integerOperators[expression.kind]} ${term(expression.left)} ${term(expression.right)})`;
    }
    case 'quot':
    case 'rem': {
      const left = term(expression.left);
      const right = term(expression.right);
      const euclidean = expression.kind === 'quot' ? 'div' : 'mod';

      return `(ite (>= ${left} 0) (${euclidean} ${left} ${right}) (- (${euclidean} (- ${left}) ${right})))`;
    }
    case 'and':
    case 'or':
    case 'implies':
    case 'cand':
    case 'cor': {
      return `(${booleanOperators[expression.kind]} ${term(expression.left)} ${term(expression.right)})`;
    }
    case 'equal':
    case 'notEqual': {
      const { kind, left, right } = expression;

      return `(${kind === 'equal' ? '=' : 'distinct'} ${term(left)} ${term(right)})`;
    }
    case 'negate': {
      return `(- ${term(expression.operand)})`;
    }
    case 'not': {
      return `(not ${term(expression.operand)})`;
    }
    case 'forall':
    case 'exists': {
      const { kind, dummy } = expression;
      const range = term(expression.range);
      const body = term(expression.term);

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
