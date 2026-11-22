import type { Contract } from '../../../contracts/src/index.ts';

const nVar = { kind: 'int-var', name: 'n' } as const;

// Violated at exactly one point of a four-state domain, so an enumerating harness must find it.
export const theContract: Contract = {
  name: 'neverTwo',
  requires: { kind: 'le', left: { kind: 'int-lit', value: 0n }, right: nVar },
  ensures: {
    kind: 'not',
    expr: { kind: 'eq', left: nVar, right: { kind: 'int-lit', value: 2n } },
  },
  domain: { n: { min: 0n, max: 3n } },
};
