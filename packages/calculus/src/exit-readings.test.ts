import { describe, expect, it } from 'vitest';
import {
  abort,
  add,
  alternative,
  and,
  assertion,
  assign,
  atLeast,
  atMost,
  bool,
  compose,
  constant,
  entry,
  equal,
  evaluate,
  exists,
  forall,
  greater,
  guard,
  integer,
  less,
  local,
  negate,
  not,
  obligations,
  program,
  repetition,
  simplify,
  skip,
  specificationStatement,
  subrange,
  subtract,
  variable,
  wlp,
  wp,
  type Expression,
  type ObligationName,
  type Program,
  type State,
  type Statement,
} from './index.ts';

const x = variable('x');
const z = variable('z');
const u = variable('u');
const n = variable('n');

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

function holdsIn(predicate: Expression, every: readonly State[]): boolean {
  return every.every((state) => evaluate(predicate, state) === true);
}

function predicatesNamed(parts: Program, name: ObligationName) {
  return obligations(program(parts))
    .filter((obligation) => obligation.name === name)
    .map(({ predicate }) => predicate);
}

// Counts x up to 3, changing every name in `targets` on each step.
function countUp(targets: readonly string[] = ['x']): Statement {
  return repetition(
    [
      guard(
        less(x, integer(3n)),
        assign(
          targets,
          targets.map((target) => add(variable(target), integer(1n))),
        ),
      ),
    ],
    { invariant: atMost(x, integer(3n)), variant: subtract(integer(3n), x) },
  );
}

describe('a loop inside a local block that shadows an outer name', () => {
  it('asks an exit obligation that holds in every state when the outer value is left as the precondition gives it', () => {
    const [exit] = predicatesNamed(
      {
        variables: { x: 'integer' },
        precondition: equal(x, integer(5n)),
        body: local({ x: { type: 'integer', value: integer(0n) } }, countUp()),
        postcondition: equal(x, integer(5n)),
      },
      'invariant and negated guards give the goal',
    );

    expect(
      exit !== undefined &&
        holdsIn(exit, states(['x', 'x1', 'x2'], [-1n, 0n, 3n, 5n, 6n])),
    ).toBe(true);
  });
});

describe('a narrowing after a loop', () => {
  it('reads the value the loop leaves, not the value it starts from, though the loop also changes a name the narrowing does not read', () => {
    const narrowings = predicatesNamed(
      {
        variables: { x: 'integer', z: 'integer', y: subrange(0n, 0n) },
        precondition: equal(x, integer(0n)),
        body: compose(countUp(['x', 'z']), assign(['y'], [x])),
        postcondition: bool(true),
      },
      'subrange narrowing',
    );

    expect(
      narrowings.map((predicate) =>
        evaluate(predicate, { x: 0n, z: 0n, x1: 3n, z1: 0n }),
      ),
    ).toStrictEqual([false]);
  });

  it('gives the value the loop leaves a name that no other name of the program holds', () => {
    const narrowings = predicatesNamed(
      {
        variables: { x: 'integer', x1: 'integer', y: subrange(0n, 0n) },
        precondition: equal(variable('x1'), integer(0n)),
        body: compose(countUp(), assign(['y'], [x])),
        postcondition: bool(true),
      },
      'subrange narrowing',
    );

    expect(
      narrowings.map((predicate) =>
        evaluate(predicate, { x: 0n, x1: 0n, x2: 3n }),
      ),
    ).toStrictEqual([false]);
  });

  it('leaves a name that a block in the loop declares for itself as it was before the loop', () => {
    const body = compose(
      alternative([
        guard(
          less(x, integer(3n)),
          local(
            { u: { type: 'integer', value: x } },
            assign(['x'], [add(u, integer(1n))]),
          ),
        ),
      ]),
    );
    const narrowings = predicatesNamed(
      {
        variables: { x: 'integer', u: 'integer', y: subrange(5n, 5n) },
        precondition: equal(u, integer(2n)),
        body: compose(
          repetition([guard(less(x, integer(3n)), body)], {
            invariant: atMost(x, integer(3n)),
            variant: subtract(integer(3n), x),
          }),
          assign(['y'], [add(x, u)]),
        ),
        postcondition: bool(true),
      },
      'subrange narrowing',
    );
    const every = states(['x', 'u', 'x1', 'u1'], [-1n, 0n, 2n, 3n, 9n]);

    expect(
      narrowings.map((predicate) => holdsIn(predicate, every)),
    ).toStrictEqual([true]);
  });

  it('leaves a name that a block in the loop declares and changes for itself as it was before the loop', () => {
    const block = local(
      { u: { type: 'integer', value: x } },
      compose(assign(['u'], [add(u, integer(1n))]), assign(['x'], [u])),
    );
    const narrowings = predicatesNamed(
      {
        variables: { x: 'integer', u: 'integer', y: subrange(5n, 5n) },
        precondition: equal(u, integer(2n)),
        body: compose(
          repetition([guard(less(x, integer(3n)), block)], {
            invariant: atMost(x, integer(3n)),
            variant: subtract(integer(3n), x),
          }),
          assign(['y'], [add(x, u)]),
        ),
        postcondition: bool(true),
      },
      'subrange narrowing',
    );
    const every = states(['x', 'u', 'x1', 'u1'], [-1n, 0n, 2n, 3n, 9n]);

    expect(
      narrowings.map((predicate) => holdsIn(predicate, every)),
    ).toStrictEqual([true]);
  });
});

describe('a specification statement’s narrowing', () => {
  it('reads the value the statement leaves inside a block that keeps an outer name under a saved one', () => {
    const narrowings = predicatesNamed(
      {
        variables: { x: 'integer' },
        precondition: bool(true),
        body: local(
          { x: { type: subrange(0n, 3n), value: integer(0n) } },
          specificationStatement({
            frame: ['x'],
            precondition: bool(true),
            postcondition: atLeast(x, integer(0n)),
          }),
        ),
        postcondition: equal(x, integer(5n)),
      },
      'subrange narrowing',
    );

    expect(
      narrowings.map((predicate) =>
        evaluate(predicate, { x: 9n, x1: 1n, x2: 1n, x3: 1n }),
      ),
    ).toStrictEqual([true]);
  });

  it('gives the value the statement leaves a name that no program variable holds', () => {
    const narrowings = predicatesNamed(
      {
        variables: { x: subrange(0n, 10n), x1: 'integer' },
        precondition: bool(true),
        body: specificationStatement({
          frame: ['x'],
          precondition: bool(true),
          postcondition: atLeast(x, integer(0n)),
        }),
        postcondition: bool(true),
      },
      'subrange narrowing',
    );

    expect(
      narrowings.map((predicate) =>
        evaluate(predicate, { x: 0n, x1: 50n, x2: 1n }),
      ),
    ).toStrictEqual([true]);
  });

  it('reads entry(x) as the value at the start', () => {
    const narrowings = predicatesNamed(
      {
        variables: { x: subrange(0n, 10n) },
        precondition: bool(true),
        body: specificationStatement({
          frame: ['x'],
          precondition: less(x, integer(10n)),
          postcondition: equal(x, add(entry('x'), integer(1n))),
        }),
        postcondition: bool(true),
      },
      'subrange narrowing',
    );
    const every = [0n, 3n, 9n].flatMap((start) =>
      [-4n, 0n, 4n, 10n, 11n].map((end) => ({ x: start, x1: end })),
    );

    expect(
      narrowings.map((predicate) => holdsIn(predicate, every)),
    ).toStrictEqual([true]);
  });
});

describe('the step obligation of a loop whose body may abort', () => {
  it('reads the body for total correctness, so a step from a state no inner guard covers lowers nothing', () => {
    const [step] = predicatesNamed(
      {
        variables: { x: 'integer' },
        precondition: bool(true),
        body: repetition(
          [
            guard(
              greater(x, integer(0n)),
              alternative([
                guard(
                  greater(x, integer(1n)),
                  assign(['x'], [subtract(x, integer(1n))]),
                ),
              ]),
            ),
          ],
          { invariant: atLeast(x, integer(0n)), variant: x },
        ),
        postcondition: bool(true),
      },
      'step lowers the variant',
    );

    expect(step && evaluate(step, { x: 1n, variant1: 1n })).toBe(false);
  });
});

describe('a whole number given to a subrange variable', () => {
  it.each([
    [1n, ['postcondition', 'subrange narrowing']],
    [2n, ['postcondition']],
    [5n, ['postcondition']],
    [6n, ['postcondition', 'subrange narrowing']],
  ])('%d asks %j', (value, names) => {
    expect(
      obligations(
        program({
          variables: { x: subrange(2n, 5n) },
          precondition: bool(true),
          body: assign(['x'], [integer(value)]),
          postcondition: bool(true),
        }),
      ).map(({ name }) => name),
    ).toStrictEqual(names);
  });
});

describe('a quantifier range too wide to read one by one', () => {
  it('gives undefined although its bounds sum to less than a million', () => {
    const i = variable('i');
    const range = and(
      atMost(integer(-500_001n), i),
      less(i, integer(500_000n)),
    );

    expect(evaluate(forall('i', range, bool(true)), {})).toBeUndefined();
  });
});

describe('P and P is P', () => {
  const i = variable('i');
  const b = variable('b');
  const below = less(i, n);
  const universal = forall('i', below, atLeast(i, integer(0n)));
  const existential = exists('i', below, atLeast(i, integer(0n)));

  it.each<[string, Expression]>([
    ['a logical constant', constant('X')],
    ['the truth value false', bool(false)],
    ['an entry value', entry('x')],
    ['a comparison with a whole number', equal(x, integer(1n))],
    ['a comparison of a negation', equal(negate(x), integer(0n))],
    ['a negation', not(b)],
    ['a universal quantifier', universal],
    ['an existential quantifier', existential],
  ])('collapses %s joined with itself', (_, part) => {
    expect(simplify(and(part, part))).toStrictEqual(part);
  });

  it.each<[string, Expression, Expression]>([
    ['a variable and a logical constant of one name', x, constant('x')],
    ['two variables', x, z],
    ['two negations', not(b), not(variable('c'))],
    [
      'quantifiers that differ in the dummy',
      forall('i', bool(true), bool(true)),
      forall('j', bool(true), bool(true)),
    ],
    [
      'quantifiers that differ in the range',
      forall('i', below, atLeast(i, integer(0n))),
      forall('i', less(i, x), atLeast(i, integer(0n))),
    ],
    [
      'quantifiers that differ in the term',
      forall('i', below, atLeast(i, integer(0n))),
      forall('i', below, atLeast(i, integer(1n))),
    ],
  ])('keeps %s apart', (_, left, right) => {
    expect(simplify(and(left, right))).toStrictEqual(and(left, right));
  });
});

// Where the logical constant `marker` occurs: in a positive position, or a negative one (under `not`, left of
// `implies`, in a universal range, or as an operand of a comparison, which reads it both ways).
function markerPositions(
  expression: Expression,
  positive = true,
): readonly boolean[] {
  switch (expression.kind) {
    case 'constant': {
      return expression.name === 'marker' ? [positive] : [];
    }
    case 'variable':
    case 'entry':
    case 'integer':
    case 'boolean': {
      return [];
    }
    case 'not':
    case 'negate': {
      return markerPositions(expression.operand, !positive);
    }
    case 'implies': {
      return [
        ...markerPositions(expression.left, !positive),
        ...markerPositions(expression.right, positive),
      ];
    }
    case 'forall': {
      return [
        ...markerPositions(expression.range, !positive),
        ...markerPositions(expression.term, positive),
      ];
    }
    case 'exists': {
      return [
        ...markerPositions(expression.range, positive),
        ...markerPositions(expression.term, positive),
      ];
    }
    case 'and':
    case 'or':
    case 'cand':
    case 'cor': {
      return [
        ...markerPositions(expression.left, positive),
        ...markerPositions(expression.right, positive),
      ];
    }
    default: {
      return [expression.left, expression.right].flatMap((part) => [
        ...markerPositions(part, positive),
        ...markerPositions(part, !positive),
      ]);
    }
  }
}

describe('the predicate given to a weakest precondition', () => {
  const predicate = and(constant('marker'), less(x, n));
  const increment = assign(['x'], [add(x, integer(1n))]);
  const statements: readonly (readonly [string, Statement])[] = [
    ['skip', skip()],
    ['an assignment', increment],
    ['a composition', compose(increment, increment)],
    [
      'an alternative',
      alternative([guard(greater(x, integer(0n)), increment)]),
    ],
    [
      'a local block that shadows a name',
      local({ x: { type: 'integer', value: integer(0n) } }, increment),
    ],
    ['an assertion', assertion(greater(x, integer(0n)))],
    [
      'a specification statement',
      specificationStatement({
        frame: ['x'],
        precondition: atLeast(x, integer(0n)),
        postcondition: greater(x, entry('x')),
      }),
    ],
  ];

  it.each(statements)(
    'stays in a positive position through %s, so fresh names in it are read for every value',
    (_, statement) => {
      const positions = [wp, wlp].flatMap((transformer) =>
        markerPositions(transformer(statement, predicate)),
      );

      expect([positions.length > 0, positions.includes(false)]).toStrictEqual([
        true,
        false,
      ]);
    },
  );

  it.each<[string, Statement]>([
    ['abort, whose transformers give a truth value', abort()],
    ['a repetition, which they read by its invariant', countUp()],
  ])('leaves no position for it through %s', (_, statement) => {
    expect(
      [wp, wlp].flatMap((transformer) =>
        markerPositions(transformer(statement, predicate)),
      ),
    ).toStrictEqual([]);
  });

  it('stays in a positive position where an obligation reads it at a loop’s exit', () => {
    const [, second] = predicatesNamed(
      {
        variables: { x: 'integer', n: 'integer' },
        precondition: bool(true),
        body: compose(
          countUp(),
          repetition([guard(less(n, integer(0n)), assign(['n'], [x]))], {
            invariant: predicate,
            variant: n,
          }),
        ),
        postcondition: bool(true),
      },
      'invariant on entry',
    );
    const positions = second === undefined ? [] : markerPositions(second);

    expect([positions.length > 0, positions.includes(false)]).toStrictEqual([
      true,
      false,
    ]);
  });
});
