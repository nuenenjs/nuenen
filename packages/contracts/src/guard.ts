import type {
  IntExpr,
  Predicate,
  Statement,
  State,
} from '../../calculus/src/index.ts';
import { evaluate } from '../../calculus/src/index.ts';
import type { Contract, ContractViolation } from './contract.ts';

export interface ImplementsOptions {
  /** The name a violation quotes. Defaults to the contract's own name, then to an unnamed marker. */
  readonly name?: string;
  /** Called with every violation instead of throwing, so a caller can collect rather than abort. */
  readonly onViolation?: (violation: ContractViolation) => void;
}

/**
 * Checks a function against its contract at run time.
 *
 * `old` names are captured BEFORE the call and never mutated, so an `ensures` can compare the post-state with the
 * pre-state and the snapshot a violation reports is the one the call actually started from.
 *
 * `statement` is not optional and is not derived from `body`: three of the five loop obligations quantify over a
 * branch body, so a contract with a `loop` cannot be normalized without the program it describes, and no slice turns a
 * JavaScript function value into a `Statement`. Passing it explicitly is what makes "one declaration compiles to
 * calculus obligations" true rather than aspirational.
 *
 * The guard checks `requires` before and `ensures` after; a loop is checked through `normalize` and `check`, not by
 * running the loop, because this package does not re-execute a caller's program.
 */
export function implementsContract<Args extends readonly unknown[], R>(
  value: Contract,
  statement: Statement,
  body: (...args: Args) => R,
  options: ImplementsOptions = {},
): (...args: Args) => R {
  const name = options.name ?? value.name ?? 'an unnamed contract';

  return (...args: Args): R => {
    const before = bindArguments(statement, value, args);

    assertCondition(value.requires, before, 'requires', name, options);

    const snapshot = Object.freeze({ ...before });
    const result = body(...args);
    const after = { ...snapshot, ...resultVariable(statement, value, result) };

    assertCondition(ensuresWithOld(value), after, 'ensures', name, options);

    return result;
  };
}

/**
 * A contract speaks about variables by NAME, so the arguments have to reach the formula somehow. This is that link:
 * the statement's assigned names, in order, paired with the call's arguments. A contract whose formula names a variable
 * the call cannot supply is checked against a state that lacks it, and `evaluate` reads a missing integer as `0`, so a
 * mismatch shows up as a refutation rather than a silent pass.
 */
function bindArguments(
  statement: Statement,
  value: Contract,
  args: readonly unknown[],
): Record<string, bigint | boolean> {
  const state: Record<string, bigint | boolean> = {};
  const names = [...argumentsInOrder(statement)];

  names.forEach((argName, index) => {
    const supplied = args[index];

    if (typeof supplied === 'bigint' || typeof supplied === 'boolean') {
      state[argName] = supplied;
    }
  });

  // An `old` binding starts equal to the current value: that is what "before the call" means at the moment the call
  // begins, and the snapshot is frozen before the body runs.
  for (const [from, to] of Object.entries(value.old ?? {})) {
    const current = state[from];

    if (current !== undefined) {
      state[to] = current;
    }
  }

  return state;
}

/**
 * The name a body's RETURN value corresponds to, taken from the contract's declared `result` field.
 *
 * It is DECLARED rather than inferred. Inferring it — "the last name the statement assigns" — was measured wrong: a
 * statement assigning `s` then `n` bound the returned value to `n`, so a contract about `s` was refuted although it
 * held. A returned value with no declared name is left unbound, so a formula about it is refuted rather than quietly
 * satisfied: a contract the guard cannot check must never pass.
 */
function resultVariable(
  statement: Statement,
  value: Contract,
  result: unknown,
): Record<string, bigint | boolean> {
  if (typeof result !== 'bigint' && typeof result !== 'boolean') {
    return {};
  }

  if (value.result === undefined) {
    return {};
  }

  const assigned = assignedNames(statement);

  // A declared result the statement never assigns is a mismatch between the contract and the program, so it is not
  // bound: binding it would make an `ensures` about a variable nothing computes look satisfied.
  return assigned.has(value.result) ? { [value.result]: result } : {};
}

function ensuresWithOld(value: Contract): Predicate | undefined {
  if (value.ensures === undefined) {
    return undefined;
  }

  return value.ensures;
}

function assertCondition(
  condition: Predicate | undefined,
  state: Readonly<Record<string, bigint | boolean>>,
  kind: ContractViolation['condition'],
  name: string,
  options: ImplementsOptions,
): void {
  if (condition === undefined) {
    return;
  }

  if (evaluate(condition, state)) {
    return;
  }

  const violation: ContractViolation = {
    kind: 'contractViolation',
    contract: name,
    condition: kind,
    // Frozen, and copied: the caller receives a record it cannot mutate back into the guard's own state, and two
    // consumers of the same violation cannot see each other's writes. It was a bare copy, so the "immutably" the
    // docstring promises was untrue — a test that only checked passing inputs never reached this line to notice.
    observed: Object.freeze({ ...state }),
    formula: condition,
  };

  if (options.onViolation !== undefined) {
    options.onViolation(violation);

    return;
  }

  throw new ContractViolationError(violation);
}

/** A violation as an exception, carrying the condition, the values and the formula so it can be replayed. */
export class ContractViolationError extends Error {
  public readonly violation: ContractViolation;

  public constructor(violation: ContractViolation) {
    super(
      `${violation.contract}: ${violation.condition} failed with ${renderState(violation.observed)}`,
    );
    this.name = 'ContractViolationError';
    this.violation = violation;
  }
}

function renderState(
  state: Readonly<Record<string, bigint | boolean>>,
): string {
  const entries = Object.entries(state).map(
    ([key, item]) => `${key} = ${String(item)}`,
  );

  return entries.length === 0 ? 'no bound variables' : entries.join(', ');
}

function argumentsInOrder(statement: Statement): ReadonlySet<string> {
  // The variables a statement READS before it assigns them are its inputs. That is a static approximation, and it is
  // deliberate: the alternative is to accept a parameter list a caller has to keep in step with the formula.
  const read = new Set<string>();
  const assigned = new Set<string>();

  const walkExpression = (expr: IntExpr | Predicate): void => {
    switch (expr.kind) {
      case 'int-lit':
      case 'bool-lit':
        return;
      case 'int-var':
      case 'bool-var':
        if (!assigned.has(expr.name)) {
          read.add(expr.name);
        }

        return;
      case 'not':
      case 'int-neg':
        walkExpression(expr.expr);
        return;
      case 'and':
      case 'or':
      case 'implies':
      case 'eq':
      case 'lt':
      case 'le':
      case 'int-add':
      case 'int-sub':
      case 'int-mul':
        walkExpression(expr.left);
        walkExpression(expr.right);
        return;
      case 'forall':
      case 'exists': {
        const bound = new Set(expr.binders.map((binder) => binder.name));
        const inner = [...read].filter((readName) => !bound.has(readName));

        read.clear();
        inner.forEach((kept) => read.add(kept));
        walkExpression(expr.body);
        return;
      }
    }
  };

  const walk = (node: Statement): void => {
    switch (node.kind) {
      case 'skip':
      case 'abort':
        return;
      case 'assign':
        walkExpression(node.expr);
        assigned.add(node.name);
        return;
      case 'seq':
        walk(node.first);
        walk(node.second);
        return;
      case 'if':
      case 'do':
        node.branches.forEach((branch) => {
          walkExpression(branch.guard);
          walk(branch.body);
        });
    }
  };

  walk(statement);

  return read;
}

function assignedNames(statement: Statement): ReadonlySet<string> {
  const found = new Set<string>();

  const walk = (node: Statement): void => {
    switch (node.kind) {
      case 'skip':
      case 'abort':
        return;
      case 'assign':
        found.add(node.name);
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

  return found;
}

export type { State };
