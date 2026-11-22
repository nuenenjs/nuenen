import type { BoolExpr, IntExpr, Statement } from './ast.ts';

/**
 * Rewrites a statement into passive form: every variable is assigned at most once, so substitution into a
 * postcondition replaces a name with a value rather than nesting one assignment inside another.
 *
 * The LAST assignment of a variable keeps its source name and every earlier one is renamed. That choice is what
 * makes law 11 true — `wp(toPassive(S), Q)` is equivalent to `wp(S, Q)` for the same `Q`. Renaming the last one
 * instead leaves the `x` that `Q` speaks about never assigned, so the rewritten program keeps a free variable the
 * original eliminated: it would be single-assignment but not meaning-preserving.
 *
 * A conditional is refused. Rewriting a branch is straightforward, but merging after one is not: two branches may
 * assign different values to the same variable, and this statement language has no merge-assignment form to say
 * which one wins. Refusing is honest; silently picking one would invent semantics the caller never wrote.
 */
export function toPassive(statement: Statement): Statement {
  const remaining = countAssignments(statement);
  const current = new Map<string, string>();

  return rewrite(statement, { remaining, current, issued: new Map() });
}

interface RewriteState {
  readonly remaining: Map<string, number>;
  readonly current: Map<string, string>;
  /** How many fresh names this pass has already issued per source variable. */
  readonly issued: Map<string, number>;
}

function countAssignments(statement: Statement): Map<string, number> {
  const counts = new Map<string, number>();

  const walk = (node: Statement): void => {
    switch (node.kind) {
      case 'skip':
      case 'abort':
        return;
      case 'assign':
        counts.set(node.name, (counts.get(node.name) ?? 0) + 1);
        return;
      case 'seq':
        walk(node.first);
        walk(node.second);
        return;
      case 'if':
      case 'do':
        node.branches.forEach((branch) => {
          walk(branch.body);
        });
    }
  };

  walk(statement);

  return counts;
}

function rewrite(statement: Statement, state: RewriteState): Statement {
  switch (statement.kind) {
    case 'skip':
    case 'abort':
      return statement;
    case 'assign': {
      const left = (state.remaining.get(statement.name) ?? 1) - 1;

      state.remaining.set(statement.name, left);

      // The expression reads the CURRENT names, because an earlier assignment of the same logical variable is now
      // a differently named physical one. An assignment may bind either sort, so both are renamed.
      const expr = renameExpr(statement.expr, state.current);
      const issued = index(state, statement.name);
      const physical =
        left === 0 ? statement.name : `${statement.name}$${String(issued)}`;

      state.issued.set(statement.name, issued);
      state.current.set(statement.name, physical);

      return { kind: 'assign', name: physical, expr };
    }
    case 'seq':
      return {
        kind: 'seq',
        first: rewrite(statement.first, state),
        second: rewrite(statement.second, state),
      };
    case 'if':
      throw new UnpassiveConditional();
    case 'do':
      throw new UnpassiveLoop();
  }
}

function index(state: RewriteState, name: string): number {
  // Count the renames this pass has already ISSUED for `name`, not the physical names that happen to start with
  // it: `startsWith` counted `xy` while numbering `x`, so two variables could be given the same fresh name.
  return (state.issued.get(name) ?? 0) + 1;
}

function renameExpr(
  expr: IntExpr | BoolExpr,
  current: ReadonlyMap<string, string>,
): IntExpr | BoolExpr {
  switch (expr.kind) {
    case 'bool-lit':
    case 'bool-var':
    case 'not':
    case 'and':
    case 'or':
    case 'implies':
    case 'forall':
    case 'exists':
      return renameBool(expr, current);
    case 'eq':
    case 'lt':
    case 'le':
      return {
        kind: expr.kind,
        left: renameInt(expr.left, current),
        right: renameInt(expr.right, current),
      };
    case 'int-lit':
    case 'int-var':
    case 'int-neg':
    case 'int-add':
    case 'int-sub':
    case 'int-mul':
      return renameInt(expr, current);
  }
}

function renameBool(
  expr: BoolExpr,
  current: ReadonlyMap<string, string>,
): BoolExpr {
  switch (expr.kind) {
    case 'bool-lit':
      return expr;
    case 'bool-var': {
      const physical = current.get(expr.name);

      return physical === undefined
        ? expr
        : { kind: 'bool-var', name: physical };
    }
    case 'not':
      return { kind: 'not', expr: renameBool(expr.expr, current) };
    case 'and':
    case 'or':
    case 'implies':
      return {
        kind: expr.kind,
        left: renameBool(expr.left, current),
        right: renameBool(expr.right, current),
      };
    case 'eq':
    case 'lt':
    case 'le':
      return {
        kind: expr.kind,
        left: renameInt(expr.left, current),
        right: renameInt(expr.right, current),
      };
    case 'forall':
    case 'exists': {
      // A binder shadows its own name, so a rename must not reach under it.
      const bound = new Set(expr.binders.map((binder) => binder.name));
      const inner = new Map([...current].filter(([name]) => !bound.has(name)));

      return {
        kind: expr.kind,
        binders: expr.binders,
        body: renameBool(expr.body, inner),
      };
    }
  }
}

function renameInt(
  expr: IntExpr,
  current: ReadonlyMap<string, string>,
): IntExpr {
  switch (expr.kind) {
    case 'int-lit':
      return expr;
    case 'int-var': {
      const physical = current.get(expr.name);

      return physical === undefined
        ? expr
        : { kind: 'int-var', name: physical };
    }
    case 'int-neg':
      return { kind: 'int-neg', expr: renameInt(expr.expr, current) };
    case 'int-add':
    case 'int-sub':
    case 'int-mul':
      return {
        kind: expr.kind,
        left: renameInt(expr.left, current),
        right: renameInt(expr.right, current),
      };
  }
}

/** A conditional needs a merge form this statement language does not have. */
export class UnpassiveConditional extends Error {
  public constructor() {
    super(
      'a conditional cannot be put in passive form: its branches may assign the same variable, and there is no merge-assignment form to say which assignment wins',
    );
    this.name = 'UnpassiveConditional';
  }
}

/** A repetition has no passive meaning this package can certify. */
export class UnpassiveLoop extends Error {
  public constructor() {
    super('a repetition has no passive meaning this package can certify');
    this.name = 'UnpassiveLoop';
  }
}
