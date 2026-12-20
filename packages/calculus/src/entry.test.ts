import { describe, expect, it } from 'vitest';
import {
  abort,
  add,
  alternative,
  and,
  assertion,
  assign,
  atMost,
  bool,
  compose,
  constant,
  entry,
  equal,
  exists,
  forall,
  guard,
  implies,
  integer,
  less,
  local,
  negate,
  not,
  program,
  repetition,
  skip,
  specificationStatement,
  variable,
  wp,
  type Expression,
} from './index.ts';

describe('a program in which a logical constant and a variable share a name', () => {
  it('is refused, naming both', () => {
    const build = () =>
      program({
        variables: { n: 'integer' },
        precondition: equal(variable('n'), constant('n')),
        body: skip(),
        postcondition: bool(true),
      });

    expect(build).toThrow(
      'program: the logical constant n and the variable n share a name',
    );
  });

  it('compares the names case-sensitively', () => {
    const build = () =>
      program({
        variables: { n: 'integer' },
        precondition: equal(variable('n'), constant('N')),
        body: skip(),
        postcondition: bool(true),
      });

    expect(build).not.toThrow();
  });

  it('is refused when the variable is a quantifier dummy, naming both', () => {
    const build = () =>
      program({
        variables: { n: 'integer' },
        precondition: forall(
          'i',
          and(
            atMost(integer(0n), variable('i')),
            less(variable('i'), variable('n')),
          ),
          atMost(variable('i'), constant('i')),
        ),
        body: skip(),
        postcondition: bool(true),
      });

    expect(build).toThrow(
      'program: the logical constant i and the quantifier dummy i share a name',
    );
  });

  it('is refused when the variable is an existential quantifier’s dummy, naming both', () => {
    const build = () =>
      program({
        variables: { n: 'integer' },
        precondition: exists(
          'i',
          zeroTo(variable('n')),
          atMost(variable('i'), constant('i')),
        ),
        body: skip(),
        postcondition: bool(true),
      });

    expect(build).toThrow(
      'program: the logical constant i and the quantifier dummy i share a name',
    );
  });

  const k = variable('k');
  const sameName = equal(k, constant('k'));
  const constantK = equal(constant('k'), integer(0n));

  it.each([
    ['free in the precondition only', { precondition: sameName, body: skip() }],
    ['free under a not', { precondition: not(sameName), body: skip() }],
    [
      'free inside an existential quantifier',
      {
        precondition: exists('i', zeroTo(variable('n')), sameName),
        body: skip(),
      },
    ],
    [
      'free in a loop invariant',
      {
        precondition: bool(true),
        body: repetition([guard(bool(false), skip())], {
          invariant: sameName,
          variant: integer(0n),
        }),
      },
    ],
    [
      'free in an assertion',
      { precondition: bool(true), body: assertion(sameName) },
    ],
    [
      'declared by a local block',
      {
        precondition: constantK,
        body: local({ k: { type: 'integer', value: integer(0n) } }, skip()),
      },
    ],
    [
      'free in a specification statement',
      {
        precondition: bool(true),
        body: specificationStatement({
          frame: [],
          precondition: bool(true),
          postcondition: sameName,
        }),
      },
    ],
    [
      'read by a guard',
      {
        precondition: constantK,
        body: alternative([guard(less(k, integer(1n)), skip())]),
      },
    ],
  ])('is refused when the variable is %s, naming both', (_, parts) => {
    const build = () =>
      program({ variables: {}, postcondition: bool(true), ...parts });

    expect(build).toThrow(
      'program: the logical constant k and the variable k share a name',
    );
  });

  it('accepts a logical constant whose name no variable or dummy holds, whatever statements the body holds', () => {
    const name = 'Stryker was here';
    const build = () =>
      program({
        variables: { x: 'integer' },
        precondition: equal(variable('x'), constant(name)),
        body: compose(
          abort(),
          assertion(bool(true)),
          repetition([guard(bool(false), skip())], {
            invariant: bool(true),
            variant: integer(0n),
          }),
        ),
        postcondition: bool(true),
      });

    expect(build).not.toThrow();
  });
});

function zeroTo(bound: Expression): Expression {
  return and(atMost(integer(0n), variable('i')), less(variable('i'), bound));
}

const onlyPlace =
  'and entry is allowed only in a specification statement’s postcondition';

describe('entry outside a specification statement’s postcondition', () => {
  it('is refused in a program’s precondition, naming the place', () => {
    const build = () =>
      program({
        variables: { x: 'integer' },
        precondition: equal(variable('x'), entry('x')),
        body: skip(),
        postcondition: bool(true),
      });

    expect(build).toThrow(
      `program: the precondition uses entry(x), ${onlyPlace}`,
    );
  });

  it('is refused in a program’s postcondition, naming the place', () => {
    const build = () =>
      program({
        variables: { x: 'integer' },
        precondition: bool(true),
        body: skip(),
        postcondition: equal(variable('x'), entry('x')),
      });

    expect(build).toThrow(
      `program: the postcondition uses entry(x), ${onlyPlace}`,
    );
  });

  it('is refused in an invariant, naming the place', () => {
    const build = () =>
      repetition([], {
        invariant: atMost(variable('x'), entry('x')),
        variant: variable('x'),
      });

    expect(build).toThrow(
      `repetition: the invariant uses entry(x), ${onlyPlace}`,
    );
  });

  it('is refused in a variant, naming the place', () => {
    const build = () =>
      repetition([], { invariant: bool(true), variant: entry('x') });

    expect(build).toThrow(
      `repetition: the variant uses entry(x), ${onlyPlace}`,
    );
  });

  it('is refused in a guard, naming the place', () => {
    const build = () => guard(atMost(variable('x'), entry('x')), skip());

    expect(build).toThrow(`guard: the condition uses entry(x), ${onlyPlace}`);
  });

  it('is refused in an assigned value, naming the place', () => {
    const build = () =>
      assign(['x', 'y'], [integer(0n), add(entry('y'), integer(1n))]);

    expect(build).toThrow(`assign: value 2 uses entry(y), ${onlyPlace}`);
  });

  it('is refused in a local declaration’s value, naming the place', () => {
    const build = () =>
      local({ t: { type: 'integer', value: entry('x') } }, skip());

    expect(build).toThrow(`local: the value of t uses entry(x), ${onlyPlace}`);
  });

  it('is refused in an assertion, naming the place', () => {
    const build = () => assertion(atMost(variable('x'), entry('x')));

    expect(build).toThrow(
      `assertion: the predicate uses entry(x), ${onlyPlace}`,
    );
  });

  it.each([
    ['under a not', not(atMost(variable('x'), entry('x')))],
    [
      'inside an existential quantifier',
      exists('i', zeroTo(variable('n')), atMost(variable('i'), entry('x'))),
    ],
  ])('is refused %s, naming the place', (_, predicate) => {
    const build = () => assertion(predicate);

    expect(build).toThrow(
      `assertion: the predicate uses entry(x), ${onlyPlace}`,
    );
  });

  it('is refused in a specification statement’s precondition, naming the place', () => {
    const build = () =>
      specificationStatement({
        frame: ['x'],
        precondition: atMost(variable('x'), entry('x')),
        postcondition: bool(true),
      });

    expect(build).toThrow(
      `specificationStatement: the precondition uses entry(x), ${onlyPlace}`,
    );
  });
});

describe('entry in a specification statement’s postcondition', () => {
  it('names the starting value, read back as the variable once the frame is bound', () => {
    const increment = specificationStatement({
      frame: ['x'],
      precondition: bool(true),
      postcondition: equal(variable('x'), add(entry('x'), integer(1n))),
    });

    const precondition = wp(increment, equal(variable('x'), integer(1n)));

    expect(precondition).toStrictEqual(
      forall(
        'x2',
        bool(true),
        implies(
          equal(variable('x2'), add(variable('x'), integer(1n))),
          equal(variable('x2'), integer(1n)),
        ),
      ),
    );
  });

  it('names each frame variable’s own starting value in a swap, without capture by the bound frame', () => {
    const swap = specificationStatement({
      frame: ['x', 'y'],
      precondition: bool(true),
      postcondition: and(
        equal(variable('x'), entry('y')),
        equal(variable('y'), entry('x')),
      ),
    });
    const goal = (x: string, y: string) =>
      and(equal(variable(x), integer(2n)), equal(variable(y), integer(1n)));

    const precondition = wp(swap, goal('x', 'y'));

    expect(precondition).toStrictEqual(
      forall(
        'x2',
        bool(true),
        forall(
          'y2',
          bool(true),
          implies(
            and(
              equal(variable('x2'), variable('y')),
              equal(variable('y2'), variable('x')),
            ),
            goal('x2', 'y2'),
          ),
        ),
      ),
    );
  });

  it('for a variable outside the frame gives the weakest precondition of the variable written in its place', () => {
    const copy = (start: Expression) =>
      specificationStatement({
        frame: ['x'],
        precondition: bool(true),
        postcondition: equal(variable('x'), start),
      });
    const goal = equal(variable('x'), integer(1n));

    expect(wp(copy(entry('y')), goal)).toStrictEqual(
      wp(copy(variable('y')), goal),
    );
  });

  it('for a variable outside the frame is read as that variable inside every kind of subexpression', () => {
    const copy = (start: Expression) =>
      specificationStatement({
        frame: ['x'],
        precondition: bool(true),
        postcondition: and(
          and(
            equal(variable('x'), negate(start)),
            not(equal(constant('C'), bool(false))),
          ),
          and(
            forall('i', zeroTo(start), atMost(variable('i'), variable('x'))),
            exists('i', zeroTo(start), equal(variable('i'), variable('x'))),
          ),
        ),
      });
    const goal = equal(variable('x'), integer(1n));

    expect(wp(copy(entry('y')), goal)).toStrictEqual(
      wp(copy(variable('y')), goal),
    );
  });

  const increment = specificationStatement({
    frame: ['x'],
    precondition: bool(true),
    postcondition: equal(variable('x'), add(entry('x'), integer(1n))),
  });
  const reachesOne = (x: string) => equal(variable(x), integer(1n));
  const incremented = (x: string) =>
    equal(variable(x), add(variable('x'), integer(1n)));

  it.each([
    ['a variable', equal(variable('x1'), integer(0n))],
    ['a logical constant', equal(constant('x1'), integer(0n))],
  ])('names the starting value apart from %s the goal holds', (_, other) => {
    const precondition = wp(increment, and(reachesOne('x'), other));

    expect(precondition).toStrictEqual(
      forall(
        'x3',
        bool(true),
        implies(incremented('x3'), and(reachesOne('x3'), other)),
      ),
    );
  });

  it.each([
    ['a universal', forall],
    ['an existential', exists],
  ])(
    'names the starting value apart from the dummy of %s quantifier around it in the postcondition',
    (_, quantifier) => {
      const stepping = specificationStatement({
        frame: ['x'],
        precondition: bool(true),
        postcondition: quantifier(
          'x1',
          bool(true),
          equal(variable('x'), add(entry('x'), integer(1n))),
        ),
      });

      const precondition = wp(stepping, reachesOne('x'));

      expect(precondition).toStrictEqual(
        forall(
          'x1',
          bool(true),
          implies(
            quantifier('x11', bool(true), incremented('x1')),
            reachesOne('x1'),
          ),
        ),
      );
    },
  );

  it('names the starting value apart from another entry value in the postcondition', () => {
    const plus = specificationStatement({
      frame: ['x'],
      precondition: bool(true),
      postcondition: equal(variable('x'), add(entry('x'), entry('x1'))),
    });

    const precondition = wp(plus, reachesOne('x'));

    expect(precondition).toStrictEqual(
      forall(
        'x3',
        bool(true),
        implies(
          equal(variable('x3'), add(variable('x'), variable('x1'))),
          reachesOne('x3'),
        ),
      ),
    );
  });
});
