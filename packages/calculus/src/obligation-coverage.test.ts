import { describe, expect, it } from 'vitest';
import {
  and,
  assign,
  atMost,
  forall,
  less,
  bool,
  compose,
  equal,
  evaluate,
  greater,
  guard,
  integer,
  local,
  obligations,
  program,
  repetition,
  skip,
  specificationStatement,
  subrange,
  subtract,
  residue,
  variable,
  type BinaryOperator,
  type Correctness,
  type DivisionOperator,
  type Expression,
  type Obligation,
  type Quantifier,
  type State,
  type UnaryOperator,
} from './index.ts';

const n = variable('n');

function falseSomewhere(
  found: readonly Obligation[],
  states: readonly State[],
) {
  return found.filter(({ predicate }) =>
    states.some((state) => evaluate(predicate, state) === false),
  );
}

const countDown = repetition(
  [guard(greater(n, integer(0n)), assign(['n'], [subtract(n, integer(1n))]))],
  { invariant: bool(true), variant: n },
);

describe('an obligation of a statement after a repetition', () => {
  it('asks a narrowing after the loop that the loop’s invariant does not give', () => {
    const found = obligations(
      program({
        variables: { x: subrange(0n, 10n), n: 'integer' },
        precondition: bool(true),
        body: compose(countDown, assign(['x'], [integer(100n)])),
        postcondition: bool(true),
      }),
    );

    expect(
      falseSomewhere(found, [{ x: 0n, n: 0n }]).map(({ name }) => name),
    ).toStrictEqual(['subrange narrowing']);
  });
});

describe('a local block of a subrange type', () => {
  it('asks a narrowing of a starting value outside the subrange', () => {
    const found = obligations(
      program({
        variables: { n: 'integer' },
        precondition: bool(true),
        body: local(
          { t: { type: subrange(0n, 3n), value: integer(5n) } },
          skip(),
        ),
        postcondition: bool(true),
      }),
    );

    expect(
      falseSomewhere(found, [{ n: 0n }]).map(({ name }) => name),
    ).toStrictEqual(['subrange narrowing']);
  });
});

describe('a specification statement whose frame holds a subrange variable', () => {
  it('asks a narrowing of a postcondition that leaves the variable outside its subrange', () => {
    const x = variable('x');
    const found = obligations(
      program({
        variables: { x: subrange(0n, 10n) },
        precondition: bool(true),
        body: specificationStatement({
          frame: ['x'],
          precondition: bool(true),
          postcondition: equal(x, integer(100n)),
        }),
        postcondition: bool(true),
      }),
    );

    expect(
      falseSomewhere(found, [{ x: 0n, x1: 100n }]).map(({ name }) => name),
    ).toStrictEqual(['subrange narrowing']);
  });
});

describe('evaluate', () => {
  it.each(['toString', 'constructor'])(
    'gives undefined for a variable named %s that the state does not hold',
    (name) => {
      expect(evaluate(variable(name), { n: 0n })).toBeUndefined();
    },
  );

  it('gives undefined for a quantifier over three billion values, too many to read one by one', () => {
    const i = variable('i');
    const range = and(atMost(integer(0n), i), less(i, integer(3_000_000_000n)));

    expect(evaluate(forall('i', range, bool(true)), {})).toBeUndefined();
  });

  it.each([
    [1_000_000n, true],
    [1_000_001n, undefined],
  ])(
    'reads a quantifier over %d values one by one only up to a million: %s',
    (count, value) => {
      const i = variable('i');
      const range = and(atMost(integer(0n), i), less(i, integer(count)));

      expect(evaluate(forall('i', range, bool(true)), {})).toBe(value);
    },
  );
});

describe('the public types', () => {
  it('name the correctness and the operators', () => {
    const correctness: Correctness = 'partial';
    const operators: readonly [
      BinaryOperator,
      DivisionOperator,
      UnaryOperator,
      Quantifier,
    ] = ['add', 'mod', 'not', 'forall'];

    expect([correctness, ...operators]).toStrictEqual([
      'partial',
      'add',
      'mod',
      'not',
      'forall',
    ]);
  });
});

describe('a repetition with no guarded commands', () => {
  it('is built as skip', () => {
    expect(repetition([], { invariant: bool(true), variant: n })).toStrictEqual(
      skip(),
    );
  });
});

describe('comparing expressions', () => {
  it('reads two expressions with the same parts as equal, whatever order their fields were written in', () => {
    const invariant: Expression = {
      right: integer(0n),
      left: n,
      kind: 'greater',
    };

    expect(residue(assign(['m'], [integer(1n)]), invariant)).toStrictEqual(
      bool(true),
    );
  });
});

describe('the step obligation of a loop around another loop', () => {
  it('asks that the outer variant fall, which a body of only an inner loop never makes it do', () => {
    const m = variable('m');
    const inner = repetition(
      [
        guard(
          greater(m, integer(0n)),
          assign(['m'], [subtract(m, integer(1n))]),
        ),
      ],
      { invariant: bool(true), variant: m },
    );
    const found = obligations(
      program({
        variables: { n: 'integer', m: 'integer' },
        precondition: bool(true),
        body: repetition([guard(greater(n, integer(0n)), inner)], {
          invariant: bool(true),
          variant: n,
        }),
        postcondition: bool(true),
      }),
    );

    expect(
      falseSomewhere(found, [{ n: 1n, m: 0n, variant1: 1n }]).map(
        ({ name }) => name,
      ),
    ).toStrictEqual(['step lowers the variant']);
  });
});
