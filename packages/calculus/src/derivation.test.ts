import { describe, expect, it } from 'vitest';
import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  bool,
  compose,
  equal,
  evaluate,
  guard,
  integer,
  less,
  multiply,
  obligations,
  program,
  repetition,
  residue,
  specificationStatement,
  subtract,
  variable,
  wp,
  type Expression,
} from './index.ts';

// Each test runs one step of docs/derivation.md with the result its comment gives.
const i = variable('i');
const y = variable('y');
const n = variable('n');
const three = integer(3n);
const variables = { i: 'integer', y: 'integer', n: 'integer' } as const;
const precondition = atLeast(n, integer(0n));
const postcondition = equal(y, multiply(three, n));
const invariant = and(equal(y, multiply(three, i)), atMost(i, n));
const variant = subtract(n, i);
const start = assign(['i', 'y'], [integer(0n), integer(0n)]);
const step = assign(['i', 'y'], [add(i, integer(1n)), add(y, three)]);

function withGuard(condition: Expression) {
  return program({
    variables,
    precondition,
    body: compose(
      start,
      repetition([guard(condition, step)], { invariant, variant }),
    ),
    postcondition,
  });
}

describe('the derivation guide', () => {
  it('builds the specified program, whose one obligation is its postcondition', () => {
    const specified = program({
      variables,
      precondition,
      body: specificationStatement({
        frame: ['i', 'y'],
        precondition,
        postcondition,
      }),
      postcondition,
    });

    expect(obligations(specified).map(({ name }) => name)).toStrictEqual([
      'postcondition',
    ]);
  });

  it('shows what the start needs for the invariant', () => {
    const needed = wp(start, invariant);

    expect(needed).toStrictEqual(
      and(
        equal(integer(0n), multiply(three, integer(0n))),
        atMost(integer(0n), n),
      ),
    );
    expect(evaluate(needed, { n: 4n })).toBe(true);
  });

  it('gives the residue of the step, from which the guard comes', () => {
    expect(residue(step, invariant)).toStrictEqual(
      and(
        equal(add(y, three), multiply(three, add(i, integer(1n)))),
        atMost(add(i, integer(1n)), n),
      ),
    );
  });

  it('lists the obligations of the derived program with their loop', () => {
    const named = obligations(withGuard(less(i, n))).map(({ name, loop }) => [
      name,
      loop,
    ]);

    expect(named).toStrictEqual([
      ['postcondition', undefined],
      ['invariant on entry', 1],
      ['step keeps the invariant', 1],
      ['invariant and negated guards give the goal', 1],
      ['variant positive while a guard holds', 1],
      ['step lowers the variant', 1],
    ]);
  });

  it('spot-checks two obligations of the derived program in a state', () => {
    const [, onEntry, , atExit] = obligations(withGuard(less(i, n)));

    expect(evaluate(onEntry?.predicate ?? bool(false), { n: 4n })).toBe(true);
    expect(
      evaluate(atExit?.predicate ?? bool(false), { i: 4n, y: 12n, n: 4n }),
    ).toBe(true);
  });

  it('shows a guard that runs one step too far failing to keep the invariant', () => {
    const [, , keeps] = obligations(withGuard(atMost(i, n)));

    expect(keeps?.name).toBe('step keeps the invariant');
    expect(
      evaluate(keeps?.predicate ?? bool(true), { i: 4n, y: 12n, n: 4n }),
    ).toBe(false);
  });
});
