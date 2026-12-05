import {
  evaluate,
  obligations,
  type Expression,
  type ObligationName,
  type Program,
} from '@nuenen/calculus';
import type { SolverAnswer } from '@nuenen/smt';
import {
  decideOverDomain,
  hasEntry,
  isEmptyEntry,
  type DomainEntry,
  type Verdict,
} from './domain.ts';
import {
  failedStep,
  loopsIn,
  withVariantPinned,
  type Repetition,
} from './loops.ts';
import { freeNames, hasUndeclaredRange } from './names.ts';
import { withOnePointRule } from './one-point.ts';
import { decideBySampling } from './sampling.ts';
import { provesByRule } from './rule.ts';
import {
  loadSmt,
  solverSession,
  type LoadSolver,
  type SolverSession,
} from './solver.ts';

export type State = Readonly<Record<string, bigint | boolean>>;

export type Premise = { readonly number: number; readonly statement: string };

export type RefusalReason =
  | 'solver not available'
  | 'empty or inverted domain'
  | 'name without a finite domain'
  | 'quantifier range not declared'
  | 'undefined in a checked state'
  | 'sample budget not a positive integer';

export type CheckOptions = {
  readonly correctness?: 'total' | 'partial';
  readonly domain?: Readonly<Record<string, DomainEntry>>;
  readonly samples?: number;
  readonly seed?: number;
  readonly budgetMs?: number;
  readonly workers?: number;
  readonly loadSolver?: LoadSolver;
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

const defaultBudgetMs = 10_000;

export async function check(
  program: Program,
  options: CheckOptions = {},
): Promise<readonly ObligationResult[]> {
  const loops = loopsIn(program.body);
  const solver = solverSession(options.loadSolver ?? loadSmt);

  try {
    return await Promise.all(
      obligations(program, options.correctness).map(
        async ({ name, predicate, loop }) => {
          const result = await decide(
            name,
            withOnePointRule(
              name === 'step lowers the variant'
                ? withVariantPinned(predicate)
                : predicate,
            ),
            program.variables,
            options,
            solver,
          );
          const repetition = loop === undefined ? undefined : loops[loop - 1];

          return result.kind === 'refuted' && repetition !== undefined
            ? withLoopValues(result, repetition)
            : result;
        },
      ),
    );
  } finally {
    await solver.dispose();
  }
}

function withLoopValues(refuted: Refuted, repetition: Repetition): Refuted {
  switch (refuted.obligation) {
    case 'step lowers the variant': {
      return { ...refuted, ...failedStep(repetition, refuted.counterexample) };
    }
    case 'variant positive while a guard holds': {
      const variant = evaluate(repetition.variant, refuted.counterexample);

      return typeof variant === 'bigint' ? { ...refuted, variant } : refuted;
    }
    default: {
      return refuted;
    }
  }
}

async function decide(
  obligation: ObligationName,
  predicate: Expression,
  variables: Program['variables'],
  { domain, samples, seed, budgetMs = defaultBudgetMs }: CheckOptions,
  solver: SolverSession,
): Promise<ObligationResult> {
  if (provesByRule(predicate)) {
    return { kind: 'proved by rule', obligation, premises: provedPremises };
  }

  if (hasUndeclaredRange(predicate)) {
    return {
      kind: 'refused',
      obligation,
      reason: 'quantifier range not declared',
    };
  }

  if (domain !== undefined) {
    return enumerate(obligation, predicate, domain);
  }

  if (samples !== undefined) {
    return sample(obligation, predicate, variables, samples, seed);
  }

  return resultOfAnswer(
    obligation,
    await solver.decide({ name: obligation, predicate }, budgetMs),
    budgetMs,
  );
}

function resultOfAnswer(
  obligation: ObligationName,
  answer: SolverAnswer | undefined,
  budgetMs: number,
): ObligationResult {
  switch (answer?.status) {
    case 'unsat': {
      return {
        kind: 'proved by the solver',
        obligation,
        premises: provedPremises,
      };
    }
    case 'sat': {
      return { kind: 'refuted', obligation, counterexample: answer.model };
    }
    case 'unknown': {
      return { kind: 'unknown', obligation, budgetMs, reason: answer.reason };
    }
    case undefined: {
      return { kind: 'refused', obligation, reason: 'solver not available' };
    }
  }
}

function enumerate(
  obligation: ObligationName,
  predicate: Expression,
  domain: Readonly<Record<string, DomainEntry>>,
): ObligationResult {
  if (Object.values(domain).some(isEmptyEntry)) {
    return { kind: 'refused', obligation, reason: 'empty or inverted domain' };
  }

  const declared = new Map(Object.entries(domain));
  const entries = [...freeNames(predicate)].map(
    (name) => [name, declared.get(name)] as const,
  );

  if (!entries.every(hasEntry)) {
    return {
      kind: 'refused',
      obligation,
      reason: 'name without a finite domain',
    };
  }

  return resultOf(obligation, decideOverDomain(predicate, entries), {
    kind: 'proved over a domain',
    obligation,
    premises: provedPremises,
  });
}

function sample(
  obligation: ObligationName,
  predicate: Expression,
  variables: Program['variables'],
  samples: number,
  seed: number | undefined,
): ObligationResult {
  if (!Number.isSafeInteger(samples) || samples < 1) {
    return {
      kind: 'refused',
      obligation,
      reason: 'sample budget not a positive integer',
    };
  }

  const sampled = decideBySampling(
    predicate,
    new Map(Object.entries(variables)),
    samples,
    seed,
  );

  return resultOf(obligation, sampled.verdict, {
    kind: 'checked by sampling',
    obligation,
    samples,
    seed: sampled.seed,
  });
}

function resultOf(
  obligation: ObligationName,
  verdict: Verdict,
  holds: ObligationResult,
): ObligationResult {
  if (verdict === 'holds') {
    return holds;
  }

  if (verdict === 'undefined in a checked state') {
    return { kind: 'refused', obligation, reason: verdict };
  }

  return {
    kind: 'refuted',
    obligation,
    counterexample: verdict.counterexample,
  };
}
