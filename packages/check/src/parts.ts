import type { Expression } from '@nuenen/calculus';

// The same expression with each direct part replaced by what `rewrite` makes of it.
export function withPartsRewritten(
  expression: Expression,
  rewrite: (part: Expression) => Expression,
): Expression {
  if ('operand' in expression) {
    return { ...expression, operand: rewrite(expression.operand) };
  }

  if ('left' in expression) {
    return {
      ...expression,
      left: rewrite(expression.left),
      right: rewrite(expression.right),
    };
  }

  if ('dummy' in expression) {
    return {
      ...expression,
      range: rewrite(expression.range),
      term: rewrite(expression.term),
    };
  }

  return expression;
}
