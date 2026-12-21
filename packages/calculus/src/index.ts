export type BinaryOperator =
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

export type DivisionOperator = 'div' | 'mod' | 'quot' | 'rem' | 'exactDivide';

export type UnaryOperator = 'negate' | 'not';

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

export type Quantifier = 'forall' | 'exists';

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
  | { readonly kind: 'abort' }
  | {
      readonly kind: 'assign';
      readonly assignments: readonly (readonly [string, Expression])[];
    }
  | { readonly kind: 'compose'; readonly statements: readonly Statement[] }
  | {
      readonly kind: 'alternative';
      readonly commands: readonly GuardedCommand[];
    }
  | {
      readonly kind: 'repetition';
      readonly commands: readonly GuardedCommand[];
      readonly invariant: Expression;
      readonly variant: Expression;
    }
  | {
      readonly kind: 'local';
      readonly declarations: Declarations;
      readonly body: Statement;
    }
  | { readonly kind: 'assertion'; readonly predicate: Expression }
  | {
      readonly kind: 'specification';
      readonly frame: readonly string[];
      readonly precondition: Expression;
      readonly postcondition: Expression;
    };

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

export function abort(): Statement {
  return Object.freeze<Statement>({ kind: 'abort' });
}

export type GuardedCommand = {
  readonly guard: Expression;
  readonly body: Statement;
};

export function guard(condition: Expression, body: Statement): GuardedCommand {
  refuseEntry('guard: the condition', condition);
  refuseConstant('guard: the condition', condition, 'a guard');

  return Object.freeze({ guard: condition, body });
}

function refuseConstant(
  place: string,
  expression: Expression,
  where: string,
): void {
  const [named] = constantNames(expression);

  if (named !== undefined) {
    throw new TypeError(
      `${place} uses the logical constant ${named}, and a logical constant cannot appear in ${where}`,
    );
  }
}

export function repetition(
  commands: readonly GuardedCommand[],
  {
    invariant,
    variant,
  }: { readonly invariant: Expression; readonly variant: Expression },
): Statement {
  refuseEntry('repetition: the invariant', invariant);
  refuseEntry('repetition: the variant', variant);

  // With no guard to hold, the loop never runs a step: it is skip, and the one place that reads it so.
  if (commands.length === 0) {
    return skip();
  }

  return Object.freeze<Statement>({
    kind: 'repetition',
    commands: Object.freeze([...commands]),
    invariant,
    variant,
  });
}

export type Declarations = Readonly<
  Record<string, { readonly type: VariableType; readonly value: Expression }>
>;

export function local(declarations: Declarations, body: Statement): Statement {
  Object.entries(declarations).forEach(([name, { value }]) => {
    refuseEntry(`local: the value of ${name}`, value);
    refuseConstant(`local: the value of ${name}`, value, 'a statement');
  });

  return Object.freeze<Statement>({
    kind: 'local',
    declarations: Object.freeze({ ...declarations }),
    body,
  });
}

export function assertion(predicate: Expression): Statement {
  refuseEntry('assertion: the predicate', predicate);

  return Object.freeze<Statement>({ kind: 'assertion', predicate });
}

export function specificationStatement(parts: {
  readonly frame: readonly string[];
  readonly precondition: Expression;
  readonly postcondition: Expression;
}): Statement {
  refuseEntry('specificationStatement: the precondition', parts.precondition);

  return Object.freeze<Statement>({
    kind: 'specification',
    frame: Object.freeze([...parts.frame]),
    precondition: parts.precondition,
    postcondition: parts.postcondition,
  });
}

export function alternative(commands: readonly GuardedCommand[]): Statement {
  return Object.freeze<Statement>({
    kind: 'alternative',
    commands: Object.freeze([...commands]),
  });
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

  values.forEach((value, index) => {
    refuseEntry(`assign: value ${String(index + 1)}`, value);
    refuseConstant(`assign: value ${String(index + 1)}`, value, 'a statement');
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

function disjoin(...disjuncts: readonly Expression[]): Expression {
  const [first, ...rest] = disjuncts;

  return first === undefined
    ? bool(false)
    : rest.reduce<Expression>((any, disjunct) => or(any, disjunct), first);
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

function refuseEntry(place: string, expression: Expression): void {
  const [named] = entryNames(expression);

  if (named !== undefined) {
    throw new TypeError(
      `${place} uses entry(${named}), and entry is allowed only in a specification statement’s postcondition`,
    );
  }
}

function entryNames(expression: Expression): ReadonlySet<string> {
  return new Set(
    subexpressions(expression).flatMap((part) =>
      part.kind === 'entry' ? [part.name] : [],
    ),
  );
}

// Writes each entry value as the variable `starts` names for it.
function withEntriesAs(
  expression: Expression,
  starts: ReadonlyMap<string, string>,
): Expression {
  switch (expression.kind) {
    case 'entry': {
      const start = starts.get(expression.name);

      return start === undefined ? expression : variable(start);
    }
    case 'variable':
    case 'constant':
    case 'integer':
    case 'boolean': {
      return expression;
    }
    case 'negate':
    case 'not': {
      return unary(expression.kind, withEntriesAs(expression.operand, starts));
    }
    case 'forall':
    case 'exists': {
      return quantified(
        expression.kind,
        expression.dummy,
        withEntriesAs(expression.range, starts),
        withEntriesAs(expression.term, starts),
      );
    }
    default: {
      return binary(
        expression.kind,
        withEntriesAs(expression.left, starts),
        withEntriesAs(expression.right, starts),
      );
    }
  }
}

function constantNames(expression: Expression): ReadonlySet<string> {
  return new Set(
    subexpressions(expression).flatMap((part) =>
      part.kind === 'constant' ? [part.name] : [],
    ),
  );
}

function subexpressions(expression: Expression): readonly Expression[] {
  switch (expression.kind) {
    case 'variable':
    case 'constant':
    case 'entry':
    case 'integer':
    case 'boolean': {
      return [expression];
    }
    case 'negate':
    case 'not': {
      return [expression, ...subexpressions(expression.operand)];
    }
    case 'forall':
    case 'exists': {
      return [
        expression,
        ...subexpressions(expression.range),
        ...subexpressions(expression.term),
      ];
    }
    default: {
      return [
        expression,
        ...subexpressions(expression.left),
        ...subexpressions(expression.right),
      ];
    }
  }
}

// Every name the expression holds, bound dummies included.
function everyName(expression: Expression): ReadonlySet<string> {
  return new Set(
    subexpressions(expression).flatMap((part) => {
      switch (part.kind) {
        case 'variable':
        case 'constant':
        case 'entry': {
          return [part.name];
        }
        case 'forall':
        case 'exists': {
          return [part.dummy];
        }
        // Stryker disable next-line ConditionalExpression,BlockStatement: the names only keep fresh names apart, and a fresh name is never undefined
        default: {
          // Stryker disable next-line ArrayDeclaration: the names only keep fresh names apart, and a fresh name ends in a digit
          return [];
        }
      }
    }),
  );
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

// Maps each name to a fresh one, distinct from `taken` and from each other.
function freshNames(
  names: readonly string[],
  taken: ReadonlySet<string>,
): ReadonlyMap<string, string> {
  return names.reduce<ReadonlyMap<string, string>>(
    (chosen, name) =>
      new Map([
        ...chosen,
        [name, freshName(name, new Set([...taken, ...chosen.values()]))],
      ]),
    new Map(),
  );
}

export type State = Readonly<Record<string, bigint | boolean>>;

export function evaluate(
  expression: Expression,
  state: State,
): bigint | boolean | undefined {
  switch (expression.kind) {
    case 'variable':
    case 'constant': {
      return Object.hasOwn(state, expression.name)
        ? state[expression.name]
        : undefined;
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
    // Stryker disable next-line ConditionalExpression,BlockStatement: leaving the switch returns undefined as well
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

  if (
    typeof lower !== 'bigint' ||
    typeof upper !== 'bigint' ||
    upper - lower > largestRange
  ) {
    return undefined;
  }

  return Array.from(
    { length: upper > lower ? Number(upper - lower) : 0 },
    (_, offset) => lower + BigInt(offset),
  );
}

// The most values a quantifier's range may hold for `evaluate` to read them one by one.
const largestRange = 1_000_000n;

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

export type ObligationName =
  | 'postcondition'
  | 'subrange narrowing'
  | 'invariant on entry'
  | 'step keeps the invariant'
  | 'invariant and negated guards give the goal'
  | 'variant positive while a guard holds'
  | 'step lowers the variant';

export type Obligation = {
  readonly name: ObligationName;
  readonly predicate: Expression;
  readonly loop?: number;
};

export function program(parts: Program): Program {
  refuseEntry('program: the precondition', parts.precondition);
  refuseEntry('program: the postcondition', parts.postcondition);
  refuseSharedNames(parts);

  return Object.freeze({
    ...parts,
    variables: Object.freeze({ ...parts.variables }),
  });
}

function refuseSharedNames({
  variables,
  precondition,
  body,
  postcondition,
}: Program): void {
  const { reads, writes } = statementParts(body);
  const expressions = [precondition, postcondition, ...reads];
  const parts = expressions.flatMap(subexpressions);
  const variableNames = new Set([
    ...Object.keys(variables),
    ...writes,
    ...expressions.flatMap((expression) => [...freeNames(expression)]),
  ]);
  const dummies = new Set(
    parts.flatMap((part) =>
      part.kind === 'forall' || part.kind === 'exists' ? [part.dummy] : [],
    ),
  );
  const [clash] = parts.flatMap((part) => {
    if (part.kind !== 'constant') {
      return [];
    }

    const other = variableNames.has(part.name)
      ? 'variable'
      : dummies.has(part.name)
        ? 'quantifier dummy'
        : undefined;

    return other === undefined
      ? []
      : [
          `program: the logical constant ${part.name} and the ${other} ${part.name} share a name`,
        ];
  });

  if (clash !== undefined) {
    throw new TypeError(clash);
  }
}

export function obligations(
  { variables, precondition, body, postcondition }: Program,
  correctness: Correctness = 'total',
): readonly Obligation[] {
  const found = obligationsWithin(body, {
    precondition,
    assumption: precondition,
    before: (predicate) => predicate,
    assigned: new Set(),
    established: bool(true),
    goal: postcondition,
    variables,
    correctness,
    taken: new Set([
      ...Object.keys(variables),
      ...statementNames(body),
      ...everyName(precondition),
      ...everyName(postcondition),
    ]),
  });
  const numbered = found.flatMap((group, index) => {
    const loop = found.slice(0, index + 1).filter((each) => each.loop).length;

    return group.obligations.map((obligation) =>
      Object.freeze<Obligation>(
        group.loop ? { ...obligation, loop } : obligation,
      ),
    );
  });

  return Object.freeze([
    Object.freeze<Obligation>({
      name: 'postcondition',
      predicate: implies(
        precondition,
        weakest(body, postcondition, correctness, byInvariant),
      ),
    }),
    ...numbered,
  ]);
}

// Where a statement sits: what holds on the way in, how a predicate there reads at the start, and what must hold after it.
type Place = {
  readonly precondition: Expression;
  readonly assumption: Expression;
  readonly before: (predicate: Expression) => Expression;
  readonly assigned: ReadonlySet<string>;
  // What earlier assignments leave true where the statement starts.
  readonly established: Expression;
  readonly goal: Expression;
  readonly variables: Program['variables'];
  readonly correctness: Correctness;
  readonly taken: ReadonlySet<string>;
};

type ObligationGroup = {
  readonly loop: boolean;
  readonly obligations: readonly Omit<Obligation, 'loop'>[];
};

function obligationsWithin(
  statement: Statement,
  place: Place,
): readonly ObligationGroup[] {
  switch (statement.kind) {
    case 'assign': {
      return statement.assignments.flatMap(([target, value]) =>
        narrowing(place, value, declaredType(place.variables, target)),
      );
    }
    case 'compose': {
      const steps = statement.statements;

      return steps.flatMap((step, index) => {
        const earlier = compose(...steps.slice(0, index));

        return obligationsWithin(step, {
          ...place,
          before: (predicate) =>
            place.before(
              weakest(
                earlier,
                predicate,
                place.correctness,
                atExitOf(place.taken),
              ),
            ),
          assigned: new Set([
            ...place.assigned,
            ...statementParts(earlier).writes,
          ]),
          established: steps
            .slice(0, index)
            .reduce(establishedAfter, place.established),
          goal: weakest(
            compose(...steps.slice(index + 1)),
            place.goal,
            place.correctness,
            byInvariant,
          ),
        });
      });
    }
    case 'alternative': {
      return statement.commands.flatMap(({ guard: condition, body }) =>
        obligationsWithin(body, {
          ...place,
          before: (predicate) => place.before(implies(condition, predicate)),
        }),
      );
    }
    case 'repetition': {
      return loopObligations(statement, place);
    }
    case 'local': {
      const { inward, outward } = localScope(
        statement,
        place.goal,
        new Set([
          ...place.taken,
          ...everyName(place.precondition),
          ...everyName(place.assumption),
        ]),
      );
      const starts = Object.values(statement.declarations).flatMap(
        ({ type, value }) => narrowing(place, value, type),
      );

      return [
        ...starts,
        ...obligationsWithin(statement.body, {
          ...place,
          // A saved name keeps the outer value, so what still holds of that value where the block starts holds of it.
          precondition: conjoin(
            place.precondition,
            ...[
              ...factsStillHolding(place.precondition, place.assigned),
              ...conjuncts(place.established),
            ]
              .filter((fact) => {
                const named = freeNames(fact);

                return [...inward.keys()].some((name) => named.has(name));
              })
              .map((fact) => substitute(fact, inward)),
          ),
          before: (predicate) => place.before(substitute(predicate, outward)),
          assigned: new Set([
            ...place.assigned,
            ...Object.keys(statement.declarations),
          ]),
          established: conjoin(
            ...factsStillHolding(
              place.established,
              new Set(Object.keys(statement.declarations)),
            ),
          ),
          goal: substitute(place.goal, inward),
          taken: new Set([
            ...place.taken,
            ...[...inward.values()].flatMap((saved) => [...everyName(saved)]),
          ]),
          variables: {
            ...place.variables,
            ...Object.fromEntries(
              Object.entries(statement.declarations).map(([name, { type }]) => [
                name,
                type,
              ]),
            ),
          },
        }),
      ];
    }
    case 'specification': {
      return frameNarrowing(statement, place);
    }
    case 'skip':
    case 'abort':
    case 'assertion': {
      return [];
    }
  }
}

type SpecificationStatement = Extract<
  Statement,
  { readonly kind: 'specification' }
>;

// Each subrange variable of the frame must lie in its subrange in every state the postcondition allows. The values
// the statement may leave take fresh names, which the obligation, read for every value of its names, reads for every
// value; `entry(x)` reads as `x`, the value at the start.
// That reading is sound only while every case of `weakest` keeps its predicate in a positive position.
function frameNarrowing(
  { frame, precondition, postcondition }: SpecificationStatement,
  place: Place,
): readonly ObligationGroup[] {
  const ended = freshNames(
    [...frame],
    new Set([
      ...place.taken,
      ...everyName(precondition),
      ...everyName(postcondition),
    ]),
  );
  const after = withEntriesAs(
    substitute(
      postcondition,
      new Map(
        [...ended].map(([name, fresh]) => [name, variable(fresh)] as const),
      ),
    ),
    new Map(
      [...entryNames(postcondition)].map((name) => [name, name] as const),
    ),
  );

  return [...ended].flatMap(([name, fresh]) => {
    const type = declaredType(place.variables, name);

    if (typeof type !== 'object') {
      return [];
    }

    return [
      narrowingAt(
        place,
        demand(
          place.correctness,
          precondition,
          implies(after, inSubrange(variable(fresh), type)),
        ),
      ),
    ];
  });
}

// The obligation that a value given to a variable of `type` lies in its subrange, unless its own type keeps it there.
function narrowing(
  place: Place,
  value: Expression,
  type: VariableType | undefined,
): readonly ObligationGroup[] {
  if (typeof type !== 'object' || staysInRange(place.variables, value, type)) {
    return [];
  }

  return [narrowingAt(place, inSubrange(value, type))];
}

// A subrange narrowing whose predicate must hold where the statement starts.
function narrowingAt(place: Place, predicate: Expression): ObligationGroup {
  return {
    loop: false,
    obligations: [
      {
        name: 'subrange narrowing',
        predicate: implies(place.assumption, place.before(predicate)),
      },
    ],
  };
}

function inSubrange(value: Expression, { min, max }: Subrange): Expression {
  return and(atMost(integer(min), value), atMost(value, integer(max)));
}

type RepetitionStatement = Extract<Statement, { readonly kind: 'repetition' }>;

function loopObligations(
  statement: RepetitionStatement,
  place: Place,
): readonly ObligationGroup[] {
  const { commands, invariant, variant } = statement;
  const guards = commands.map(({ guard: condition }) => condition);
  const before = constant(freshName('variant', place.taken));
  const assigned = new Set([
    ...place.assigned,
    ...statementParts(statement).writes,
  ]);
  const facts = factsStillHolding(place.precondition, assigned);
  const partial: readonly Omit<Obligation, 'loop'>[] = [
    {
      name: 'invariant on entry',
      predicate: implies(place.assumption, place.before(invariant)),
    },
    {
      name: 'step keeps the invariant',
      predicate: implies(
        conjoin(...facts, invariant),
        conjoin(
          ...guards.map(definedness),
          ...commands.map(({ guard: condition, body }) =>
            implies(
              condition,
              weakest(body, invariant, place.correctness, byInvariant),
            ),
          ),
        ),
      ),
    },
    {
      name: 'invariant and negated guards give the goal',
      predicate: implies(
        conjoin(...facts, invariant, ...guards.map(not)),
        place.goal,
      ),
    },
  ];
  const termination: readonly Omit<Obligation, 'loop'>[] = [
    {
      name: 'variant positive while a guard holds',
      predicate: implies(
        conjoin(...facts, invariant, disjoin(...guards)),
        atLeast(variant, integer(0n)),
      ),
    },
    {
      name: 'step lowers the variant',
      predicate: implies(
        conjoin(...facts, invariant, equal(variant, before)),
        conjoin(
          ...commands.map(({ guard: condition, body }) =>
            implies(
              condition,
              weakest(
                body,
                less(variant, before),
                'total',
                atExitOf(place.taken),
              ),
            ),
          ),
        ),
      ),
    },
  ];

  return [
    {
      loop: true,
      obligations:
        place.correctness === 'total' ? [...partial, ...termination] : partial,
    },
    ...commands.flatMap(({ guard: condition, body }) =>
      obligationsWithin(body, {
        ...place,
        assumption: conjoin(...facts, invariant, condition),
        before: (predicate) => predicate,
        assigned,
        established: conjoin(...factsStillHolding(place.established, assigned)),
        goal: invariant,
      }),
    ),
  ];
}

// A predicate that reads nothing the loop writes still holds after it. Otherwise it must follow from the invariant and
// the negated guards in every state the loop can end in: the written names take fresh names, which an obligation, read
// for every value of its names, reads for every value they can end with.
// That reading is sound only while every case of `weakest` keeps its predicate in a positive position.
function atExit(
  statement: RepetitionStatement,
  predicate: Expression,
  taken: ReadonlySet<string>,
): Expression {
  const written = changedNames(statement);
  const read = freeNames(predicate);

  if (![...written].some((name) => read.has(name))) {
    return predicate;
  }

  const exit = conjoin(
    statement.invariant,
    ...statement.commands.map(({ guard: condition }) => not(condition)),
  );
  const renamed = freshNames(
    [...written],
    new Set([...taken, ...everyName(predicate), ...everyName(exit)]),
  );
  const ended = new Map(
    [...renamed].map(([name, fresh]) => [name, variable(fresh)] as const),
  );

  return implies(substitute(exit, ended), substitute(predicate, ended));
}

// The names a statement can leave changed: what it writes, less what a local block declares for itself.
function changedNames(statement: Statement): ReadonlySet<string> {
  switch (statement.kind) {
    case 'local': {
      const declared = new Set(Object.keys(statement.declarations));

      return new Set(
        [...changedNames(statement.body)].filter((name) => !declared.has(name)),
      );
    }
    case 'compose': {
      return new Set(
        statement.statements.flatMap((step) => [...changedNames(step)]),
      );
    }
    case 'alternative':
    case 'repetition': {
      return new Set(
        statement.commands.flatMap(({ body }) => [...changedNames(body)]),
      );
    }
    default: {
      return new Set(statementParts(statement).writes);
    }
  }
}

// What holds after `step` of what held before it, and what an assignment step sets: a target equals its value where
// the value reads no name the step writes.
function establishedAfter(known: Expression, step: Statement): Expression {
  const written = new Set(statementParts(step).writes);
  const set =
    step.kind === 'assign'
      ? step.assignments.flatMap(([target, value]) =>
          [...freeNames(value)].every((name) => !written.has(name))
            ? [equal(variable(target), value)]
            : [],
        )
      : [];

  return conjoin(...factsStillHolding(known, written), ...set);
}

// The conjuncts of the precondition that still hold where nothing in `written` has the value it had at the start.
// A caller renames a shadowed name only after this, so a fact about a value changed before the block is never kept.
function factsStillHolding(
  precondition: Expression,
  written: ReadonlySet<string>,
): readonly Expression[] {
  return conjuncts(precondition).filter((fact) =>
    [...freeNames(fact)].every((name) => !written.has(name)),
  );
}

function conjuncts(expression: Expression): readonly Expression[] {
  if (expression.kind === 'and') {
    return [...conjuncts(expression.left), ...conjuncts(expression.right)];
  }

  return isTrue(expression) ? [] : [expression];
}

type Subrange = Extract<VariableType, { readonly kind: 'subrange' }>;

function staysInRange(
  variables: Program['variables'],
  value: Expression,
  { min, max }: Subrange,
): boolean {
  if (value.kind === 'integer') {
    return min <= value.value && value.value <= max;
  }

  const source =
    value.kind === 'variable' ? declaredType(variables, value.name) : undefined;

  return typeof source === 'object' && min <= source.min && source.max <= max;
}

// Only the record's own names are declared, so `__proto__` or `toString` never reads an object prototype.
function declaredType(
  variables: Program['variables'],
  name: string,
): VariableType | undefined {
  return Object.hasOwn(variables, name) ? variables[name] : undefined;
}

export type Correctness = 'total' | 'partial';

// A failed condition aborts: total correctness needs it to hold, partial correctness only assumes it.
function demand(
  correctness: Correctness,
  condition: Expression,
  predicate: Expression,
): Expression {
  if (correctness === 'total') {
    return conjoin(condition, predicate);
  }

  return isTrue(condition) ? predicate : implies(condition, predicate);
}

// Under total correctness the rest is read only where the definedness holds, so an undefined term gives false, not undefined.
function requireDefined(
  correctness: Correctness,
  conditions: readonly Expression[],
  rest: readonly Expression[],
): Expression {
  const defined = conjoin(...conditions);

  if (correctness === 'partial' || isTrue(defined)) {
    return conjoin(...conditions, ...rest);
  }

  return cand(defined, conjoin(...rest));
}

type LocalStatement = Extract<Statement, { readonly kind: 'local' }>;

// Outer variables the block shadows are kept under fresh names inside it (`inward`), and restored with each declared name set to its value (`outward`).
function localScope(
  statement: LocalStatement,
  outer: Expression,
  inScope: ReadonlySet<string>,
): {
  readonly inward: ReadonlyMap<string, Expression>;
  readonly outward: ReadonlyMap<string, Expression>;
} {
  const declared = Object.entries(statement.declarations);
  const taken = new Set([
    ...inScope,
    ...everyName(outer),
    ...statementNames(statement),
  ]);
  const saved = freshNames(
    declared.map(([name]) => name).filter((name) => freeNames(outer).has(name)),
    taken,
  );

  return {
    inward: new Map(
      [...saved].map(([name, fresh]) => [name, variable(fresh)] as const),
    ),
    outward: new Map([
      ...declared.map(([name, { value }]) => [name, value] as const),
      ...[...saved].map(([name, fresh]) => [fresh, variable(name)] as const),
    ]),
  };
}

type StatementParts = {
  readonly reads: readonly Expression[];
  readonly writes: readonly string[];
};

function statementParts(statement: Statement): StatementParts {
  switch (statement.kind) {
    case 'skip':
    case 'abort': {
      return { reads: [], writes: [] };
    }
    case 'assign': {
      return {
        reads: statement.assignments.map(([, value]) => value),
        writes: statement.assignments.map(([target]) => target),
      };
    }
    case 'compose': {
      return joinParts(statement.statements.map(statementParts));
    }
    case 'alternative': {
      return joinParts(statement.commands.map(commandParts));
    }
    case 'repetition': {
      return joinParts([
        { reads: [statement.invariant, statement.variant], writes: [] },
        ...statement.commands.map(commandParts),
      ]);
    }
    case 'local': {
      const declared = Object.entries(statement.declarations);

      return joinParts([
        {
          reads: declared.map(([, { value }]) => value),
          writes: declared.map(([name]) => name),
        },
        statementParts(statement.body),
      ]);
    }
    case 'assertion': {
      return { reads: [statement.predicate], writes: [] };
    }
    case 'specification': {
      return {
        reads: [statement.precondition, statement.postcondition],
        writes: statement.frame,
      };
    }
  }
}

function commandParts({
  guard: condition,
  body,
}: GuardedCommand): StatementParts {
  return joinParts([{ reads: [condition], writes: [] }, statementParts(body)]);
}

function joinParts(parts: readonly StatementParts[]): StatementParts {
  return {
    reads: parts.flatMap(({ reads }) => reads),
    writes: parts.flatMap(({ writes }) => writes),
  };
}

function statementNames(statement: Statement): ReadonlySet<string> {
  const { reads, writes } = statementParts(statement);

  return new Set([...writes, ...reads.flatMap((read) => [...everyName(read)])]);
}

export function wp(statement: Statement, predicate: Expression): Expression {
  return weakest(statement, predicate, 'total', byInvariant);
}

export function wlp(statement: Statement, predicate: Expression): Expression {
  return weakest(statement, predicate, 'partial', byInvariant);
}

export function residue(step: Statement, invariant: Expression): Expression {
  const given = conjuncts(invariant);

  return conjoin(
    ...conjuncts(wp(step, invariant)).filter(
      (conjunct) => !given.some((fact) => sameExpression(fact, conjunct)),
    ),
  );
}

// Which statements a law is sound for: every statement, or only deterministic ones, or only ones with finite choice.
export type LawTag = 'general' | 'deterministic only' | 'continuity only';

export type Law = {
  readonly name: string;
  readonly tag: LawTag;
  readonly rewrite: (predicate: Expression) => Expression | undefined;
};

export const laws: readonly Law[] = Object.freeze([
  unitLaw('true is the unit of and', 'and', true),
  unitLaw('false is the unit of or', 'or', false),
  unitLaw('true is the unit of cand', 'cand', true),
  unitLaw('false is the unit of cor', 'cor', false),
  shortCircuitLaw('false cand anything is false', 'cand', false),
  shortCircuitLaw('true cor anything is true', 'cor', true),
  generalLaw('true implies P is P', (predicate) =>
    predicate.kind === 'implies' && isTrue(predicate.left)
      ? predicate.right
      : undefined,
  ),
  generalLaw('P implies false is not P', (predicate) =>
    predicate.kind === 'implies' && isBoolean(predicate.right, false)
      ? not(predicate.left)
      : undefined,
  ),
  generalLaw('not of a truth value is the other one', (predicate) =>
    predicate.kind === 'not' && predicate.operand.kind === 'boolean'
      ? bool(!predicate.operand.value)
      : undefined,
  ),
  generalLaw('not not P is P', (predicate) =>
    predicate.kind === 'not' && predicate.operand.kind === 'not'
      ? predicate.operand.operand
      : undefined,
  ),
  idempotenceLaw('P and P is P', 'and'),
  idempotenceLaw('P or P is P', 'or'),
]);

function idempotenceLaw(name: string, kind: 'and' | 'or'): Law {
  return generalLaw(name, (predicate) =>
    predicate.kind === kind && sameExpression(predicate.left, predicate.right)
      ? predicate.left
      : undefined,
  );
}

function generalLaw(name: string, rewrite: Law['rewrite']): Law {
  return Object.freeze<Law>({ name, tag: 'general', rewrite });
}

// Only a left operand decides: the right one is never read, and a decisive right operand does not decide where the left is undefined.
function shortCircuitLaw(
  name: string,
  kind: 'cand' | 'cor',
  decisive: boolean,
): Law {
  return generalLaw(name, (predicate) =>
    predicate.kind === kind && isBoolean(predicate.left, decisive)
      ? predicate.left
      : undefined,
  );
}

// A unit on either side leaves the other operand, whose value, undefined included, the whole then has.
function unitLaw(
  name: string,
  kind: 'and' | 'or' | 'cand' | 'cor',
  unit: boolean,
): Law {
  return generalLaw(name, (predicate) => {
    if (predicate.kind !== kind) {
      return undefined;
    }

    if (isBoolean(predicate.right, unit)) {
      return predicate.left;
    }

    return isBoolean(predicate.left, unit) ? predicate.right : undefined;
  });
}

function isBoolean(expression: Expression, value: boolean): boolean {
  return expression.kind === 'boolean' && expression.value === value;
}

// Every law makes the predicate smaller, so simplifying again after a rewrite ends.
export function simplify(predicate: Expression): Expression {
  const inner = withSimplifiedParts(predicate);
  const rewritten = laws
    .map((law) => law.rewrite(inner))
    .find((result) => result !== undefined);

  return rewritten === undefined ? inner : simplify(rewritten);
}

function withSimplifiedParts(expression: Expression): Expression {
  switch (expression.kind) {
    case 'variable':
    case 'constant':
    case 'entry':
    case 'integer':
    case 'boolean': {
      return expression;
    }
    case 'negate':
    case 'not': {
      return unary(expression.kind, simplify(expression.operand));
    }
    case 'forall':
    case 'exists': {
      const { kind, dummy, range, term } = expression;

      return quantified(kind, dummy, simplify(range), simplify(term));
    }
    default: {
      return binary(
        expression.kind,
        simplify(expression.left),
        simplify(expression.right),
      );
    }
  }
}

// Two expressions are the same when they have the same kind and the same parts, part by part.
function sameExpression(left: Expression, right: Expression): boolean {
  if (left.kind !== right.kind) {
    return false;
  }

  switch (left.kind) {
    case 'variable':
    case 'constant':
    case 'entry': {
      return 'name' in right && left.name === right.name;
    }
    case 'integer':
    case 'boolean': {
      return 'value' in right && left.value === right.value;
    }
    case 'negate':
    case 'not': {
      return 'operand' in right && sameExpression(left.operand, right.operand);
    }
    case 'forall':
    case 'exists': {
      return (
        'dummy' in right &&
        left.dummy === right.dummy &&
        sameExpression(left.range, right.range) &&
        sameExpression(left.term, right.term)
      );
    }
    default: {
      return (
        'left' in right &&
        sameExpression(left.left, right.left) &&
        sameExpression(left.right, right.right)
      );
    }
  }
}

// How `weakest` reads a repetition: by its invariant, or at its exit, keeping its fresh names apart from `taken`.
type LoopReading =
  | { readonly at: 'invariant' }
  | { readonly at: 'exit'; readonly taken: ReadonlySet<string> };

const byInvariant: LoopReading = Object.freeze({ at: 'invariant' });

function atExitOf(taken: ReadonlySet<string>): LoopReading {
  return { at: 'exit', taken };
}

function loopReading(
  statement: RepetitionStatement,
  predicate: Expression,
  loops: LoopReading,
): Expression {
  switch (loops.at) {
    case 'invariant': {
      return statement.invariant;
    }
    case 'exit': {
      return atExit(statement, predicate, loops.taken);
    }
  }
}

function weakest(
  statement: Statement,
  predicate: Expression,
  correctness: Correctness,
  loops: LoopReading,
): Expression {
  switch (statement.kind) {
    case 'skip': {
      return predicate;
    }
    case 'abort': {
      return bool(correctness === 'partial');
    }
    case 'assign': {
      return requireDefined(
        correctness,
        statement.assignments.map(([, value]) => definedness(value)),
        [substitute(predicate, new Map(statement.assignments))],
      );
    }
    case 'compose': {
      return statement.statements.reduceRight<Expression>(
        (after, step) => weakest(step, after, correctness, loops),
        predicate,
      );
    }
    case 'alternative': {
      const guards = statement.commands.map(
        ({ guard: condition }) => condition,
      );

      return requireDefined(correctness, guards.map(definedness), [
        correctness === 'total' ? disjoin(...guards) : bool(true),
        ...statement.commands.map(({ guard: condition, body }) =>
          implies(condition, weakest(body, predicate, correctness, loops)),
        ),
      ]);
    }
    // A repetition's precondition is its invariant; the loop obligations from `obligations` make it sufficient for the
    // loop's goal, and only for that, so an obligation that carries another predicate across reads it at the exit.
    case 'repetition': {
      return loopReading(statement, predicate, loops);
    }
    case 'local': {
      const { inward, outward } = localScope(statement, predicate, new Set());

      return requireDefined(
        correctness,
        Object.values(statement.declarations).map(({ value }) =>
          definedness(value),
        ),
        [
          substitute(
            weakest(
              statement.body,
              substitute(predicate, inward),
              correctness,
              loops,
            ),
            outward,
          ),
        ],
      );
    }
    case 'assertion': {
      return demand(correctness, statement.predicate, predicate);
    }
    case 'specification': {
      const { frame, precondition, postcondition } = statement;
      const taken = new Set([
        ...frame,
        ...[precondition, postcondition, predicate].flatMap((part) => [
          ...everyName(part),
        ]),
      ]);
      const starts = freshNames([...entryNames(postcondition)], taken);
      const bound = frame.reduceRight<Expression>(
        (term, name) => forall(name, bool(true), term),
        implies(withEntriesAs(postcondition, starts), predicate),
      );

      return demand(
        correctness,
        precondition,
        substitute(
          bound,
          new Map(
            [...starts].map(
              ([name, start]) => [start, variable(name)] as const,
            ),
          ),
        ),
      );
    }
  }
}
