import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  multiply,
  subtract,
  bool,
  constant,
  equal,
  greater,
  integer,
  less,
  negate,
  not,
  notEqual,
  or,
  program,
  obligations,
  skip,
  variable,
  type Obligation,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { toSmtLib } from './index.ts';

function postconditionOf(parts: Parameters<typeof program>[0]): Obligation {
  const [postcondition] = obligations(program(parts));

  if (postcondition === undefined) {
    throw new Error('the program has no postcondition obligation');
  }

  return postcondition;
}

describe('toSmtLib', () => {
  it('declares an integer variable as an Int symbol and asserts the negated obligation', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer' },
      precondition: atLeast(variable('x'), integer(0n)),
      body: skip(),
      postcondition: atLeast(variable('x'), integer(0n)),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |x| Int)',
        '(assert (not (=> (>= |x| 0) (>= |x| 0))))',
      ].join('\n'),
    );
  });

  it('declares a boolean variable as a Bool symbol and writes a negative integer as a negation', () => {
    const obligation = postconditionOf({
      variables: { b: 'boolean', x: 'integer' },
      precondition: variable('b'),
      body: skip(),
      postcondition: or(variable('b'), less(variable('x'), integer(-3n))),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |b| Bool)',
        '(declare-const |x| Int)',
        '(assert (not (=> |b| (or |b| (< |x| (- 3))))))',
      ].join('\n'),
    );
  });

  it('writes logical and arithmetic negation as SMT-LIB not and unary minus', () => {
    const obligation = postconditionOf({
      variables: { p: 'boolean', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: not(
        and(variable('p'), greater(negate(variable('y')), integer(2n))),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |p| Bool)',
        '(declare-const |y| Int)',
        '(assert (not (=> true (not (and |p| (> (- |y|) 2))))))',
      ].join('\n'),
    );
  });

  it('declares a logical constant as an unconstrained symbol and gives each side of an equality the sort of the other', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', done: 'boolean', ready: 'boolean' },
      precondition: equal(variable('x'), constant('X')),
      body: skip(),
      postcondition: and(
        equal(variable('done'), variable('ready')),
        and(variable('ready'), greater(variable('x'), integer(0n))),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |x| Int)',
        '(declare-const |X| Int)',
        '(declare-const |done| Bool)',
        '(declare-const |ready| Bool)',
        '(assert (not (=> (= |x| |X|) (and (= |done| |ready|) (and |ready| (> |x| 0))))))',
      ].join('\n'),
    );
  });

  it('writes an inequality as SMT-LIB distinct', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: notEqual(variable('x'), integer(1n)),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |x| Int)',
        '(assert (not (=> true (distinct |x| 1))))',
      ].join('\n'),
    );
  });

  it('writes the arithmetic of an assignment obligation with SMT-LIB +, - and * under <=', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer' },
      precondition: atMost(variable('x'), integer(5n)),
      body: assign(
        ['x'],
        [subtract(multiply(variable('x'), integer(2n)), integer(1n))],
      ),
      postcondition: atMost(add(variable('x'), integer(1n)), integer(10n)),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |x| Int)',
        '(assert (not (=> (<= |x| 5) (<= (+ (- (* |x| 2) 1) 1) 10))))',
      ].join('\n'),
    );
  });
});
