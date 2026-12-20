import type { Correctness, ObligationName } from '@nuenen/calculus';
import type { DomainEntry } from './domain.ts';
import type { LoadSolver } from './solver.ts';

export type State = Readonly<Record<string, bigint | boolean>>;

export type Premise = { readonly number: number; readonly statement: string };

export const refusalReasons = Object.freeze([
  'solver not available',
  'solver failed',
  'obligation not expressible in SMT-LIB',
  'empty or inverted domain',
  'name without a finite domain',
  'quantifier range not declared',
  'undefined in a checked state',
  'sample budget not a positive integer',
] as const);

export type RefusalReason = (typeof refusalReasons)[number];

export type CheckOptions = {
  readonly correctness?: Correctness;
  readonly domain?: Readonly<Record<string, DomainEntry>>;
  readonly samples?: number;
  readonly seed?: number;
  readonly budgetMs?: number;
  readonly workers?: number;
  readonly loadSolver?: LoadSolver;
};

export type Proved = {
  readonly kind:
    | 'proved by rule'
    | 'proved by the solver'
    | 'proved over a domain';
  readonly obligation: ObligationName;
  readonly premises: readonly [Premise, ...Premise[]];
};

export type Refuted = {
  readonly kind: 'refuted';
  readonly obligation: ObligationName;
  readonly counterexample: State;
  readonly after?: State;
  readonly variantBefore?: bigint;
  readonly variantAfter?: bigint;
  readonly variant?: bigint;
};

type CheckedBySampling = {
  readonly kind: 'checked by sampling';
  readonly obligation: ObligationName;
  readonly samples: number;
  readonly seed: number;
};

type Unknown = {
  readonly kind: 'unknown';
  readonly obligation: ObligationName;
  readonly budgetMs: number;
  readonly reason: string;
};

type Refused = {
  readonly kind: 'refused';
  readonly obligation: ObligationName;
  readonly reason: RefusalReason;
};

export type ObligationResult =
  | Proved
  | Refuted
  | CheckedBySampling
  | Unknown
  | Refused;

export const provedPremises: readonly [Premise, ...Premise[]] = Object.freeze([
  Object.freeze({
    number: 1,
    statement:
      'The transformers of calculus, the SMT-LIB emitter of smt and the solver are right. Each is tested, not proved.',
  }),
  Object.freeze({
    number: 2,
    statement:
      'Integers are bigint, so the arithmetic of the proof is the arithmetic that runs. The proof is about a machine without limits.',
  }),
]);
