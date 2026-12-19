import { describe, expect, it } from 'vitest';
import {
  add,
  and,
  implies,
  not,
  or,
  atLeast,
  atMost,
  bool,
  cand,
  div,
  equal,
  evaluate,
  greater,
  integer,
  less,
  mod,
  multiply,
  negate,
  notEqual,
  quot,
  subtract,
  variable,
} from './index.ts';

describe('evaluate', () => {
  it('gives a variable its value in the state', () => {
    const value = evaluate(variable('x'), { x: 3n });

    expect(value).toBe(3n);
  });

  it.each([
    ['an integer literal', integer(7n), 7n],
    ['add', add(variable('x'), integer(2n)), 9n],
    ['subtract', subtract(variable('x'), integer(2n)), 5n],
    ['multiply', multiply(variable('x'), integer(2n)), 14n],
    ['negate', negate(variable('x')), -7n],
    ['mod with no remainder', mod(variable('x'), integer(7n)), 0n],
  ])('gives %s its integer value', (_, expression, expected) => {
    const value = evaluate(expression, { x: 7n });

    expect(value).toBe(expected);
  });

  it.each([
    ['less', less(variable('x'), integer(7n)), false],
    ['atMost', atMost(variable('x'), integer(7n)), true],
    ['greater', greater(variable('x'), integer(6n)), true],
    ['greater at equality', greater(variable('x'), integer(7n)), false],
    ['greater below', greater(variable('x'), integer(8n)), false],
    ['atLeast', atLeast(variable('x'), integer(8n)), false],
    ['atLeast at equality', atLeast(variable('x'), integer(7n)), true],
    ['equal on integers', equal(variable('x'), integer(7n)), true],
    ['notEqual on integers', notEqual(variable('x'), integer(7n)), false],
    ['equal on booleans', equal(variable('b'), bool(false)), false],
    ['notEqual on booleans', notEqual(variable('b'), bool(false)), true],
  ])('gives the comparison %s its truth value', (_, expression, expected) => {
    const value = evaluate(expression, { x: 7n, b: true });

    expect(value).toBe(expected);
  });

  it.each([
    ['not', not(variable('b')), false],
    ['and', and(variable('b'), bool(false)), false],
    ['or', or(bool(false), variable('b')), true],
    ['implies', implies(variable('b'), bool(false)), false],
    [
      'implies with a false antecedent',
      implies(bool(false), variable('b')),
      true,
    ],
  ])('gives the connective %s its truth value', (_, expression, expected) => {
    const value = evaluate(expression, { b: true });

    expect(value).toBe(expected);
  });

  it('gives a predicate its value in a state', () => {
    const predicate = and(
      less(variable('x'), add(variable('y'), integer(1n))),
      not(variable('b')),
    );

    const value = evaluate(predicate, { x: 1n, y: 1n, b: false });

    expect(value).toBe(true);
  });

  it.each([
    [
      'a predicate over an undefined division',
      equal(div(variable('x'), variable('y')), integer(0n)),
    ],
    ['a name the state does not hold', less(variable('x'), variable('z'))],
    ['an integer operator on a boolean', add(variable('b'), integer(1n))],
    ['a connective on an integer', and(variable('x'), bool(true))],
    ['equality across kinds', equal(variable('x'), variable('b'))],
    [
      'equality of two names the state does not hold',
      equal(variable('u'), variable('v')),
    ],
    ['negate on a boolean', negate(variable('b'))],
    [
      'a connective on an integer right operand',
      and(bool(true), variable('x')),
    ],
    ['cand reaching an integer right operand', cand(bool(true), variable('x'))],
    ['a division of a boolean', quot(variable('b'), integer(2n))],
    ['a division by a boolean', quot(integer(2n), variable('b'))],
  ])('is undefined for %s', (_, expression) => {
    const value = evaluate(expression, { x: 1n, y: 0n, b: true });

    expect(value).toBeUndefined();
  });
});
