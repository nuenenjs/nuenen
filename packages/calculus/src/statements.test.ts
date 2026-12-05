import { describe, expect, it } from 'vitest';
import {
  abort,
  add,
  alternative,
  and,
  assertion,
  assign,
  atLeast,
  bool,
  compose,
  constant,
  div,
  entry,
  equal,
  evaluate,
  forall,
  greater,
  guard,
  implies,
  integer,
  less,
  local,
  negate,
  notEqual,
  or,
  repetition,
  skip,
  specificationStatement,
  subtract,
  variable,
  wlp,
  wp,
  type Statement,
} from './index.ts';

const goal = equal(variable('x'), integer(1n));

describe('abort', () => {
  it('has the weakest liberal precondition true', () => {
    expect(wlp(abort(), goal)).toStrictEqual(bool(true));
  });

  it('has the weakest precondition false', () => {
    expect(wp(abort(), goal)).toStrictEqual(bool(false));
  });
});

describe('repetition', () => {
  const invariant = atLeast(variable('x'), integer(0n));
  const countdown = () =>
    repetition(
      [
        guard(
          greater(variable('x'), integer(0n)),
          assign(['x'], [subtract(variable('x'), integer(1n))]),
        ),
      ],
      { invariant, variant: variable('x') },
    );

  it('has its invariant as weakest liberal precondition, the loop obligations making it sufficient', () => {
    expect(wlp(countdown(), goal)).toStrictEqual(invariant);
  });

  it('with no guarded commands skips', () => {
    const empty = repetition([], { invariant, variant: variable('x') });

    expect([wlp(empty, goal), wp(empty, goal)]).toStrictEqual([
      wlp(skip(), goal),
      wp(skip(), goal),
    ]);
  });
});

describe('local', () => {
  it('has as weakest liberal precondition its body’s, with each declared name replaced by its value', () => {
    const block = local(
      { t: { type: 'integer', value: variable('x') } },
      assign(['x'], [add(variable('t'), integer(1n))]),
    );

    expect(wlp(block, goal)).toStrictEqual(
      equal(add(variable('x'), integer(1n)), integer(1n)),
    );
  });

  it('leaves the outer variable a declaration shadows as the predicate names it', () => {
    const block = local(
      { x: { type: 'integer', value: integer(0n) } },
      assign(['x'], [add(variable('x'), integer(1n))]),
    );

    expect(wlp(block, goal)).toStrictEqual(goal);
  });

  it('needs each declared value defined', () => {
    const block = local(
      { t: { type: 'integer', value: div(variable('x'), variable('y')) } },
      skip(),
    );

    expect(wlp(block, goal)).toStrictEqual(
      and(notEqual(variable('y'), integer(0n)), goal),
    );
  });
});

describe('assertion', () => {
  const point = atLeast(variable('x'), integer(0n));

  it('has as weakest liberal precondition its predicate implying the goal', () => {
    expect(wlp(assertion(point), goal)).toStrictEqual(implies(point, goal));
  });

  it('has as weakest precondition its predicate and the goal', () => {
    expect(wp(assertion(point), goal)).toStrictEqual(and(point, goal));
  });
});

describe('specificationStatement', () => {
  const precondition = atLeast(variable('y'), integer(0n));
  const postcondition = equal(variable('x'), variable('y'));
  const copy = () =>
    specificationStatement({ frame: ['x'], precondition, postcondition });

  it('has as weakest precondition its precondition and, for every value of the frame, its postcondition implying the goal', () => {
    expect(wp(copy(), goal)).toStrictEqual(
      and(precondition, forall('x', bool(true), implies(postcondition, goal))),
    );
  });

  it('has as weakest liberal precondition its precondition implying, for every value of the frame, its postcondition implying the goal', () => {
    expect(wlp(copy(), goal)).toStrictEqual(
      implies(
        precondition,
        forall('x', bool(true), implies(postcondition, goal)),
      ),
    );
  });
});

describe('wp of every statement form', () => {
  const x = variable('x');
  const y = variable('y');
  const forms: readonly (readonly [string, () => Statement])[] = [
    ['skip', () => skip()],
    ['abort', () => abort()],
    ['assign', () => assign(['x'], [add(x, y)])],
    [
      'compose',
      () =>
        compose(
          assign(['x'], [add(x, integer(1n))]),
          assertion(greater(x, integer(0n))),
        ),
    ],
    [
      'alternative',
      () =>
        alternative([
          guard(greater(x, integer(0n)), skip()),
          guard(less(x, integer(0n)), assign(['x'], [negate(x)])),
        ]),
    ],
    [
      'repetition',
      () =>
        repetition(
          [
            guard(
              greater(x, integer(0n)),
              assign(['x'], [subtract(x, integer(1n))]),
            ),
          ],
          { invariant: atLeast(x, integer(0n)), variant: x },
        ),
    ],
    [
      'local',
      () =>
        local(
          { t: { type: 'integer', value: x } },
          assign(['x'], [add(variable('t'), y)]),
        ),
    ],
    ['assertion', () => assertion(atLeast(x, y))],
    [
      'specificationStatement',
      () =>
        specificationStatement({
          frame: [],
          precondition: atLeast(y, integer(0n)),
          postcondition: equal(x, entry('x')),
        }),
    ],
  ];
  const values = [-2n, -1n, 0n, 1n, 2n];
  const states = values.flatMap((xValue) =>
    values.map((yValue) => ({ x: xValue, y: yValue })),
  );

  it.each(forms)(
    'is wp(S, true) conjoined with wlp(S, Q) in every state, for %s',
    (_, build) => {
      const statement = build();
      const combined = and(wp(statement, bool(true)), wlp(statement, goal));

      const disagreeing = states.filter((state) => {
        const value = evaluate(wp(statement, goal), state);

        return (
          typeof value !== 'boolean' || value !== evaluate(combined, state)
        );
      });

      expect(disagreeing).toStrictEqual([]);
    },
  );
});

describe('guard', () => {
  it('refuses a logical constant in its condition, naming the place', () => {
    const build = () => guard(less(variable('x'), constant('N')), skip());

    expect(build).toThrow(
      'guard: the condition uses the logical constant N, and a logical constant cannot appear in a guard',
    );
  });
});

describe('alternative', () => {
  const absolute = () =>
    alternative([
      guard(
        less(variable('x'), integer(0n)),
        assign(['x'], [negate(variable('x'))]),
      ),
      guard(atLeast(variable('x'), integer(0n)), skip()),
    ]);

  it('has as weakest liberal precondition each guard implying its command’s', () => {
    expect(wlp(absolute(), goal)).toStrictEqual(
      and(
        implies(
          less(variable('x'), integer(0n)),
          equal(negate(variable('x')), integer(1n)),
        ),
        implies(atLeast(variable('x'), integer(0n)), goal),
      ),
    );
  });

  it('has as weakest precondition a true guard and each guard implying its command’s', () => {
    expect(wp(absolute(), goal)).toStrictEqual(
      and(
        and(
          or(
            less(variable('x'), integer(0n)),
            atLeast(variable('x'), integer(0n)),
          ),
          implies(
            less(variable('x'), integer(0n)),
            equal(negate(variable('x')), integer(1n)),
          ),
        ),
        implies(atLeast(variable('x'), integer(0n)), goal),
      ),
    );
  });

  it('needs each guard defined', () => {
    const condition = equal(div(variable('x'), variable('y')), integer(0n));

    const precondition = wlp(alternative([guard(condition, skip())]), goal);

    expect(precondition).toStrictEqual(
      and(notEqual(variable('y'), integer(0n)), implies(condition, goal)),
    );
  });

  it('with no guarded commands aborts', () => {
    const empty = alternative([]);

    expect([wlp(empty, goal), wp(empty, goal)]).toStrictEqual([
      wlp(abort(), goal),
      wp(abort(), goal),
    ]);
  });
});
