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
  div,
  equal,
  exactDivide,
  exists,
  forall,
  greater,
  implies,
  integer,
  less,
  mod,
  negate,
  not,
  notEqual,
  or,
  program,
  obligations,
  quot,
  rem,
  skip,
  variable,
  type Expression,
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

function obligationOf(predicate: Expression): Obligation {
  return { name: 'postcondition', predicate };
}

describe('toSmtLib sorts', () => {
  it('declares a name compared only with names of unknown sort as an Int', () => {
    expect(toSmtLib(obligationOf(equal(variable('x'), variable('y'))))).toBe(
      [
        '(declare-const |x| Int)',
        '(declare-const |y| Int)',
        '(assert (not (= |x| |y|)))',
      ].join('\n'),
    );
  });

  it('declares a name that is the whole obligation as a Bool', () => {
    expect(toSmtLib(obligationOf(variable('p')))).toBe(
      ['(declare-const |p| Bool)', '(assert (not |p|))'].join('\n'),
    );
  });

  it('declares the operands of an implication and of a negation as Bools', () => {
    expect(
      toSmtLib(obligationOf(implies(variable('p'), not(variable('q'))))),
    ).toBe(
      [
        '(declare-const |p| Bool)',
        '(declare-const |q| Bool)',
        '(assert (not (=> |p| (not |q|))))',
      ].join('\n'),
    );
  });

  const integerTerms = {
    add: add(variable('x'), integer(2n)),
    subtract: subtract(variable('x'), integer(2n)),
    multiply: multiply(variable('x'), integer(2n)),
    div: div(variable('x'), integer(2n)),
    mod: mod(variable('x'), integer(2n)),
    quot: quot(variable('x'), integer(2n)),
    rem: rem(variable('x'), integer(2n)),
    exactDivide: exactDivide(variable('x'), integer(2n)),
    negate: negate(variable('x')),
  };

  it.each(Object.entries(integerTerms))(
    'gives a name compared with a %s term the sort Int',
    (_kind, integerTerm) => {
      expect(
        toSmtLib(obligationOf(equal(integerTerm, variable('y')))),
      ).toContain('(declare-const |y| Int)');
    },
  );

  const arithmetic = { add, subtract, multiply };

  it.each(Object.entries(arithmetic))(
    'declares a name read only as an operand of %s as an Int',
    (_kind, operator) => {
      expect(
        toSmtLib(
          obligationOf(
            atMost(operator(variable('x'), integer(2n)), integer(9n)),
          ),
        ),
      ).toContain('(declare-const |x| Int)');
    },
  );

  it('declares the operands of a conjunction of two names as Bools', () => {
    expect(toSmtLib(obligationOf(and(variable('p'), variable('q'))))).toBe(
      [
        '(declare-const |p| Bool)',
        '(declare-const |q| Bool)',
        '(assert (not (and |p| |q|)))',
      ].join('\n'),
    );
  });

  it('declares no dummy when a name of known sort is compared with a dummy on its right', () => {
    expect(
      toSmtLib(
        obligationOf(
          and(
            less(variable('n'), integer(3n)),
            forall(
              'i',
              less(variable('i'), variable('n')),
              equal(variable('n'), variable('i')),
            ),
          ),
        ),
      ),
    ).toBe(
      [
        '(declare-const |n| Int)',
        '(assert (not (and (< |n| 3) (forall ((|i| Int)) (=> (< |i| |n|) (= |n| |i|))))))',
      ].join('\n'),
    );
  });

  it('declares no dummy when a name of unknown sort is compared with a dummy on its right', () => {
    expect(
      toSmtLib(
        obligationOf(
          forall(
            'i',
            less(variable('i'), integer(3n)),
            equal(variable('j'), variable('i')),
          ),
        ),
      ),
    ).toBe(
      [
        '(declare-const |j| Int)',
        '(assert (not (forall ((|i| Int)) (=> (< |i| 3) (= |j| |i|)))))',
      ].join('\n'),
    );
  });

  it('passes a sort learnt later for a logical constant to the name it was compared with', () => {
    expect(
      toSmtLib(
        obligationOf(and(equal(variable('x'), constant('X')), constant('X'))),
      ),
    ).toBe(
      [
        '(declare-const |x| Bool)',
        '(declare-const |X| Bool)',
        '(assert (not (and (= |x| |X|) |X|)))',
      ].join('\n'),
    );
  });

  it('passes a sort learnt later for a name to the logical constant it was compared with', () => {
    expect(
      toSmtLib(
        obligationOf(and(equal(constant('X'), variable('x')), variable('x'))),
      ),
    ).toBe(
      [
        '(declare-const |X| Bool)',
        '(declare-const |x| Bool)',
        '(assert (not (and (= |X| |x|) |x|)))',
      ].join('\n'),
    );
  });

  it('gives a name compared with a comparison the sort Bool', () => {
    expect(
      toSmtLib(
        obligationOf(equal(less(variable('x'), integer(1n)), variable('p'))),
      ),
    ).toBe(
      [
        '(declare-const |x| Int)',
        '(declare-const |p| Bool)',
        '(assert (not (= (< |x| 1) |p|)))',
      ].join('\n'),
    );
  });

  it('passes a sort along a chain of equalities, one link per emission', () => {
    expect(
      toSmtLib(
        obligationOf(
          and(
            equal(variable('a'), variable('b')),
            and(equal(variable('b'), variable('c')), variable('c')),
          ),
        ),
      ),
    ).toBe(
      [
        '(declare-const |a| Bool)',
        '(declare-const |b| Bool)',
        '(declare-const |c| Bool)',
        '(assert (not (and (= |a| |b|) (and (= |b| |c|) |c|))))',
      ].join('\n'),
    );
  });

  it('keeps the sort of a name’s first use when a later use asks for another', () => {
    expect(
      toSmtLib(
        obligationOf(and(variable('x'), less(variable('x'), integer(1n)))),
      ),
    ).toContain('(declare-const |x| Bool)');
  });

  it('gives a name compared with a quantifier’s dummy the sort Int', () => {
    expect(
      toSmtLib(
        obligationOf(
          forall(
            'i',
            less(variable('i'), integer(3n)),
            equal(variable('i'), variable('j')),
          ),
        ),
      ),
    ).toBe(
      [
        '(declare-const |j| Int)',
        '(assert (not (forall ((|i| Int)) (=> (< |i| 3) (= |i| |j|)))))',
      ].join('\n'),
    );
  });

  it('keeps inside a quantifier the sort a name has outside it', () => {
    expect(
      toSmtLib(
        obligationOf(
          and(
            variable('p'),
            forall(
              'i',
              less(variable('i'), integer(3n)),
              equal(variable('q'), variable('p')),
            ),
          ),
        ),
      ),
    ).toBe(
      [
        '(declare-const |p| Bool)',
        '(declare-const |q| Bool)',
        '(assert (not (and |p| (forall ((|i| Int)) (=> (< |i| 3) (= |q| |p|))))))',
      ].join('\n'),
    );
  });

  it('declares a name that is a quantifier’s range or term as a Bool', () => {
    expect(
      toSmtLib(
        obligationOf(
          and(
            forall('i', variable('p'), less(variable('i'), integer(3n))),
            exists('k', less(variable('k'), integer(3n)), variable('q')),
          ),
        ),
      ),
    ).toBe(
      [
        '(declare-const |p| Bool)',
        '(declare-const |q| Bool)',
        '(assert (not (and (forall ((|i| Int)) (=> |p| (< |i| 3))) (exists ((|k| Int)) (and (< |k| 3) |q|)))))',
      ].join('\n'),
    );
  });
});
