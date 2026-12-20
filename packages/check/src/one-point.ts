import {
  and,
  definedness,
  implies,
  substitute,
  type Expression,
} from '@nuenen/calculus';
import { freeNames } from './names.ts';
import { withPartsRewritten } from './parts.ts';

function conjuncts(expression: Expression): readonly Expression[] {
  return expression.kind === 'and'
    ? [...conjuncts(expression.left), ...conjuncts(expression.right)]
    : [expression];
}

function isTrue(expression: Expression): boolean {
  return expression.kind === 'boolean' && expression.value;
}

// The value a conjunct `dummy = e` gives the dummy, when e never reads it and is defined everywhere.
function pointValue(
  conjunct: Expression,
  dummy: string,
): Expression | undefined {
  if (
    conjunct.kind !== 'equal' ||
    conjunct.left.kind !== 'variable' ||
    conjunct.left.name !== dummy
  ) {
    return undefined;
  }

  const value = conjunct.right;

  return !freeNames(value).has(dummy) && isTrue(definedness(value))
    ? value
    : undefined;
}

function withoutQuantifier(expression: Expression): Expression {
  // A term undefined for some value of the dummy makes the quantifier undefined as z3 reads it, while the rewrite
  // reads only the point; rewriting then would prove what z3 refutes as written.
  if (
    expression.kind !== 'forall' ||
    !isTrue(expression.range) ||
    expression.term.kind !== 'implies' ||
    !isTrue(definedness(expression.term))
  ) {
    return expression;
  }

  const { dummy, term } = expression;
  const given = conjuncts(term.left);
  const values = given.map((conjunct) => pointValue(conjunct, dummy));
  const index = values.findIndex((value) => value !== undefined);
  const value = values[index];

  if (value === undefined) {
    return expression;
  }

  const [first, ...rest] = given.filter((_, at) => at !== index);
  const reduced =
    first === undefined
      ? term.right
      : implies(rest.reduce(and, first), term.right);

  return substitute(reduced, new Map([[dummy, value]]));
}

// The one-point rule: for all d, (d = e and A) implies B is A implies B with e for d. It turns the quantified frame of a
// specification statement's weakest precondition into the values the statement gives the frame.
export function withOnePointRule(expression: Expression): Expression {
  return withoutQuantifier(withPartsRewritten(expression, withOnePointRule));
}
