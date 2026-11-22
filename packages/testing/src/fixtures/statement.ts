import type { Statement } from '../../../calculus/src/index.ts';

const nVar = { kind: 'int-var', name: 'n' } as const;

// `n := n`, so the contract's own formulas are what the harness checks.
export const statement: Statement = { kind: 'assign', name: 'n', expr: nVar };
