import type {
  BoolExpr,
  IntExpr,
  Predicate,
  Statement,
  VarDecl,
} from './ast.ts';

export function substInt(expr: IntExpr, name: string, value: IntExpr): IntExpr {
  switch (expr.kind) {
    case 'int-lit':
      return expr;
    case 'int-var':
      return expr.name === name ? value : expr;
    case 'int-neg':
      return { kind: 'int-neg', expr: substInt(expr.expr, name, value) };
    case 'int-add':
    case 'int-sub':
    case 'int-mul':
      return {
        kind: expr.kind,
        left: substInt(expr.left, name, value),
        right: substInt(expr.right, name, value),
      };
  }
}

function substBoolInExpr(
  expr: BoolExpr,
  name: string,
  value: IntExpr | BoolExpr,
  sort: 'Int' | 'Bool',
): BoolExpr {
  switch (expr.kind) {
    case 'bool-lit':
      return expr;
    case 'bool-var':
      return expr.name === name && sort === 'Bool' && typeof value !== 'bigint'
        ? isBool(value)
          ? value
          : expr
        : expr;
    case 'not':
      return {
        kind: 'not',
        expr: substBoolInExpr(expr.expr, name, value, sort),
      };
    case 'and':
    case 'or':
    case 'implies':
      return {
        kind: expr.kind,
        left: substBoolInExpr(expr.left, name, value, sort),
        right: substBoolInExpr(expr.right, name, value, sort),
      };
    case 'eq':
    case 'lt':
    case 'le': {
      const int = sort === 'Int' ? asInt(value) : undefined;

      return int === undefined
        ? expr
        : {
            kind: expr.kind,
            left: substInt(expr.left, name, int),
            right: substInt(expr.right, name, int),
          };
    }
    case 'forall':
    case 'exists':
      return {
        kind: expr.kind,
        binders: expr.binders,
        body: substBoolInExpr(expr.body, name, value, sort),
      };
  }
}

function isBool(value: IntExpr | BoolExpr): value is BoolExpr {
  switch (value.kind) {
    case 'bool-lit':
    case 'bool-var':
    case 'not':
    case 'and':
    case 'or':
    case 'implies':
    case 'eq':
    case 'lt':
    case 'le':
    case 'forall':
    case 'exists':
      return true;
    case 'int-lit':
    case 'int-var':
    case 'int-neg':
    case 'int-add':
    case 'int-sub':
    case 'int-mul':
      return false;
  }
}

function asInt(value: IntExpr | BoolExpr): IntExpr | undefined {
  switch (value.kind) {
    case 'int-lit':
    case 'int-var':
    case 'int-neg':
    case 'int-add':
    case 'int-sub':
    case 'int-mul':
      return value;
    default:
      return undefined;
  }
}

export function substIntPredicate(
  predicate: Predicate,
  name: string,
  value: IntExpr,
): Predicate {
  return substBoolInExpr(predicate, name, value, 'Int');
}

export function substBoolPredicate(
  predicate: Predicate,
  name: string,
  value: BoolExpr,
): Predicate {
  return substBoolInExpr(predicate, name, value, 'Bool');
}

export function freeVariables(expr: IntExpr | BoolExpr): ReadonlySet<string> {
  const found = new Set<string>();

  collect(expr, found);

  return found;
}

function collect(expr: IntExpr | BoolExpr, into: Set<string>): void {
  switch (expr.kind) {
    case 'int-lit':
    case 'bool-lit':
      return;
    case 'int-var':
    case 'bool-var':
      into.add(expr.name);
      return;
    case 'int-neg':
      collect(expr.expr, into);
      return;
    case 'not':
      collect(expr.expr, into);
      return;
    case 'int-add':
    case 'int-sub':
    case 'int-mul':
    case 'and':
    case 'or':
    case 'implies':
    case 'eq':
    case 'lt':
    case 'le':
      collect(expr.left, into);
      collect(expr.right, into);
      return;
    case 'forall':
    case 'exists':
      collect(expr.body, into);
      for (const binder of expr.binders) {
        into.delete(binder.name);
      }
      return;
  }
}

export function assignedNames(statement: Statement): ReadonlySet<string> {
  const found = new Set<string>();

  collectAssigned(statement, found);

  return found;
}

function collectAssigned(statement: Statement, into: Set<string>): void {
  switch (statement.kind) {
    case 'skip':
    case 'abort':
      return;
    case 'assign':
      into.add(statement.name);
      return;
    case 'seq':
      collectAssigned(statement.first, into);
      collectAssigned(statement.second, into);
      return;
    case 'if':
      for (const branch of statement.branches) {
        collectAssigned(branch.body, into);
      }
      return;
    case 'do':
      for (const branch of statement.branches) {
        collectAssigned(branch.body, into);
      }
  }
}

export function boundVariables(
  binders: readonly VarDecl[],
): ReadonlySet<string> {
  return new Set(binders.map((binder) => binder.name));
}
