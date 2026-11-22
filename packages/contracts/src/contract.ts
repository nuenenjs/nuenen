import type {
  Domain,
  IntExpr,
  Predicate,
  Statement,
} from '../../calculus/src/index.ts';
import { obligations } from '../../calculus/src/index.ts';

/**
 * A contract is data. Every field is optional; a contract with only `ensures` is complete.
 *
 * There is no annotation syntax anywhere in this design, and the reason is not stylistic. A malformed contract VALUE
 * fails to typecheck before anything runs; a malformed annotation comment is still a string, unparsed until a separate
 * tool looks at it. A value is importable, comparable, reusable by a runtime guard and a proof at once, and a contract
 * nothing implements is an unused variable a linter can see.
 */
export interface Contract {
  readonly requires?: Predicate;
  readonly ensures?: Predicate;
  /**
   * Names bound to the PRE-call value of a variable, so an `ensures` can speak about what changed. The map is
   * capture-once and immutable: `old: { x: 'x0' }` means "whatever `x` was before the call is now called `x0`".
   */
  readonly old?: Readonly<Record<string, string>>;
  readonly loop?: {
    readonly invariant: Predicate;
    readonly decreases: IntExpr;
  };
  /**
   * Optional. Declaring it upgrades the test surface from sampling to exhaustive enumeration, and it is the *only*
   * thing that can: without it, `check` reports `noCounterexample`, never `proved`.
   */
  readonly domain?: Readonly<Record<string, Domain>>;
  readonly pure?: true;
  /** A name a violation report can carry, so a caller knows which contract failed. */
  readonly name?: string;
  /**
   * The variable the body's RETURN value corresponds to.
   *
   * Required whenever the guarded function returns a value an `ensures` speaks about: the guard cannot infer it, and
   * inferring "the last name the statement assigns" was measured wrong — a statement assigning `s` then `n` bound the
   * result to `n`, so a contract about `s` was refuted although it held.
   */
  readonly result?: string;
}

/** Identity, so a contract written inline still reads as a value with every field checked. */
export function contract(value: Contract): Contract {
  return value;
}

export function requires(predicate: Predicate): Contract {
  return { requires: predicate };
}

export function ensures(predicate: Predicate): Contract {
  return { ensures: predicate };
}

/** A contract value with a readable name, which is what a violation report quotes. */
export function named(name: string, value: Contract): Contract {
  return { ...value, name };
}

export interface ContractViolation {
  readonly kind: 'contractViolation';
  readonly contract: string;
  /**
   * Which runtime condition failed.
   *
   * Only the two the guard actually checks. An `invariant` or `decreases` member was declared here and no code ever
   * produced one — the guard does not re-execute a caller's loop, so it cannot observe either — and a violation kind
   * nothing emits is a promise a consumer could branch on and never receive. Loop conditions are static obligations
   * (`Obligation` in the calculus), reported as refuted verdicts rather than as violations.
   */
  readonly condition: 'requires' | 'ensures';
  readonly observed: Readonly<Record<string, bigint | boolean>>;
  readonly formula: Predicate;
}

/** The one normal form every consumer reads. Never the raw contract. */
export interface ObligationSet {
  readonly obligations: readonly ReturnType<typeof obligations>[number][];
  readonly domain?: Readonly<Record<string, Domain>>;
}

/** A contract declared a `loop` but the caller supplied no statement to quantify the loop obligations over. */
export class LoopWithoutStatement extends Error {
  public constructor() {
    super(
      'this contract declares a loop, and three of the five loop obligations quantify over a branch body, so it cannot be normalized without the statement it describes',
    );
    this.name = 'LoopWithoutStatement';
  }
}

/**
 * `normalize` is the one normal form, and every consumer reads it: the runtime guard, the generated test, and the
 * lint rule. A consumer reading the raw contract instead is how the three surfaces drift apart.
 *
 * `postcondition` is the contract's `ensures`, which the loop obligations need and which a contract may omit; when it
 * is omitted the loop is checked for preservation, non-negativity and decrease but not for exit.
 */
export function normalize(
  value: Contract,
  statement: Statement,
  postcondition: Predicate = value.ensures ?? { kind: 'bool-lit', value: true },
): ObligationSet {
  const precondition = value.requires ?? { kind: 'bool-lit', value: true };
  const withLoop: Statement =
    value.loop === undefined
      ? statement
      : attachLoop(statement, value.loop.invariant, value.loop.decreases);

  return {
    obligations: obligations(withLoop, postcondition, 'total', precondition),
    ...(value.domain === undefined ? {} : { domain: value.domain }),
  };
}

/**
 * A contract's `loop` field describes the loop the statement contains. Attaching it puts the declaration and the
 * program in one place instead of a ledger that can disagree with the code: the contract says what the invariant is,
 * and the statement says what the loop does.
 *
 * A contract declaring a `loop` while the statement contains none is a mismatch worth failing on: the caller meant one
 * of the two and wrote the other.
 */
function attachLoop(
  statement: Statement,
  invariant: Predicate,
  decreases: IntExpr,
): Statement {
  if (!containsLoop(statement)) {
    throw new LoopWithoutStatement();
  }

  const walk = (node: Statement): Statement => {
    switch (node.kind) {
      case 'skip':
      case 'abort':
      case 'assign':
        return node;
      case 'seq':
        return {
          kind: 'seq',
          first: walk(node.first),
          second: walk(node.second),
        };
      case 'if':
        return {
          kind: 'if',
          branches: node.branches.map((branch) => ({
            guard: branch.guard,
            body: walk(branch.body),
          })),
        };
      case 'do':
        // The contract is the authority on what this loop claims, so it overwrites the statement's own fields rather
        // than leaving two declarations to drift.
        return {
          kind: 'do',
          branches: node.branches.map((branch) => ({
            guard: branch.guard,
            body: walk(branch.body),
          })),
          invariant,
          bound: decreases,
        };
    }
  };

  return walk(statement);
}

function containsLoop(statement: Statement): boolean {
  switch (statement.kind) {
    case 'skip':
    case 'abort':
    case 'assign':
      return false;
    case 'do':
      return true;
    case 'seq':
      return containsLoop(statement.first) || containsLoop(statement.second);
    case 'if':
      return statement.branches.some((branch) => containsLoop(branch.body));
  }
}
