import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  bool,
  cand,
  constant,
  cor,
  div,
  entry,
  equal,
  exactDivide,
  exists,
  forall,
  greater,
  implies,
  integer,
  less,
  mod,
  multiply,
  notEqual,
  obligations,
  program,
  quot,
  rem,
  skip,
  subrange,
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

describe('toSmtLib with partial terms', () => {
  it('writes div as SMT-LIB div and asks for a nonzero divisor inside the negated obligation', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: atLeast(div(variable('x'), variable('y')), integer(0n)),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (distinct |y| 0) (=> true (>= (div |x| |y|) 0)))))',
      ].join('\n'),
    );
  });

  it('writes mod as SMT-LIB mod and asks for a nonzero divisor', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: atLeast(mod(variable('x'), variable('y')), integer(0n)),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (distinct |y| 0) (=> true (>= (mod |x| |y|) 0)))))',
      ].join('\n'),
    );
  });

  it('writes quot as Euclidean div of the dividend’s magnitude with the dividend’s sign, and asks for a nonzero divisor', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: atLeast(quot(variable('x'), variable('y')), integer(0n)),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (distinct |y| 0) (=> true (>= (ite (>= |x| 0) (div |x| |y|) (- (div (- |x|) |y|))) 0)))))',
      ].join('\n'),
    );
  });

  it('writes rem as Euclidean mod of the dividend’s magnitude with the dividend’s sign, and asks for a nonzero divisor', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: atLeast(rem(variable('x'), variable('y')), integer(0n)),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (distinct |y| 0) (=> true (>= (ite (>= |x| 0) (mod |x| |y|) (- (mod (- |x|) |y|))) 0)))))',
      ].join('\n'),
    );
  });

  it('writes exact division as SMT-LIB div and asks for a nonzero divisor that divides the dividend', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: atLeast(
        exactDivide(variable('x'), variable('y')),
        integer(0n),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (and (distinct |y| 0) (= (mod |x| |y|) 0)) (=> true (>= (div |x| |y|) 0)))))',
      ].join('\n'),
    );
  });

  it('writes cand as SMT-LIB and, asking for the right operand to be defined only where the left holds', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: cand(
        notEqual(variable('y'), integer(0n)),
        equal(div(variable('x'), variable('y')), integer(1n)),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (=> (distinct |y| 0) (distinct |y| 0)) (=> true (and (distinct |y| 0) (= (div |x| |y|) 1))))))',
      ].join('\n'),
    );
  });

  it('writes cor as SMT-LIB or, asking for the right operand to be defined only where the left fails', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: cor(
        equal(variable('y'), integer(0n)),
        equal(div(variable('x'), variable('y')), integer(1n)),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (or (= |y| 0) (distinct |y| 0)) (=> true (or (= |y| 0) (= (div |x| |y|) 1))))))',
      ].join('\n'),
    );
  });

  it('writes a universal quantifier over a bounded range as SMT-LIB forall, binding its dummy as an Int without declaring it', () => {
    const i = variable('i');
    const obligation = postconditionOf({
      variables: { n: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: forall(
        'i',
        and(atMost(integer(0n), i), less(i, variable('n'))),
        atLeast(multiply(i, i), integer(0n)),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |n| Int)',
        '(assert (not (=> true (forall ((|i| Int)) (=> (and (<= 0 |i|) (< |i| |n|)) (>= (* |i| |i|) 0))))))',
      ].join('\n'),
    );
  });

  it('writes an existential quantifier as SMT-LIB exists over its range and term', () => {
    const i = variable('i');
    const n = variable('n');
    const obligation = postconditionOf({
      variables: { n: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: exists(
        'i',
        and(atMost(integer(0n), i), less(i, n)),
        equal(multiply(i, integer(2n)), n),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |n| Int)',
        '(assert (not (=> true (exists ((|i| Int)) (and (and (<= 0 |i|) (< |i| |n|)) (= (* |i| 2) |n|))))))',
      ].join('\n'),
    );
  });

  it('asks for a quantifier’s term to be defined for every value of the dummy in the range', () => {
    const i = variable('i');
    const range = and(atMost(integer(1n), i), less(i, variable('n')));
    const obligation = postconditionOf({
      variables: { n: 'integer', x: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: forall(
        'i',
        range,
        atLeast(div(variable('x'), i), integer(0n)),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |n| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (forall ((|i| Int)) (=> (and (<= 1 |i|) (< |i| |n|)) (distinct |i| 0))) (=> true (forall ((|i| Int)) (=> (and (<= 1 |i|) (< |i| |n|)) (>= (div |x| |i|) 0)))))))',
      ].join('\n'),
    );
  });

  it('asks for a quantifier’s range to be defined for every value of the dummy', () => {
    const i = variable('i');
    const obligation = postconditionOf({
      variables: { n: 'integer', x: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: forall(
        'i',
        and(atMost(div(variable('x'), variable('n')), i), less(i, integer(3n))),
        atLeast(i, integer(0n)),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |n| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (forall ((|i| Int)) (=> true (distinct |n| 0))) (=> true (forall ((|i| Int)) (=> (and (<= (div |x| |n|) |i|) (< |i| 3)) (>= |i| 0)))))))',
      ].join('\n'),
    );
  });

  it('asks for both operands of an implication to be defined, whatever its antecedent', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: greater(variable('y'), integer(0n)),
      body: assign(['x'], [div(variable('x'), variable('y'))]),
      postcondition: atLeast(variable('x'), integer(0n)),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (=> (distinct |y| 0) (distinct |y| 0)) (=> (> |y| 0) (and (distinct |y| 0) (>= (div |x| |y|) 0))))))',
      ].join('\n'),
    );
  });

  it('asks for a division in the consequent of an implication to have a nonzero divisor even where the antecedent rules zero out', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: implies(
        notEqual(variable('y'), integer(0n)),
        equal(div(variable('x'), variable('y')), integer(1n)),
      ),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (distinct |y| 0) (=> true (=> (distinct |y| 0) (= (div |x| |y|) 1))))))',
      ].join('\n'),
    );
  });

  it('declares a logical constant used as a divisor as an unconstrained symbol and asks for it to be nonzero', () => {
    const obligation = postconditionOf({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: atLeast(div(variable('x'), constant('C')), integer(0n)),
    });

    expect(toSmtLib(obligation)).toBe(
      [
        '(declare-const |C| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (distinct |C| 0) (=> true (>= (div |x| |C|) 0)))))',
      ].join('\n'),
    );
  });

  it('writes a subrange narrowing obligation over the variable as an Int symbol bounded by the range', () => {
    const s = variable('s');
    const narrowing = obligations(
      program({
        variables: { s: subrange(0n, 9n) },
        precondition: less(s, integer(9n)),
        body: assign(['s'], [add(s, integer(1n))]),
        postcondition: bool(true),
      }),
    ).find(({ name }) => name === 'subrange narrowing');

    expect(narrowing && toSmtLib(narrowing)).toBe(
      [
        '(declare-const |s| Int)',
        '(assert (not (=> (< |s| 9) (and (<= 0 (+ |s| 1)) (<= (+ |s| 1) 9)))))',
      ].join('\n'),
    );
  });

  it('refuses an entry value, which has no meaning outside a specification statement’s postcondition', () => {
    const obligation: Obligation = {
      name: 'postcondition',
      predicate: equal(entry('x'), integer(0n)),
    };

    expect(() => toSmtLib(obligation)).toThrow(
      'toSmtLib cannot emit entry(x): an obligation reads entry values as the variables that hold them',
    );
  });
});
