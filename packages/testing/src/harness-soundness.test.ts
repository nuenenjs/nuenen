import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Predicate, Statement } from '../../calculus/src/index.ts';
import { contract } from '../../contracts/src/index.ts';
import { harness } from '../src/index.ts';

// Four defects an independent review of the finished branch found, each of which made the harness certify a contract
// that its statement violates. Every one was reproduced before being fixed, and none was visible through the existing
// tests because those all used the identity statement `n := n`.

const nVar = { kind: 'int-var', name: 'n' } as const;
const mVar = { kind: 'int-var', name: 'm' } as const;
const bVar = { kind: 'bool-var', name: 'b' } as const;
const lit = (value: bigint) => ({ kind: 'int-lit', value }) as const;

describe('the harness applies the statement, not just the contract', () => {
  it('refutes an ensures the statement breaks', () => {
    // requires 0 <= n, ensures 0 <= n, statement n := n - 1. At n = 0 the call returns -1, which breaks `ensures`.
    // The harness used to evaluate `ensures` at the INPUT state, so it reported proved.
    const decrement: Statement = {
      kind: 'assign',
      name: 'n',
      expr: { kind: 'int-sub', left: nVar, right: lit(1n) },
    };
    const result = harness(
      contract({
        name: 'decrement',
        requires: { kind: 'le', left: lit(0n), right: nVar },
        ensures: { kind: 'le', left: lit(0n), right: nVar },
        domain: { n: { min: 0n, max: 3n } },
      }),
      decrement,
    );

    assert.equal(
      result.verdict.kind,
      'refuted',
      'n := n - 1 breaks 0 <= n at n = 0',
    );
    assert.deepEqual(result.violations[0], { n: 0n });
  });

  it('proves the same contract when the statement preserves it', () => {
    const identity: Statement = { kind: 'assign', name: 'n', expr: nVar };
    const result = harness(
      contract({
        name: 'identity',
        requires: { kind: 'le', left: lit(0n), right: nVar },
        ensures: { kind: 'le', left: lit(0n), right: nVar },
        domain: { n: { min: 0n, max: 3n } },
      }),
      identity,
    );

    assert.equal(
      result.verdict.kind,
      'proved',
      'the control case must still pass',
    );
  });

  it('a failed requires is not a violation, because the contract says nothing about that state', () => {
    // requires n > 0 and ensures n > 0 over a domain that includes 0. A caller breaking a precondition is not a broken
    // contract, so counting it would report a correct program red.
    const result = harness(
      contract({
        name: 'positive',
        requires: { kind: 'lt', left: lit(0n), right: nVar },
        ensures: { kind: 'lt', left: lit(0n), right: nVar },
        domain: { n: { min: 0n, max: 3n } },
      }),
      { kind: 'assign', name: 'n', expr: nVar },
    );

    assert.equal(
      result.verdict.kind,
      'proved',
      'n = 0 is outside the contract, not a violation of it',
    );
  });
});

describe('the harness samples a boolean as a boolean', () => {
  it('refutes `not b`, which is false at b = true', () => {
    // `decide` had this fixed and the harness reintroduced it: a bigint drawn for `b` coerces to `false` in evalBool,
    // so `not b` was true at every sampled state and the run reported noCounterexample.
    const result = harness(
      contract({ name: 'notB', ensures: { kind: 'not', expr: bVar } }),
      { kind: 'assign', name: 'n', expr: nVar },
      { samples: 500, seed: 1 },
    );

    assert.equal(result.verdict.kind, 'refuted');
    assert.equal(
      result.violations[0]?.['b'],
      true,
      'the witness must be a boolean',
    );
  });
});

describe('a variable nothing varies cannot be proved', () => {
  it('refuses a condition variable with no domain entry', () => {
    // `m` is outside the domain, so it read as 0 and `m <= 0` was proved from states that never set it. `decide`
    // refuses this; the harness had no such refusal.
    const result = harness(
      contract({
        name: 'offDomain',
        ensures: { kind: 'le', left: mVar, right: lit(0n) },
        domain: { n: { min: 0n, max: 3n } },
      }),
      { kind: 'assign', name: 'n', expr: nVar },
    );

    assert.equal(result.verdict.kind, 'refusal');
    assert.equal(result.verdict.code, 'unknownVariable');
  });
});

describe('substitution does not descend under a binder that shadows it', () => {
  it('leaves a quantified formula unchanged when its binder is the assigned name', async () => {
    const { weakestPrecondition } = await import('../../calculus/src/index.ts');
    const quantified: Predicate = {
      kind: 'forall',
      binders: [{ name: 'i', sort: 'Int' }],
      body: {
        kind: 'le',
        left: { kind: 'int-var', name: 'i' },
        right: lit(0n),
      },
    };
    const result = weakestPrecondition(
      { kind: 'assign', name: 'i', expr: lit(5n) },
      quantified,
      { math: 'Int' },
    );

    // The `i` inside is BOUND, so assigning `i` cannot affect it: the formula is unchanged. The defect produced
    // `forall i. 5 <= 0`.
    assert.deepEqual(result, quantified);
  });
});
