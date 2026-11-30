export type Expression =
  | { readonly kind: 'variable'; readonly name: string }
  | { readonly kind: 'integer'; readonly value: bigint }
  | {
      readonly kind: 'equal';
      readonly left: Expression;
      readonly right: Expression;
    };

export type Statement = { readonly kind: 'skip' };

export function variable(name: string): Expression {
  return Object.freeze<Expression>({ kind: 'variable', name });
}

export function integer(value: bigint): Expression {
  return Object.freeze<Expression>({ kind: 'integer', value });
}

export function equal(left: Expression, right: Expression): Expression {
  return Object.freeze<Expression>({ kind: 'equal', left, right });
}

export function skip(): Statement {
  return Object.freeze<Statement>({ kind: 'skip' });
}

export function wp(_statement: Statement, predicate: Expression): Expression {
  return predicate;
}

export function wlp(_statement: Statement, predicate: Expression): Expression {
  return predicate;
}
