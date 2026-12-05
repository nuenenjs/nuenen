type BinaryOperator =
  | 'add'
  | 'subtract'
  | 'multiply'
  | 'equal'
  | 'notEqual'
  | 'less'
  | 'atMost'
  | 'greater'
  | 'atLeast'
  | 'and'
  | 'or'
  | 'implies'
  | 'cand'
  | 'cor'
  | DivisionOperator;

type DivisionOperator = 'div' | 'mod' | 'quot' | 'rem' | 'exactDivide';

type UnaryOperator = 'negate' | 'not';

export type Expression =
  | { readonly kind: 'variable'; readonly name: string }
  | { readonly kind: 'constant'; readonly name: string }
  | { readonly kind: 'entry'; readonly name: string }
  | { readonly kind: 'integer'; readonly value: bigint }
  | { readonly kind: 'boolean'; readonly value: boolean }
  | { readonly kind: UnaryOperator; readonly operand: Expression }
  | {
      readonly kind: BinaryOperator;
      readonly left: Expression;
      readonly right: Expression;
    }
  | {
      readonly kind: Quantifier;
      readonly dummy: string;
      readonly range: Expression;
      readonly term: Expression;
    };

type Quantifier = 'forall' | 'exists';

function quantified(
  kind: Quantifier,
  dummy: string,
  range: Expression,
  term: Expression,
): Expression {
  return Object.freeze<Expression>({ kind, dummy, range, term });
}

export function forall(
  dummy: string,
  range: Expression,
  term: Expression,
): Expression {
  return quantified('forall', dummy, range, term);
}

export function exists(
  dummy: string,
  range: Expression,
  term: Expression,
): Expression {
  return quantified('exists', dummy, range, term);
}

export type Statement =
  | { readonly kind: 'skip' }
  | {
      readonly kind: 'assign';
      readonly assignments: readonly (readonly [string, Expression])[];
    }
  | { readonly kind: 'compose'; readonly statements: readonly Statement[] };

export function variable(name: string): Expression {
  return Object.freeze<Expression>({ kind: 'variable', name });
}

export function constant(name: string): Expression {
  return Object.freeze<Expression>({ kind: 'constant', name });
}

export function entry(name: string): Expression {
  return Object.freeze<Expression>({ kind: 'entry', name });
}

export function integer(value: bigint): Expression {
  return Object.freeze<Expression>({ kind: 'integer', value });
}

export function bool(value: boolean): Expression {
  return Object.freeze<Expression>({ kind: 'boolean', value });
}

function binary(
  kind: BinaryOperator,
  left: Expression,
  right: Expression,
): Expression {
  return Object.freeze<Expression>({ kind, left, right });
}

export function add(left: Expression, right: Expression): Expression {
  return binary('add', left, right);
}

export function subtract(left: Expression, right: Expression): Expression {
  return binary('subtract', left, right);
}

export function multiply(left: Expression, right: Expression): Expression {
  return binary('multiply', left, right);
}

export function equal(left: Expression, right: Expression): Expression {
  return binary('equal', left, right);
}

export function notEqual(left: Expression, right: Expression): Expression {
  return binary('notEqual', left, right);
}

export function less(left: Expression, right: Expression): Expression {
  return binary('less', left, right);
}

export function atMost(left: Expression, right: Expression): Expression {
  return binary('atMost', left, right);
}

export function greater(left: Expression, right: Expression): Expression {
  return binary('greater', left, right);
}

export function atLeast(left: Expression, right: Expression): Expression {
  return binary('atLeast', left, right);
}

export function and(left: Expression, right: Expression): Expression {
  return binary('and', left, right);
}

export function or(left: Expression, right: Expression): Expression {
  return binary('or', left, right);
}

export function implies(left: Expression, right: Expression): Expression {
  return binary('implies', left, right);
}

export function cand(left: Expression, right: Expression): Expression {
  return binary('cand', left, right);
}

export function cor(left: Expression, right: Expression): Expression {
  return binary('cor', left, right);
}

export function div(left: Expression, right: Expression): Expression {
  return binary('div', left, right);
}

export function mod(left: Expression, right: Expression): Expression {
  return binary('mod', left, right);
}

export function quot(left: Expression, right: Expression): Expression {
  return binary('quot', left, right);
}

export function rem(left: Expression, right: Expression): Expression {
  return binary('rem', left, right);
}

export function exactDivide(left: Expression, right: Expression): Expression {
  return binary('exactDivide', left, right);
}

function unary(kind: UnaryOperator, operand: Expression): Expression {
  return Object.freeze<Expression>({ kind, operand });
}

export function negate(operand: Expression): Expression {
  return unary('negate', operand);
}

export function not(operand: Expression): Expression {
  return unary('not', operand);
}

export function skip(): Statement {
  return Object.freeze<Statement>({ kind: 'skip' });
}

export function assign(
  targets: readonly string[],
  values: readonly Expression[],
): Statement {
  targets.forEach((target: unknown, index) => {
    if (isLogicalConstant(target)) {
      throw new TypeError(
        `assign: target ${String(index + 1)} is the logical constant ${target.name}, and a logical constant cannot be assigned`,
      );
    }
  });

  if (targets.length !== values.length) {
    throw new RangeError(
      `assign needs one value per target: got ${String(targets.length)} targets but ${String(values.length)} value(s)`,
    );
  }

  const repeated = targets.find(
    (target, index) => targets.indexOf(target) !== index,
  );

  if (repeated !== undefined) {
    throw new RangeError(`${repeated} is a target more than once`);
  }

  const assignments = targets.flatMap((target, index) => {
    const value = values[index];

    return value === undefined ? [] : [Object.freeze([target, value] as const)];
  });

  return Object.freeze<Statement>({
    kind: 'assign',
    assignments: Object.freeze(assignments),
  });
}

function isLogicalConstant(
  value: unknown,
): value is { readonly kind: 'constant'; readonly name: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'kind' in value &&
    value.kind === 'constant' &&
    'name' in value &&
    typeof value.name === 'string'
  );
}

export function compose(...statements: readonly Statement[]): Statement {
  return Object.freeze<Statement>({
    kind: 'compose',
    statements: Object.freeze([...statements]),
  });
}

export function substitute(
  expression: Expression,
  mapping: ReadonlyMap<string, Expression>,
): Expression {
  switch (expression.kind) {
    case 'variable': {
      return mapping.get(expression.name) ?? expression;
    }
    case 'constant':
    case 'entry':
    case 'integer':
    case 'boolean': {
      return expression;
    }
    case 'forall':
    case 'exists': {
      const { kind, dummy, range, term } = expression;
      const unbound = [...mapping].filter(([name]) => name !== dummy);
      const values = unbound.map(([, value]) => value);
      const name = values.some((value) => mentionedNames(value).has(dummy))
        ? freshName(
            dummy,
            new Set(
              [range, term, ...values].flatMap((part) => [
                ...mentionedNames(part),
              ]),
            ),
          )
        : dummy;
      const scoped = new Map([...unbound, [dummy, variable(name)]]);

      return quantified(
        kind,
        name,
        substitute(range, scoped),
        substitute(term, scoped),
      );
    }
    case 'negate':
    case 'not': {
      return unary(expression.kind, substitute(expression.operand, mapping));
    }
    default: {
      return binary(
        expression.kind,
        substitute(expression.left, mapping),
        substitute(expression.right, mapping),
      );
    }
  }
}

export function definedness(expression: Expression): Expression {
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
      const { dummy, range, term } = expression;

      if (!isTrue(definedness(range))) {
        return forall(dummy, bool(true), definedness(cand(range, term)));
      }

      const termDefined = definedness(term);

      return isTrue(termDefined)
        ? termDefined
        : forall(dummy, range, termDefined);
    }
    case 'negate':
    case 'not': {
      return definedness(expression.operand);
    }
    case 'cand':
    case 'cor': {
      const left = definedness(expression.left);
      const right = definedness(expression.right);

      if (isTrue(right)) {
        return left;
      }

      const reached =
        expression.kind === 'cand'
          ? implies(expression.left, right)
          : or(expression.left, right);

      return isTrue(left) ? reached : cand(left, reached);
    }
    case 'quot':
    case 'rem':
    case 'mod':
    case 'div':
    case 'exactDivide': {
      const { kind, left, right } = expression;
      const nonzero = notEqual(right, integer(0n));

      return conjoin(
        definedness(left),
        definedness(right),
        kind === 'exactDivide'
          ? cand(nonzero, equal(mod(left, right), integer(0n)))
          : nonzero,
      );
    }
    default: {
      return conjoin(
        definedness(expression.left),
        definedness(expression.right),
      );
    }
  }
}

function isTrue(expression: Expression): boolean {
  return expression.kind === 'boolean' && expression.value;
}

function conjoin(...conjuncts: readonly Expression[]): Expression {
  const kept = conjuncts.filter((conjunct) => !isTrue(conjunct));
  const [first, ...rest] = kept;

  return first === undefined
    ? bool(true)
    : rest.reduce<Expression>((all, conjunct) => and(all, conjunct), first);
}

function freeNames(expression: Expression): ReadonlySet<string> {
  switch (expression.kind) {
    // An entry value counts as its variable, which it is read as once a specification statement is checked.
    case 'variable':
    case 'entry': {
      return new Set([expression.name]);
    }
    case 'constant':
    case 'integer':
    case 'boolean': {
      return new Set();
    }
    case 'negate':
    case 'not': {
      return freeNames(expression.operand);
    }
    case 'forall':
    case 'exists': {
      const { dummy, range, term } = expression;

      return new Set(
        [...freeNames(range), ...freeNames(term)].filter(
          (name) => name !== dummy,
        ),
      );
    }
    default: {
      return new Set([
        ...freeNames(expression.left),
        ...freeNames(expression.right),
      ]);
    }
  }
}

function constantNames(expression: Expression): ReadonlySet<string> {
  switch (expression.kind) {
    case 'constant': {
      return new Set([expression.name]);
    }
    case 'variable':
    case 'entry':
    case 'integer':
    case 'boolean': {
      return new Set();
    }
    case 'negate':
    case 'not': {
      return constantNames(expression.operand);
    }
    case 'forall':
    case 'exists': {
      return new Set([
        ...constantNames(expression.range),
        ...constantNames(expression.term),
      ]);
    }
    default: {
      return new Set([
        ...constantNames(expression.left),
        ...constantNames(expression.right),
      ]);
    }
  }
}

function mentionedNames(expression: Expression): ReadonlySet<string> {
  return new Set([...freeNames(expression), ...constantNames(expression)]);
}

function freshName(
  base: string,
  taken: ReadonlySet<string>,
  suffix = 1,
): string {
  const candidate = `${base}${String(suffix)}`;

  return taken.has(candidate) ? freshName(base, taken, suffix + 1) : candidate;
}

export type State = Readonly<Record<string, bigint | boolean>>;

export function evaluate(
  expression: Expression,
  state: State,
): bigint | boolean | undefined {
  switch (expression.kind) {
    case 'variable':
    case 'constant': {
      return state[expression.name];
    }
    case 'integer':
    case 'boolean': {
      return expression.value;
    }
    case 'negate': {
      const operand = evaluate(expression.operand, state);

      return typeof operand === 'bigint' ? -operand : undefined;
    }
    case 'not': {
      const operand = evaluate(expression.operand, state);

      return typeof operand === 'boolean' ? !operand : undefined;
    }
    case 'forall':
    case 'exists': {
      const { kind, dummy, range, term } = expression;
      const values = rangeValues(dummy, range, state);

      if (values === undefined) {
        return undefined;
      }

      const terms = values.map((value) =>
        evaluate(term, { ...state, [dummy]: value }),
      );

      if (terms.some((value) => typeof value !== 'boolean')) {
        return undefined;
      }

      return kind === 'forall'
        ? terms.every((value) => value)
        : terms.some((value) => value);
    }
    case 'cand':
    case 'cor': {
      const decisive = expression.kind === 'cor';
      const left = evaluate(expression.left, state);

      if (left === decisive) {
        return decisive;
      }

      const right =
        left === !decisive ? evaluate(expression.right, state) : undefined;

      return typeof right === 'boolean' ? right : undefined;
    }
    case 'and':
    case 'or':
    case 'implies': {
      const left = evaluate(expression.left, state);
      const right = evaluate(expression.right, state);

      if (typeof left !== 'boolean' || typeof right !== 'boolean') {
        return undefined;
      }

      return booleanOperations[expression.kind](left, right);
    }
    case 'equal':
    case 'notEqual': {
      const left = evaluate(expression.left, state);
      const right = evaluate(expression.right, state);

      if (left === undefined || typeof left !== typeof right) {
        return undefined;
      }

      return (left === right) === (expression.kind === 'equal');
    }
    case 'add':
    case 'subtract':
    case 'multiply':
    case 'less':
    case 'atMost':
    case 'greater':
    case 'atLeast': {
      const left = evaluate(expression.left, state);
      const right = evaluate(expression.right, state);

      if (typeof left !== 'bigint' || typeof right !== 'bigint') {
        return undefined;
      }

      return integerOperations[expression.kind](left, right);
    }
    case 'quot':
    case 'rem':
    case 'mod':
    case 'div':
    case 'exactDivide': {
      const left = evaluate(expression.left, state);
      const right = evaluate(expression.right, state);

      if (
        typeof left !== 'bigint' ||
        typeof right !== 'bigint' ||
        right === 0n
      ) {
        return undefined;
      }

      return divisionOperations[expression.kind](left, right);
    }
    default: {
      return undefined;
    }
  }
}

// shortcut: a range evaluates only as `lower <= dummy and dummy < upper`; widen it when a caller needs other forms.
function rangeValues(
  dummy: string,
  range: Expression,
  state: State,
): readonly bigint[] | undefined {
  if (
    range.kind !== 'and' ||
    range.left.kind !== 'atMost' ||
    range.right.kind !== 'less' ||
    !isVariableNamed(range.left.right, dummy) ||
    !isVariableNamed(range.right.left, dummy) ||
    freeNames(range.left.left).has(dummy) ||
    freeNames(range.right.right).has(dummy)
  ) {
    return undefined;
  }

  const lower = evaluate(range.left.left, state);
  const upper = evaluate(range.right.right, state);

  if (typeof lower !== 'bigint' || typeof upper !== 'bigint') {
    return undefined;
  }

  return Array.from(
    { length: upper > lower ? Number(upper - lower) : 0 },
    (_, offset) => lower + BigInt(offset),
  );
}

function isVariableNamed(expression: Expression, name: string): boolean {
  return expression.kind === 'variable' && expression.name === name;
}

const integerOperations = {
  add: (left: bigint, right: bigint) => left + right,
  subtract: (left: bigint, right: bigint) => left - right,
  multiply: (left: bigint, right: bigint) => left * right,
  less: (left: bigint, right: bigint) => left < right,
  atMost: (left: bigint, right: bigint) => left <= right,
  greater: (left: bigint, right: bigint) => left > right,
  atLeast: (left: bigint, right: bigint) => left >= right,
};

const divisionOperations = {
  quot: (left: bigint, right: bigint) => left / right,
  rem: (left: bigint, right: bigint) => left % right,
  mod: euclideanModulo,
  div: (left: bigint, right: bigint) =>
    (left - euclideanModulo(left, right)) / right,
  exactDivide: (left: bigint, right: bigint) =>
    left % right === 0n ? left / right : undefined,
};

function euclideanModulo(left: bigint, right: bigint): bigint {
  const remainder = left % right;

  return remainder < 0n ? remainder + (right < 0n ? -right : right) : remainder;
}

const booleanOperations = {
  and: (left: boolean, right: boolean) => left && right,
  or: (left: boolean, right: boolean) => left || right,
  implies: (left: boolean, right: boolean) => !left || right,
};

export type VariableType =
  | 'integer'
  | 'boolean'
  | { readonly kind: 'subrange'; readonly min: bigint; readonly max: bigint };

export function subrange(min: bigint, max: bigint): VariableType {
  return Object.freeze({ kind: 'subrange', min, max });
}

export type Program = {
  readonly variables: Readonly<Record<string, VariableType>>;
  readonly precondition: Expression;
  readonly body: Statement;
  readonly postcondition: Expression;
};

export type ObligationName = 'postcondition' | 'subrange narrowing';

export type Obligation = {
  readonly name: ObligationName;
  readonly predicate: Expression;
  readonly loop?: number;
};

export function program(parts: Program): Program {
  return Object.freeze({
    ...parts,
    variables: Object.freeze({ ...parts.variables }),
  });
}

export function obligations(
  { variables, precondition, body, postcondition }: Program,
  correctness: 'total' | 'partial' = 'total',
): readonly Obligation[] {
  const transformer = correctness === 'total' ? wp : wlp;
  const narrowings = narrowingAssignments(variables, body).map(
    ({ before, value, type }) =>
      Object.freeze<Obligation>({
        name: 'subrange narrowing',
        predicate: implies(
          precondition,
          transformer(
            compose(...before),
            and(
              atMost(integer(type.min), value),
              atMost(value, integer(type.max)),
            ),
          ),
        ),
      }),
  );

  return Object.freeze([
    Object.freeze<Obligation>({
      name: 'postcondition',
      predicate: implies(precondition, transformer(body, postcondition)),
    }),
    ...narrowings,
  ]);
}

type Subrange = Extract<VariableType, { readonly kind: 'subrange' }>;

type NarrowingAssignment = {
  readonly before: readonly Statement[];
  readonly value: Expression;
  readonly type: Subrange;
};

function staysInRange(
  variables: Program['variables'],
  value: Expression,
  { min, max }: Subrange,
): boolean {
  const source = value.kind === 'variable' ? variables[value.name] : undefined;

  return typeof source === 'object' && min <= source.min && source.max <= max;
}

function narrowingAssignments(
  variables: Program['variables'],
  statement: Statement,
): readonly NarrowingAssignment[] {
  switch (statement.kind) {
    case 'assign': {
      return statement.assignments.flatMap(([target, value]) => {
        const type = variables[target];

        return typeof type === 'object' && !staysInRange(variables, value, type)
          ? [{ before: [], value, type }]
          : [];
      });
    }
    case 'compose': {
      return statement.statements.flatMap((step, index) =>
        narrowingAssignments(variables, step).map((narrowing) => ({
          ...narrowing,
          before: [
            ...statement.statements.slice(0, index),
            ...narrowing.before,
          ],
        })),
      );
    }
    case 'skip': {
      return [];
    }
  }
}

// wp(S, Q) is wp(S, true) and wlp(S, Q); every statement form so far always terminates, so wp(S, true) is true.
export function wp(statement: Statement, predicate: Expression): Expression {
  return wlp(statement, predicate);
}

export function wlp(statement: Statement, predicate: Expression): Expression {
  switch (statement.kind) {
    case 'skip': {
      return predicate;
    }
    case 'assign': {
      return conjoin(
        ...statement.assignments.map(([, value]) => definedness(value)),
        substitute(predicate, new Map(statement.assignments)),
      );
    }
    case 'compose': {
      return statement.statements.reduceRight<Expression>(
        (after, step) => wlp(step, after),
        predicate,
      );
    }
  }
}
