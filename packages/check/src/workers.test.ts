import {
  abort,
  add,
  alternative,
  and,
  assertion,
  assign,
  atLeast,
  atMost,
  bool,
  cand,
  compose,
  constant,
  cor,
  div,
  entry,
  equal,
  exactDivide,
  exists,
  forall,
  greater,
  guard,
  implies,
  integer,
  less,
  local,
  mod,
  multiply,
  negate,
  not,
  notEqual,
  or,
  program,
  quot,
  rem,
  repetition,
  skip,
  specificationStatement,
  subrange,
  subtract,
  variable,
} from '@nuenen/calculus';
import { toSmtLib, type SolverSeam } from '@nuenen/smt';
import { describe, expect, it, vi } from 'vitest';
import { answer } from './answer.ts';
import { check } from './index.ts';

const x = variable('x');

// x >= 1 gives x >= 0: no rule reduces it, so it needs the solver.
const weakening = program({
  variables: { x: 'integer' },
  precondition: atLeast(x, integer(1n)),
  body: skip(),
  postcondition: atLeast(x, integer(0n)),
});

const i = variable('i');
const n = variable('n');
const smallDomain = {
  i: { min: 0n, max: 3n },
  n: { min: 0n, max: 3n },
} as const;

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

const b = variable('b');
const s = variable('s');
const k = variable('k');
const two = integer(2n);
const arithmetic = [add, subtract, multiply, div, mod, quot, rem, exactDivide];
const comparisons = [equal, notEqual, less, atMost, greater, atLeast];
const anyFact = [
  ...arithmetic.map((operator) => atLeast(operator(x, two), negate(x))),
  ...comparisons.map((compare) => compare(x, s)),
].reduce((left, right) => or(left, right), bool(false));

const everyForm = program({
  variables: { x: 'integer', b: 'boolean', s: subrange(0n, 3n) },
  precondition: equal(x, constant('X')),
  body: compose(
    assertion(atLeast(s, integer(0n))),
    local(
      { t: { type: 'integer', value: add(x, integer(1n)) } },
      assign(['x', 'b'], [variable('t'), not(b)]),
    ),
    alternative([
      guard(b, skip()),
      guard(not(b), skip()),
      guard(bool(false), abort()),
    ]),
    repetition(
      [guard(less(x, integer(3n)), assign(['x'], [add(x, integer(1n))]))],
      {
        invariant: atMost(x, integer(4n)),
        variant: subtract(integer(4n), x),
      },
    ),
    specificationStatement({
      frame: ['s'],
      precondition: bool(true),
      postcondition: equal(s, entry('s')),
    }),
  ),
  postcondition: implies(
    atLeast(constant('X'), integer(0n)),
    and(
      cand(
        forall(
          'k',
          and(atMost(integer(0n), k), less(k, two)),
          atLeast(add(x, k), x),
        ),
        exists(
          'k',
          and(atMost(integer(0n), k), less(k, two)),
          equal(k, integer(0n)),
        ),
      ),
      cor(anyFact, b),
    ),
  ),
});

function solverAnsweringUnsat() {
  const loads: string[] = [];
  const seam: SolverSeam = {
    toSmtLib,
    createZ3Adapter: () => ({
      decide: () => Promise.resolve({ status: 'unsat' }),
      dispose: () => Promise.resolve(),
    }),
  };
  const loadSolver = () => {
    loads.push('loaded');

    return Promise.resolve(seam);
  };

  return { loadSolver, loads };
}

describe('checking over Workers', () => {
  it('required test 12: zero Workers decide in the calling thread, and the result list is never empty, so it never reads as all proved', async () => {
    const { loadSolver, loads } = solverAnsweringUnsat();
    const unproved = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [add(x, integer(1n))]),
      postcondition: equal(x, integer(1n)),
    });

    const sequential = await check(weakening, { workers: 0, loadSolver });
    const byDefault = await check(weakening, { loadSolver });
    const refused = await check(unproved, {
      workers: 0,
      loadSolver: () => Promise.reject(new Error('no solver here')),
    });

    // The caller's loadSolver ran here once per check, so neither check left this thread.
    expect([sequential, byDefault, loads.length, refused]).toMatchObject([
      [
        {
          kind: 'proved by the solver',
          obligation: 'postcondition',
          premises: [{ number: 1 }, { number: 2 }],
        },
      ],
      [
        {
          kind: 'proved by the solver',
          obligation: 'postcondition',
          premises: [{ number: 1 }, { number: 2 }],
        },
      ],
      2,
      [
        {
          kind: 'refused',
          obligation: 'postcondition',
          reason: 'solver not available',
        },
      ],
    ]);
  });

  it('gives with two Workers exactly the sequential results, in the order of the obligations', async () => {
    const options = { domain: smallDomain } as const;

    const sequential = await check(offByOne, options);
    const parallel = await check(offByOne, { ...options, workers: 2 });

    expect(parallel).toStrictEqual(sequential);
  });

  it('gives the same results in the same order on every run of the same program and options, sequential or over Workers', async () => {
    const options = {
      correctness: 'partial',
      samples: 50,
      seed: 7,
      budgetMs: 1000,
    } as const;

    const [first, ...others] = await Promise.all([
      check(offByOne, options),
      check(offByOne, options),
      check(offByOne, { ...options, workers: 2 }),
      check(offByOne, { ...options, workers: 2 }),
    ]);

    expect(first.map(({ kind }) => kind)).toStrictEqual(
      Array.from({ length: 4 }, () => 'checked by sampling'),
    );
    expect(others).toStrictEqual([first, first, first]);
  });

  it('gives with two Workers exactly the sequential results for a program built from every expression and statement form', async () => {
    const options = {
      domain: {
        x: { min: -3n, max: 3n },
        s: { min: 0n, max: 3n },
        b: 'boolean',
        X: { min: -3n, max: 3n },
      },
    } as const;

    const sequential = await check(everyForm, options);
    const parallel = await check(everyForm, { ...options, workers: 2 });

    expect(parallel).toStrictEqual(sequential);
  });

  it('refuses a Worker count that is not a whole number of zero or more, naming the count', async () => {
    await expect(check(weakening, { workers: -1 })).rejects.toThrow(
      new RangeError(
        'check: workers must be a whole number of zero or more, got -1',
      ),
    );
  });
});

type StartedWorker = {
  readonly url: string;
  readonly options: unknown;
  readonly requests: unknown[];
  terminated: boolean;
};

// Puts a Web Worker double where the platform's Worker is, for one check; `respond` plays the Worker's side.
async function withWebWorkerDouble(
  respond: (worker: EventTarget, request: unknown) => void,
  run: () => Promise<unknown>,
): Promise<{
  readonly outcome: PromiseSettledResult<unknown>;
  readonly started: readonly StartedWorker[];
}> {
  const started: StartedWorker[] = [];

  class WebWorkerDouble extends EventTarget {
    readonly #started: StartedWorker;

    constructor(url: URL, options: unknown) {
      super();
      this.#started = {
        url: url.href,
        options,
        requests: [],
        terminated: false,
      };
      started.push(this.#started);
    }

    postMessage(request: unknown): void {
      this.#started.requests.push(request);
      respond(this, request);
    }

    terminate(): void {
      this.#started.terminated = true;
    }
  }

  vi.stubGlobal('Worker', WebWorkerDouble);

  try {
    const [outcome] = await Promise.allSettled([run()] as const);

    return { outcome, started };
  } finally {
    vi.unstubAllGlobals();
  }
}

function answering(worker: EventTarget, request: unknown): void {
  void answer(structuredClone(request)).then((reply) => {
    worker.dispatchEvent(new MessageEvent('message', { data: reply }));
  });
}

function dispatchingLater(event: () => Event) {
  return (worker: EventTarget): void => {
    setTimeout(() => {
      worker.dispatchEvent(event());
    }, 0);
  };
}

describe('checking over Web Workers', () => {
  const options = { domain: smallDomain } as const;

  it('deals the obligations round robin to Web Workers of the Worker script, ends each, and gives the sequential results', async () => {
    const sequential = await check(offByOne, options);

    const { outcome, started } = await withWebWorkerDouble(answering, () =>
      check(offByOne, { ...options, workers: 2 }),
    );

    expect(outcome).toStrictEqual({ status: 'fulfilled', value: sequential });
    expect(
      started.map(({ url, options: workerOptions, requests, terminated }) => [
        new URL(url).pathname.endsWith('/src/worker.ts'),
        workerOptions,
        requests,
        terminated,
      ]),
    ).toMatchObject([
      [true, { type: 'module' }, [{ positions: [0, 2, 4] }], true],
      [true, { type: 'module' }, [{ positions: [1, 3, 5] }], true],
    ]);
  });

  it('starts no more Web Workers than there are obligations', async () => {
    const sequential = await check(offByOne, options);

    const { started } = await withWebWorkerDouble(answering, () =>
      check(offByOne, { ...options, workers: 8 }),
    );

    expect(started).toHaveLength(sequential.length);
  });

  it('keeps a check with a loadSolver of its own in the calling thread, whatever the Worker count', async () => {
    const { loadSolver, loads } = solverAnsweringUnsat();

    const { outcome, started } = await withWebWorkerDouble(answering, () =>
      check(weakening, { workers: 2, loadSolver }),
    );

    expect([outcome, started.length, loads.length]).toMatchObject([
      {
        status: 'fulfilled',
        value: [{ kind: 'proved by the solver', obligation: 'postcondition' }],
      },
      0,
      1,
    ]);
  });

  it.each([
    [
      'with no reply',
      null,
      'a Worker answered with the wrong number of results',
    ],
    [
      'with a reply that is no object',
      'done',
      'a Worker answered with the wrong number of results',
    ],
    [
      'with neither results nor a failure',
      {},
      'a Worker answered with the wrong number of results',
    ],
    [
      'with too few results',
      { results: [] },
      'a Worker answered with the wrong number of results',
    ],
    [
      'with the reason it could not decide',
      { failure: 'out of memory', results: [] },
      'a Worker could not decide its obligations: out of memory',
    ],
  ])(
    'fails a check whose Web Worker answers %s, and ends the Worker',
    async (_, reply, message) => {
      const { outcome, started } = await withWebWorkerDouble(
        dispatchingLater(() => new MessageEvent('message', { data: reply })),
        () => check(offByOne, { ...options, workers: 1 }),
      );

      expect([outcome, started.length, started[0]?.terminated]).toStrictEqual([
        { status: 'rejected', reason: new Error(message) },
        1,
        true,
      ]);
    },
  );

  it.each([
    [
      'fails',
      () =>
        Object.assign(new Event('error'), {
          message: 'the script did not load',
        }),
      'a Worker failed: the script did not load',
    ],
    [
      'cannot send its answer',
      () => new Event('messageerror'),
      'a Worker answered with a message it could not send',
    ],
  ])(
    'fails a check whose Web Worker %s, and ends the Worker',
    async (_, event, message) => {
      const { outcome, started } = await withWebWorkerDouble(
        dispatchingLater(event),
        () => check(offByOne, { ...options, workers: 1 }),
      );

      expect([outcome, started[0]?.terminated]).toStrictEqual([
        { status: 'rejected', reason: new Error(message) },
        true,
      ]);
    },
  );
});
