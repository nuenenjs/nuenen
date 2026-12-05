import type { Expression } from '@nuenen/calculus';

// The variables and logical constants an expression reads, outside the quantifiers that bind them.
export function freeNames(expression: Expression): ReadonlySet<string> {
  if (expression.kind === 'variable' || expression.kind === 'constant') {
    return new Set([expression.name]);
  }

  if ('operand' in expression) {
    return freeNames(expression.operand);
  }

  if ('left' in expression) {
    return new Set([
      ...freeNames(expression.left),
      ...freeNames(expression.right),
    ]);
  }

  if ('dummy' in expression) {
    const { dummy, range, term } = expression;

    return new Set(
      [...freeNames(range), ...freeNames(term)].filter(
        (name) => name !== dummy,
      ),
    );
  }

  return new Set();
}

function isVariableNamed(expression: Expression, name: string): boolean {
  return expression.kind === 'variable' && expression.name === name;
}

// A declared range is `lower <= dummy and dummy < upper`, the one form calculus's evaluate enumerates.
export function hasUndeclaredRange(expression: Expression): boolean {
  if ('operand' in expression) {
    return hasUndeclaredRange(expression.operand);
  }

  if ('left' in expression) {
    return (
      hasUndeclaredRange(expression.left) ||
      hasUndeclaredRange(expression.right)
    );
  }

  if ('dummy' in expression) {
    const { dummy, range, term } = expression;
    const declared =
      range.kind === 'and' &&
      range.left.kind === 'atMost' &&
      range.right.kind === 'less' &&
      isVariableNamed(range.left.right, dummy) &&
      isVariableNamed(range.right.left, dummy);

    return !declared || hasUndeclaredRange(range) || hasUndeclaredRange(term);
  }

  return false;
}
