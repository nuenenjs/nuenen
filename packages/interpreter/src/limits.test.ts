import {
  alternative,
  bool,
  compose,
  guard,
  integer,
  program,
  repetition,
  skip,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { run } from './index.ts';

// Six choice points of eight true guards each: 8 ** 6 = 262144 runs, twice the count at which spreading them fails.
const manyChoices = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: compose(
    ...Array.from({ length: 6 }, () =>
      alternative(Array.from({ length: 8 }, () => guard(bool(true), skip()))),
    ),
  ),
  postcondition: bool(true),
});

// About 2 s normally; StrykerJS's instrumented initial test run is many times slower than Vitest's 5000 ms default allows.
const strykerInitialRunTimeoutMs = 60_000;

describe('the run limits', () => {
  it(
    'reports the longest path of an exhaustive search with more than 131072 runs',
    { timeout: strykerInitialRunTimeoutMs },
    () => {
      const report = run(manyChoices, {
        strategy: 'exhaustive',
        maxSteps: 100,
        start: { x: 0n },
      });

      expect(report.runs).toHaveLength(262_144);
      expect(report.exhaustive?.longestPath).toBe(6);
    },
  );

  it('yields one step limit run, not one per open command, at a choice point the limit cuts', () => {
    const twoWaysRound = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: repetition([guard(bool(true), skip()), guard(bool(true), skip())], {
        invariant: bool(true),
        variant: integer(1n),
      }),
      postcondition: bool(true),
    });

    const report = run(twoWaysRound, {
      strategy: 'exhaustive',
      maxSteps: 0,
      start: { x: 0n },
    });

    expect(report.runs).toEqual([
      { outcome: 'step limit', final: { x: 0n }, steps: 0 },
    ]);
  });

  it.each([Number.NaN, -1, 1.5, Number.POSITIVE_INFINITY])(
    'refuses a maxSteps of %d, which is no whole number of steps, naming the option',
    (maxSteps) => {
      expect(() =>
        run(manyChoices, { strategy: 'uniform', maxSteps, start: { x: 0n } }),
      ).toThrow(/maxSteps/u);
    },
  );

  it.each([
    { seeds: Number.NaN },
    { seeds: 0 },
    { seeds: 1.5 },
    { seed: Number.NaN },
    { seed: 1.5 },
    { seed: Number.POSITIVE_INFINITY },
  ])(
    'refuses %o, which names no run to replay, naming the option',
    (option) => {
      expect(() =>
        run(manyChoices, {
          strategy: 'many seeds',
          maxSteps: 10,
          start: { x: 0n },
          ...option,
        }),
      ).toThrow(new RegExp(`run: ${Object.keys(option).join('')} `, 'u'));
    },
  );
});
