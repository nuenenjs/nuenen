import { describe, expect, it } from 'vitest';
import {
  add,
  and,
  assign,
  atMost,
  bool,
  constant,
  definedness,
  equal,
  notEqual,
  evaluate,
  exists,
  forall,
  integer,
  less,
  negate,
  or,
  quot,
  subtract,
  variable,
  wlp,
  wp,
  type Expression,
} from './index.ts';

describe('forall', () => {
  it('builds a frozen universal quantifier with its dummy, range and term', () => {
    const range = and(
      atMost(integer(0n), variable('i')),
      less(variable('i'), variable('n')),
    );
    const term = atMost(variable('i'), variable('y'));

    const expression = forall('i', range, term);

    expect(expression).toStrictEqual({
      kind: 'forall',
      dummy: 'i',
      range,
      term,
    });
    expect(Object.isFrozen(expression)).toBe(true);
  });
});

describe('an assignment before a quantifier', () => {
  function zeroTo(bound: Expression, dummy: string): Expression {
    return and(
      atMost(integer(0n), variable(dummy)),
      less(variable(dummy), bound),
    );
  }

  it('leaves a quantifier whose dummy is the target unchanged in its weakest liberal precondition', () => {
    const predicate = forall(
      'i',
      zeroTo(variable('n'), 'i'),
      atMost(variable('i'), integer(0n)),
    );

    const precondition = wlp(assign(['i'], [integer(5n)]), predicate);

    expect(precondition).toStrictEqual(predicate);
  });

  it('replaces the target under a quantifier whose dummy is another name', () => {
    const predicate = forall(
      'i',
      zeroTo(variable('n'), 'i'),
      atMost(variable('i'), variable('y')),
    );

    const precondition = wlp(assign(['y'], [integer(3n)]), predicate);

    expect(precondition).toStrictEqual(
      forall(
        'i',
        zeroTo(variable('n'), 'i'),
        atMost(variable('i'), integer(3n)),
      ),
    );
  });

  it('renames a dummy that would capture a free name of the value in its weakest liberal precondition', () => {
    const predicate = forall(
      'i',
      zeroTo(variable('n'), 'i'),
      atMost(variable('i'), variable('y')),
    );

    const precondition = wlp(assign(['y'], [variable('i')]), predicate);

    expect(precondition).toStrictEqual(
      forall(
        'i1',
        zeroTo(variable('n'), 'i1'),
        atMost(variable('i1'), variable('i')),
      ),
    );
  });

  it('renames a dummy that would capture a free name of the value in its weakest precondition', () => {
    const predicate = forall(
      'i',
      zeroTo(variable('n'), 'i'),
      atMost(variable('i'), variable('y')),
    );

    const precondition = wp(assign(['y'], [variable('i')]), predicate);

    expect(precondition).toStrictEqual(
      forall(
        'i1',
        zeroTo(variable('n'), 'i1'),
        atMost(variable('i1'), variable('i')),
      ),
    );
  });

  it('renames a capturing dummy to a name free nowhere in the quantifier or the value', () => {
    const predicate = forall(
      'i',
      zeroTo(variable('i1'), 'i'),
      atMost(variable('i'), add(variable('y'), variable('i2'))),
    );

    const precondition = wlp(assign(['y'], [variable('i')]), predicate);

    expect(precondition).toStrictEqual(
      forall(
        'i3',
        zeroTo(variable('i1'), 'i3'),
        atMost(variable('i3'), add(variable('i'), variable('i2'))),
      ),
    );
  });

  it('replaces the target under an existential quantifier', () => {
    const predicate = exists(
      'i',
      zeroTo(variable('n'), 'i'),
      atMost(variable('i'), variable('y')),
    );

    const precondition = wlp(assign(['y'], [integer(3n)]), predicate);

    expect(precondition).toStrictEqual(
      exists(
        'i',
        zeroTo(variable('n'), 'i'),
        atMost(variable('i'), integer(3n)),
      ),
    );
  });

  it('leaves a quantifier whose dummy is the target unchanged when the value names the dummy', () => {
    const predicate = forall(
      'i',
      zeroTo(variable('n'), 'i'),
      atMost(variable('i'), variable('y')),
    );

    const precondition = wlp(
      assign(['i'], [add(variable('i'), integer(1n))]),
      predicate,
    );

    expect(precondition).toStrictEqual(predicate);
  });

  it('renames a dummy that would capture a free name under a negation in the value', () => {
    const predicate = forall(
      'i',
      zeroTo(variable('n'), 'i'),
      atMost(variable('i'), variable('y')),
    );

    const precondition = wlp(assign(['y'], [negate(variable('i'))]), predicate);

    expect(precondition).toStrictEqual(
      forall(
        'i1',
        zeroTo(variable('n'), 'i1'),
        atMost(variable('i1'), negate(variable('i'))),
      ),
    );
  });

  it('replaces the other targets of a concurrent assignment under a binder of one target', () => {
    const predicate = forall(
      'i',
      zeroTo(variable('n'), 'i'),
      atMost(variable('i'), variable('y')),
    );

    const precondition = wlp(
      assign(['i', 'y'], [integer(5n), integer(3n)]),
      predicate,
    );

    expect(precondition).toStrictEqual(
      forall(
        'i',
        zeroTo(variable('n'), 'i'),
        atMost(variable('i'), integer(3n)),
      ),
    );
  });
});

describe('evaluating a quantifier', () => {
  const empty = and(
    atMost(integer(0n), variable('i')),
    less(variable('i'), integer(0n)),
  );

  it('gives a universal quantifier over an empty range true', () => {
    const value = evaluate(forall('i', empty, bool(false)), {});

    expect(value).toBe(true);
  });

  it('gives an existential quantifier over an empty range false', () => {
    const value = evaluate(exists('i', empty, bool(true)), {});

    expect(value).toBe(false);
  });

  it.each([
    [3n, true],
    [4n, false],
  ])(
    'gives a universal quantifier over 0 <= i < %d of i < 3 the value %s',
    (bound, expected) => {
      const range = and(
        atMost(integer(0n), variable('i')),
        less(variable('i'), variable('n')),
      );

      const value = evaluate(
        forall('i', range, less(variable('i'), integer(3n))),
        { n: bound },
      );

      expect(value).toBe(expected);
    },
  );

  it('gives no value when a bound of the range names the dummy', () => {
    const range = and(
      atMost(integer(0n), variable('i')),
      less(variable('i'), add(variable('i'), integer(1n))),
    );

    const value = evaluate(forall('i', range, bool(true)), { i: 2n });

    expect(value).toBeUndefined();
  });

  it.each([
    [
      'a lower bound names the dummy',
      forall(
        'i',
        and(
          atMost(subtract(variable('i'), integer(1n)), variable('i')),
          less(variable('i'), integer(3n)),
        ),
        bool(true),
      ),
    ],
    [
      'the range is not a lower and an upper bound on the dummy',
      forall('i', less(variable('i'), integer(3n)), bool(true)),
    ],
    [
      'a bound is not an integer',
      forall(
        'i',
        and(
          atMost(bool(true), variable('i')),
          less(variable('i'), integer(3n)),
        ),
        bool(true),
      ),
    ],
    [
      'the term is undefined at a value in the range',
      exists(
        'i',
        zeroTo(integer(3n)),
        equal(quot(integer(1n), variable('i')), integer(1n)),
      ),
    ],
    [
      'the range joins its bounds with or',
      forall(
        'i',
        or(
          atMost(integer(0n), variable('i')),
          less(variable('i'), integer(3n)),
        ),
        bool(true),
      ),
    ],
    [
      'the lower bound is strict',
      forall(
        'i',
        and(less(integer(0n), variable('i')), less(variable('i'), integer(3n))),
        bool(true),
      ),
    ],
    [
      'the upper bound is not strict',
      forall(
        'i',
        and(
          atMost(integer(0n), variable('i')),
          atMost(variable('i'), integer(3n)),
        ),
        bool(true),
      ),
    ],
    [
      'the range bounds another variable',
      forall(
        'i',
        and(
          atMost(integer(0n), variable('j')),
          less(variable('j'), integer(3n)),
        ),
        bool(true),
      ),
    ],
    [
      'the range bounds a logical constant named like the dummy',
      forall(
        'i',
        and(
          atMost(integer(0n), constant('i')),
          less(constant('i'), integer(3n)),
        ),
        bool(true),
      ),
    ],
    [
      'the state holds no upper bound',
      forall('i', zeroTo(variable('n')), bool(true)),
    ],
  ])('gives no value when %s', (_, quantifier) => {
    const value = evaluate(quantifier, { i: 2n });

    expect(value).toBeUndefined();
  });

  it('ranges over the values from a nonzero lower bound up to the upper bound', () => {
    const range = and(
      atMost(integer(1n), variable('i')),
      less(variable('i'), integer(3n)),
    );

    const values = [1n, 2n, 3n].map((target) =>
      evaluate(exists('i', range, equal(variable('i'), integer(target))), {}),
    );

    expect(values).toStrictEqual([true, true, false]);
  });

  it.each([
    [2n, true],
    [5n, false],
  ])(
    'gives an existential quantifier over 0 <= i < 3 of i = %d the value %s',
    (target, expected) => {
      const value = evaluate(
        exists('i', zeroTo(integer(3n)), equal(variable('i'), integer(target))),
        {},
      );

      expect(value).toBe(expected);
    },
  );
});

describe('definedness of a quantifier', () => {
  it('asks the term to be defined over the whole range', () => {
    const term = equal(quot(integer(1n), variable('i')), integer(1n));

    const condition = definedness(exists('i', zeroTo(variable('n')), term));

    expect(condition).toStrictEqual(
      forall('i', zeroTo(variable('n')), notEqual(variable('i'), integer(0n))),
    );
  });

  it('asks the range to be defined for every value of the dummy', () => {
    const range = zeroTo(quot(variable('n'), variable('m')));

    const condition = definedness(forall('i', range, bool(true)));

    expect(condition).toStrictEqual(
      forall('i', bool(true), notEqual(variable('m'), integer(0n))),
    );
  });
});

function zeroTo(bound: Expression): Expression {
  return and(atMost(integer(0n), variable('i')), less(variable('i'), bound));
}

describe('exists', () => {
  it('builds a frozen existential quantifier with its dummy, range and term', () => {
    const range = and(
      atMost(integer(0n), variable('i')),
      less(variable('i'), variable('n')),
    );
    const term = atMost(variable('i'), variable('y'));

    const expression = exists('i', range, term);

    expect(expression).toStrictEqual({
      kind: 'exists',
      dummy: 'i',
      range,
      term,
    });
    expect(Object.isFrozen(expression)).toBe(true);
  });
});
