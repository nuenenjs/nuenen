import type {
  BoolExpr,
  GuardedBranch,
  IntExpr,
  Predicate,
  Statement,
  WpOptions,
} from './ast.ts';
import { substBoolPredicate, substIntPredicate } from './substitute.ts';

export const TRUE: BoolExpr = { kind: 'bool-lit', value: true };
export const FALSE: BoolExpr = { kind: 'bool-lit', value: false };

export function and(left: BoolExpr, right: BoolExpr): BoolExpr {
  return { kind: 'and', left, right };
}

export function or(left: BoolExpr, right: BoolExpr): BoolExpr {
  return { kind: 'or', left, right };
}

export function implies(left: BoolExpr, right: BoolExpr): BoolExpr {
  return { kind: 'implies', left, right };
}

export function not(expr: BoolExpr): BoolExpr {
  return { kind: 'not', expr };
}

export function conjunction(exprs: readonly BoolExpr[]): BoolExpr {
  return exprs.reduce<BoolExpr>((left, right) => and(left, right), TRUE);
}

export function disjunction(exprs: readonly BoolExpr[]): BoolExpr {
  return exprs.reduce<BoolExpr>((left, right) => or(left, right), FALSE);
}

export type Transformer = 'wp' | 'wlp';

export function weakestPrecondition(
  statement: Statement,
  post: Predicate,
  options: WpOptions,
): Predicate {
  return transform('wp', statement, post, options);
}

export function weakestLiberalPrecondition(
  statement: Statement,
  post: Predicate,
  options: WpOptions,
): Predicate {
  return transform('wlp', statement, post, options);
}

function transform(
  which: Transformer,
  statement: Statement,
  post: Predicate,
  options: WpOptions,
): Predicate {
  switch (statement.kind) {
    case 'skip':
      return post;
    case 'abort':
      return which === 'wp' ? FALSE : TRUE;
    case 'assign':
      return assign(statement.name, statement.expr, post);
    case 'seq':
      return transform(
        which,
        statement.first,
        transform(which, statement.second, post, options),
        options,
      );
    case 'if':
      return alternative(which, statement.branches, post, options);
    case 'do':
      throw new LoopUncomputed();
  }
}

function isIntExpr(expr: IntExpr | BoolExpr): expr is IntExpr {
  switch (expr.kind) {
    case 'int-lit':
    case 'int-var':
    case 'int-neg':
    case 'int-add':
    case 'int-sub':
    case 'int-mul':
      return true;
    default:
      return false;
  }
}

function assign(
  name: string,
  expr: IntExpr | BoolExpr,
  post: Predicate,
): Predicate {
  return isIntExpr(expr)
    ? substIntPredicate(post, name, expr)
    : substBoolPredicate(post, name, expr);
}

function alternative(
  which: Transformer,
  branches: readonly GuardedBranch[],
  post: Predicate,
  options: WpOptions,
): Predicate {
  const guarded = branches.map((branch) =>
    implies(branch.guard, transform(which, branch.body, post, options)),
  );

  const body = conjunction(guarded);

  return which === 'wp'
    ? and(disjunction(branches.map((branch) => branch.guard)), body)
    : body;
}

export class LoopUncomputed extends Error {
  constructor() {
    super('loopUncomputed');
    this.name = 'LoopUncomputed';
  }
}
