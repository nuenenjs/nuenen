import { parentPort, workerData } from 'node:worker_threads';
import type { CheckResult } from '../../calculus/src/index.ts';
import { asWorkerRequest, execute } from './threaded.ts';

// The child's whole program: read plain data, resolve the work by NAME against the registry, answer with plain data.
// Nothing here receives a function, because nothing here could: structured cloning refuses one.
//
// `workerData` is typed `any`, so it is narrowed by `asWorkerRequest` rather than asserted: a child that cannot read
// its own request should say so instead of proceeding with a value nothing checked.
const results: readonly CheckResult[] = execute(asWorkerRequest(workerData));

parentPort?.postMessage(results);
