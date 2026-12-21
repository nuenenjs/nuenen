import { describe, expect, it } from 'vitest';
import {
  add,
  and,
  assign,
  atMost,
  bool,
  compose,
  equal,
  evaluate,
  guard,
  integer,
  less,
  local,
  obligations,
  program,
  repetition,
  subtract,
  variable,
  type Expression,
  type Program,
  type State,
  type Statement,
} from './index.ts';

const x = variable('x');

// Every state that gives each name one of the values.
function states(
  names: readonly string[],
  values: readonly bigint[],
): readonly State[] {
  return names.reduce<readonly State[]>(
    (partial, name) =>
      partial.flatMap((state) =>
        values.map((value) => ({ ...state, [name]: value })),
      ),
    [{}],
  );
}

const grid = states(['x', 'x1', 'x2', 'variant1'], [-1n, 0n, 3n, 5n, 6n, 7n]);

function everyObligationHolds(parts: Program): boolean {
  return obligations(program(parts)).every(({ predicate }) =>
    grid.every((state) => evaluate(predicate, state) === true),
  );
}

// Some obligation is false in a grid state where the program's precondition holds of the outer values. Inside the
// block `x` is the block's own variable, so the outer `x` is read under the saved name `saved`.
function someObligationFails(parts: Program, saved: string): boolean {
  const starts = grid.filter(
    (state) =>
      evaluate(parts.precondition, { ...state, x: state[saved] ?? 0n }) ===
      true,
  );

  return obligations(program(parts)).some(({ predicate }) =>
    starts.some((state) => evaluate(predicate, state) === false),
  );
}

// Counts x up to 3.
function countUp(): Statement {
  return repetition(
    [guard(less(x, integer(3n)), assign(['x'], [add(x, integer(1n))]))],
    { invariant: atMost(x, integer(3n)), variant: subtract(integer(3n), x) },
  );
}

const shadowing = local(
  { x: { type: 'integer', value: integer(0n) } },
  countUp(),
);

describe('a local block that keeps a shadowed name under a saved one', () => {
  const beside = (post: bigint): Program => ({
    variables: { x: 'integer', x1: 'integer' },
    precondition: and(
      equal(x, integer(5n)),
      equal(variable('x1'), integer(7n)),
    ),
    body: shadowing,
    postcondition: equal(x, integer(post)),
  });

  it.each([6n, 7n])(
    'refutes the postcondition x = %d when the program already uses the name the saved value would take',
    (post) => {
      expect(someObligationFails(beside(post), 'x2')).toBe(true);
    },
  );

  it('proves the postcondition x = 5 when the program already uses the name the saved value would take', () => {
    expect(everyObligationHolds(beside(5n))).toBe(true);
  });

  it('proves the postcondition x = 5 when an assignment before the block gives the outer value', () => {
    expect(
      everyObligationHolds({
        variables: { x: 'integer' },
        precondition: bool(true),
        body: compose(assign(['x'], [integer(5n)]), shadowing),
        postcondition: equal(x, integer(5n)),
      }),
    ).toBe(true);
  });
});

describe('what an assignment before a local block sets', () => {
  const y = variable('y');
  const every = states(
    ['x', 'y', 'x1', 'x2', 'variant1'],
    [-1n, 0n, 1n, 3n, 5n],
  );

  it.each<[string, Statement, Expression]>([
    [
      'a loop around the block changes',
      compose(
        assign(['x'], [integer(0n)]),
        repetition(
          [
            guard(
              less(x, integer(5n)),
              compose(shadowing, assign(['x'], [add(x, integer(1n))])),
            ),
          ],
          {
            invariant: atMost(x, integer(3n)),
            variant: subtract(integer(5n), x),
          },
        ),
      ),
      bool(true),
    ],
    [
      'an outer block declares again',
      compose(
        assign(['x'], [integer(5n)]),
        local(
          { x: { type: 'integer', value: integer(0n) } },
          compose(
            local({ x: { type: 'integer', value: integer(1n) } }, countUp()),
            assign(['y'], [x]),
          ),
        ),
      ),
      equal(y, integer(5n)),
    ],
  ])('is not carried into a block where %s it', (_, body, postcondition) => {
    expect(
      obligations(
        program({
          variables: { x: 'integer', y: 'integer' },
          precondition: bool(true),
          body,
          postcondition,
        }),
      ).some(({ predicate }) =>
        every.some((state) => evaluate(predicate, state) === false),
      ),
    ).toBe(true);
  });
});

describe('the facts of the precondition that still hold', () => {
  it('drops a precondition fact that names a written name, in a local block and in a loop alike', () => {
    const y = variable('y');
    const wrong = (body: Statement, precondition = equal(x, y)): Program => ({
      variables: { x: 'integer', y: 'integer' },
      precondition,
      body,
      postcondition: equal(x, y),
    });
    const every = states(['x', 'y', 'x1', 'variant1'], [-1n, 0n, 3n, 5n]);
    const refuted = (parts: Program) =>
      obligations(program(parts)).some(({ predicate }) =>
        every.some((state) => evaluate(predicate, state) === false),
      );

    expect([
      refuted(wrong(compose(assign(['x'], [add(x, integer(1n))]), shadowing))),
      refuted(wrong(countUp(), and(equal(x, y), atMost(x, integer(3n))))),
    ]).toStrictEqual([true, true]);
  });
});
