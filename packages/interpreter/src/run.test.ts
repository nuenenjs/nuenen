import {
  add,
  assign,
  atMost,
  bool,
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

const x = variable('x');

const countToThree = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: repetition(
    [guard(less(x, integer(3n)), assign(['x'], [add(x, integer(1n))]))],
    {
      invariant: atMost(x, integer(3n)),
      variant: subtract(integer(3n), x),
    },
  ),
  postcondition: bool(true),
});

describe('running a program value', () => {
  it('runs an assignment and reports the final state and the steps taken', () => {
    const increment = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [add(x, integer(1n))]),
      postcondition: bool(true),
    });

    const report = run(increment, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      { outcome: 'terminated', final: { x: 1n }, steps: 1 },
    ]);
  });

  it('counts skip as a step', () => {
    const doNothing = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: bool(true),
    });

    const report = run(doNothing, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      { outcome: 'terminated', final: { x: 0n }, steps: 1 },
    ]);
  });

  it('gives a local block its declared values and drops them when the block ends', () => {
    const y = variable('y');
    const doubleTheSuccessor = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: local(
        { y: { type: 'integer', value: add(x, integer(1n)) } },
        assign(['x'], [add(y, y)]),
      ),
      postcondition: bool(true),
    });

    const report = run(doubleTheSuccessor, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 1n },
    });

    expect(report.runs[0]?.final).toEqual({ x: 4n });
  });

  it('repeats a loop body while a guard holds', () => {
    const report = run(countToThree, {
      strategy: 'adversarial',
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      { outcome: 'terminated', final: { x: 3n } },
    ]);
  });

  it('stops at the step limit and reports the state it reached', () => {
    const report = run(countToThree, {
      strategy: 'adversarial',
      maxSteps: 2,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      { outcome: 'step limit', final: { x: 2n }, steps: 2 },
    ]);
  });

  it('ends a loop with no open guard as terminated when the steps reach the limit at that moment', () => {
    const report = run(countToThree, {
      strategy: 'adversarial',
      maxSteps: 3,
      start: { x: 0n },
    });

    expect(report.runs).toEqual([
      { outcome: 'terminated', final: { x: 3n }, steps: 3 },
    ]);
  });
});
