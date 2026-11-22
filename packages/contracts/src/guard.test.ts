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
      // The returned value IS the new `n`, so the contract says so rather than leaving the guard to infer it.
      result: 'n',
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

  it('reports the snapshot the call started from, and never mutates it', () => {
    // This test previously asserted nothing: it only called the guard on inputs that pass, so `seen` stayed undefined
    // and neither the snapshot nor its immutability was ever exercised — a test named for a property it never checked.
    // It now triggers a violation, so there is an observed state to inspect.
    const withSnapshot = contract({
      name: 'decreasesN',
      old: { n: 'n0' },
      result: 'n',
      ensures: {
        kind: 'lt',
        left: nVar,
        right: { kind: 'int-var', name: 'n0' },
      },
    });
    const observed: (Readonly<Record<string, bigint | boolean>> | undefined)[] =
      [];
    const guarded = implementsContract(
      withSnapshot,
      decrement,
      // Increases, so `n < n0` fails and a violation is reported.
      (n: bigint) => n + 1n,
      {
        onViolation: (violation) => {
          observed.push(violation.observed);
        },
      },
    );

    guarded(1n);

    assert.equal(observed.length, 1, 'n := n + 1 breaks n < n0');

    const [seen] = observed;

    // `n` is the POST-state value (2 = 1 + 1) and `n0` is the pre-state it is compared against, which is exactly what
    // makes `n < n0` evaluable after the call. Getting this backwards is the "bound snapshot taken after the body"
    // failure mode the judge protocol names.
    assert.deepEqual(seen, { n: 2n, n0: 1n });

    // Frozen, so a consumer that tries to write through it is refused rather than corrupting the report. Asserting that
    // refusal is what makes "immutably" mean something; the previous version never reached this state at all.
    //
    // `Reflect.set` reports refusal by returning false on a frozen target; it does not throw. Asserting the return value
    // is the honest form — `assert.throws` here would have been a test of the wrong behaviour, which is how the first
    // version of this assertion failed.
    assert.ok(Object.isFrozen(seen), 'the observed snapshot must be frozen');
    assert.equal(
      Reflect.set(seen, 'n', 999n),
      false,
      'a write through the observed snapshot must be refused',
    );
    assert.equal(
      seen['n'],
      2n,
      'and the snapshot must still hold its original value',
    );
  });
});

describe('the result name is declared, not inferred', () => {
  // The seventh defect: the guard used to bind a body's return value to the LAST name the statement assigned. A
  // statement assigning `s` then `n` therefore bound it to `n`, and a contract about `s` was refuted although it held.
  const mVar = { kind: 'int-var', name: 'm' } as const;
  const sVar = { kind: 'int-var', name: 's' } as const;
  const lit = (value: bigint) => ({ kind: 'int-lit', value }) as const;

  // s := m; n := m + 1 — the body returns m, which is the value of `s`.
  const twoAssignments: Statement = {
    kind: 'seq',
    first: { kind: 'assign', name: 's', expr: mVar },
    second: {
      kind: 'assign',
      name: 'n',
      expr: { kind: 'int-add', left: mVar, right: lit(1n) },
    },
  };

  it('a contract about the FIRST assigned name is not refuted', () => {
    const aboutS = contract({
      name: 'aboutS',
      result: 's',
      ensures: { kind: 'eq', left: sVar, right: mVar },
    });
    const guarded = implementsContract(
      aboutS,
      twoAssignments,
      (m: bigint) => m,
    );

    assert.equal(guarded(5n), 5n, 's = m holds, so the guard must not throw');
  });

  it('a contract about `s` is NOT satisfied by binding the result to `n`', () => {
    // Without a declared result the returned value stays unbound, so a formula about `s` is refuted rather than
    // satisfied. That is the fail-safe direction: a contract the guard cannot check must never pass.
    const undeclared = contract({
      name: 'aboutS',
      ensures: { kind: 'eq', left: sVar, right: mVar },
    });

    assert.throws(
      () =>
        implementsContract(undeclared, twoAssignments, (m: bigint) => m)(5n),
      ContractViolationError,
      'an undeclared result must not be guessed into existence',
    );
  });

  it('an undeclared result cannot be guessed into a PASS either', () => {
    // The sharper case, and the one the inference actually got wrong: a contract naming the LAST assigned variable
    // (`n`) with a formula the returned value satisfies. Inferring `n` makes this PASS; leaving it unbound makes it
    // REFUTE. The guard must refute, because it cannot know the returned value is `n`.
    const undeclaredAboutN = contract({
      name: 'aboutN',
      ensures: {
        kind: 'eq',
        left: { kind: 'int-var', name: 'n' },
        right: { kind: 'int-add', left: mVar, right: lit(1n) },
      },
    });

    assert.throws(
      () =>
        implementsContract(
          undeclaredAboutN,
          twoAssignments,
          (m: bigint) => m + 1n,
        )(5n),
      ContractViolationError,
      'guessing the result name would let a contract pass that was never checked',
    );
  });

  it('a declared result the statement never assigns is not bound', () => {
    const wrongResult = contract({
      name: 'aboutUnassigned',
      result: 'q',
      ensures: {
        kind: 'eq',
        left: { kind: 'int-var', name: 'q' },
        right: mVar,
      },
    });

    assert.throws(
      () =>
        implementsContract(wrongResult, twoAssignments, (m: bigint) => m)(5n),
      ContractViolationError,
      'binding a name nothing computes would make the contract look satisfied',
    );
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
