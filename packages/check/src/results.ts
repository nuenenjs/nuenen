import type { Correctness, ObligationName, State } from '@nuenen/calculus';
import type { DomainEntry } from './domain.ts';
import type { LoadSolver } from './solver.ts';

export type { State };

export type Premise = { readonly number: number; readonly statement: string };

export const refusalReasons = Object.freeze([
  'solver not available',
  'solver failed',
  'obligation not expressible in SMT-LIB',
  'empty or inverted domain',
  'name without a finite domain',
  'domain entry of another kind than its name',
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

export type Proved =
  | {
      readonly kind: 'proved by rule' | 'proved by the solver';
      readonly obligation: ObligationName;
      readonly premises: readonly [Premise, ...Premise[]];
    }
  | {
      readonly kind: 'proved over a domain';
      readonly obligation: ObligationName;
      readonly premises: readonly [Premise, ...Premise[]];
      // The proof holds for these states only: each name the obligation reads, with the entry it was enumerated over.
      readonly domain: Readonly<Record<string, DomainEntry>>;
    };

export type Refuted = {
  readonly kind: 'refuted';
  readonly obligation: ObligationName;
  readonly counterexample: State;
  readonly after?: State;
  // The variant's value in the counterexample, for either variant obligation.
  readonly variantBefore?: bigint;
  readonly variantAfter?: bigint;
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

export const rewrites = Object.freeze([
  'one-point rule',
  'pinned variant',
  'rules',
  'subrange assumption',
] as const);

export type Rewrite = (typeof rewrites)[number];

// What each step check takes between the obligation calculus states and the verdict claims, each a premise of a proof.
export const rewriteStatements: Readonly<Record<Rewrite, string>> =
  Object.freeze({
    'one-point rule':
      'The one-point rule replaced a quantified frame by the values a specification statement gives it: for all d, (d = e and A) implies B was read as A implies B with e for d.',
    'pinned variant':
      'The fresh constant that holds the variant before the step was replaced by the variant itself, which the antecedent pins it to.',
    rules:
      'The rules reduced the obligation to true by putting in each value an antecedent x = c fixes and computing with integer literals.',
    'subrange assumption':
      'Each name declared with a subrange was read only inside its subrange: the solver decided the obligation in the states where every such name lies in its range.',
  });

// The two premises of every proof, then one for each rewrite applied to reach it, numbered on from 3.
export function premisesWith(
  rewrites: readonly Rewrite[],
): readonly [Premise, ...Premise[]] {
  return Object.freeze([
    ...provedPremises,
    ...rewrites.map((rewrite, index) =>
      Object.freeze({
        number: provedPremises.length + index + 1,
        statement: rewriteStatements[rewrite],
      }),
    ),
  ]);
}
