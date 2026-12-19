import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  compose,
  equal,
  guard,
  integer,
  less,
  program,
  repetition,
  subtract,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it, vi } from 'vitest';
import {
  answer,
  answerFirstEvent,
  answerFirstPortMessage,
  type WorkerScope,
} from './answer.ts';
import { check } from './index.ts';

const i = variable('i');
const n = variable('n');

// A counting loop whose step adds zero: some obligations are proved over the domain and some refuted.
const offByOne = program({
  variables: { i: 'integer', n: 'integer' },
  precondition: atLeast(n, integer(0n)),
  body: compose(
    assign(['i'], [integer(0n)]),
    repetition([guard(less(i, n), assign(['i'], [add(i, integer(0n))]))], {
      invariant: and(atMost(integer(0n), i), atMost(i, n)),
      variant: subtract(n, i),
    }),
  ),
  postcondition: equal(i, n),
});

const options = {
  domain: { i: { min: 0n, max: 3n }, n: { min: 0n, max: 3n } },
} as const;

const request = structuredClone({
  program: offByOne,
  options,
  positions: [0, 2],
});

async function sequentialAt(
  positions: readonly number[],
): Promise<readonly unknown[]> {
  const results = await check(offByOne, options);

  return results.filter((_, position) => positions.includes(position));
}

function workerScopeDouble() {
  const target = new EventTarget();
  const replies: unknown[] = [];
  const scope: WorkerScope = {
    addEventListener: (type, listener, options) => {
      target.addEventListener(
        type,
        (event) => {
          if (event instanceof MessageEvent) {
            listener(event);
          }
        },
        options,
      );
    },
    postMessage: (message) => {
      replies.push(message);
    },
  };

  return { target, replies, scope };
}

describe('answering a request inside a Worker', () => {
  it('decides only the positions it is sent, as the calling thread would', async () => {
    expect(await answer(request)).toStrictEqual({
      results: await sequentialAt([0, 2]),
    });
  });

  it('answers a request it cannot read with the reason', async () => {
    expect(await answer({ ...request, positions: 'all' })).toStrictEqual({
      failure: 'not an array: all',
    });
  });

  it('answers the first message a Web Worker scope receives and no other', async () => {
    const { target, replies, scope } = workerScopeDouble();

    answerFirstEvent(scope);
    target.dispatchEvent(new MessageEvent('message', { data: request }));
    target.dispatchEvent(new MessageEvent('message', { data: 'second' }));

    await vi.waitFor(() => {
      expect(replies).not.toHaveLength(0);
    });
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(replies).toStrictEqual([{ results: await sequentialAt([0, 2]) }]);
  });

  it('answers the message a node:worker_threads port gives it once', async () => {
    const events: string[] = [];
    const replies: unknown[] = [];
    const listeners: ((message: unknown) => void)[] = [];

    answerFirstPortMessage({
      once: (event, listener) => {
        events.push(event);
        listeners.push(listener);
      },
      postMessage: (message) => {
        replies.push(message);
      },
    });
    listeners.forEach((listener) => {
      listener(request);
    });

    await vi.waitFor(() => {
      expect(replies).not.toHaveLength(0);
    });

    expect([events, replies]).toStrictEqual([
      ['message'],
      [{ results: await sequentialAt([0, 2]) }],
    ]);
  });
});
