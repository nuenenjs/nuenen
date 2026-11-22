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
  assignedNames,
  boundVariables,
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

export type { State } from './evaluate.ts';
export {
  evaluate,
  isStateEvaluable,
  UnboundedQuantifierError,
} from './evaluate.ts';
