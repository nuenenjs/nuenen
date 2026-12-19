import {
  add,
  bool,
  equal,
  implies,
  integer,
  substitute,
  type Expression,
} from '@nuenen/calculus';

function isConstant(expression: Expression): boolean {
  return expression.kind === 'integer' || expression.kind === 'boolean';
}

// Leibniz: under the antecedent x = c, the consequent may have c in place of x.
function reduceImplication(
  antecedent: Expression,
  consequent: Expression,
): Expression {
  if (
    antecedent.kind === 'equal' &&
    antecedent.left.kind === 'variable' &&
    isConstant(antecedent.right)
  ) {
    return reduce(
      substitute(
        consequent,
        new Map([[antecedent.left.name, antecedent.right]]),
      ),
    );
  }

  return implies(antecedent, reduce(consequent));
}

function reduce(expression: Expression): Expression {
  switch (expression.kind) {
    case 'implies': {
      return reduceImplication(expression.left, expression.right);
    }
    case 'add': {
      const left = reduce(expression.left);
      const right = reduce(expression.right);

      return left.kind === 'integer' && right.kind === 'integer'
        ? integer(left.value + right.value)
        : add(left, right);
    }
    case 'equal': {
      const left = reduce(expression.left);
      const right = reduce(expression.right);

      // Stryker disable next-line LogicalOperator: with one side not a number the comparison gives false, and only true proves anything
      return left.kind === 'integer' && right.kind === 'integer'
        ? bool(left.value === right.value)
        : equal(left, right);
    }
    default: {
      return expression;
    }
  }
}

export function provesByRule(predicate: Expression): boolean {
  const reduced = reduce(predicate);

  return reduced.kind === 'boolean' && reduced.value;
}
