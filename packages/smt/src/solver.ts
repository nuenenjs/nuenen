import type { Predicate, Verdict } from '../../calculus/src/index.ts';
import type { EmissionRefusal, Solver, SolverVerdict } from './emitter.ts';
import { emitCounterexampleQuery } from './emitter.ts';

/**
 * Asks a solver about an assertion and translates its answer into a `Verdict`.
 *
 * The translation is where this package can lie, so it is deliberately narrow:
 *
 * | Solver | Verdict | Why |
 * | --- | --- | --- |
 * | `unsat` | `proved { by: 'rule' }` | the NEGATION had no model, so the assertion holds |
 * | `sat` | `refuted` | the model IS the counterexample |
 * | `unknown` | `unknown` | a spent budget, never a pass |
 * | refusal | `refusal` | the fragment ended, and the reason is carried |
 *
 * `unknown` becoming `proved` is the one translation that would make the package harmful, and the test that pins it is
 * a fake solver that always times out.
 */
export async function solve(
  solver: Solver,
  assertion: Predicate,
): Promise<Verdict> {
  const query = emitCounterexampleQuery(assertion);

  if (typeof query !== 'string') {
    // The refusal's OWN code, not a blanket `unboundedQuantifier`: reporting every emission refusal as a quantifier
    // would tell a caller whose formula is merely nonlinear to remove a quantifier it never wrote.
    return refusalOf(query);
  }

  const verdict = await solver.solve(query);

  return translate(verdict);
}

function refusalOf(refusal: EmissionRefusal): Verdict {
  return {
    kind: 'refusal',
    code:
      refusal.code === 'nonlinearTerm'
        ? 'nonlinearTerm'
        : 'unboundedQuantifier',
    reason: refusal.reason,
  };
}

export function translate(verdict: SolverVerdict): Verdict {
  switch (verdict.kind) {
    case 'unsat':
      return { kind: 'proved', by: 'rule' };
    case 'sat':
      return { kind: 'refuted', counterexample: { state: verdict.model } };
    case 'unknown':
      return { kind: 'unknown', reason: verdict.reason };
    case 'emissionRefusal':
      return refusalOf(verdict);
  }
}

/**
 * A solver that is not installed. Asking it is a refusal rather than an error, so a caller that has not opted in gets a
 * stated reason instead of an exception in the middle of a check.
 */
export const unavailable: Solver = {
  name: 'unavailable',
  solve: () =>
    Promise.resolve({
      kind: 'unknown',
      reason:
        'no solver is installed: pass one explicitly, and know that an absent solver never proves anything',
    }),
};
