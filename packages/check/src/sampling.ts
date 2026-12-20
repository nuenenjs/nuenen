import {
  evaluate,
  type Expression,
  type State,
  type VariableType,
} from '@nuenen/calculus';
import fc from 'fast-check';
import type { Verdict } from './domain.ts';
import { freeNames } from './names.ts';

// A name with no declared type, such as a logical constant, is sampled as an integer.
function arbitraryOf(
  type: VariableType | undefined,
): fc.Arbitrary<bigint | boolean> {
  if (type === 'boolean') {
    return fc.boolean();
  }

  // Stryker disable next-line StringLiteral: fc.bigInt with an undefined min and max draws the same values as fc.bigInt()
  if (type === undefined || type === 'integer') {
    return fc.bigInt();
  }

  return fc.bigInt({ min: type.min, max: type.max });
}

export function decideBySampling(
  predicate: Expression,
  types: ReadonlyMap<string, VariableType>,
  samples: number,
  seed: number | undefined,
): { readonly verdict: Verdict; readonly seed: number } {
  const model = Object.fromEntries(
    [...freeNames(predicate)].map((name) => [
      name,
      arbitraryOf(types.get(name)),
    ]),
  );
  const undefinedStates: State[] = [];
  const details = fc.check(
    fc.property(fc.record(model), (state) => {
      const value = evaluate(predicate, state);

      if (typeof value !== 'boolean') {
        undefinedStates.push(state);
      }

      return value !== false;
    }),
    { numRuns: samples, ...(seed === undefined ? {} : { seed }) },
  );

  // Stryker disable next-line LogicalOperator: the property never throws and runs at least once, so a check fails exactly when it has a counterexample
  if (details.failed && details.counterexample !== null) {
    return {
      verdict: { counterexample: details.counterexample[0] },
      seed: details.seed,
    };
  }

  return {
    verdict:
      undefinedStates.length > 0 ? 'undefined in a checked state' : 'holds',
    seed: details.seed,
  };
}
