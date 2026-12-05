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
      worker.once('error', reject);
      worker.once('exit', (code) => {
        reject(
          new Error(
            `a Worker exited with code ${String(code)} before answering`,
          ),
        );
      });
      worker.postMessage(request);
    });
  } finally {
    await worker.terminate();
  }
}
