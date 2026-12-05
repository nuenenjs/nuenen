import {
  abort,
  add,
  alternative,
  div,
  assertion,
  assign,
  atMost,
  bool,
  compose,
  equal,
  guard,
  integer,
  less,
  local,
  program,
  repetition,
  skip,
  specificationStatement,
  subtract,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { run } from './index.ts';

const x = variable('x');

describe('a run that goes wrong', () => {
  it('fails at the start when the precondition is false, running nothing', () => {
    const startsWrong = program({
      variables: { x: 'integer' },
      precondition: equal(x, integer(1n)),
      body: assign(['x'], [integer(5n)]),
      postcondition: bool(true),
    });

    const report = run(startsWrong, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        final: { x: 0n },
        steps: 0,
        failure: {
          kind: 'precondition',
          position: 'precondition',
          loopDepth: 0,
          callDepth: 0,
        },
      },
    ]);
  });

  it('fails at the end when the postcondition is false', () => {
    const endsWrong = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [integer(5n)]),
      postcondition: equal(x, integer(6n)),
    });

    const report = run(endsWrong, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        final: { x: 5n },
        steps: 1,
        failure: { kind: 'postcondition', position: 'postcondition' },
      },
    ]);
  });

  it('reports an abort with its position, loop depth and call depth', () => {
    const aborting = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: abort(),
      postcondition: bool(true),
    });

    const report = run(aborting, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'aborted',
        failure: {
          kind: 'abort',
          position: 'body',
          loopDepth: 0,
          callDepth: 0,
        },
      },
    ]);
  });

  it('aborts an alternative in which no guard holds', () => {
    const noGuardHolds = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: alternative([guard(equal(x, integer(1n)), skip())]),
      postcondition: bool(true),
    });

    const report = run(noGuardHolds, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'aborted',
        failure: {
          kind: 'abort',
          position: 'body',
          message: 'no guard of the alternative holds',
        },
      },
    ]);
  });

  it('reports a false assertion as a failed run', () => {
    const asserting = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assertion(equal(x, integer(1n))),
      postcondition: bool(true),
    });

    const report = run(asserting, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        failure: {
          kind: 'assertion',
          position: 'body',
          loopDepth: 0,
          callDepth: 0,
        },
      },
    ]);
  });

  it('reports an assertion that is not defined as a failed run of its own kind', () => {
    const dividesByZero = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assertion(equal(div(integer(1n), x), integer(0n))),
      postcondition: bool(true),
    });

    const report = run(dividesByZero, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      { outcome: 'failed', failure: { kind: 'undefined assertion' } },
    ]);
  });

  it('reports an assigned value that is not defined as a failed run, leaving the state as it was', () => {
    const dividesByZero = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [div(integer(1n), x)]),
      postcondition: bool(true),
    });

    const report = run(dividesByZero, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        final: { x: 0n },
        failure: { kind: 'undefined value', position: 'body' },
      },
    ]);
  });

  it('reports a local declaration whose value is not defined as a failed run', () => {
    const dividesByZero = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: local(
        { y: { type: 'integer', value: div(integer(1n), x) } },
        skip(),
      ),
      postcondition: bool(true),
    });

    const report = run(dividesByZero, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        final: { x: 0n },
        failure: { kind: 'undefined value', position: 'body' },
      },
    ]);
  });

  it('reports a specification statement it reaches as a failed run, since it cannot execute one', () => {
    const unrefined = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: compose(
        skip(),
        specificationStatement({
          frame: ['x'],
          precondition: bool(true),
          postcondition: equal(x, integer(1n)),
        }),
      ),
      postcondition: bool(true),
    });

    const report = run(unrefined, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        final: { x: 0n },
        failure: {
          kind: 'specification statement',
          position: 'body.statements[1]',
        },
      },
    ]);
  });

  it('runs a composition in order and names the failing statement by its path in the body', () => {
    const assignThenAssert = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: compose(
        assign(['x'], [integer(1n)]),
        assertion(equal(x, integer(2n))),
      ),
      postcondition: bool(true),
    });

    const report = run(assignThenAssert, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        final: { x: 1n },
        steps: 2,
        failure: { kind: 'assertion', position: 'body.statements[1]' },
      },
    ]);
  });

  it('reports an invariant that stops holding as a failed run at loop depth 1', () => {
    const outgrowsItsInvariant = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: compose(
        skip(),
        repetition(
          [guard(less(x, integer(3n)), assign(['x'], [add(x, integer(1n))]))],
          {
            invariant: atMost(x, integer(1n)),
            variant: subtract(integer(3n), x),
          },
        ),
      ),
      postcondition: bool(true),
    });

    const report = run(outgrowsItsInvariant, {
      strategy: 'adversarial',
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        final: { x: 2n },
        failure: {
          kind: 'invariant',
          position: 'body.statements[1]',
          loopDepth: 1,
          callDepth: 0,
        },
      },
    ]);
  });

  it('reports an invariant that is not defined as a failed run of its own kind', () => {
    const dividesByZero = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: repetition([guard(bool(false), skip())], {
        invariant: equal(div(integer(1n), x), integer(0n)),
        variant: integer(0n),
      }),
      postcondition: bool(true),
    });

    const report = run(dividesByZero, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        failure: { kind: 'undefined invariant', loopDepth: 1 },
      },
    ]);
  });

  it('reports a variant that is not defined as a failed run of its own kind', () => {
    const dividesByZero = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: repetition(
        [guard(less(x, integer(1n)), assign(['x'], [add(x, integer(1n))]))],
        { invariant: bool(true), variant: div(integer(1n), x) },
      ),
      postcondition: bool(true),
    });

    const report = run(dividesByZero, {
      strategy: 'adversarial',
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        final: { x: 0n },
        failure: { kind: 'undefined variant', loopDepth: 1 },
      },
    ]);
  });

  it('reports a step that does not lower the variant as a failed run', () => {
    const standsStill = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: repetition([guard(less(x, integer(3n)), skip())], {
        invariant: bool(true),
        variant: subtract(integer(3n), x),
      }),
      postcondition: bool(true),
    });

    const report = run(standsStill, {
      strategy: 'adversarial',
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        failure: {
          kind: 'variant',
          position: 'body',
          loopDepth: 1,
          callDepth: 0,
          message: 'the step did not lower the variant: 3 before, 3 after',
        },
      },
    ]);
  });

  it('reports a variant that is negative while a guard holds as a failed run', () => {
    const overshoots = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: repetition(
        [guard(less(x, integer(3n)), assign(['x'], [add(x, integer(1n))]))],
        { invariant: bool(true), variant: subtract(integer(1n), x) },
      ),
      postcondition: bool(true),
    });

    const report = run(overshoots, {
      strategy: 'adversarial',
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        final: { x: 2n },
        failure: {
          kind: 'variant',
          loopDepth: 1,
          message: 'the variant is negative while a guard holds: -1',
        },
      },
    ]);
  });

  it('reports a guard that is not defined as a failed run, never as false', () => {
    const dividesByZero = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: alternative([
        guard(equal(div(integer(1n), x), integer(0n)), skip()),
        guard(bool(true), skip()),
      ]),
      postcondition: bool(true),
    });

    const report = run(dividesByZero, {
      strategy: 'adversarial',
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        failure: { kind: 'undefined guard', position: 'body', loopDepth: 0 },
      },
    ]);
  });

  it('reports a loop guard that is not defined as a failed run at loop depth 1', () => {
    const dividesByZero = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: repetition(
        [guard(equal(div(integer(1n), x), integer(0n)), skip())],
        { invariant: bool(true), variant: integer(0n) },
      ),
      postcondition: bool(true),
    });

    const report = run(dividesByZero, {
      strategy: 'adversarial',
      maxSteps: 100,
      start: { x: 0n },
    });

    expect(report.runs).toMatchObject([
      {
        outcome: 'failed',
        failure: { kind: 'undefined guard', position: 'body', loopDepth: 1 },
      },
    ]);
  });
});
