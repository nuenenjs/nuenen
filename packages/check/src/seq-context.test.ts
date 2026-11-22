import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Predicate, Statement } from '../../calculus/src/index.ts';
import { obligations } from '../../calculus/src/index.ts';
import { allProved, check } from '../src/index.ts';

// Regressions for the sixth soundness defect: `obligations` checked a loop against the PROGRAM's pre-state rather
// than the state the loop is reached in. That made a correct setup-and-loop program fail and a wrong one pass, and
// because both got identical verdicts, the error was invisible to every test that only used a bare loop.

const xVar = { kind: 'int-var', name: 'x' } as const;
const lit = (value: bigint) => ({ kind: 'int-lit', value }) as const;

const setupThenLoop = (setup: bigint): Statement => ({
  kind: 'seq',
  first: { kind: 'assign', name: 'x', expr: lit(setup) },
  second: {
    kind: 'do',
    branches: [
      {
        guard: { kind: 'lt', left: xVar, right: lit(2n) },
        body: { kind: 'skip' },
      },
    ],
    invariant: { kind: 'eq', left: xVar, right: lit(setup) },
    bound: lit(0n),
  },
});

const requires: Predicate = { kind: 'le', left: lit(0n), right: xVar };
const domain = { x: { min: 0n, max: 3n } };

describe('a loop reached through a setup is checked at its entry state', () => {
  it('a correct setup-and-loop program discharges every obligation', () => {
    // x := 2; do x < 2 -> skip od   with invariant x = 2 and post x = 2.
    // The loop is never entered and the program really does end with x = 2.
    const results = check(
      obligations(
        setupThenLoop(2n),
        { kind: 'eq', left: xVar, right: lit(2n) },
        'total',
        requires,
      ),
      { domain },
    );

    assert.ok(
      allProved(results),
      'a program that establishes its own invariant must not have init refuted',
    );
  });

  it('a wrong program is refuted, and is not confused with the correct one', () => {
    // x := 1; do x < 2 -> skip od   with invariant x = 999 and post x = 999. The program ends with x = 1.
    const wrong = check(
      obligations(
        setupThenLoop(1n),
        { kind: 'eq', left: xVar, right: lit(999n) },
        'total',
        requires,
      ),
      { domain },
    );
    const right = check(
      obligations(
        setupThenLoop(2n),
        { kind: 'eq', left: xVar, right: lit(2n) },
        'total',
        requires,
      ),
      { domain },
    );

    assert.equal(
      allProved(wrong),
      false,
      'a wrong postcondition must not be proved',
    );
    assert.equal(allProved(right), true);
    assert.notDeepEqual(
      wrong.map((result) => result.verdict.kind),
      right.map((result) => result.verdict.kind),
      'before the fix these two programs produced identical verdicts, which is what hid the defect',
    );
  });

  it('refuses a loop whose entry state a preceding loop leaves uncomputed', () => {
    // A loop after a loop: this package computes no transformer through a repetition, so there is nothing honest to
    // check the second one against. The gap is reported, never proved.
    const loopAfterLoop: Statement = {
      kind: 'seq',
      first: {
        kind: 'do',
        branches: [
          { guard: { kind: 'bool-lit', value: false }, body: { kind: 'skip' } },
        ],
        invariant: { kind: 'bool-lit', value: true },
        bound: lit(0n),
      },
      second: {
        kind: 'do',
        branches: [
          { guard: { kind: 'bool-lit', value: false }, body: { kind: 'skip' } },
        ],
        invariant: { kind: 'bool-lit', value: true },
        bound: lit(0n),
      },
    };
    const results = check(
      obligations(
        loopAfterLoop,
        { kind: 'bool-lit', value: true },
        'total',
        requires,
      ),
      { domain },
    );
    const entry = results.find(
      (result) => result.obligation.origin.kind === 'loop-entry-uncomputed',
    );

    assert.ok(
      entry !== undefined,
      'the uncomputed entry must appear in the report',
    );
    assert.equal(
      entry.verdict.kind,
      'refusal',
      'it must be refused rather than proved',
    );
    assert.equal(allProved(results), false);
  });
});
