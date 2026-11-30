import { describe, expect, it } from 'vitest';
import { equal, integer, skip, variable, wlp, wp } from './index.ts';

describe('skip', () => {
  it('has the postcondition as its weakest precondition', () => {
    const postcondition = equal(variable('x'), integer(0n));

    const precondition = wp(skip(), postcondition);

    expect(precondition).toStrictEqual(equal(variable('x'), integer(0n)));
  });

  it('has the postcondition as its weakest liberal precondition', () => {
    const postcondition = equal(variable('x'), integer(0n));

    const precondition = wlp(skip(), postcondition);

    expect(precondition).toStrictEqual(equal(variable('x'), integer(0n)));
  });
});
