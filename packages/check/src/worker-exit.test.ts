import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

/**
 * A rejected chunk must still terminate its worker.
 *
 * An abandoned `Worker` keeps the event loop alive, so the process hangs instead of exiting: measured, this file's
 * first version left the run stuck with a worker alive after its work failed. A test that only asserted the rejection
 * would pass while every real run that hit it became a stuck CI job, so this asserts the EXIT, with a timeout.
 */
describe('a failed chunk terminates its worker', () => {
  const directory = mkdtempSync(
    join(dirname(fileURLToPath(import.meta.url)), '.exit-'),
  );

  /**
   * Runs a probe and reports whether the PROCESS ended before the timeout. A non-zero exit is still an exit: what is
   * being proved is that no worker is left keeping the event loop alive, not that the run succeeded.
   */
  const runScript = (
    source: string,
  ): { readonly terminated: boolean; readonly stdout: string } => {
    // A `.mjs` file, not `.ts`: the probe is plain JavaScript and Node's type-stripper would reject the generated
    // text as malformed TypeScript before the worker ever started.
    const file = join(directory, `probe-${String(Date.now())}.mjs`);

    writeFileSync(file, source);

    try {
      const stdout = execFileSync(process.execPath, [file], {
        encoding: 'utf8',
        stdio: 'pipe',
        // The timeout is the assertion: a worker left alive hangs until this fires.
        timeout: 20_000,
      });

      return { terminated: true, stdout };
    } catch (error) {
      // `ETIMEDOUT` is the failure this test exists for. Any other rejection means the child RAN and exited, which is
      // what "terminated" means here.
      const timedOut =
        typeof error === 'object' &&
        error !== null &&
        Reflect.get(error, 'code') === 'ETIMEDOUT';
      const stdout =
        typeof error === 'object' && error !== null
          ? String(Reflect.get(error, 'stdout') ?? '')
          : '';

      return { terminated: !timedOut, stdout };
    }
  };

  it('terminates after a worker rejects its chunk', () => {
    const workerUrl = new URL('../src/worker.ts', import.meta.url).href;
    const result = runScript(`
import { Worker } from 'node:worker_threads';
// A file:// URL must be wrapped in new URL; a bare URL string is rejected as a worker path.
const worker = new Worker(new URL(${JSON.stringify(workerUrl)}), {
  workerData: { chunks: [{ work: 'noSuchWork', obligation: { id: 'x', origin: { kind: 'loop-invariant-init' }, formula: { kind: 'bool-lit', value: true } } }], options: {} },
});
worker.on('error', (error) => { console.log('worker error:', error.message); process.exitCode = 1; });
`);

    assert.ok(
      result.terminated,
      'the process must terminate even when a worker fails its work',
    );

    const plain = result.stdout.replaceAll(/\u001B\[[\d;]*m/gu, '');

    assert.match(plain, /not a function/, 'and it must report why');
  });

  it('exits normally when every chunk succeeds', () => {
    const workerUrl = new URL('../src/worker.ts', import.meta.url).href;
    const result = runScript(`
import { Worker } from 'node:worker_threads';
const worker = new Worker(new URL(${JSON.stringify(workerUrl)}), {
  workerData: {
    chunks: [{ work: 'decide', obligation: { id: 'x', origin: { kind: 'loop-invariant-init' }, formula: { kind: 'bool-lit', value: true } } }],
    options: {},
  },
});
worker.on('message', (results) => { console.log('results:', results.length); });
`);

    assert.ok(result.terminated);

    // Nx colourises the child's output, so the count arrives wrapped in ANSI escapes. Stripping them is what makes the
    // assertion about the worker rather than about the runner's colour setting — the same defect the generated-test
    // counter had, where a regex that matched nothing looked like a run that found nothing wrong.
    //
    // Asserted unconditionally. The guard this replaced skipped the check when stdout was empty, which made it vacuous
    // precisely when the worker had failed to say anything: measured, the child prints `results: 1` (11 bytes), so an
    // empty stdout is a defect to report, not a condition to tolerate.
    const plain = result.stdout.replaceAll(/\u001B\[[\d;]*m/gu, '');

    assert.match(plain, /results: 1/u);
  });

  // Cleaned up once the probes have run: the directory holds probe scripts, not tests, so leaving it would be debris
  // that the package's own `**/*.test.ts` glob ignores but a maintainer would still find.
  after(() => {
    rmSync(directory, { recursive: true, force: true });
  });
});
