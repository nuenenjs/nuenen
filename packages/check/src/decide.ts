import {
  evaluate,
  obligations,
  type Expression,
  type Obligation,
  type ObligationName,
  type Program,
  type VariableType,
} from '@nuenen/calculus';
import type { SolverAnswer } from '@nuenen/smt';
import { scopedTypes, withinSubranges } from './declared.ts';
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
  premisesWith,
  type CheckOptions,
  type ObligationResult,
  type RefusalReason,
  type Refuted,
  type Rewrite,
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
  const typesOf = scopedTypes(program);
  const solver = solverSession(options.loadSolver ?? loadSmt);

  try {
    return await Promise.all(
      obligations(program, options.correctness)
        .filter((_, position) => chosen(position))
        .map(async (obligation) => {
          const { name, loop } = obligation;
          const result = await decide(
            name,
            rewritten(obligation),
            typesOf(obligation),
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

type Rewritten = {
  readonly predicate: Expression;
  readonly rewrites: readonly Rewrite[];
};

// The obligation as check decides it, with each rewrite that changed it, in the order applied.
function rewritten({ name, predicate }: Obligation): Rewritten {
  const pinned =
    name === 'step lowers the variant'
      ? withVariantPinned(predicate)
      : predicate;
  const pointed = withOnePointRule(pinned);

  return {
    predicate: pointed,
    rewrites: [
      ...(pinned === predicate ? [] : ['pinned variant' as const]),
      ...(pointed === pinned ? [] : ['one-point rule' as const]),
    ],
  };
}

function withLoopValues(refuted: Refuted, repetition: Repetition): Refuted {
  switch (refuted.obligation) {
    case 'step lowers the variant': {
      return { ...refuted, ...failedStep(repetition, refuted.counterexample) };
    }
    case 'variant positive while a guard holds': {
      const variantBefore = evaluate(
        repetition.variant,
        refuted.counterexample,
      );

      return typeof variantBefore === 'bigint'
        ? { ...refuted, variantBefore }
        : refuted;
    }
    default: {
      return refuted;
    }
  }
}

async function decide(
  obligation: ObligationName,
  { predicate, rewrites }: Rewritten,
  types: ReadonlyMap<string, VariableType>,
  { domain, samples, seed, budgetMs = defaultBudgetMs }: CheckOptions,
  solver: SolverSession,
): Promise<ObligationResult> {
  if (provesByRule(predicate)) {
    return {
      kind: 'proved by rule',
      obligation,
      premises: premisesWith([...rewrites, 'rules']),
    };
  }

  if (hasUndeclaredRange(predicate)) {
    return {
      kind: 'refused',
      obligation,
      reason: 'quantifier range not declared',
    };
  }

  if (domain !== undefined) {
    return enumerate(obligation, { predicate, rewrites }, domain, types);
  }

  if (samples !== undefined) {
    return sample(obligation, predicate, types, samples, seed);
  }

  const bounded = withinSubranges(predicate, types);

  return resultOfAnswer(
    obligation,
    await solver.decide(
      { name: obligation, predicate: bounded },
      budgetMs,
      types,
    ),
    budgetMs,
    bounded === predicate ? rewrites : [...rewrites, 'subrange assumption'],
  );
}

function resultOfAnswer(
  obligation: ObligationName,
  answer: SolverAnswer | RefusalReason,
  budgetMs: number,
  rewrites: readonly Rewrite[],
): ObligationResult {
  if (typeof answer === 'string') {
    return { kind: 'refused', obligation, reason: answer };
  }

  switch (answer.status) {
    case 'unsat': {
      return {
        kind: 'proved by the solver',
        obligation,
        premises: premisesWith(rewrites),
      };
    }
    case 'sat': {
      return { kind: 'refuted', obligation, counterexample: answer.model };
    }
    case 'unknown': {
      return { kind: 'unknown', obligation, budgetMs, reason: answer.reason };
    }
  }
}

function enumerate(
  obligation: ObligationName,
  { predicate, rewrites }: Rewritten,
  domain: Readonly<Record<string, DomainEntry>>,
  types: ReadonlyMap<string, VariableType>,
): ObligationResult {
  if (Object.values(domain).some(isEmptyEntry)) {
    return { kind: 'refused', obligation, reason: 'empty or inverted domain' };
  }

  const declared = new Map(Object.entries(domain));
  const names = [...freeNames(predicate)];

  if (
    names.some((name) => isOfAnotherKind(declared.get(name), types.get(name)))
  ) {
    return {
      kind: 'refused',
      obligation,
      reason: 'domain entry of another kind than its name',
    };
  }

  const entries = names.map(
    (name) => [name, withinType(declared.get(name), types.get(name))] as const,
  );

  if (!entries.every(hasEntry)) {
    return {
      kind: 'refused',
      obligation,
      reason: 'name without a finite domain',
    };
  }

  if (entries.some(([, entry]) => isEmptyEntry(entry))) {
    return { kind: 'refused', obligation, reason: 'empty or inverted domain' };
  }

  return resultOf(obligation, decideOverDomain(predicate, entries), {
    kind: 'proved over a domain',
    obligation,
    premises: premisesWith(rewrites),
    domain: Object.fromEntries(entries),
  });
}

// A boolean entry for an integer name, or a range for a boolean name, would enumerate states the program never has.
function isOfAnotherKind(
  entry: DomainEntry | undefined,
  type: VariableType | undefined,
): boolean {
  return (
    entry !== undefined &&
    type !== undefined &&
    (entry === 'boolean') !== (type === 'boolean')
  );
}

// A domain entry cut down to the subrange its name is declared with, so no enumerated state lies outside it.
function withinType(
  entry: DomainEntry | undefined,
  type: VariableType | undefined,
): DomainEntry | undefined {
  if (entry === undefined || entry === 'boolean' || typeof type !== 'object') {
    return entry;
  }

  return {
    min: entry.min > type.min ? entry.min : type.min,
    max: entry.max < type.max ? entry.max : type.max,
  };
}

function sample(
  obligation: ObligationName,
  predicate: Expression,
  types: ReadonlyMap<string, VariableType>,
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

  const sampled = decideBySampling(predicate, types, samples, seed);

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
