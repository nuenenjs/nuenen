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
  | 'implies';

type UnaryOperator = 'negate' | 'not';

export type Expression =
  | { readonly kind: 'variable'; readonly name: string }
  | { readonly kind: 'integer'; readonly value: bigint }
  | { readonly kind: 'boolean'; readonly value: boolean }
  | { readonly kind: UnaryOperator; readonly operand: Expression }
  | {
      readonly kind: BinaryOperator;
      readonly left: Expression;
      readonly right: Expression;
    };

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
    case 'integer':
    case 'boolean': {
      return expression;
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

export type VariableType = 'integer' | 'boolean';

export type Program = {
  readonly variables: Readonly<Record<string, VariableType>>;
  readonly precondition: Expression;
  readonly body: Statement;
  readonly postcondition: Expression;
};

export type ObligationName = 'postcondition';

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
  { precondition, body, postcondition }: Program,
  correctness: 'total' | 'partial' = 'total',
): readonly Obligation[] {
  const transformer = correctness === 'total' ? wp : wlp;

  return Object.freeze([
    Object.freeze<Obligation>({
      name: 'postcondition',
      predicate: implies(precondition, transformer(body, postcondition)),
    }),
  ]);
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
      return substitute(predicate, new Map(statement.assignments));
    }
    case 'compose': {
      return statement.statements.reduceRight<Expression>(
        (after, step) => wlp(step, after),
        predicate,
      );
    }
  }
}
