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

describe('the exhaustive strategy', () => {
  it('throws that it is not available yet, never a partial report', () => {
    expect(() =>
      run(eitherOneOrTwo, {
        strategy: 'exhaustive',
        maxSteps: 100,
        start: { x: 0n },
      }),
    ).toThrow('the exhaustive strategy is not available yet');
  });
});
