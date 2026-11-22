import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Predicate } from '../../calculus/src/index.ts';
import {
  freeVariables,
  substIntPredicate,
  weakestPrecondition,
} from '../../calculus/src/index.ts';
import { decide, evaluate } from '../src/index.ts';

// Regressions for four soundness defects an independent review found. Each one made the tool PROVE something false,
// which is worse than refusing: a refusal is a known blind spot, a false proof is a decision a maintainer acts on.

const xVar = { kind: 'int-var', name: 'x' } as const;
const yVar = { kind: 'int-var', name: 'y' } as const;
const iVar = { kind: 'int-var', name: 'i' } as const;
const lit = (value: bigint) => ({ kind: 'int-lit', value }) as const;

describe('capture under a shadowing binder', () => {
  // wp(y := i, forall i. i <= y) is `forall i'. i' <= i`. Previously the binder captured the substituted `i`,
  // producing `forall i. i <= i`, which is true for every `i` and was then reported proved by rule.
  const post: Predicate = {
    kind: 'forall',
    binders: [{ name: 'i', sort: 'Int' }],
    body: { kind: 'le', left: iVar, right: yVar },
  };

  it('renames the binder so the substituted variable stays free', () => {
    const wp = weakestPrecondition(
      { kind: 'assign', name: 'y', expr: iVar },
      post,
      { math: 'Int' },
    );
    const bound =
      wp.kind === 'forall' ? wp.binders.map((binder) => binder.name) : [];

    assert.notDeepEqual(
      bound,
      ['i'],
      'the binder must not keep the name of the substituted free variable',
    );
    assert.ok(
      freeVariables(wp).has('i'),
      'the substituted i must remain free, otherwise its meaning was captured',
    );
  });

  it('does not rename when nothing would be captured', () => {
    const safe: Predicate = {
      kind: 'forall',
      binders: [{ name: 'j', sort: 'Int' }],
      body: { kind: 'le', left: { kind: 'int-var', name: 'j' }, right: yVar },
    };
    const wp = weakestPrecondition(
      { kind: 'assign', name: 'y', expr: xVar },
      safe,
      { math: 'Int' },
    );

    assert.deepEqual(
      wp.kind === 'forall' ? wp.binders.map((binder) => binder.name) : [],
      ['j'],
      'a binder that captures nothing must be left exactly as written',
    );
  });

  it('a direct substitution into a quantified predicate is not captured either', () => {
    const substituted = substIntPredicate(post, 'y', iVar);

    assert.ok(
      freeVariables(substituted).has('i'),
      'substIntPredicate is the path wp uses, so it must be capture-safe too',
    );
  });
});

describe('a boolean variable cannot be enumerated as an integer', () => {
  it('refuses a domain for a boolean, instead of coercing every state to false', () => {
    // `not b` is false at b = true. The enumerator walked bigints and evalBool coerced them, so every visited state
    // gave `not false` = true and the verdict was `proved`.
    const verdict = decide(
      { kind: 'not', expr: { kind: 'bool-var', name: 'b' } },
      {
        domain: { b: { min: 0n, max: 1n } },
      },
    );

    assert.equal(verdict.kind, 'refusal');
    assert.equal(verdict.code, 'unknownVariable');
  });

  it('decides the same formula honestly by sampling', () => {
    const verdict = decide(
      { kind: 'not', expr: { kind: 'bool-var', name: 'b' } },
      {
        samples: 50,
        seed: 3,
      },
    );

    assert.equal(
      verdict.kind,
      'refuted',
      'not b is false at b = true, so sampling must refute it',
    );
  });
});

describe('an empty domain proves nothing', () => {
  it('refuses an inverted range instead of enumerating zero states', () => {
    const verdict = decide(
      { kind: 'lt', left: xVar, right: lit(0n) },
      { domain: { x: { min: 5n, max: 1n } } },
    );

    assert.equal(
      verdict.kind,
      'refusal',
      'an empty range is a modelling error, not a proof',
    );
  });

  it('still refutes over a non-empty range', () => {
    const verdict = decide(
      { kind: 'lt', left: xVar, right: lit(0n) },
      { domain: { x: { min: 0n, max: 0n } } },
    );

    assert.equal(verdict.kind, 'refuted');
  });
});

describe('a quantifier is never reported as a rule proof', () => {
  it('refuses an undeclared binder set rather than inventing {-1, 0, 1}', () => {
    // Previously this enumerated a hidden domain and reported proved by rule, while i = 3 refutes it over the integers.
    const verdict = decide({
      kind: 'forall',
      binders: [{ name: 'i', sort: 'Int' }],
      body: { kind: 'le', left: iVar, right: lit(2n) },
    });

    assert.equal(verdict.kind, 'refusal');
    assert.equal(verdict.code, 'unboundedQuantifier');
  });
});

describe('a sampled boolean variable is a boolean', () => {
  it('draws booleans, not bigints that coerce to false forever', () => {
    const verdict = decide(
      { kind: 'bool-var', name: 'b' },
      { samples: 10, seed: 1 },
    );

    // `b` is refutable at b = false, so a correct sampler finds that witness and reports a boolean.
    assert.equal(verdict.kind, 'refuted');
    assert.equal(
      typeof verdict.counterexample.state['b'],
      'boolean',
      'a boolean variable must be witnessed with a boolean',
    );
  });

  it('a formula true at both assignments samples as no counterexample', () => {
    const verdict = decide(
      {
        kind: 'or',
        left: { kind: 'bool-var', name: 'b' },
        right: { kind: 'not', expr: { kind: 'bool-var', name: 'b' } },
      },
      { samples: 50, seed: 7 },
    );

    assert.equal(
      verdict.kind,
      'noCounterexample',
      'a tautology over both booleans must never be refuted by sampling',
    );
  });

  it('evaluate agrees that a boolean variable reads as a boolean', () => {
    assert.equal(evaluate({ kind: 'bool-var', name: 'b' }, { b: true }), true);
    assert.equal(
      evaluate({ kind: 'bool-var', name: 'b' }, { b: false }),
      false,
    );
  });
});
