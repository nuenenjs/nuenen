import {
  add,
  alternative,
  and,
  assertion,
  assign,
  bool,
  cand,
  compose,
  constant,
  entry,
  equal,
  exists,
  forall,
  guard,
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
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { run } from './index.ts';

const x = variable('x');
const i = variable('i');
const c = constant('C');

describe('logical constants', () => {
  it('refuses to start, naming the constant, when it has neither an equation nor a value from the caller', () => {
    const unpinned = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [integer(1n)]),
      postcondition: equal(x, c),
    });

    expect(() =>
      run(unpinned, {
        strategy: 'uniform',
        seed: 1,
        maxSteps: 10,
        start: { x: 0n },
      }),
    ).toThrow(
      'run: the logical constant C has no equation in the precondition and no value from the caller',
    );
  });

  it('refuses to start for a constant named only in a condition inside the body', () => {
    const unpinnedInBody = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: compose(assign(['x'], [integer(1n)]), assertion(equal(x, c))),
      postcondition: bool(true),
    });

    expect(() =>
      run(unpinnedInBody, {
        strategy: 'uniform',
        seed: 1,
        maxSteps: 10,
        start: { x: 0n },
      }),
    ).toThrow('run: the logical constant C has no equation');
  });

  it("takes a constant's value from an equation in the precondition", () => {
    const pinned = program({
      variables: { x: 'integer' },
      precondition: and(equal(x, integer(0n)), equal(c, integer(3n))),
      body: assign(['x'], [integer(3n)]),
      postcondition: equal(x, c),
    });

    const report = run(pinned, {
      strategy: 'uniform',
      seed: 1,
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([{ outcome: 'terminated' }]);
  });

  it("takes a constant's value from the caller when the precondition has no equation for it", () => {
    const callerPinned = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [integer(7n)]),
      postcondition: equal(x, c),
    });

    const report = run(callerPinned, {
      strategy: 'uniform',
      seed: 1,
      maxSteps: 10,
      start: { x: 0n },
      constants: { C: 7n },
    });

    expect(report.runs).toMatchObject([{ outcome: 'terminated' }]);
  });

  it("puts the caller's value in place of the equation, so a contradicting value fails the precondition at the start", () => {
    const pinned = program({
      variables: { x: 'integer' },
      precondition: equal(c, integer(3n)),
      body: assign(['x'], [integer(3n)]),
      postcondition: equal(x, c),
    });

    const agreeing = run(pinned, {
      strategy: 'uniform',
      seed: 1,
      maxSteps: 10,
      start: { x: 0n },
      constants: { C: 3n },
    });
    const contradicting = run(pinned, {
      strategy: 'uniform',
      seed: 1,
      maxSteps: 10,
      start: { x: 0n },
      constants: { C: 4n },
    });

    expect(agreeing.runs).toMatchObject([{ outcome: 'terminated' }]);
    expect(contradicting.runs).toMatchObject([
      {
        outcome: 'failed',
        steps: 0,
        failure: { kind: 'precondition', position: 'precondition' },
      },
    ]);
  });

  it.each([
    ['a negation', equal(negate(c), x)],
    ['a logical not', not(equal(x, c))],
    [
      'the range of a universal quantifier',
      forall('i', less(i, c), bool(true)),
    ],
    [
      'the term of an existential quantifier',
      exists('i', bool(true), equal(i, c)),
    ],
  ])(
    'refuses to start for an unpinned constant inside %s',
    (_, postcondition) => {
      const hidden = program({
        variables: { x: 'integer' },
        precondition: bool(true),
        body: skip(),
        postcondition,
      });

      expect(() =>
        run(hidden, {
          strategy: 'uniform',
          seed: 1,
          maxSteps: 10,
          start: { x: 0n },
        }),
      ).toThrow('run: the logical constant C has no equation');
    },
  );

  it.each([
    [
      'the invariant of a repetition',
      repetition([guard(bool(false), skip())], {
        invariant: equal(x, c),
        variant: integer(0n),
      }),
    ],
    [
      'the command of an alternative',
      alternative([guard(bool(true), assertion(equal(x, c)))]),
    ],
    [
      'the body of a local block',
      local(
        { y: { type: 'integer', value: integer(0n) } },
        assertion(equal(x, c)),
      ),
    ],
    [
      'a specification statement whose postcondition also names an entry value',
      specificationStatement({
        frame: ['x'],
        precondition: bool(true),
        postcondition: equal(x, add(entry('x'), c)),
      }),
    ],
  ])(
    'refuses to start for an unpinned constant named only in %s',
    (_, body) => {
      const hidden = program({
        variables: { x: 'integer' },
        precondition: bool(true),
        body,
        postcondition: bool(true),
      });

      expect(() =>
        run(hidden, {
          strategy: 'uniform',
          seed: 1,
          maxSteps: 10,
          start: { x: 0n },
        }),
      ).toThrow('run: the logical constant C has no equation');
    },
  );

  it("takes a constant's value from an equation inside a conditional conjunction", () => {
    const pinned = program({
      variables: { x: 'integer' },
      precondition: cand(equal(x, integer(0n)), equal(c, integer(3n))),
      body: assign(['x'], [integer(3n)]),
      postcondition: equal(x, c),
    });

    const report = run(pinned, {
      strategy: 'uniform',
      seed: 1,
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([{ outcome: 'terminated' }]);
  });

  it("takes a constant's value from an equation that needs another constant's value first", () => {
    const d = constant('D');
    const chained = program({
      variables: { x: 'integer' },
      precondition: and(equal(c, add(d, integer(1n))), equal(d, integer(2n))),
      body: assign(['x'], [integer(3n)]),
      postcondition: equal(x, c),
    });

    const report = run(chained, {
      strategy: 'uniform',
      seed: 1,
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([{ outcome: 'terminated' }]);
  });
});
