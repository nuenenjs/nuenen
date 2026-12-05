import { describe, expect, it } from 'vitest';
import {
  and,
  assign,
  bool,
  greater,
  integer,
  residue,
  skip,
  subtract,
  variable,
} from './index.ts';

const x = variable('x');
const y = variable('y');
const bothPositive = and(greater(x, integer(0n)), greater(y, integer(0n)));

describe('residue', () => {
  it('is true for a step that keeps the invariant as it is', () => {
    const left = residue(skip(), bothPositive);

    expect(left).toStrictEqual(bool(true));
  });

  it('is true for a step whose precondition is the invariant’s conjuncts in another order', () => {
    const swap = assign(['x', 'y'], [y, x]);

    const left = residue(swap, bothPositive);

    expect(left).toStrictEqual(bool(true));
  });

  it('keeps only the part of the step’s precondition the invariant does not give, which is the guard', () => {
    const step = assign(['x'], [subtract(x, y)]);

    const left = residue(step, bothPositive);

    expect(left).toStrictEqual(greater(subtract(x, y), integer(0n)));
  });
});
