export type {
  BoolExpr,
  CheckResult,
  Correctness,
  Counterexample,
  Domain,
  GuardedBranch,
  IntExpr,
  Obligation,
  ObligationOrigin,
  Predicate,
  ProofBasis,
  Sort,
  Statement,
  VarDecl,
  Verdict,
  WpOptions,
} from './ast.ts';

export {
  freeVariables,
  substBoolPredicate,
  substInt,
  substIntPredicate,
} from './substitute.ts';

export {
  and,
  conjunction,
  disjunction,
  FALSE,
  implies,
  LoopUncomputed,
  not,
  or,
  TRUE,
  weakestLiberalPrecondition,
  weakestPrecondition,
} from './wp.ts';

export { obligations, snapshotName } from './obligations.ts';

export { toPassive, UnpassiveConditional, UnpassiveLoop } from './passive.ts';

export type { State } from './evaluate.ts';
export { evaluate, UnboundedQuantifierError } from './evaluate.ts';
