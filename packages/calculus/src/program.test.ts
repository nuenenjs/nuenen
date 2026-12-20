import { describe, expect, it } from 'vitest';
import {
  abort,
  add,
  assertion,
  assign,
  bool,
  compose,
  equal,
  implies,
  integer,
  obligations,
  program,
  variable,
} from './index.ts';

describe('obligations', () => {
  it('gives a straight-line program one obligation: the precondition implies the body’s weakest precondition of the postcondition', () => {
    const increment = program({
      variables: { x: 'integer' },
      precondition: equal(variable('x'), integer(0n)),
      body: assign(['x'], [add(variable('x'), integer(1n))]),
      postcondition: equal(variable('x'), integer(1n)),
    });

    const result = obligations(increment);

    expect(result).toStrictEqual([
      {
        name: 'postcondition',
        predicate: implies(
          equal(variable('x'), integer(0n)),
          equal(add(variable('x'), integer(1n)), integer(1n)),
        ),
      },
    ]);
  });

  it('gives abort and an assertion no obligation beyond the postcondition', () => {
    const result = obligations(
      program({
        variables: { x: 'integer' },
        precondition: bool(true),
        body: compose(assertion(bool(true)), abort()),
        postcondition: bool(true),
      }),
    );

    expect(result.map(({ name }) => name)).toStrictEqual(['postcondition']);
  });
});
