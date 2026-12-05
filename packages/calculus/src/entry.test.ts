import { describe, expect, it } from 'vitest';
import {
  add,
  and,
  assertion,
  assign,
  atMost,
  bool,
  constant,
  entry,
  equal,
  forall,
  guard,
  implies,
  integer,
  less,
  local,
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
});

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
});
