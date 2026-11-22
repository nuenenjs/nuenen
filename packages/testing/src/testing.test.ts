import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Predicate, Statement } from '../../calculus/src/index.ts';
import { contract } from '../../contracts/src/index.ts';
import { generateTest, harness } from '../src/index.ts';

const nVar = { kind: 'int-var', name: 'n' } as const;
const lit = (value: bigint) => ({ kind: 'int-lit', value }) as const;

// `n := n`, so the harness checks the contract's own formulas without the statement getting in the way.
const identity: Statement = { kind: 'assign', name: 'n', expr: nVar };

// The design's measured case: `n >= 0` requires, `n != 1000` ensures. Exactly one state in 0..2000 breaks it.
const oneViolation = contract({
  name: 'neverOneThousand',
  requires: { kind: 'le', left: lit(0n), right: nVar },
  ensures: { kind: 'not', expr: { kind: 'eq', left: nVar, right: lit(1000n) } },
  domain: { n: { min: 0n, max: 2000n } },
});

describe('the bridge between a predicate and a generator is a declared domain', () => {
  it('enumeration finds the one violation sampling misses', () => {
    const enumerated = harness(oneViolation, identity, {});

    assert.equal(
      enumerated.verdict.kind,
      'refuted',
      'n = 1000 is inside 0..2000, so enumeration must find it',
    );
    assert.equal(
      enumerated.checked,
      2001,
      'every state of the declared domain was visited',
    );
    assert.equal(
      enumerated.violations.length,
      1,
      'exactly one state breaks the contract',
    );
    assert.equal(enumerated.violations[0]?.['n'], 1000n);
  });

  it('without a domain the same contract samples, and never claims a proof', () => {
    // The same contract WITHOUT a `domain` key, so the harness has no domain to enumerate and must sample.
    const sampled = harness(
      {
        name: 'neverOneThousand',
        requires: { kind: 'le', left: lit(0n), right: nVar },
        ensures: {
          kind: 'not',
          expr: { kind: 'eq', left: nVar, right: lit(1000n) },
        },
      },
      identity,
      { samples: 200, seed: 7 },
    );

    assert.notEqual(
      sampled.verdict.kind,
      'proved',
      'sampling can never establish a proof',
    );
    assert.equal(sampled.checked, 200, 'every draw was checked');
  });

  it('without a domain, a contract that sampling cannot violate reports noCounterexample', () => {
    // A tautology holds at every draw, so the honest answer is `noCounterexample` with the budget recorded.
    const sampled = harness(
      { name: 'always', ensures: { kind: 'bool-lit', value: true } },
      identity,
      { samples: 25, seed: 3 },
    );

    assert.equal(sampled.verdict.kind, 'noCounterexample');
    assert.equal(sampled.checked, 25);
  });

  it('a contract violated everywhere is refuted by sampling too', () => {
    const alwaysFalse: Predicate = { kind: 'bool-lit', value: false };
    const sampled = harness(
      { name: 'impossible', ensures: alwaysFalse },
      identity,
      { samples: 10, seed: 1 },
    );

    assert.equal(
      sampled.verdict.kind,
      'refuted',
      'sampling must report a real violation, not collect it as a miss',
    );
  });
});

describe('a generated test records its own basis', () => {
  it('says proved when the contract declares a domain', () => {
    const generated = generateTest(
      { ...oneViolation, ensures: { kind: 'bool-lit', value: true } },
      identity,
      {
        importFrom: './contract.ts',
        exportName: 'theContract',
        statementFrom: './statement.ts',
        harnessFrom: './harness-entry.ts',
      },
    );

    assert.equal(generated.basis.kind, 'proved');
    assert.match(generated.source, /Basis: proved by enumeration/);
    assert.doesNotMatch(generated.source, /NOT a proof/);
  });

  it('says noCounterexample, and names the seed, when it only sampled', () => {
    const generated = generateTest(
      { ensures: { kind: 'bool-lit', value: true } },
      identity,
      {
        importFrom: './contract.ts',
        exportName: 'theContract',
        statementFrom: './statement.ts',
        harnessFrom: './harness-entry.ts',
        samples: 50,
        seed: 9,
      },
    );

    assert.equal(generated.basis.kind, 'noCounterexample');
    assert.match(generated.source, /NOT a proof/);
    assert.match(generated.source, /seed 9/);
    assert.match(generated.source, /samples: 50/);
  });

  it('cannot claim a proof when it sampled, and says so in the header', () => {
    const generated = generateTest(
      { ensures: { kind: 'bool-lit', value: true } },
      identity,
      {
        importFrom: './contract.ts',
        exportName: 'theContract',
        statementFrom: './statement.ts',
        harnessFrom: './harness-entry.ts',
        seed: 3,
      },
    );

    // Three things together, and all three matter: the basis is not a proof, the header disclaims it, and the file
    // does not assert a proof of its own.
    assert.equal(generated.basis.kind, 'noCounterexample');
    assert.match(generated.source, /NOT a proof/);
    assert.doesNotMatch(generated.source, /proved/);
  });

  it('regenerating from the same seed is byte-identical', () => {
    const options = {
      importFrom: './contract.ts',
      exportName: 'theContract',
      statementFrom: './statement.ts',
      harnessFrom: './harness-entry.ts',
      samples: 25,
      seed: 11,
    } as const;
    const first = generateTest(
      { ensures: { kind: 'bool-lit', value: true } },
      identity,
      options,
    );
    const second = generateTest(
      { ensures: { kind: 'bool-lit', value: true } },
      identity,
      options,
    );

    assert.equal(
      first.source,
      second.source,
      'the same seed must produce the same file',
    );
  });

  it('renders a violation without stringifying a bigint, which would throw at run time', () => {
    const generated = generateTest(oneViolation, identity, {
      importFrom: './contract.ts',
      exportName: 'theContract',
      statementFrom: './statement.ts',
      harnessFrom: './harness-entry.ts',
    });

    assert.equal(generated.basis.kind, 'refuted');
    assert.doesNotMatch(
      generated.source,
      /JSON\.stringify\(result\.violations/,
    );
    assert.match(
      generated.source,
      /renderViolation/,
      'the generated file carries its own renderer',
    );
  });
});
