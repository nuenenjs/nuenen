import { describe, expect, it } from 'vitest';
import {
  add,
  and,
  assign,
  atMost,
  bool,
  constant,
  definedness,
  entry,
  equal,
  evaluate,
  forall,
  integer,
  less,
  substitute,
  variable,
  wlp,
} from './index.ts';

describe('constant', () => {
  it('builds a frozen logical constant with its name', () => {
    const expression = constant('X');

    expect(expression).toStrictEqual({ kind: 'constant', name: 'X' });
    expect(Object.isFrozen(expression)).toBe(true);
  });
});

describe('entry', () => {
  it('builds a frozen entry value with its variable’s name', () => {
    const expression = entry('x');

    expect(expression).toStrictEqual({ kind: 'entry', name: 'x' });
    expect(Object.isFrozen(expression)).toBe(true);
  });

  it('is left untouched by substitution for its variable', () => {
    const predicate = equal(variable('x'), add(entry('x'), integer(1n)));

    const result = substitute(predicate, new Map([['x', integer(5n)]]));

    expect(result).toStrictEqual(
      equal(integer(5n), add(entry('x'), integer(1n))),
    );
  });

  it('makes a quantifier over its variable’s name rename its dummy when substituted under it', () => {
    const range = (dummy: string) =>
      and(
        atMost(integer(0n), variable(dummy)),
        less(variable(dummy), variable('n')),
      );
    const predicate = forall(
      'i',
      range('i'),
      atMost(variable('i'), variable('y')),
    );

    const result = substitute(predicate, new Map([['y', entry('i')]]));

    expect(result).toStrictEqual(
      forall('i1', range('i1'), atMost(variable('i1'), entry('i'))),
    );
  });

  it('is always defined', () => {
    const condition = definedness(less(variable('x'), entry('x')));

    expect(condition).toStrictEqual(bool(true));
  });
});

describe('assign', () => {
  it('refuses a logical constant as an assignment target, naming the place', () => {
    const build = () =>
      // @ts-expect-error -- a logical constant is not a target name, as text with holes or untyped callers can pass it
      assign(['x', constant('X')], [integer(1n), integer(2n)]);

    expect(build).toThrow(
      'assign: target 2 is the logical constant X, and a logical constant cannot be assigned',
    );
  });

  it('refuses only a logical constant among targets an untyped caller passes', () => {
    const targets: readonly unknown[] = [
      variable('x'),
      null,
      { kind: 'constant', name: 5 },
    ];
    const values = [integer(1n), integer(2n), integer(3n)];

    // @ts-expect-error -- untyped callers can pass targets that are not names
    const build = () => assign(targets, values);

    expect(build).not.toThrow();
  });
});

describe('a logical constant in a predicate', () => {
  it('takes its value from the state by name', () => {
    const value = evaluate(less(variable('x'), constant('X')), {
      x: 1n,
      X: 2n,
    });

    expect(value).toBe(true);
  });

  it('is always defined', () => {
    const condition = definedness(less(variable('x'), constant('X')));

    expect(condition).toStrictEqual(bool(true));
  });
});

describe('substitution for a program variable', () => {
  it.each(['x', 'X'])('leaves the logical constant %s untouched', (name) => {
    const predicate = equal(variable('x'), constant(name));

    const result = substitute(predicate, new Map([['x', integer(1n)]]));

    expect(result).toStrictEqual(equal(integer(1n), constant(name)));
  });

  it('renames a capturing dummy to a name no logical constant in the quantifier has', () => {
    const range = (dummy: string) =>
      and(
        atMost(integer(0n), variable(dummy)),
        less(variable(dummy), variable('n')),
      );
    const predicate = forall(
      'i',
      range('i'),
      atMost(variable('i'), add(variable('y'), constant('i1'))),
    );

    const precondition = wlp(assign(['y'], [variable('i')]), predicate);

    expect(precondition).toStrictEqual(
      forall(
        'i2',
        range('i2'),
        atMost(variable('i2'), add(variable('i'), constant('i1'))),
      ),
    );
  });

  it('keeps a renamed dummy off a logical constant’s name, so the precondition agrees with the predicate after the assignment', () => {
    const predicate = forall(
      'i',
      and(
        atMost(integer(0n), variable('i')),
        less(variable('i'), variable('n')),
      ),
      atMost(variable('i'), add(variable('y'), constant('i1'))),
    );
    const before = { n: 2n, i: 0n, i1: -1n };

    const precondition = wlp(assign(['y'], [variable('i')]), predicate);

    expect(evaluate(precondition, before)).toBe(
      evaluate(predicate, { ...before, y: before.i }),
    );
  });

  it('renames a dummy named like a logical constant in the substituted value', () => {
    const range = (dummy: string) =>
      and(
        atMost(integer(0n), variable(dummy)),
        less(variable(dummy), variable('n')),
      );
    const predicate = forall(
      'i',
      range('i'),
      atMost(variable('i'), variable('y')),
    );

    const result = substitute(predicate, new Map([['y', constant('i')]]));

    expect(result).toStrictEqual(
      forall('i1', range('i1'), atMost(variable('i1'), constant('i'))),
    );
  });

  it('renames a dummy named like a logical constant in the substituted value, so the result agrees with the predicate at y equal to that constant', () => {
    const predicate = forall(
      'i',
      and(
        atMost(integer(0n), variable('i')),
        less(variable('i'), variable('n')),
      ),
      atMost(variable('i'), variable('y')),
    );
    const before = { n: 2n, i: -1n };

    const result = substitute(predicate, new Map([['y', constant('i')]]));

    expect(evaluate(result, before)).toBe(
      evaluate(predicate, { ...before, y: before.i }),
    );
  });
});
