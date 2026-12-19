import {
  abort,
  add,
  alternative,
  assign,
  atMost,
  bool,
  compose,
  equal,
  greater,
  guard,
  integer,
  less,
  local,
  program,
  repetition,
  skip,
  subtract,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { run } from './index.ts';

const setToOne = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: assign(['x'], [integer(1n)]),
  postcondition: bool(true),
});

const x = variable('x');

// From x = 0 the loop goes to 1; from 1 it goes back to 0, or to 2 and aborts.
const backAndForth = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: repetition(
    [
      guard(equal(x, integer(0n)), assign(['x'], [integer(1n)])),
      guard(equal(x, integer(1n)), assign(['x'], [integer(0n)])),
      guard(
        equal(x, integer(1n)),
        compose(assign(['x'], [integer(2n)]), abort()),
      ),
    ],
    { invariant: bool(true), variant: subtract(integer(1n), x) },
  ),
  postcondition: bool(true),
});

const twoWaysIntoBackAndForth = program({
  ...backAndForth,
  body: compose(
    alternative([guard(bool(true), skip()), guard(bool(true), skip())]),
    backAndForth.body,
  ),
});

describe('the exhaustive strategy', () => {
  it('runs a program with no choice once, in a bounded report that draws no seed', () => {
    const report = run(setToOne, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report).toMatchObject({
      bounded: true,
      strategy: 'exhaustive',
      seeds: [],
      runs: [{ outcome: 'terminated', final: { x: 1n }, steps: 1 }],
    });
  });

  it('runs once for every choice of true guards', () => {
    const eitherOneOrTwo = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: alternative([
        guard(bool(true), assign(['x'], [integer(1n)])),
        guard(bool(true), assign(['x'], [integer(2n)])),
      ]),
      postcondition: bool(true),
    });

    const report = run(eitherOneOrTwo, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs.map((each) => each.final)).toEqual([
      { x: 1n },
      { x: 2n },
    ]);
  });

  it('reports the number of steps on the longest path', () => {
    const oneOrTwoSteps = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: alternative([
        guard(bool(true), assign(['x'], [integer(1n)])),
        guard(
          bool(true),
          compose(assign(['x'], [integer(2n)]), assign(['x'], [integer(3n)])),
        ),
      ]),
      postcondition: bool(true),
    });

    const report = run(oneOrTwoSteps, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.exhaustive?.longestPath).toBe(2);
  });

  it('reports the states on each path that ends in an abort', () => {
    const abortsAfterTwo = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: alternative([
        guard(bool(true), assign(['x'], [integer(1n)])),
        guard(bool(true), compose(assign(['x'], [integer(2n)]), abort())),
      ]),
      postcondition: bool(true),
    });

    const report = run(abortsAfterTwo, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.exhaustive?.aborts).toEqual([[{ x: 0n }, { x: 2n }]]);
  });

  it('counts each distinct state reached once, whichever path reached it', () => {
    const twoWaysToOne = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: alternative([
        guard(bool(true), assign(['x'], [integer(1n)])),
        guard(bool(true), assign(['x'], [integer(1n)])),
      ]),
      postcondition: bool(true),
    });

    const report = run(twoWaysToOne, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.exhaustive?.reachedStates).toBe(2);
  });

  it('reads back the cycle, the abort and the longest path of a loop that can return to a state', () => {
    const report = run(backAndForth, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.exhaustive).toMatchObject({
      cycles: [[{ x: 0n }, { x: 1n }]],
      aborts: [[{ x: 0n }, { x: 1n }, { x: 2n }]],
      longestPath: 3,
    });
  });

  it('reports a cycle from the state the loop returns to, leaving out the states before it', () => {
    // From x = 0 the loop climbs to 2, then falls back to 1.
    const fallsBack = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: repetition(
        [
          guard(less(x, integer(2n)), assign(['x'], [add(x, integer(1n))])),
          guard(equal(x, integer(2n)), assign(['x'], [integer(1n)])),
        ],
        { invariant: bool(true), variant: subtract(integer(10n), x) },
      ),
      postcondition: bool(true),
    });

    const report = run(fallsBack, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.exhaustive?.cycles).toEqual([[{ x: 1n }, { x: 2n }]]);
  });

  it('counts two states apart even when their names and values would run together', () => {
    const local12 = local(
      { '12': { type: 'integer', value: integer(5n) } },
      skip(),
    );
    const local2 = local(
      { '2': { type: 'integer', value: integer(5n) } },
      skip(),
    );
    const runTogether = program({
      variables: { '0': 'integer' },
      precondition: bool(true),
      body: compose(local12, assign(['0'], [integer(11n)]), local2),
      postcondition: bool(true),
    });

    const report = run(runTogether, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { '0': 1n },
    });

    expect(report.exhaustive?.reachedStates).toBe(4);
  });

  it('reports a cycle once when several paths reach it', () => {
    const report = run(twoWaysIntoBackAndForth, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.exhaustive?.cycles).toEqual([[{ x: 0n }, { x: 1n }]]);
  });

  it('reports an abort once when several paths reach it through the same states', () => {
    const report = run(twoWaysIntoBackAndForth, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.exhaustive?.aborts).toEqual([
      [{ x: 0n }, { x: 1n }, { x: 2n }],
    ]);
  });

  it('reports a broken invariant in a reached state as a failed run with its position', () => {
    const oneChoiceBreaksTheInvariant = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: repetition(
        [
          guard(equal(x, integer(0n)), assign(['x'], [integer(1n)])),
          guard(equal(x, integer(0n)), assign(['x'], [integer(5n)])),
        ],
        {
          invariant: atMost(x, integer(1n)),
          variant: subtract(integer(1n), x),
        },
      ),
      postcondition: bool(true),
    });

    const report = run(oneChoiceBreaksTheInvariant, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      { outcome: 'terminated', final: { x: 1n } },
      {
        outcome: 'failed',
        final: { x: 5n },
        failure: { kind: 'invariant', position: 'body', loopDepth: 1 },
      },
    ]);
  });

  it('reports a step that fails to lower the variant as a failed run with its position, and no cycle when it reaches a new state', () => {
    const oneChoiceRaisesTheVariant = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: repetition(
        [
          guard(equal(x, integer(0n)), assign(['x'], [integer(1n)])),
          guard(equal(x, integer(0n)), assign(['x'], [integer(-1n)])),
        ],
        { invariant: bool(true), variant: subtract(integer(1n), x) },
      ),
      postcondition: bool(true),
    });

    const report = run(oneChoiceRaisesTheVariant, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      { outcome: 'terminated', final: { x: 1n } },
      {
        outcome: 'failed',
        final: { x: -1n },
        failure: { kind: 'variant', position: 'body', loopDepth: 1 },
      },
    ]);
    expect(report.exhaustive?.cycles).toEqual([]);
  });

  it('gives the final state the uniform strategy gives when one guard holds in each state', () => {
    const n = variable('n');
    const countDown = program({
      variables: { n: 'integer', total: 'integer' },
      precondition: bool(true),
      body: repetition(
        [
          guard(
            greater(n, integer(0n)),
            assign(
              ['total', 'n'],
              [add(variable('total'), n), subtract(n, integer(1n))],
            ),
          ),
        ],
        { invariant: bool(true), variant: n },
      ),
      postcondition: bool(true),
    });
    const options = { maxSteps: 100, start: { n: 4n, total: 0n } };

    const exhaustive = run(countDown, { strategy: 'exhaustive', ...options });
    const uniform = run(countDown, { strategy: 'uniform', ...options });

    expect(exhaustive.runs.map((each) => each.final)).toEqual([
      { n: 0n, total: 10n },
    ]);
    expect(exhaustive.runs.map((each) => each.final)).toEqual(
      uniform.runs.map((each) => each.final),
    );
  });

  it('stops each path at the step limit and says so', () => {
    const n = variable('n');
    const longCountDown = program({
      variables: { n: 'integer' },
      precondition: bool(true),
      body: repetition(
        [
          guard(
            greater(n, integer(0n)),
            assign(['n'], [subtract(n, integer(1n))]),
          ),
        ],
        { invariant: bool(true), variant: n },
      ),
      postcondition: bool(true),
    });

    const report = run(longCountDown, {
      strategy: 'exhaustive',
      maxSteps: 3,
      start: { n: 1000n },
    });

    expect(report).toMatchObject({
      bounded: true,
      runs: [{ outcome: 'step limit', steps: 3, final: { n: 997n } }],
      exhaustive: { longestPath: 3 },
    });
  });

  it.each([
    ['a program with no choice', setToOne],
    ['a loop with a cycle and an abort', backAndForth],
    ['two ways into that loop', twoWaysIntoBackAndForth],
  ])('reads as bounded for %s', (_, explored) => {
    const report = run(explored, {
      strategy: 'exhaustive',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.bounded).toBe(true);
  });
});
