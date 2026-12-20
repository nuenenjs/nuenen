import {
  add,
  assign,
  bool,
  constant,
  equal,
  integer,
  local,
  program,
  variable,
} from '@nuenen/calculus';
import type { VariableType } from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { run } from './index.ts';

// Typed ahead, because TypeScript reads a literal under a key such as toString against Object's own member.
const integerType: VariableType = 'integer';

describe('names that an object inherits', () => {
  it('refuses to start, naming it, for a logical constant toString with neither an equation nor a value from the caller', () => {
    const unpinned = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [integer(1n)]),
      postcondition: equal(constant('toString'), integer(1n)),
    });

    expect(() =>
      run(unpinned, {
        strategy: 'uniform',
        seed: 1,
        maxSteps: 10,
        start: { x: 0n },
      }),
    ).toThrow(
      'run: the logical constant toString has no equation in the precondition and no value from the caller',
    );
  });

  it('reads and writes variables named toString, valueOf and constructor as ordinary names', () => {
    const inherited = program({
      variables: {
        toString: integerType,
        valueOf: integerType,
        constructor: integerType,
      },
      precondition: bool(true),
      body: assign(
        ['toString', 'valueOf', 'constructor'],
        [
          add(variable('valueOf'), integer(1n)),
          add(variable('constructor'), integer(1n)),
          add(variable('toString'), integer(1n)),
        ],
      ),
      postcondition: equal(variable('toString'), integer(3n)),
    });

    const report = run(inherited, {
      strategy: 'uniform',
      seed: 1,
      maxSteps: 10,
      start: { toString: 1n, valueOf: 2n, constructor: 3n },
    });

    expect(report.runs).toEqual([
      {
        seed: 1,
        outcome: 'terminated',
        final: { toString: 3n, valueOf: 4n, constructor: 2n },
        steps: 1,
      },
    ]);
  });

  it('drops a local name such as toString or valueOf at the end of its block when no outer variable has that name', () => {
    const x = variable('x');
    const block = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: local(
        {
          toString: { type: integerType, value: integer(1n) },
          valueOf: { type: integerType, value: integer(2n) },
        },
        assign(['x'], [add(variable('toString'), variable('valueOf'))]),
      ),
      postcondition: equal(x, integer(3n)),
    });

    const report = run(block, {
      strategy: 'uniform',
      seed: 1,
      maxSteps: 10,
      start: { x: 0n },
    });

    expect(report.runs).toEqual([
      { seed: 1, outcome: 'terminated', final: { x: 3n }, steps: 1 },
    ]);
  });
});
