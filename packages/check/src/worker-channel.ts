import type { WorkerRequest } from './transfer.ts';

// The one place that picks the Worker kind: a Web Worker where the runtime offers one (browsers), else a
// node:worker_threads Worker (Node.js). Each Worker answers one request and is ended.
export function answerFromWorker(request: WorkerRequest): Promise<unknown> {
  // Not just 'Worker' in globalThis: loading z3-solver in Node.js puts a global Worker there that is not a Web Worker.
  return 'Worker' in globalThis && 'addEventListener' in Worker.prototype
    ? answerFromWebWorker(request)
    : answerFromNodeWorker(request);
}

async function answerFromWebWorker(request: WorkerRequest): Promise<unknown> {
  const worker = new Worker(new URL('./worker.ts', import.meta.url), {
    type: 'module',
  });

  try {
    return await new Promise<unknown>((resolve, reject) => {
      worker.addEventListener('message', (event) => {
        resolve(event.data);
      });
      worker.addEventListener('error', (event) => {
        reject(new Error(`a Worker failed: ${event.message}`));
      });
      worker.addEventListener('messageerror', () => {
        reject(new Error('a Worker answered with a message it could not send'));
      });
      worker.postMessage(request);
    });
  } finally {
    worker.terminate();
  }
}

async function answerFromNodeWorker(request: WorkerRequest): Promise<unknown> {
  const { Worker: NodeWorker } = await import('node:worker_threads');
  const worker = new NodeWorker(new URL('./worker.ts', import.meta.url));

  try {
    return await new Promise<unknown>((resolve, reject) => {
      worker.once('message', (message: unknown) => {
        resolve(message);
      });
      // Stryker disable next-line StringLiteral,CallExpression: only a Worker that crashes fires it, and answer() catches every error a request can cause
      worker.once('error', reject);
      // Stryker disable next-line StringLiteral,BlockStatement,CallExpression: only a Worker that stops before answering fires it, and answer() always answers
      worker.once('exit', (code) => {
        // Stryker disable next-line CallExpression: only a Worker that stops before answering gets here
        reject(
          new Error(
            // Stryker disable next-line StringLiteral: only a Worker that stops before answering gets here
            `a Worker exited with code ${String(code)} before answering`,
          ),
        );
      });
      worker.postMessage(request);
    });
  } finally /* Stryker disable next-line BlockStatement: ending the Worker frees its thread, and no result a caller sees depends on it */ {
    await worker.terminate();
  }
}
