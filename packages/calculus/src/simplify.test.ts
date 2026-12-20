import { describe, expect, it } from 'vitest';
import {
  alternative,
  and,
  assign,
  bool,
  cand,
  constant,
  cor,
  div,
  entry,
  equal,
  evaluate,
  exists,
  forall,
  guard,
  implies,
  integer,
  laws,
  less,
  atMost,
  negate,
  not,
  or,
  simplify,
  variable,
  wlp,
  wp,
  type Expression,
} from './index.ts';

const x = variable('x');
const y = variable('y');
// True, false and undefined (a division by zero) across the states below.
const partial = equal(div(x, y), integer(1n));
const states = [
  { x: 2n, y: 2n },
  { x: 1n, y: 2n },
  { x: 1n, y: 0n },
];

const lawCases: readonly (readonly [
  string,
  readonly (readonly [Expression, Expression])[],
])[] = [
  [
    'true is the unit of and',
    [
      [and(partial, bool(true)), partial],
      [and(bool(true), partial), partial],
    ],
  ],
  [
    'false is the unit of or',
    [
      [or(partial, bool(false)), partial],
      [or(bool(false), partial), partial],
    ],
  ],
  [
    'true is the unit of cand',
    [
      [cand(partial, bool(true)), partial],
      [cand(bool(true), partial), partial],
    ],
  ],
  [
    'false is the unit of cor',
    [
      [cor(partial, bool(false)), partial],
      [cor(bool(false), partial), partial],
    ],
  ],
  ['false cand anything is false', [[cand(bool(false), partial), bool(false)]]],
  ['true cor anything is true', [[cor(bool(true), partial), bool(true)]]],
  ['true implies P is P', [[implies(bool(true), partial), partial]]],
  ['P implies false is not P', [[implies(partial, bool(false)), not(partial)]]],
  [
    'not of a truth value is the other one',
    [
      [not(bool(true)), bool(false)],
      [not(bool(false)), bool(true)],
    ],
  ],
  ['not not P is P', [[not(not(partial)), partial]]],
  ['P and P is P', [[and(partial, partial), partial]]],
  ['P or P is P', [[or(partial, partial), partial]]],
];

describe('simplify', () => {
  it('leaves a predicate no law applies to as it is', () => {
    const simplified = simplify(partial);

    expect(simplified).toStrictEqual(partial);
  });

  it('applies the laws inside a predicate', () => {
    const simplified = simplify(not(and(partial, bool(true))));

    expect(simplified).toStrictEqual(not(partial));
  });

  it.each([
    ['cand', cand(partial, bool(false))],
    ['cor', cor(partial, bool(true))],
  ])(
    'keeps a %s whose right operand alone would decide it, since it is undefined where its left operand is',
    (_, predicate) => {
      const simplified = simplify(predicate);

      expect(simplified).toStrictEqual(predicate);
      expect(evaluate(simplified, { x: 1n, y: 0n })).toBeUndefined();
    },
  );

  it.each(lawCases)('publishes the general law "%s"', (name, examples) => {
    const law = laws.find((each) => each.name === name);

    expect(law?.tag).toBe('general');
    examples.forEach(([before, after]) => {
      expect(law?.rewrite(before)).toStrictEqual(after);
      expect(simplify(before)).toStrictEqual(after);
      states.forEach((state) => {
        expect(evaluate(after, state)).toBe(evaluate(before, state));
      });
    });
  });

  it('publishes only the laws tested here, each tagged general', () => {
    expect(laws.map(({ name, tag }) => [name, tag])).toStrictEqual(
      lawCases.map(([name]) => [name, 'general']),
    );
  });

  it('applies the laws inside a quantifier’s range and term', () => {
    const quantifier = forall(
      'i',
      and(atMost(integer(0n), variable('i')), less(variable('i'), x)),
      implies(bool(true), not(not(less(variable('i'), y)))),
    );

    const simplified = simplify(and(quantifier, bool(true)));

    expect(simplified).toStrictEqual(
      forall(
        'i',
        and(atMost(integer(0n), variable('i')), less(variable('i'), x)),
        less(variable('i'), y),
      ),
    );
  });

  it('applies the laws around logical constants, entry values and negations', () => {
    const comparison = equal(constant('C'), negate(entry('x')));

    const simplified = simplify(and(comparison, bool(true)));

    expect(simplified).toStrictEqual(comparison);
  });

  it.each([
    ['an integer where a truth value belongs', implies(integer(1n), y)],
    ['not over an arithmetic negation', not(negate(x))],
  ])('leaves %s as it is', (_, predicate) => {
    const simplified = simplify(predicate);

    expect(simplified).toStrictEqual(predicate);
  });

  it('returns an already simplified predicate unchanged', () => {
    const once = simplify(
      exists(
        'i',
        and(bool(true), less(variable('i'), x)),
        cor(bool(false), and(partial, implies(partial, bool(false)))),
      ),
    );

    const twice = simplify(once);

    expect(twice).toStrictEqual(once);
  });

  describe('on a statement with two true guards', () => {
    const either = alternative([
      guard(bool(true), assign(['x'], [integer(1n)])),
      guard(bool(true), assign(['x'], [integer(2n)])),
    ]);
    const isOne = equal(x, integer(1n));
    const isTwo = equal(x, integer(2n));
    const postconditions = [
      isOne,
      isTwo,
      or(isOne, isTwo),
      and(isOne, isTwo),
      bool(true),
      bool(false),
    ];

    it.each([
      ['wp', wp],
      ['wlp', wlp],
    ])('never changes the %s, for any postcondition', (_, transformer) => {
      postconditions.forEach((postcondition) => {
        const precondition = transformer(either, postcondition);

        const simplified = simplify(precondition);

        states.forEach((state) => {
          expect(evaluate(simplified, state)).toBe(
            evaluate(precondition, state),
          );
        });
      });
    });

    it('keeps the wp of a disjunction true where neither disjunct’s wp holds', () => {
      const ofDisjunction = simplify(wp(either, or(isOne, isTwo)));
      const ofEach = [isOne, isTwo].map((each) => simplify(wp(either, each)));

      expect(evaluate(ofDisjunction, {})).toBe(true);
      expect(ofEach.map((each) => evaluate(each, {}))).toStrictEqual([
        false,
        false,
      ]);
    });
  });
});
