import { describe, expect, it } from 'vitest';
import { equal, integer, skip, variable } from './index.ts';

describe('variable', () => {
  it('builds a variable expression with its name', () => {
    const expression = variable('x');

    expect(expression).toStrictEqual({ kind: 'variable', name: 'x' });
  });

  it('freezes the variable expression', () => {
    const expression = variable('x');

    expect(Object.isFrozen(expression)).toBe(true);
  });
});

describe('integer', () => {
  it('builds an integer expression with its value', () => {
    const expression = integer(7n);

    expect(expression).toStrictEqual({ kind: 'integer', value: 7n });
  });

  it('freezes the integer expression', () => {
    const expression = integer(7n);

    expect(Object.isFrozen(expression)).toBe(true);
  });
});

describe('equal', () => {
  it('builds an equality of its two operands', () => {
    const expression = equal(variable('x'), integer(0n));

    expect(expression).toStrictEqual({
      kind: 'equal',
      left: { kind: 'variable', name: 'x' },
      right: { kind: 'integer', value: 0n },
    });
  });

  it('freezes the equality', () => {
    const expression = equal(variable('x'), integer(0n));

    expect(Object.isFrozen(expression)).toBe(true);
  });
});

describe('skip', () => {
  it('builds the skip statement', () => {
    const statement = skip();

    expect(statement).toStrictEqual({ kind: 'skip' });
  });

  it('freezes the skip statement', () => {
    const statement = skip();

    expect(Object.isFrozen(statement)).toBe(true);
  });
});
