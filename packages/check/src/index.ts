import {
  obligations,
  type ObligationName,
  type Program,
} from '@nuenen/calculus';
import { provesByRule } from './rule.ts';

export type State = Readonly<Record<string, bigint | boolean>>;

export type Premise = { readonly number: number; readonly statement: string };

export type RefusalReason = 'not reducible by rule';

export type CheckOptions = {
  readonly correctness?: 'total' | 'partial';
  readonly domain?: Readonly<
    Record<string, { readonly min: bigint; readonly max: bigint } | 'boolean'>
  >;
  readonly samples?: number;
  readonly seed?: number;
  readonly budgetMs?: number;
  readonly workers?: number;
};

type Proved = {
  readonly kind:
    | 'proved by rule'
    | 'proved by the solver'
    | 'proved over a domain';
  readonly obligation: ObligationName;
  readonly premises: readonly [Premise, ...Premise[]];
};

type Refuted = {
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

const provedPremises: readonly [Premise, ...Premise[]] = Object.freeze([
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

export function check(
  program: Program,
  options: CheckOptions = {},
): Promise<readonly ObligationResult[]> {
  return Promise.resolve(
    obligations(program, options.correctness).map(
      ({ name, predicate }): ObligationResult =>
        provesByRule(predicate)
          ? {
              kind: 'proved by rule',
              obligation: name,
              premises: provedPremises,
            }
          : {
              kind: 'refused',
              obligation: name,
              reason: 'not reducible by rule',
            },
    ),
  );
}
