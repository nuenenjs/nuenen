import { describe, expect, it } from 'vitest';
import {
  bool,
  cand,
  cor,
  definedness,
  evaluate,
  equal,
  exactDivide,
  implies,
  integer,
  not,
  notEqual,
  quot,
  variable,
} from './index.ts';

const undefinedTerm = exactDivide(integer(1n), integer(0n));

describe('cand', () => {
  it('is false without its right operand when its left operand is false', () => {
    const value = evaluate(cand(bool(false), undefinedTerm), {});

    expect(value).toBe(false);
  });

  it('takes its right operand’s value when its left operand is true', () => {
    const value = evaluate(cand(bool(true), variable('b')), { b: true });

    expect(value).toBe(true);
  });
});

describe('cor', () => {
  it('is true without its right operand when its left operand is true', () => {
    const value = evaluate(cor(bool(true), undefinedTerm), {});

    expect(value).toBe(true);
  });

  it('takes its right operand’s value when its left operand is false', () => {
    const value = evaluate(cor(bool(false), variable('b')), { b: false });

    expect(value).toBe(false);
  });
});

describe('definedness', () => {
  it('holds for cand with a false left operand and an undefined right operand', () => {
    const condition = definedness(cand(bool(false), undefinedTerm));

    expect(evaluate(condition, {})).toBe(true);
  });

  it('fails for cand with a true left operand and an undefined right operand', () => {
    const condition = definedness(cand(bool(true), undefinedTerm));

    expect(evaluate(condition, {})).toBe(false);
  });

  it('is true for cand over total operands', () => {
    const condition = definedness(cand(variable('p'), variable('q')));

    expect(condition).toStrictEqual(bool(true));
  });

  it('asks for the right operand’s definedness only where cand reaches it', () => {
    const left = equal(quot(variable('a'), variable('b')), integer(0n));
    const right = equal(quot(variable('c'), variable('d')), integer(0n));

    const condition = definedness(cand(left, right));

    expect(condition).toStrictEqual(
      cand(
        notEqual(variable('b'), integer(0n)),
        implies(left, notEqual(variable('d'), integer(0n))),
      ),
    );
  });

  it('of a negation is its operand’s', () => {
    const operand = equal(quot(variable('a'), variable('b')), integer(0n));

    const condition = definedness(not(operand));

    expect(condition).toStrictEqual(notEqual(variable('b'), integer(0n)));
  });

  it('holds for cor with a true left operand and an undefined right operand', () => {
    const condition = definedness(cor(bool(true), undefinedTerm));

    expect(evaluate(condition, {})).toBe(true);
  });

  it('fails for cor with a false left operand and an undefined right operand', () => {
    const condition = definedness(cor(bool(false), undefinedTerm));

    expect(evaluate(condition, {})).toBe(false);
  });
});
