import { describe, expect, it } from 'vitest';
import {
  abort,
  add,
  alternative,
  and,
  assertion,
  assign,
  atLeast,
  atMost,
  bool,
  cand,
  compose,
  constant,
  div,
  entry,
  equal,
  evaluate,
  exactDivide,
  exists,
  forall,
  guard,
  implies,
  integer,
  laws,
  less,
  local,
  mod,
  notEqual,
  obligations,
  or,
  program,
  quot,
  rem,
  repetition,
  residue,
  simplify,
  skip,
  specificationStatement,
  subrange,
  subtract,
  variable,
  wlp,
  wp,
  type Expression,
} from './index.ts';

// Each test runs one example of the package README with the result its comment gives.
const x = variable('x');
const y = variable('y');
const n = variable('n');
const i = variable('i');
const goal = less(x, n);
const increment = assign(['x'], [add(x, integer(1n))]);

describe('the README', () => {
  it('reads back skip and abort', () => {
    expect(wp(skip(), goal)).toStrictEqual(goal);
    expect(wlp(skip(), goal)).toStrictEqual(goal);
    expect(wp(abort(), goal)).toStrictEqual(bool(false));
    expect(wlp(abort(), goal)).toStrictEqual(bool(true));
  });

  it('reads back an assignment and a concurrent swap', () => {
    expect(wp(assign(['x'], [add(x, integer(1n))]), goal)).toStrictEqual(
      less(add(x, integer(1n)), n),
    );
    expect(wp(assign(['x', 'y'], [y, x]), less(x, y))).toStrictEqual(
      less(y, x),
    );
  });

  it('reads back a composition from the last statement back', () => {
    expect(wp(compose(increment, increment), goal)).toStrictEqual(
      less(add(add(x, integer(1n)), integer(1n)), n),
    );
  });

  it('reads back an alternative under wp and wlp', () => {
    const step = alternative([
      guard(less(x, n), increment),
      guard(atLeast(x, n), skip()),
    ]);
    const kept = implies(less(x, n), atMost(add(x, integer(1n)), n));
    const stays = implies(atLeast(x, n), atMost(x, n));

    expect(wp(step, atMost(x, n))).toStrictEqual(
      and(and(or(less(x, n), atLeast(x, n)), kept), stays),
    );
    expect(wlp(step, atMost(x, n))).toStrictEqual(and(kept, stays));
  });

  it('shows an empty alternative aborting', () => {
    expect(wp(alternative([]), goal)).toStrictEqual(bool(false));
    expect(wlp(alternative([]), goal)).toStrictEqual(bool(true));
  });

  it('reads back a repetition as its invariant, and an empty one as skip', () => {
    const bounds = { invariant: atMost(x, n), variant: subtract(n, x) };
    const loop = repetition([guard(less(x, n), increment)], bounds);

    expect(wp(loop, goal)).toStrictEqual(atMost(x, n));
    expect(wp(repetition([], bounds), goal)).toStrictEqual(goal);
    expect(wlp(repetition([], bounds), goal)).toStrictEqual(goal);
  });

  it('reads back a local declaration with its value in place', () => {
    const block = local(
      { t: { type: 'integer', value: add(x, integer(1n)) } },
      assign(['x'], [variable('t')]),
    );

    expect(wp(block, goal)).toStrictEqual(less(add(x, integer(1n)), n));
  });

  it('reads back an assertion under wp and wlp', () => {
    const nonNegative = atLeast(x, integer(0n));

    expect(wp(assertion(nonNegative), goal)).toStrictEqual(
      and(nonNegative, goal),
    );
    expect(wlp(assertion(nonNegative), goal)).toStrictEqual(
      implies(nonNegative, goal),
    );
  });

  it('reads back a specification statement whose postcondition uses entry(x)', () => {
    const grow = specificationStatement({
      frame: ['x'],
      precondition: bool(true),
      postcondition: equal(x, add(entry('x'), integer(1n))),
    });
    const x2 = variable('x2');

    expect(wp(grow, goal)).toStrictEqual(
      forall(
        'x2',
        bool(true),
        implies(equal(x2, add(x, integer(1n))), less(x2, n)),
      ),
    );
  });

  it.each([
    [
      'an assigned value',
      () => assign(['x'], [constant('X')]),
      'assign: value 1 uses the logical constant X, and a logical constant cannot appear in a statement',
    ],
    [
      'a local declaration’s value',
      () => local({ t: { type: 'integer', value: constant('X') } }, skip()),
      'local: the value of t uses the logical constant X, and a logical constant cannot appear in a statement',
    ],
    [
      'a guard',
      () => guard(equal(x, constant('X')), skip()),
      'guard: the condition uses the logical constant X, and a logical constant cannot appear in a guard',
    ],
    [
      'an assignment target',
      // @ts-expect-error -- the README shows an untyped caller passing a logical constant as a target
      () => assign([constant('X')], [integer(0n)]),
      'assign: target 1 is the logical constant X, and a logical constant cannot be assigned',
    ],
  ])('refuses a logical constant in %s', (_, build, message) => {
    expect(build).toThrow(new TypeError(message));
  });

  it('evaluates the five division operators on -7 and 2', () => {
    const pair = { x: -7n, y: 2n };

    expect(evaluate(quot(x, y), pair)).toBe(-3n);
    expect(evaluate(rem(x, y), pair)).toBe(-1n);
    expect(evaluate(div(x, y), pair)).toBe(-4n);
    expect(evaluate(mod(x, y), pair)).toBe(1n);
    expect(evaluate(exactDivide(x, y), pair)).toBeUndefined();
    expect(evaluate(exactDivide(x, y), { x: -8n, y: 2n })).toBe(-4n);
  });

  it('reads back a division with its divisor asked to be nonzero first', () => {
    expect(wp(assign(['x'], [div(x, y)]), goal)).toStrictEqual(
      cand(notEqual(y, integer(0n)), less(div(x, y), n)),
    );
  });

  it('reads back and evaluates the two quantifiers', () => {
    const below = (bound: Expression) =>
      and(atMost(integer(0n), i), less(i, bound));
    const allAtMostX = forall('i', below(n), atMost(i, x));

    expect(wp(increment, allAtMostX)).toStrictEqual(
      forall('i', below(n), atMost(i, add(x, integer(1n)))),
    );
    expect(evaluate(allAtMostX, { n: 3n, x: 2n })).toBe(true);
    expect(evaluate(allAtMostX, { n: 0n, x: -1n })).toBe(true);
    expect(evaluate(exists('i', below(n), equal(i, x)), { n: 0n, x: 0n })).toBe(
      false,
    );
  });

  it('shows a subrange narrowing yielding its obligation', () => {
    const narrowing = program({
      variables: { x: subrange(0n, 10n), n: 'integer' },
      precondition: atLeast(n, integer(0n)),
      body: assign(['x'], [n]),
      postcondition: bool(true),
    });

    const [, narrow] = obligations(narrowing);

    expect(narrow?.name).toBe('subrange narrowing');
    expect(narrow?.predicate).toStrictEqual(
      implies(
        atLeast(n, integer(0n)),
        and(atMost(integer(0n), n), atMost(n, integer(10n))),
      ),
    );
    expect(evaluate(narrow?.predicate ?? bool(true), { n: 11n })).toBe(false);
  });

  it('shows the residue of a candidate step', () => {
    const invariant = and(atLeast(n, integer(0n)), atMost(i, n));

    expect(
      residue(assign(['i'], [add(i, integer(1n))]), invariant),
    ).toStrictEqual(atMost(add(i, integer(1n)), n));
  });

  it('lists the simplifier’s laws each with its tag', () => {
    expect(laws.map(({ name, tag }) => `${tag}: ${name}`)).toStrictEqual([
      'general: true is the unit of and',
      'general: false is the unit of or',
      'general: true is the unit of cand',
      'general: false is the unit of cor',
      'general: false cand anything is false',
      'general: true cor anything is true',
      'general: true implies P is P',
      'general: P implies false is not P',
      'general: not of a truth value is the other one',
      'general: not not P is P',
      'general: P and P is P',
      'general: P or P is P',
    ]);
  });

  it('simplifies with the published laws', () => {
    expect(simplify(and(bool(true), implies(bool(true), goal)))).toStrictEqual(
      goal,
    );
  });

  it('evaluates a predicate in a state, and gives undefined where it is undefined', () => {
    expect(
      evaluate(and(less(x, n), atLeast(x, integer(0n))), { x: 2n, n: 5n }),
    ).toBe(true);
    expect(
      evaluate(less(div(n, x), integer(1n)), { x: 0n, n: 5n }),
    ).toBeUndefined();
  });
});
