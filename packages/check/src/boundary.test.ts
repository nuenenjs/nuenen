import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

/**
 * The boundary, proved rather than assumed: a chunk carrying a FUNCTION cannot cross a worker boundary, because
 * structured cloning refuses a closure. That is why {@link WorkChunk} carries a work NAME and plain data instead.
 *
 * This test exists because the failure it prevents is invisible: an AST that quietly gained a closure would break every
 * threaded path at once while the sequential path kept passing, so CI would stay green while the parallel build was dead.
 */
describe('what can cross a worker boundary', () => {
  it('carries the plain data a chunk is made of', () => {
    // `structuredClone` is the same algorithm both runtimes use for `postMessage`, so this is the real check.
    const obligation = {
      id: 'x',
      origin: { kind: 'loop-invariant-init' },
      formula: {
        kind: 'eq',
        left: { kind: 'int-var', name: 'n' },
        right: { kind: 'int-lit', value: 9007199254740993n },
      },
    };
    const cloned = structuredClone(obligation);

    assert.deepEqual(cloned, obligation);
    assert.equal(
      cloned.formula.right.value,
      9007199254740993n,
      'a bigint survives exactly, including one beyond the safe integer range',
    );
  });

  it('refuses a closure, which is why a chunk carries a name', () => {
    assert.throws(
      () => structuredClone({ work: () => undefined }),
      (error: unknown) =>
        error instanceof Error &&
        /could not be cloned|DataCloneError/iu.test(error.message),
      'a function must be refused, not silently dropped',
    );
  });

  it('loses a class prototype, which is why verdicts are plain data', () => {
    class Verdict {
      public readonly kind = 'proved';

      public get by(): string {
        return 'rule';
      }
    }

    const cloned = structuredClone(new Verdict());

    assert.equal(
      Reflect.get(cloned, 'by'),
      undefined,
      'a getter does not survive the boundary',
    );
    assert.equal(
      Reflect.get(cloned, 'kind'),
      'proved',
      'but a plain field does',
    );
  });
});
