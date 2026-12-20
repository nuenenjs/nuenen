import type { Expression } from '@nuenen/calculus';

// The same expression with each direct part replaced by what `rewrite` makes of it; the expression itself when
// `rewrite` hands every part back unchanged, so a caller can tell whether anything was rewritten.
export function withPartsRewritten(
  expression: Expression,
  rewrite: (part: Expression) => Expression,
): Expression {
  if ('operand' in expression) {
    const operand = rewrite(expression.operand);

    return operand === expression.operand
      ? expression
      : { ...expression, operand };
  }

  if ('left' in expression) {
    const left = rewrite(expression.left);
    const right = rewrite(expression.right);

    return left === expression.left && right === expression.right
      ? expression
      : { ...expression, left, right };
  }

  if ('dummy' in expression) {
    const range = rewrite(expression.range);
    const term = rewrite(expression.term);

    return range === expression.range && term === expression.term
      ? expression
      : { ...expression, range, term };
  }

  return expression;
}
