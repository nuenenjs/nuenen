import { decideObligations } from './decide.ts';
import { requestFrom } from './transfer.ts';

// The Worker side of src/worker-channel.ts: decides the positions it is sent, loading smt itself if one of them
// needs the solver, and answers with the results or the reason it could not.
async function answer(message: unknown): Promise<unknown> {
  try {
    const { program, options, positions } = requestFrom(message);
    const chosen = new Set(positions);

    return {
      results: await decideObligations(program, options, (position) =>
        chosen.has(position),
      ),
    };
  } catch (error) {
    return { failure: error instanceof Error ? error.message : String(error) };
  }
}

if ('WorkerGlobalScope' in globalThis) {
  globalThis.addEventListener(
    'message',
    (event) => {
      void answer(event.data).then((reply) => {
        globalThis.postMessage(reply);
      });
    },
    { once: true },
  );
} else {
  const { parentPort } = await import('node:worker_threads');

  parentPort?.once('message', (message: unknown) => {
    void answer(message).then((reply) => {
      parentPort.postMessage(reply);
    });
  });
}
