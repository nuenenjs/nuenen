import { answerFirstEvent, answerFirstPortMessage } from './answer.ts';

// The script src/worker-channel.ts starts as a Worker; src/answer.ts holds what it does.
if ('WorkerGlobalScope' in globalThis) {
  answerFirstEvent(globalThis);
} else {
  const { parentPort } = await import('node:worker_threads');

  if (parentPort !== null) {
    answerFirstPortMessage(parentPort);
  }
}
