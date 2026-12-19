import { describe, expect, it } from 'vitest';
import {
  add,
  and,
  assign,
  bool,
  compose,
  equal,
  integer,
  less,
  negate,
  not,
  substitute,
  variable,
  wlp,
  wp,
  type Statement,
} from './index.ts';

describe('substitute', () => {
  it('replaces a free name under a unary operator', () => {
    const expression = not(equal(variable('x'), integer(0n)));

    const result = substitute(expression, new Map([['x', integer(1n)]]));

    expect(result).toStrictEqual(not(equal(integer(1n), integer(0n))));
  });

  it('replaces a free name under an arithmetic negation', () => {
    const expression = equal(negate(variable('x')), integer(0n));

    const result = substitute(expression, new Map([['x', integer(1n)]]));

    expect(result).toStrictEqual(equal(negate(integer(1n)), integer(0n)));
  });

  it('replaces every name of the mapping at once, never inside a value it put in', () => {
    const expression = less(variable('x'), variable('y'));

    const result = substitute(
      expression,
      new Map([
        ['x', variable('y')],
        ['y', variable('x')],
      ]),
    );

    expect(result).toStrictEqual(less(variable('y'), variable('x')));
  });

  it('leaves free names outside the mapping, and free names of the values, as written', () => {
    const expression = equal(variable('x'), add(variable('y'), bool(true)));

    const result = substitute(
      expression,
      new Map([['x', add(variable('y'), integer(1n))]]),
    );

    expect(result).toStrictEqual(
      equal(add(variable('y'), integer(1n)), add(variable('y'), bool(true))),
    );
  });
});

describe('a concurrent assignment', () => {
  const swap = assign(['x', 'y'], [variable('y'), variable('x')]);
  const postcondition = and(
    equal(variable('x'), integer(2n)),
    equal(variable('y'), integer(1n)),
  );
  const swapped = and(
    equal(variable('y'), integer(2n)),
    equal(variable('x'), integer(1n)),
  );

  it('has the postcondition with each target replaced by its value at once as its weakest liberal precondition', () => {
    const precondition = wlp(swap, postcondition);

    expect(precondition).toStrictEqual(swapped);
  });

  it('has the postcondition with each target replaced by its value at once as its weakest precondition', () => {
    const precondition = wp(swap, postcondition);

    expect(precondition).toStrictEqual(swapped);
  });
});

describe('a composition', () => {
  function incrementThenCopy(): Statement {
    return compose(
      assign(['x'], [add(variable('x'), integer(1n))]),
      assign(['y'], [variable('x')]),
    );
  }

  const postcondition = equal(variable('y'), integer(1n));
  const expected = equal(add(variable('x'), integer(1n)), integer(1n));

  it('has the first statement’s weakest liberal precondition of the second’s as its weakest liberal precondition', () => {
    const precondition = wlp(incrementThenCopy(), postcondition);

    expect(precondition).toStrictEqual(expected);
  });

  it('has the first statement’s weakest precondition of the second’s as its weakest precondition', () => {
    const precondition = wp(incrementThenCopy(), postcondition);

    expect(precondition).toStrictEqual(expected);
  });
});

describe('assign', () => {
  it('refuses a different number of targets and values', () => {
    const build = () => assign(['x', 'y'], [integer(1n)]);

    expect(build).toThrow('2 targets but 1 value');
  });

  it('refuses a target named twice', () => {
    const build = () => assign(['x', 'x'], [integer(1n), integer(2n)]);

    expect(build).toThrow('x is a target more than once');
  });
});

describe('a single assignment', () => {
  it('has the postcondition with the target replaced by the value as its weakest liberal precondition', () => {
    const postcondition = equal(variable('x'), integer(0n));

    const precondition = wlp(assign(['x'], [integer(1n)]), postcondition);

    expect(precondition).toStrictEqual(equal(integer(1n), integer(0n)));
  });

  it('has the postcondition with the target replaced by the value as its weakest precondition', () => {
    const postcondition = equal(variable('x'), integer(0n));

    const precondition = wp(assign(['x'], [integer(1n)]), postcondition);

    expect(precondition).toStrictEqual(equal(integer(1n), integer(0n)));
  });
});
