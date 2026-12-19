import {
  add,
  and,
  assign,
  atLeast,
  constant,
  equal,
  guard,
  integer,
  program,
  repetition,
  specificationStatement,
  subtract,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { run } from './index.ts';

// Each test runs one example of docs/exploring-a-derivation.md and expects the report its comment gives.
const a = variable('a');
const b = variable('b');
const total = add(constant('A'), constant('B'));
const start = { a: 3n, b: 4n };

const precondition = and(
  and(equal(constant('A'), a), equal(constant('B'), b)),
  atLeast(a, integer(0n)),
);
const postcondition = and(equal(a, integer(0n)), equal(b, total));

const specified = program({
  variables: { a: 'integer', b: 'integer' },
  precondition,
  body: specificationStatement({
    frame: ['a', 'b'],
    precondition,
    postcondition,
  }),
  postcondition,
});

const invariant = and(equal(add(a, b), total), atLeast(a, integer(0n)));
const variant = a;

const moveOne = guard(
  atLeast(a, integer(1n)),
  assign(['a', 'b'], [subtract(a, integer(1n)), add(b, integer(1n))]),
);
const moveTwo = guard(
  atLeast(a, integer(2n)),
  assign(['a', 'b'], [subtract(a, integer(2n)), add(b, integer(2n))]),
);

const derived = program({
  variables: { a: 'integer', b: 'integer' },
  precondition,
  body: repetition([moveOne, moveTwo], { invariant, variant }),
  postcondition,
});

const moveTwoLosingOne = guard(
  atLeast(a, integer(2n)),
  assign(['a', 'b'], [subtract(a, integer(2n)), add(b, integer(1n))]),
);
const wrong = program({
  ...derived,
  body: repetition([moveOne, moveTwoLosingOne], { invariant, variant }),
});

const moved = { a: 0n, b: 7n, A: 3n, B: 4n };
const brokenInvariant = {
  kind: 'invariant',
  position: 'body',
  loopDepth: 1,
  callDepth: 0,
  message: 'the invariant is false',
};

describe('the guide to exploring a derivation', () => {
  it('stops the specified program at its specification statement', () => {
    expect(
      run(specified, { strategy: 'exhaustive', maxSteps: 50, start }).runs,
    ).toEqual([
      {
        outcome: 'failed',
        final: { a: 3n, b: 4n, A: 3n, B: 4n },
        steps: 1,
        failure: {
          kind: 'specification statement',
          position: 'body',
          loopDepth: 0,
          callDepth: 0,
          message:
            'a specification statement cannot be run; refine it into code first',
        },
      },
    ]);
  });

  it('ends every choice of the derived program with every token moved', () => {
    expect(
      run(derived, { strategy: 'exhaustive', maxSteps: 50, start }),
    ).toEqual({
      bounded: true,
      strategy: 'exhaustive',
      seeds: [],
      runs: [
        { outcome: 'terminated', final: moved, steps: 3 },
        { outcome: 'terminated', final: moved, steps: 2 },
        { outcome: 'terminated', final: moved, steps: 2 },
      ],
      exhaustive: { reachedStates: 4, cycles: [], aborts: [], longestPath: 3 },
    });
  });

  it('finds nothing wrong with the derived program adversarially and reports its first run', () => {
    expect(
      run(derived, { strategy: 'adversarial', maxSteps: 50, start }),
    ).toEqual({
      bounded: true,
      strategy: 'adversarial',
      seeds: [],
      runs: [{ outcome: 'terminated', final: moved, steps: 3 }],
    });
  });

  it('finds the broken invariant of the wrong step adversarially', () => {
    expect(
      run(wrong, { strategy: 'adversarial', maxSteps: 50, start }),
    ).toEqual({
      bounded: true,
      strategy: 'adversarial',
      seeds: [],
      runs: [
        {
          outcome: 'failed',
          final: { a: 0n, b: 6n, A: 3n, B: 4n },
          steps: 2,
          failure: brokenInvariant,
        },
      ],
    });
  });

  it('fails two of the three exhaustive runs of the wrong step on the invariant', () => {
    expect(
      run(wrong, { strategy: 'exhaustive', maxSteps: 50, start }).runs.map(
        ({ outcome, failure }) => [outcome, failure?.kind],
      ),
    ).toEqual([
      ['terminated', undefined],
      ['failed', 'invariant'],
      ['failed', 'invariant'],
    ]);
  });
});
