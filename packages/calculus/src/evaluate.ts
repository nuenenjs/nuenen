import type { BoolExpr, IntExpr } from './ast.ts';

/** A variable assignment. A variable absent from it reads as `0` (`Int`) or `false` (`Bool`). */
export type State = Readonly<Record<string, bigint | boolean>>;

/**
 * Evaluates a predicate at one state. This is the ONE evaluator: the calculus owns it, and the checker and the
 * tests read through it rather than keeping copies that drift apart.
 *
 * A quantifier has no declared binder domain, so this throws {@link UnboundedQuantifierError} instead of inventing
 * one. Evaluating `forall i. i <= 2` over a guessed `{-1, 0, 1}` would report it true while `i = 3` refutes it.
 */
export function evaluate(expr: BoolExpr, state: State): boolean {
  return evalBool(expr, state);
}

function evalBool(expr: BoolExpr, state: State): boolean {
  switch (expr.kind) {
    case 'bool-lit':
      return expr.value;
    case 'bool-var': {
      const value = state[expr.name];

      return typeof value === 'boolean' ? value : false;
    }
    case 'not':
      return !evalBool(expr.expr, state);
    case 'and':
      return evalBool(expr.left, state) && evalBool(expr.right, state);
    case 'or':
      return evalBool(expr.left, state) || evalBool(expr.right, state);
    case 'implies':
      return !evalBool(expr.left, state) || evalBool(expr.right, state);
    case 'eq':
      return evalInt(expr.left, state) === evalInt(expr.right, state);
    case 'lt':
      return evalInt(expr.left, state) < evalInt(expr.right, state);
    case 'le':
      return evalInt(expr.left, state) <= evalInt(expr.right, state);
    case 'forall':
    case 'exists':
      throw new UnboundedQuantifierError(
        expr.binders.map((binder) => binder.name),
      );
  }
}

export class UnboundedQuantifierError extends Error {
  public readonly binders: readonly string[];

  public constructor(binders: readonly string[]) {
    super(
      `the binder set of \`${binders.join(', ')}\` is not declared, so this quantifier cannot be evaluated`,
    );
    this.name = 'UnboundedQuantifierError';
    this.binders = binders;
  }
}

/**
 * True when the predicate can be evaluated at a state. A quantifier cannot be, which is the honest answer rather
 * than a guess at its domain.
 */
export function isStateEvaluable(expr: BoolExpr): boolean {
  switch (expr.kind) {
    case 'bool-lit':
    case 'bool-var':
      return true;
    case 'not':
      return isStateEvaluable(expr.expr);
    case 'and':
    case 'or':
    case 'implies':
      return isStateEvaluable(expr.left) && isStateEvaluable(expr.right);
    case 'eq':
    case 'lt':
    case 'le':
      return isTermEvaluable(expr.left) && isTermEvaluable(expr.right);
    case 'forall':
    case 'exists':
      return false;
  }
}

function isTermEvaluable(expr: IntExpr): boolean {
  switch (expr.kind) {
    case 'int-lit':
    case 'int-var':
      return true;
    case 'int-neg':
      return isTermEvaluable(expr.expr);
    case 'int-add':
    case 'int-sub':
    case 'int-mul':
      return isTermEvaluable(expr.left) && isTermEvaluable(expr.right);
  }
}

function evalInt(expr: IntExpr, state: State): bigint {
  switch (expr.kind) {
    case 'int-lit':
      return expr.value;
    case 'int-var': {
      const value = state[expr.name];

      return typeof value === 'bigint' ? value : 0n;
    }
    case 'int-neg':
      return -evalInt(expr.expr, state);
    case 'int-add':
      return evalInt(expr.left, state) + evalInt(expr.right, state);
    case 'int-sub':
      return evalInt(expr.left, state) - evalInt(expr.right, state);
    case 'int-mul':
      return evalInt(expr.left, state) * evalInt(expr.right, state);
  }
}
