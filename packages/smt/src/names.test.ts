import {
  and,
  constant,
  entry,
  equal,
  forall,
  integer,
  less,
  variable,
  type Expression,
  type Obligation,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { toSmtLib } from './index.ts';

function obligationOf(predicate: Expression): Obligation {
  return { name: 'postcondition', predicate };
}

describe('toSmtLib names', () => {
  it('refuses a variable whose name holds |, naming the name', () => {
    const obligation = obligationOf(equal(variable('a|b'), integer(0n)));

    expect(() => toSmtLib(obligation)).toThrow(
      new TypeError(
        'toSmtLib cannot emit the name a|b: an SMT-LIB quoted symbol cannot hold | or \\',
      ),
    );
  });

  it('refuses a logical constant whose name holds |, naming the name', () => {
    const obligation = obligationOf(equal(constant('X|'), integer(0n)));

    expect(() => toSmtLib(obligation)).toThrow(
      new TypeError(
        'toSmtLib cannot emit the name X|: an SMT-LIB quoted symbol cannot hold | or \\',
      ),
    );
  });

  it('refuses a quantifier dummy whose name holds |, naming the name', () => {
    const obligation = obligationOf(
      forall(
        '|i',
        less(variable('|i'), integer(3n)),
        less(variable('|i'), integer(4n)),
      ),
    );

    expect(() => toSmtLib(obligation)).toThrow(
      new TypeError(
        'toSmtLib cannot emit the name |i: an SMT-LIB quoted symbol cannot hold | or \\',
      ),
    );
  });

  it('refuses a variable whose name holds \\, naming the name', () => {
    const obligation = obligationOf(equal(variable('a\\b'), integer(0n)));

    expect(() => toSmtLib(obligation)).toThrow(
      new TypeError(
        'toSmtLib cannot emit the name a\\b: an SMT-LIB quoted symbol cannot hold | or \\',
      ),
    );
  });

  it('refuses entry of a name that holds |, naming the name', () => {
    const obligation = obligationOf(equal(entry('a|b'), integer(0n)));

    expect(() => toSmtLib(obligation)).toThrow(
      new TypeError(
        'toSmtLib cannot emit entry(a|b): an obligation reads entry values as the variables that hold them',
      ),
    );
  });

  it('refuses a name that closes its quoted symbol and asserts false, so no text for z3 exists', () => {
    const injected = 'x| Int)\n(assert false)\n(declare-const |y';
    const obligation = obligationOf(
      and(
        equal(variable(injected), integer(0n)),
        equal(variable('y'), integer(1n)),
      ),
    );
    const sent: string[] = [];

    expect(() => sent.push(toSmtLib(obligation))).toThrow(TypeError);
    expect(sent).toEqual([]);
  });

  it('emits a name holding other punctuation and spaces as a quoted symbol, as before', () => {
    expect(
      toSmtLib(obligationOf(equal(variable('a b-c.d'), integer(0n)))),
    ).toBe(
      ['(declare-const |a b-c.d| Int)', '(assert (not (= |a b-c.d| 0)))'].join(
        '\n',
      ),
    );
  });
});
