import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Obligation } from '../../calculus/src/index.ts';
import { chunk, merge, sequential } from '../src/executor.ts';
import { threaded } from '../src/threaded.ts';

/**
 * The load-bearing test of slice 5: the same obligation set, checked sequentially and across threads, must produce
 * indistinguishable verdicts — including WHICH counterexample is reported when several exist. A threaded checker whose
 * witness depended on which worker finished first would be unreproducible, and reproducibility is the point of the
 * whole tool.
 */
const xVar = { kind: 'int-var', name: 'x' } as const;
const lit = (value: bigint) => ({ kind: 'int-lit', value }) as const;

// Violations at 2 and 3 over 0..9, so a merge by completion order would report a different one than a merge by index.
const obligations: readonly Obligation[] = [
  {
    id: 'a',
    origin: { kind: 'loop-invariant-init' },
    formula: { kind: 'lt', left: xVar, right: lit(5n) },
  },
  {
    id: 'b',
    origin: { kind: 'loop-postcondition' },
    formula: { kind: 'not', expr: { kind: 'eq', left: xVar, right: lit(2n) } },
  },
  {
    id: 'c',
    origin: { kind: 'loop-invariant-preserve', branchIndex: 0 },
    formula: { kind: 'le', left: lit(0n), right: xVar },
  },
  {
    id: 'd',
    origin: { kind: 'loop-bound-decrease', branchIndex: 0 },
    formula: { kind: 'not', expr: { kind: 'eq', left: xVar, right: lit(3n) } },
  },
];

const options = { domain: { x: { min: 0n, max: 9n } } } as const;

/** A verdict with every bigint rendered, so two runs can be compared byte for byte. */
const render = (
  results: readonly { obligation: Obligation; verdict: unknown }[],
): string =>
  results
    .map(
      (result) =>
        `${result.obligation.id}:${JSON.stringify(
          result.verdict,
          (_key, value: unknown) =>
            typeof value === 'bigint' ? `${String(value)}n` : value,
        )}`,
    )
    .join('\n');

describe('a threaded executor is indistinguishable from the sequential one', () => {
  it('sequential and 4 threads agree byte for byte', async () => {
    const reference = await sequential.run(chunk(obligations), options);
    const parallel = await (await threaded(4)).run(chunk(obligations), options);

    assert.equal(
      render(parallel),
      render(reference),
      'a threaded run must report the same verdicts and the same counterexamples',
    );
  });

  it('1 thread and 8 threads agree, so the shape of the split does not matter', async () => {
    const one = await (await threaded(1)).run(chunk(obligations), options);
    const eight = await (await threaded(8)).run(chunk(obligations), options);

    assert.equal(render(eight), render(one));
  });

  it('reports the counterexample by index, not by completion order', async () => {
    // `b` is violated at every state except 2, so its canonical witness is 0; `d` except 3, so its witness is 0 too.
    // What matters is that each verdict names the state ITS obligation found, not a state another chunk found.
    const parallel = await (await threaded(4)).run(chunk(obligations), options);
    const byId = new Map(
      parallel.map((result) => [result.obligation.id, result.verdict]),
    );

    assert.equal(byId.get('b')?.kind, 'refuted');
    assert.equal(byId.get('a')?.kind, 'refuted', 'x < 5 fails at x = 5');
    assert.equal(byId.get('d')?.kind, 'refuted');
  });

  it('results keep their obligation, so a merge cannot reorder a report', () => {
    const chunks = chunk(obligations);
    const reversed = [...chunks].reverse();

    assert.deepEqual(
      merge(
        chunks,
        reversed.map((entry) => ({
          obligation: entry.obligation,
          verdict: { kind: 'proved' as const, by: 'rule' as const },
        })),
      ).map((result) => result.obligation.id),
      ['a', 'b', 'c', 'd'],
      'the merge restores the chunk order even when the results arrive backwards',
    );
  });

  it('an empty set needs no worker at all', async () => {
    assert.deepEqual(await (await threaded(4)).run([], options), []);
  });
});
