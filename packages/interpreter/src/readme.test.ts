import {
  abort,
  alternative,
  assign,
  bool,
  compose,
  equal,
  guard,
  integer,
  program,
  repetition,
  subtract,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { run } from './index.ts';

// Each test runs one example of the package README and expects the report its comment gives.
const oneOrTwo = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: alternative([
    guard(bool(true), assign(['x'], [integer(1n)])),
    guard(bool(true), assign(['x'], [integer(2n)])),
  ]),
  postcondition: bool(true),
});
const start = { x: 0n };

const x = variable('x');

const backOrBreak = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: repetition(
    [
      guard(equal(x, integer(0n)), assign(['x'], [integer(1n)])),
      guard(equal(x, integer(1n)), assign(['x'], [integer(0n)])),
      guard(
        equal(x, integer(1n)),
        compose(assign(['x'], [integer(3n)]), abort()),
      ),
    ],
    { invariant: bool(true), variant: subtract(integer(2n), x) },
  ),
  postcondition: bool(true),
});

describe('the README', () => {
  it('shows the seed of a uniform run with seed 42', () => {
    expect(
      run(oneOrTwo, { strategy: 'uniform', seed: 42, maxSteps: 100, start }),
    ).toEqual({
      bounded: true,
      strategy: 'uniform',
      seeds: [42],
      runs: [{ seed: 42, outcome: 'terminated', final: { x: 2n }, steps: 1 }],
    });
  });

  it('shows the seed of a uniform run with seed 7', () => {
    expect(
      run(oneOrTwo, { strategy: 'uniform', seed: 7, maxSteps: 100, start }),
    ).toEqual({
      bounded: true,
      strategy: 'uniform',
      seeds: [7],
      runs: [{ seed: 7, outcome: 'terminated', final: { x: 1n }, steps: 1 }],
    });
  });

  it('shows each seed of a many-seeds run', () => {
    expect(
      run(oneOrTwo, {
        strategy: 'many seeds',
        seed: 10,
        seeds: 4,
        maxSteps: 100,
        start,
      }),
    ).toEqual({
      bounded: true,
      strategy: 'many seeds',
      seeds: [10, 11, 12, 13],
      runs: [
        { seed: 10, outcome: 'terminated', final: { x: 2n }, steps: 1 },
        { seed: 11, outcome: 'terminated', final: { x: 2n }, steps: 1 },
        { seed: 12, outcome: 'terminated', final: { x: 1n }, steps: 1 },
        { seed: 13, outcome: 'terminated', final: { x: 2n }, steps: 1 },
      ],
    });
  });

  it('reports the first run of an adversarial search that finds nothing wrong', () => {
    expect(
      run(oneOrTwo, { strategy: 'adversarial', maxSteps: 100, start }),
    ).toEqual({
      bounded: true,
      strategy: 'adversarial',
      seeds: [],
      runs: [{ outcome: 'terminated', final: { x: 1n }, steps: 1 }],
    });
  });

  it('runs every choice of the two true guards exhaustively', () => {
    expect(
      run(oneOrTwo, { strategy: 'exhaustive', maxSteps: 100, start }),
    ).toEqual({
      bounded: true,
      strategy: 'exhaustive',
      seeds: [],
      runs: [
        { outcome: 'terminated', final: { x: 1n }, steps: 1 },
        { outcome: 'terminated', final: { x: 2n }, steps: 1 },
      ],
      exhaustive: { reachedStates: 3, cycles: [], aborts: [], longestPath: 1 },
    });
  });

  it('reads back the cycle, the abort and the longest path of a loop that can go back or break', () => {
    expect(
      run(backOrBreak, {
        strategy: 'exhaustive',
        maxSteps: 10,
        start: { x: 0n },
      }),
    ).toEqual({
      bounded: true,
      strategy: 'exhaustive',
      seeds: [],
      runs: [
        {
          outcome: 'failed',
          final: { x: 0n },
          steps: 2,
          failure: {
            kind: 'variant',
            position: 'body',
            loopDepth: 1,
            callDepth: 0,
            message: 'the step did not lower the variant: 1 before, 2 after',
          },
        },
        {
          outcome: 'aborted',
          final: { x: 3n },
          steps: 3,
          failure: {
            kind: 'abort',
            position: 'body.commands[2].body.statements[1]',
            loopDepth: 1,
            callDepth: 0,
            message: 'abort was executed',
          },
        },
      ],
      exhaustive: {
        reachedStates: 3,
        cycles: [[{ x: 0n }, { x: 1n }]],
        aborts: [[{ x: 0n }, { x: 1n }, { x: 3n }]],
        longestPath: 3,
      },
    });
  });
});
