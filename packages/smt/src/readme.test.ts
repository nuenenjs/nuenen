import {
  atLeast,
  bool,
  div,
  integer,
  obligations,
  program,
  skip,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { toSmtLib } from './index.ts';

// Each test runs one emitting example of the package README with the text its comment gives. The README's z3
// examples run in z3-adapter.test.ts, the one test file that starts z3, which the browser project leaves out.
const x = variable('x');
const y = variable('y');

describe('the README', () => {
  it('emits the negation of an obligation that holds', () => {
    const [postcondition] = obligations(
      program({
        variables: { x: 'integer' },
        precondition: atLeast(x, integer(1n)),
        body: skip(),
        postcondition: atLeast(x, integer(0n)),
      }),
    );

    expect(postcondition && toSmtLib(postcondition)).toBe(
      [
        '(declare-const |x| Int)',
        '(assert (not (=> (>= |x| 1) (>= |x| 0))))',
      ].join('\n'),
    );
  });

  it('asks for a nonzero divisor alongside an obligation with a division', () => {
    const [postcondition] = obligations(
      program({
        variables: { x: 'integer', y: 'integer' },
        precondition: bool(true),
        body: skip(),
        postcondition: atLeast(div(x, y), integer(0n)),
      }),
    );

    expect(postcondition && toSmtLib(postcondition)).toBe(
      [
        '(declare-const |y| Int)',
        '(declare-const |x| Int)',
        '(assert (not (and (distinct |y| 0) (=> true (>= (div |x| |y|) 0)))))',
      ].join('\n'),
    );
  });
});
