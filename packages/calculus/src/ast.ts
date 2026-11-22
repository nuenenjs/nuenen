/**
 * The calculus: sorted expressions, guarded-command statements, substitution, the two predicate transformers, and the
 * loop obligations.
 *
 * The representation is plain data, so a predicate can be substituted into, compared, printed and emitted. A closure
 * `(state) => boolean` can be evaluated and nothing else, so the data is the representation and evaluation is one of
 * its consumers.
 */

export type Sort = 'Bool' | 'Int';

export interface VarDecl {
  readonly name: string;
  readonly sort: Sort;
}

export type IntExpr =
  | { readonly kind: 'int-lit'; readonly value: bigint }
  | { readonly kind: 'int-var'; readonly name: string }
  | { readonly kind: 'int-neg'; readonly expr: IntExpr }
  | {
      readonly kind: 'int-add';
      readonly left: IntExpr;
      readonly right: IntExpr;
    }
  | {
      readonly kind: 'int-sub';
      readonly left: IntExpr;
      readonly right: IntExpr;
    }
  | {
      readonly kind: 'int-mul';
      readonly left: IntExpr;
      readonly right: IntExpr;
    };

export type BoolExpr =
  | { readonly kind: 'bool-lit'; readonly value: boolean }
  | { readonly kind: 'bool-var'; readonly name: string }
  | { readonly kind: 'not'; readonly expr: BoolExpr }
  | { readonly kind: 'and'; readonly left: BoolExpr; readonly right: BoolExpr }
  | { readonly kind: 'or'; readonly left: BoolExpr; readonly right: BoolExpr }
  | {
      readonly kind: 'implies';
      readonly left: BoolExpr;
      readonly right: BoolExpr;
    }
  | { readonly kind: 'eq'; readonly left: IntExpr; readonly right: IntExpr }
  | { readonly kind: 'lt'; readonly left: IntExpr; readonly right: IntExpr }
  | { readonly kind: 'le'; readonly left: IntExpr; readonly right: IntExpr }
  | {
      readonly kind: 'forall';
      readonly binders: readonly VarDecl[];
      readonly body: BoolExpr;
    }
  | {
      readonly kind: 'exists';
      readonly binders: readonly VarDecl[];
      readonly body: BoolExpr;
    };

export type Predicate = BoolExpr;

export interface GuardedBranch {
  readonly guard: Predicate;
  readonly body: Statement;
}

export type Statement =
  | Readonly<{ readonly kind: 'skip' }>
  | Readonly<{ readonly kind: 'abort' }>
  | Readonly<{
      readonly kind: 'assign';
      readonly name: string;
      readonly expr: IntExpr | BoolExpr;
    }>
  | Readonly<{
      readonly kind: 'seq';
      readonly first: Statement;
      readonly second: Statement;
    }>
  | Readonly<{
      readonly kind: 'if';
      readonly branches: readonly GuardedBranch[];
    }>
  | Readonly<{
      readonly kind: 'do';
      readonly branches: readonly GuardedBranch[];
      readonly invariant: Predicate;
      readonly bound: IntExpr;
    }>;

export type ObligationOrigin =
  | { readonly kind: 'loop-invariant-init' }
  | { readonly kind: 'loop-invariant-preserve'; readonly branchIndex: number }
  | { readonly kind: 'loop-bound-nonnegative'; readonly branchIndex: number }
  | { readonly kind: 'loop-bound-decrease'; readonly branchIndex: number }
  | { readonly kind: 'loop-postcondition' }
  /**
   * A loop whose entry state cannot be computed because a preceding statement is itself a loop. The obligation
   * exists so the gap is visible in the report rather than silently checked against the wrong state; `check` refuses
   * it instead of proving it.
   */
  | { readonly kind: 'loop-entry-uncomputed' };

export interface Obligation {
  readonly id: string;
  readonly origin: ObligationOrigin;
  readonly formula: Predicate;
}

export interface Counterexample {
  readonly state: Readonly<Record<string, bigint | boolean>>;
}

export interface Domain {
  readonly min: bigint;
  readonly max: bigint;
}

export type ProofBasis = 'enumeration' | 'rule';

export type Verdict =
  | { readonly kind: 'proved'; readonly by: ProofBasis }
  /**
   * No counterexample inside the budget. Explicitly NOT a proof: it is a separate member so sampling can never be
   * read as `proved`, which is the quietest way a verification tool lies.
   */
  | {
      readonly kind: 'noCounterexample';
      readonly samples: number;
      readonly seed: number;
    }
  | { readonly kind: 'refuted'; readonly counterexample: Counterexample }
  /**
   * A spent budget: something ran and did not finish. Nothing in slice 1 constructs this — the solver-free decider
   * either finishes or refuses — but a solver backend returns it on a timeout, and it must stay distinct from a
   * refusal for that caller to be able to tell "I ran out of time" from "I was never given what I need".
   */
  | { readonly kind: 'unknown'; readonly reason: string }
  /**
   * The tool declined to decide, and says why. A separate member from `unknown` because a refusal is a KNOWN blind
   * spot a caller can act on (declare a domain, remove a quantifier), while `unknown` is a spent budget.
   */
  | {
      readonly kind: 'refusal';
      readonly code: RefusalCode;
      readonly reason: string;
    };

export type RefusalCode =
  /** No domain was declared and no sampler is installed, so nothing was run. */
  | 'noSamplerInstalled'
  /** A quantifier's binder set is not declared, so its truth cannot be decided here. */
  | 'unboundedQuantifier'
  /** The declared domain holds more states than the enumeration budget. */
  | 'domainTooLarge'
  /** A declared range is empty, which proves nothing: no state was ever checked. */
  | 'emptyDomain'
  /** A free variable has no declared domain entry. */
  | 'unknownVariable'
  /** A loop's entry state cannot be computed because a preceding statement is itself a loop. */
  | 'uncomputedEntryState'
  /** A term outside the linear fragment, so an SMT emitter declined rather than approximated it. */
  | 'nonlinearTerm';

export interface CheckResult {
  readonly obligation: Obligation;
  readonly verdict: Verdict;
}

export type Correctness = 'partial' | 'total';

export interface WpOptions {
  readonly math: 'Int';
}
