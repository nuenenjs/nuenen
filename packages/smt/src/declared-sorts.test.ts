import {
  equal,
  integer,
  less,
  or,
  subrange,
  variable,
  type Expression,
  type Obligation,
  type VariableType,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { toSmtLib } from './index.ts';

function obligationOf(predicate: Expression): Obligation {
  return { name: 'postcondition', predicate };
}

const a = variable('a');
const b = variable('b');
const d = variable('d');

describe('toSmtLib with declared sorts', () => {
  it('declares names declared boolean as Bools when they are compared only with each other', () => {
    const declared = new Map<string, VariableType>([
      ['a', 'boolean'],
      ['b', 'boolean'],
      ['d', 'boolean'],
    ]);

    const smtLib = toSmtLib(
      obligationOf(or(or(equal(a, b), equal(b, d)), equal(a, d))),
      declared,
    );

    expect(smtLib).toBe(
      [
        '(declare-const |a| Bool)',
        '(declare-const |b| Bool)',
        '(declare-const |d| Bool)',
        '(assert (not (or (or (= |a| |b|) (= |b| |d|)) (= |a| |d|))))',
      ].join('\n'),
    );
  });

  it('declares names declared integer or a subrange as Ints when they are compared only with each other', () => {
    const declared = new Map<string, VariableType>([
      ['m', 'integer'],
      ['n', subrange(0n, 9n)],
    ]);

    const smtLib = toSmtLib(
      obligationOf(equal(variable('m'), variable('n'))),
      declared,
    );

    expect(smtLib).toBe(
      [
        '(declare-const |m| Int)',
        '(declare-const |n| Int)',
        '(assert (not (= |m| |n|)))',
      ].join('\n'),
    );
  });

  it('gives a name absent from the declared types the sort of a declared name it is compared with', () => {
    const declared = new Map<string, VariableType>([['a', 'boolean']]);

    const smtLib = toSmtLib(obligationOf(equal(a, variable('c'))), declared);

    expect(smtLib).toBe(
      [
        '(declare-const |a| Bool)',
        '(declare-const |c| Bool)',
        '(assert (not (= |a| |c|)))',
      ].join('\n'),
    );
  });

  it('sorts a name absent from the declared types as it would without them', () => {
    const declared = new Map<string, VariableType>([['a', 'boolean']]);

    const smtLib = toSmtLib(
      obligationOf(equal(variable('x'), variable('y'))),
      declared,
    );

    expect(smtLib).toBe(
      [
        '(declare-const |x| Int)',
        '(declare-const |y| Int)',
        '(assert (not (= |x| |y|)))',
      ].join('\n'),
    );
  });

  it('throws when a name declared boolean is an operand of an integer comparison', () => {
    const declared = new Map<string, VariableType>([['a', 'boolean']]);

    expect(() =>
      toSmtLib(obligationOf(less(a, integer(1n))), declared),
    ).toThrow(
      new TypeError(
        'toSmtLib cannot declare a as Bool: the obligation uses it as Int',
      ),
    );
  });

  it('throws when a name declared boolean is compared with an integer on its right', () => {
    const declared = new Map<string, VariableType>([['a', 'boolean']]);

    expect(() =>
      toSmtLib(obligationOf(equal(a, integer(1n))), declared),
    ).toThrow(
      new TypeError(
        'toSmtLib cannot declare a as Bool: the obligation uses it as Int',
      ),
    );
  });
});
