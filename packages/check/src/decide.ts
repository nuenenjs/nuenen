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
import {
  provedPremises,
  type CheckOptions,
  type ObligationResult,
  type Refuted,
} from './results.ts';
import { decideBySampling } from './sampling.ts';
import { provesByRule } from './rule.ts';
import { loadSmt, solverSession, type SolverSession } from './solver.ts';

const defaultBudgetMs = 10_000;

// Decides the obligations at the positions `chosen` keeps, in the order `obligations` gives them, with one solver
// session that loads the solver only if one of them needs it.
export async function decideObligations(
  program: Program,
  options: CheckOptions,
  chosen: (position: number) => boolean = () => true,
): Promise<readonly ObligationResult[]> {
  const loops = loopsIn(program.body);
  const solver = solverSession(options.loadSolver ?? loadSmt);

  try {
    return await Promise.all(
      obligations(program, options.correctness)
        .filter((_, position) => chosen(position))
        .map(async ({ name, predicate, loop }) => {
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
        }),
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
