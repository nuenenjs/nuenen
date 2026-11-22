import type { Predicate } from '../../../calculus/src/index.ts';
import type { Contract } from '../../src/index.ts';
import { contract } from '../../src/index.ts';

const nVar = { kind: 'int-var', name: 'n' } as const;

export const sharedContract: Contract = contract({
  name: 'nonNegative',
  requires: { kind: 'le', left: { kind: 'int-lit', value: 0n }, right: nVar },
  ensures: { kind: 'le', left: { kind: 'int-lit', value: 0n }, right: nVar },
});

export function sharedRequires(): Predicate | undefined {
  return sharedContract.requires;
}
