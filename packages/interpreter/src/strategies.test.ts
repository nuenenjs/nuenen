import {
  add,
  alternative,
  assertion,
  assign,
  bool,
  compose,
  equal,
  greater,
  guard,
  integer,
  notEqual,
  program,
  repetition,
  subtract,
  variable,
} from '@nuenen/calculus';
import type { GuardedCommand } from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { run } from './index.ts';

const eitherOneOrTwo = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: alternative([
    guard(bool(true), assign(['x'], [integer(1n)])),
    guard(bool(true), assign(['x'], [integer(2n)])),
  ]),
  postcondition: bool(true),
});

describe('the seeded uniform strategy', () => {
  it('runs a program with two true guards to termination, bounded, with the seed in its result', () => {
    const report = run(eitherOneOrTwo, {
      strategy: 'uniform',
      seed: 42,
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report).toMatchObject({
      bounded: true,
      strategy: 'uniform',
      seeds: [42],
      runs: [{ seed: 42, outcome: 'terminated' }],
    });
  });

  it('takes the command of one of the true guards', () => {
    const report = run(eitherOneOrTwo, {
      strategy: 'uniform',
      seed: 42,
      maxSteps: 100,
      start: { x: 0n },
    });

    expect([1n, 2n]).toContain(report.runs[0]?.final?.['x']);
  });

  it('gives the same run for the same seed', () => {
    const n = variable('n');
    const countDownInto = (counter: string): GuardedCommand =>
      guard(
        greater(n, integer(0n)),
        assign(
          [counter, 'n'],
          [add(variable(counter), integer(1n)), subtract(n, integer(1n))],
        ),
      );
    const splitTen = program({
      variables: { a: 'integer', b: 'integer', n: 'integer' },
      precondition: bool(true),
      body: repetition([countDownInto('a'), countDownInto('b')], {
        invariant: bool(true),
        variant: n,
      }),
      postcondition: bool(true),
    });
    const options = {
      strategy: 'uniform',
      seed: 1234,
      maxSteps: 100,
      start: { a: 0n, b: 0n, n: 10n },
    } as const;

    expect(run(splitTen, options)).toEqual(run(splitTen, options));
    // Pinned so that a platform whose generator drifts from this sequence fails here.
    expect(run(splitTen, options).runs[0]?.final).toEqual({
      a: 6n,
      b: 4n,
      n: 0n,
    });
  });

  it('takes each true guard under some seed', () => {
    const finals = Array.from({ length: 20 }, (_, seed) =>
      run(eitherOneOrTwo, {
        strategy: 'uniform',
        seed,
        maxSteps: 100,
        start: { x: 0n },
      }).runs.map((each) => each.final?.['x']),
    ).flat();

    expect(new Set(finals)).toEqual(new Set([1n, 2n]));
  });
});

describe('the many-seeds strategy', () => {
  it('runs once per seed, counting up from the first seed, bounded, with each seed in its result', () => {
    const report = run(eitherOneOrTwo, {
      strategy: 'many seeds',
      seed: 7,
      seeds: 3,
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report).toMatchObject({
      bounded: true,
      strategy: 'many seeds',
      seeds: [7, 8, 9],
      runs: [
        { seed: 7, outcome: 'terminated' },
        { seed: 8, outcome: 'terminated' },
        { seed: 9, outcome: 'terminated' },
      ],
    });
  });

  it('runs once for a count of one seed', () => {
    const report = run(eitherOneOrTwo, {
      strategy: 'many seeds',
      seed: 7,
      seeds: 1,
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report.seeds).toEqual([7]);
    expect(report.runs).toMatchObject([{ seed: 7, outcome: 'terminated' }]);
  });
});

describe('the count of seeds', () => {
  it('is ignored by the uniform strategy, which runs once', () => {
    const report = run(eitherOneOrTwo, {
      strategy: 'uniform',
      seed: 7,
      seeds: 3,
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report.seeds).toEqual([7]);
    expect(report.runs).toHaveLength(1);
  });
});

describe('a strategy RunOptions does not list', () => {
  it('is refused before any run, naming the option', () => {
    expect(() =>
      run(eitherOneOrTwo, {
        // @ts-expect-error -- untyped callers can pass a strategy the type does not list
        strategy: 'bogus',
        maxSteps: 100,
        start: { x: 0n },
      }),
    ).toThrow(
      "run: strategy must be one of 'uniform', 'many seeds', 'adversarial' or 'exhaustive', not bogus",
    );
  });
});

describe('the adversarial strategy', () => {
  it('takes, among the true guards, the command that makes the run fail', () => {
    const oneOfThemFails = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: compose(
        alternative([
          guard(bool(true), assign(['x'], [integer(1n)])),
          guard(bool(true), assign(['x'], [integer(2n)])),
        ]),
        assertion(equal(variable('x'), integer(1n))),
      ),
      postcondition: bool(true),
    });

    const report = run(oneOfThemFails, {
      strategy: 'adversarial',
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report).toMatchObject({
      bounded: true,
      strategy: 'adversarial',
      runs: [{ outcome: 'failed', final: { x: 2n } }],
    });
  });

  it('tries at most as many runs as maxSteps allows before it settles on the first run', () => {
    const thirdChoiceFails = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: compose(
        alternative([
          guard(bool(true), assign(['x'], [integer(1n)])),
          guard(bool(true), assign(['x'], [integer(2n)])),
          guard(bool(true), assign(['x'], [integer(3n)])),
        ]),
        assertion(notEqual(variable('x'), integer(3n))),
      ),
      postcondition: bool(true),
    });
    const after = (maxSteps: number) =>
      run(thirdChoiceFails, {
        strategy: 'adversarial',
        maxSteps,
        start: { x: 0n },
      }).runs;

    expect(after(2)).toMatchObject([
      { outcome: 'terminated', final: { x: 1n } },
    ]);
    expect(after(3)).toMatchObject([{ outcome: 'failed', final: { x: 3n } }]);
  });

  it('still makes one run, taking the first true guard, when maxSteps allows no tries', () => {
    const report = run(eitherOneOrTwo, {
      strategy: 'adversarial',
      maxSteps: 0,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      { outcome: 'terminated', final: { x: 1n } },
    ]);
  });

  it('draws no seed, so its report lists none', () => {
    const report = run(eitherOneOrTwo, {
      strategy: 'adversarial',
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report.seeds).toEqual([]);
    expect(report.runs).toHaveLength(1);
    expect(report.runs[0]).not.toHaveProperty('seed');
  });
});
