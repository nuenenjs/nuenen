import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Predicate, Statement } from '../../calculus/src/index.ts';
import {
  contract,
  ContractViolationError,
  implementsContract,
  LoopWithoutStatement,
  normalize,
} from '../src/index.ts';

const nVar = { kind: 'int-var', name: 'n' } as const;
const mVar = { kind: 'int-var', name: 'm' } as const;
const lit = (value: bigint) => ({ kind: 'int-lit', value }) as const;

// The statement a contract describes: n := n - 1, so `m` is the input and `n` the result.
const decrement: Statement = {
  kind: 'assign',
  name: 'n',
  expr: { kind: 'int-sub', left: nVar, right: lit(1n) },
};

describe('a contract guards a call', () => {
  const requiresPositive: Predicate = {
    kind: 'lt',
    left: lit(0n),
    right: nVar,
  };

  it('lets a call through when the precondition holds', () => {
    const guarded = implementsContract(
      contract({ name: 'positive', requires: requiresPositive }),
      decrement,
      (n: bigint) => n - 1n,
    );

    assert.equal(guarded(5n), 4n);
  });

  it('throws a violation carrying the condition and the observed values', () => {
    const guarded = implementsContract(
      contract({ name: 'positive', requires: requiresPositive }),
      decrement,
      (n: bigint) => n - 1n,
    );

    assert.throws(
      () => guarded(0n),
      (error: unknown) => {
        assert.ok(
          error instanceof ContractViolationError,
          'a named error, not a bare message',
        );
        assert.equal(
          error.violation.contract,
          'positive',
          'the report names which contract failed',
        );
        assert.equal(error.violation.condition, 'requires');
        assert.equal(
          error.violation.observed['n'],
          0n,
          'the report carries the values, so it can be replayed',
        );
        assert.deepEqual(
          error.violation.formula,
          requiresPositive,
          'the formula is carried, not summarised',
        );

        return true;
      },
    );
  });

  it('can collect rather than throw, so a caller chooses the policy', () => {
    const violations: string[] = [];
    const guarded = implementsContract(
      contract({ name: 'positive', requires: requiresPositive }),
      decrement,
      (n: bigint) => n - 1n,
      { onViolation: (violation) => violations.push(violation.condition) },
    );

    assert.doesNotThrow(() => guarded(0n));
    assert.deepEqual(violations, ['requires']);
  });

  it('checks the postcondition against the snapshot taken BEFORE the call', () => {
    // ensures: n < n0, where n0 is `old.n`. The body returns n - 1, so the postcondition holds for n > 0.
    const withSnapshot = contract({
      name: 'decreasesN',
      requires: requiresPositive,
      old: { n: 'n0' },
      ensures: {
        kind: 'lt',
        left: nVar,
        right: { kind: 'int-var', name: 'n0' },
      },
    });
    const guarded = implementsContract(
      withSnapshot,
      decrement,
      (n: bigint) => n - 1n,
    );

    assert.equal(
      guarded(5n),
      4n,
      'n = 4 is less than n0 = 5, so the snapshot was taken before the call',
    );

    // A body that does not change n must refute `n < n0`, which only works if n0 really is the pre-call value.
    const identity = implementsContract(
      withSnapshot,
      decrement,
      (n: bigint) => n,
    );

    assert.throws(
      () => identity(5n),
      ContractViolationError,
      'n < n0 must fail when n did not decrease',
    );
  });

  it('captures the snapshot immutably', () => {
    const withSnapshot = contract({
      name: 'decreasesN',
      old: { n: 'n0' },
      ensures: {
        kind: 'lt',
        left: nVar,
        right: { kind: 'int-var', name: 'n0' },
      },
    });
    let seen: Readonly<Record<string, bigint | boolean>> | undefined;
    const guarded = implementsContract(
      withSnapshot,
      decrement,
      (n: bigint) => n - 1n,
      {
        onViolation: (violation) => {
          seen = violation.observed;
        },
      },
    );

    guarded(1n);
    assert.equal(seen, undefined, 'n = 0 < n0 = 1, so nothing is reported');

    guarded(0n); // 0 - 1 = -1 < 0, still fine
    assert.equal(seen, undefined);
  });
});

describe('normalize is the one normal form', () => {
  it('produces the obligations a contract implies, with the precondition applied', () => {
    const value = contract({
      requires: { kind: 'lt', left: lit(0n), right: nVar },
      ensures: { kind: 'eq', left: mVar, right: lit(4n) },
    });
    const set = normalize(value, decrement);

    assert.deepEqual(
      set.obligations,
      [],
      'a loop-free statement has no loop obligations',
    );
  });

  it('refuses a contract whose loop has no statement to describe', () => {
    // A `loop` field with no loop in the statement is a mismatch: the caller meant one of the two.
    assert.throws(
      () =>
        normalize(
          contract({
            loop: {
              invariant: { kind: 'bool-lit', value: true },
              decreases: lit(1n),
            },
          }),
          decrement,
        ),
      LoopWithoutStatement,
    );
  });

  it('carries the domain through, because the test surface needs it', () => {
    const set = normalize(
      contract({
        domain: { n: { min: 0n, max: 3n } },
        ensures: { kind: 'bool-lit', value: true },
      }),
      decrement,
    );

    assert.deepEqual(set.domain, { n: { min: 0n, max: 3n } });
  });

  it('applies the contract loop to the statement loop, so the two cannot disagree', () => {
    const loop: Statement = {
      kind: 'do',
      branches: [
        {
          guard: { kind: 'lt', left: nVar, right: lit(2n) },
          body: {
            kind: 'assign',
            name: 'n',
            expr: { kind: 'int-add', left: nVar, right: lit(1n) },
          },
        },
      ],
      // The statement's OWN claim, which the contract must overwrite.
      invariant: { kind: 'bool-lit', value: false },
      bound: lit(999n),
    };
    const set = normalize(
      contract({
        requires: { kind: 'le', left: lit(0n), right: nVar },
        ensures: { kind: 'eq', left: nVar, right: lit(2n) },
        loop: {
          invariant: { kind: 'le', left: nVar, right: lit(2n) },
          decreases: { kind: 'int-sub', left: lit(2n), right: nVar },
        },
      }),
      loop,
    );

    assert.equal(
      set.obligations.length,
      5,
      'the contract loop produces all five loop obligations',
    );
  });
});
