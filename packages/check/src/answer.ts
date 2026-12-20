import { decideObligations } from './decide.ts';
import { requestFrom, type WorkerReply } from './transfer.ts';

// The Worker side of src/worker-channel.ts, kept apart from src/worker.ts so that it runs in a test's own thread too.

// Decides the positions a request names, loading smt itself if one of them needs the solver, and answers with the
// results or the reason it could not.
export async function answer(message: unknown): Promise<WorkerReply> {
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

export type WorkerScope = {
  readonly addEventListener: (
    type: 'message',
    listener: (event: MessageEvent) => void,
    options: AddEventListenerOptions,
  ) => void;
  readonly postMessage: (message: unknown) => void;
};

// A Web Worker's global scope: answers the first message only.
export function answerFirstEvent(scope: WorkerScope): void {
  scope.addEventListener(
    'message',
    (event) => {
      void answer(event.data).then((reply) => {
        scope.postMessage(reply);
      });
    },
    { once: true },
  );
}

export type WorkerPort = {
  readonly once: (
    event: 'message',
    listener: (message: unknown) => void,
  ) => unknown;
  readonly postMessage: (message: unknown) => void;
};

// A node:worker_threads Worker's parent port: answers the first message only.
export function answerFirstPortMessage(port: WorkerPort): void {
  port.once('message', (message) => {
    void answer(message).then((reply) => {
      port.postMessage(reply);
    });
  });
}
