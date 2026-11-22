import type { Predicate } from '../../../calculus/src/index.ts';
import type { Contract } from '../../src/index.ts';
import { sharedContract as fromA } from './consumer-a.ts';

// A second module importing the same value proves the contract is data rather than syntax: there is nothing to
// re-declare, and both modules read the identical object. It exports the SAME NAME, because the point is that two
// modules can refer to one contract without either owning it.
export const sharedContract: Contract = fromA;

export function sharedRequires(): Predicate | undefined {
  return sharedContract.requires;
}
