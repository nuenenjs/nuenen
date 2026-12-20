import { describe, expect, it } from 'vitest';
import {
  add,
  and,
  atLeast,
  atMost,
  bool,
  equal,
  greater,
  implies,
  integer,
  less,
  multiply,
  negate,
  not,
  notEqual,
  or,
  skip,
  subtract,
  variable,
} from './index.ts';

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

describe('bool', () => {
  it('builds a boolean constant with its value', () => {
    const expression = bool(true);

    expect(expression).toStrictEqual({ kind: 'boolean', value: true });
  });
});

describe('the binary operators', () => {
  it.each([
    ['add', add],
    ['subtract', subtract],
    ['multiply', multiply],
    ['notEqual', notEqual],
    ['less', less],
    ['atMost', atMost],
    ['greater', greater],
    ['atLeast', atLeast],
    ['and', and],
    ['or', or],
    ['implies', implies],
  ] as const)(
    '%s builds a node of its kind over its two operands',
    (kind, build) => {
      const expression = build(variable('x'), integer(1n));

      expect(expression).toStrictEqual({
        kind,
        left: { kind: 'variable', name: 'x' },
        right: { kind: 'integer', value: 1n },
      });
    },
  );
});

describe('the unary operators', () => {
  it.each([
    ['negate', negate],
    ['not', not],
  ] as const)(
    '%s builds a node of its kind over its operand',
    (kind, build) => {
      const expression = build(variable('x'));

      expect(expression).toStrictEqual({
        kind,
        operand: { kind: 'variable', name: 'x' },
      });
    },
  );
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
