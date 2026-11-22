import type { CheckResult } from '../../calculus/src/index.ts';
import type { DecideOptions } from './decide.ts';
import type { Executor, WorkChunk } from './executor.ts';
import { sequential, WORK } from './executor.ts';

/**
 * A worker's request and reply, as plain data. Everything crossing the boundary is structured-cloneable: a `bigint`
 * survives, an `Obligation` survives because it is plain data, and a function would not survive at all.
 */
export interface WorkerRequest {
  readonly chunks: readonly WorkChunk[];
  readonly options: DecideOptions;
}

/**
 * Narrow `workerData`, which is typed `any`, without an assertion. A child that cannot read its own request should say
 * so rather than proceed with a value it never checked.
 */
export function asWorkerRequest(value: unknown): WorkerRequest {
  if (typeof value !== 'object' || value === null) {
    throw new TypeError('a worker request must be an object');
  }

  const candidate: unknown = Reflect.get(value, 'chunks');
  const chunks: undefined | readonly WorkChunk[] =
    Array.isArray(candidate) && candidate.every(isWorkChunk)
      ? candidate
      : undefined;

  if (chunks === undefined) {
    throw new TypeError('a worker request must carry a chunk list');
  }

  const options: unknown = Reflect.get(value, 'options');

  return {
    chunks,
    options: typeof options === 'object' && options !== null ? options : {},
  };
}

function isWorkChunk(value: unknown): value is WorkChunk {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof Reflect.get(value, 'work') === 'string' &&
    typeof Reflect.get(value, 'obligation') === 'object'
  );
}

/**
 * Runs chunks across `node:worker_threads`.
 *
 * The property that matters is that this is INDISTINGUISHABLE from {@link sequential}: same verdicts, same order, same
 * counterexample. A threaded checker that reported a different witness depending on which worker finished first would be
 * unreproducible, and reproducibility is the entire point of a verification tool.
 *
 * A rejected chunk must still let the process exit. A worker left alive after its work failed keeps the event loop open
 * and the run hangs, which is a failure mode this file had before the `finally` below.
 */
export function threaded(workers: number): Promise<Executor> {
  // A promise-returning function rather than `async`: it has nothing to await, and an `async` function with no `await`
  // is a lint error here rather than a harmless style choice. The per-chunk work below is where the awaiting happens.
  return Promise.resolve({
    name: `threaded:${String(workers)}`,
    async run(chunks, options) {
      if (chunks.length === 0) {
        return [];
      }

      // Zero workers would mean "do the work in no thread", which returns an empty list — and `allProved([])` is
      // `true`, so a request for no parallelism would report success. Running it sequentially keeps the guarantee this
      // executor exists to provide: it is INDISTINGUISHABLE from the sequential one.
      if (workers <= 0) {
        return sequential.run(chunks, options);
      }

      const size = Math.max(1, Math.ceil(chunks.length / workers));
      const groups: WorkChunk[][] = [];

      for (let start = 0; start < chunks.length; start += size) {
        groups.push(chunks.slice(start, start + size));
      }

      const results = await Promise.all(
        groups.map((group) => runGroup(group, options)),
      );

      return results.flat();
    },
  });
}

async function runGroup(
  chunks: readonly WorkChunk[],
  options: DecideOptions,
): Promise<readonly CheckResult[]> {
  if (chunks.length === 0) {
    return [];
  }

  // Imported lazily so a browser build that never uses the threaded path does not pull `node:worker_threads` in.
  const { Worker } = await import('node:worker_threads');
  const worker = new Worker(new URL('./worker.ts', import.meta.url), {
    workerData: { chunks, options } satisfies WorkerRequest,
  });

  try {
    return await new Promise<readonly CheckResult[]>((resolve, reject) => {
      worker.once('message', (message: readonly CheckResult[]) => {
        resolve(message);
      });
      worker.once('error', reject);
      worker.once('exit', (code) => {
        if (code !== 0) {
          reject(new Error(`a worker exited with code ${String(code)}`));
        }
      });
    });
  } finally {
    // The worker MUST be terminated on every path, including a rejection: an abandoned worker keeps the event loop
    // alive and the process never exits.
    await worker.terminate();
  }
}

/** What a worker does with a request. Exported so the sequential path can prove it agrees. */
export function execute(request: WorkerRequest): readonly CheckResult[] {
  return request.chunks.map((chunk) =>
    WORK[chunk.work](chunk.obligation, request.options),
  );
}
