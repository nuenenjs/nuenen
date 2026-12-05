import { describe, expect, it } from 'vitest';
import {
  and,
  assign,
  cand,
  equal,
  notEqual,
  wlp,
  wp,
  div,
  evaluate,
  exactDivide,
  integer,
  mod,
  quot,
  rem,
  variable,
} from './index.ts';

describe('quot', () => {
  it.each([
    [-7n, 2n, -3n],
    [7n, -2n, -3n],
  ])('truncates %d divided by %d to %d', (dividend, divisor, expected) => {
    const value = evaluate(quot(integer(dividend), integer(divisor)), {});

    expect(value).toBe(expected);
  });
});

describe('rem', () => {
  it.each([
    [-7n, 2n, -1n],
    [7n, -2n, 1n],
  ])(
    'leaves %d divided by %d the remainder %d, signed as the dividend',
    (dividend, divisor, expected) => {
      const value = evaluate(rem(integer(dividend), integer(divisor)), {});

      expect(value).toBe(expected);
    },
  );
});

describe('mod', () => {
  it.each([
    [-7n, 2n, 1n],
    [7n, -2n, 1n],
    [-7n, -2n, 1n],
  ])(
    'leaves %d divided by %d the never-negative remainder %d',
    (dividend, divisor, expected) => {
      const value = evaluate(mod(integer(dividend), integer(divisor)), {});

      expect(value).toBe(expected);
    },
  );
});

describe('div', () => {
  it.each([
    [-7n, 2n, -4n],
    [7n, -2n, -3n],
  ])(
    'divides %d by %d to %d, leaving the never-negative remainder',
    (dividend, divisor, expected) => {
      const value = evaluate(div(integer(dividend), integer(divisor)), {});

      expect(value).toBe(expected);
    },
  );
});

describe('exactDivide', () => {
  it.each([
    [-8n, 2n, -4n],
    [9n, -3n, -3n],
  ])(
    'divides %d by %d to %d when the divisor divides',
    (dividend, divisor, expected) => {
      const value = evaluate(
        exactDivide(integer(dividend), integer(divisor)),
        {},
      );

      expect(value).toBe(expected);
    },
  );

  it('is undefined when the divisor does not divide', () => {
    const value = evaluate(exactDivide(integer(-7n), integer(2n)), {});

    expect(value).toBeUndefined();
  });
});

describe('an assignment of a division', () => {
  const postcondition = equal(variable('x'), integer(1n));

  it('conjoins the divisor being nonzero with the substituted postcondition in its weakest liberal precondition', () => {
    const value = div(variable('a'), variable('b'));

    const precondition = wlp(assign(['x'], [value]), postcondition);

    expect(precondition).toStrictEqual(
      and(notEqual(variable('b'), integer(0n)), equal(value, integer(1n))),
    );
  });

  it.each([
    ['div', div],
    ['mod', mod],
    ['quot', quot],
    ['rem', rem],
  ])(
    'of %s needs the divisor nonzero, joined with and in wlp and with cand in wp',
    (_, operator) => {
      const value = operator(variable('a'), variable('b'));
      const statement = assign(['x'], [value]);
      const nonzero = notEqual(variable('b'), integer(0n));
      const after = equal(value, integer(1n));

      expect(wlp(statement, postcondition)).toStrictEqual(and(nonzero, after));
      expect(wp(statement, postcondition)).toStrictEqual(cand(nonzero, after));
    },
  );

  it('of exactDivide needs the divisor nonzero and dividing, joined with and in wlp and with cand in wp', () => {
    const value = exactDivide(variable('a'), variable('b'));
    const statement = assign(['x'], [value]);
    const divides = cand(
      notEqual(variable('b'), integer(0n)),
      equal(mod(variable('a'), variable('b')), integer(0n)),
    );
    const after = equal(value, integer(1n));

    expect(wlp(statement, postcondition)).toStrictEqual(and(divides, after));
    expect(wp(statement, postcondition)).toStrictEqual(cand(divides, after));
  });
});

describe('every division operator', () => {
  it.each([
    ['div', div],
    ['mod', mod],
    ['quot', quot],
    ['rem', rem],
    ['exactDivide', exactDivide],
  ])('%s is undefined at divisor 0', (_, operator) => {
    const value = evaluate(operator(variable('x'), integer(0n)), { x: 0n });

    expect(value).toBeUndefined();
  });
});
