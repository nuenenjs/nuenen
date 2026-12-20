import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  bool,
  compose,
  constant,
  cor,
  div,
  equal,
  evaluate,
  exactDivide,
  exists,
  greater,
  guard,
  integer,
  less,
  mod,
  multiply,
  not,
  notEqual,
  obligations,
  or,
  program,
  quot,
  rem,
  repetition,
  skip,
  specificationStatement,
  subtract,
  variable,
  type Expression,
  type Obligation,
} from '@nuenen/calculus';
import { describe, expect, it as baseIt, onTestFinished, vi } from 'vitest';
import { createZ3Adapter, toSmtLib, type Z3Adapter } from './index.ts';

const threadStops = vi.hoisted(() => ({ count: 0 }));
const z3Timeouts = vi.hoisted(() => ({ ignored: false }));
const loadFailures = vi.hoisted(() => ({ remaining: 0 }));

// The adapter loads z3-solver itself and has no seam for z3's worker threads, which only killThreads stops, or for a
// z3 that runs on past its timeout, which only the watchdog stops.
vi.mock('z3-solver', async (importOriginal) => {
  const z3: typeof import('z3-solver') = await importOriginal();

  return {
    ...z3,
    init: async () => {
      if (loadFailures.remaining > 0) {
        loadFailures.remaining -= 1;

        throw new Error('z3 could not start');
      }

      const api = await z3.init();

      return {
        ...api,
        Context: (name: string) => {
          const context = api.Context(name);

          class Solver extends context.Solver {
            override set(key: string, value: unknown): void {
              if (key !== 'timeout' || !z3Timeouts.ignored) {
                super.set(key, value);
              }
            }
          }

          return { ...context, Solver };
        },
      };
    },
    killThreads: (em: Parameters<typeof z3.killThreads>[0]) => {
      threadStops.count += 1;

      return z3.killThreads(em);
    },
  };
});

const budgetMs = 2000;

// Positive integers with a cubed plus b cubed equal to c cubed: z3 finds no answer within a short budget.
const cubesWithoutASum = [
  '(declare-const a Int)',
  '(declare-const b Int)',
  '(declare-const c Int)',
  '(assert (and (> a 0) (> b 0) (> c 0)))',
  '(assert (= (+ (* a a a) (* b b b)) (* c c c)))',
].join('\n');

const xIsFour = '(declare-const x Int)\n(assert (not (distinct x 4)))';

function postconditionOf(parts: Parameters<typeof program>[0]): Obligation {
  const [postcondition] = obligations(program(parts));

  if (postcondition === undefined) {
    throw new Error('the program has no postcondition obligation');
  }

  return postcondition;
}

function setup() {
  const adapter = createZ3Adapter();
  onTestFinished(() => adapter.dispose());

  return { adapter };
}

// Each adapter starts a z3 instance of its own, and about 18 in one process exhaust Wasm memory, so every test that
// needs no fresh adapter shares this one.
const it = baseIt.extend('adapter', { scope: 'file' }, ({}, { onCleanup }) => {
  const adapter = createZ3Adapter();
  onCleanup(() => adapter.dispose());

  return adapter;
});

// The README's and the guide's z3 examples, here because this is the one test file the browser project leaves out.
describe('the README and docs/deciding-a-derivation.md', () => {
  const count = variable('count');
  const total = variable('total');
  const m = variable('m');
  const zero = integer(0n);
  const one = integer(1n);
  const precondition = atLeast(m, zero);
  const postcondition = equal(total, multiply(m, m));
  const invariant = and(
    and(atLeast(count, zero), atMost(count, m)),
    equal(total, multiply(count, count)),
  );
  const variables = {
    count: 'integer',
    total: 'integer',
    m: 'integer',
  } as const;
  const squares = (nextTotal: Expression) =>
    program({
      variables,
      precondition,
      body: compose(
        assign(['count', 'total'], [zero, zero]),
        repetition(
          [
            guard(
              less(count, m),
              assign(['count', 'total'], [add(count, one), nextTotal]),
            ),
          ],
          { invariant, variant: subtract(m, count) },
        ),
      ),
      postcondition,
    });
  const nextOdd = add(multiply(integer(2n), count), one);

  it('decides the README example unsat', async () => {
    const [holds] = obligations(
      program({
        variables: { x: 'integer' },
        precondition: atLeast(variable('x'), integer(1n)),
        body: skip(),
        postcondition: atLeast(variable('x'), integer(0n)),
      }),
    );
    const adapter = createZ3Adapter();

    try {
      expect(holds && (await adapter.decide(toSmtLib(holds), 2000))).toEqual({
        status: 'unsat',
      });
    } finally {
      await adapter.dispose();
    }
  });

  it('decides the specified sum of odd numbers unsat', async ({ adapter }) => {
    const specified = program({
      variables,
      precondition,
      body: specificationStatement({
        frame: ['count', 'total'],
        precondition,
        postcondition,
      }),
      postcondition,
    });

    const answers = await Promise.all(
      obligations(specified).map(async (obligation) => [
        obligation.name,
        (await adapter.decide(toSmtLib(obligation), budgetMs)).status,
      ]),
    );

    expect(answers).toEqual([['postcondition', 'unsat']]);
  });

  it('decides every obligation of the derived sum of odd numbers unsat', async ({
    adapter,
  }) => {
    const answers = await Promise.all(
      obligations(squares(add(total, nextOdd))).map(async (obligation) => [
        obligation.name,
        (await adapter.decide(toSmtLib(obligation), budgetMs)).status,
      ]),
    );

    expect(answers).toEqual([
      ['postcondition', 'unsat'],
      ['invariant on entry', 'unsat'],
      ['step keeps the invariant', 'unsat'],
      ['invariant and negated guards give the goal', 'unsat'],
      ['variant positive while a guard holds', 'unsat'],
      ['step lowers the variant', 'unsat'],
    ]);
  });

  it('decides a step that adds 2 * count sat for step keeps the invariant, with a model that breaks it', async ({
    adapter,
  }) => {
    const keeps = obligations(
      squares(add(total, multiply(integer(2n), count))),
    ).find(({ name }) => name === 'step keeps the invariant');

    const answer = keeps && (await adapter.decide(toSmtLib(keeps), budgetMs));

    expect(answer?.status).toBe('sat');
    expect(
      keeps && answer?.status === 'sat'
        ? evaluate(keeps.predicate, answer.model)
        : undefined,
    ).toBe(false);
  });
});

describe('the z3 adapter', () => {
  it('answers unsat for an obligation that holds', async ({ adapter }) => {
    const holds = postconditionOf({
      variables: { x: 'integer' },
      precondition: atLeast(variable('x'), integer(1n)),
      body: skip(),
      postcondition: atLeast(variable('x'), integer(0n)),
    });

    const answer = await adapter.decide(toSmtLib(holds), budgetMs);

    expect(answer).toEqual({ status: 'unsat' });
  });

  it('answers unsat for a law of three names declared boolean, two of which must be equal', async ({
    adapter,
  }) => {
    const [a, b, d] = [variable('a'), variable('b'), variable('d')];
    const pigeonhole: Obligation = {
      name: 'postcondition',
      predicate: or(or(equal(a, b), equal(b, d)), equal(a, d)),
    };
    const declared = new Map([
      ['a', 'boolean'],
      ['b', 'boolean'],
      ['d', 'boolean'],
    ] as const);

    const answer = await adapter.decide(
      toSmtLib(pigeonhole, declared),
      budgetMs,
    );

    expect(answer).toEqual({ status: 'unsat' });
  });

  it('answers sat with a model of bigint and boolean values under the program names for an obligation that fails', async ({
    adapter,
  }) => {
    const fails = postconditionOf({
      variables: { x: 'integer', done: 'boolean' },
      precondition: and(variable('done'), equal(variable('x'), integer(-3n))),
      body: skip(),
      postcondition: not(variable('done')),
    });

    const answer = await adapter.decide(toSmtLib(fails), budgetMs);

    expect(answer).toEqual({
      status: 'sat',
      model: { x: -3n, done: true },
    });
  });

  it('answers unknown with reason timeout when z3 runs out of the budget', async ({
    adapter,
  }) => {
    const answer = await adapter.decide(cubesWithoutASum, 200);

    expect(answer).toEqual({ status: 'unknown', reason: 'timeout' });
  });

  it('sets the z3 timeout on every call, so each of two decisions in a row times out by itself', async ({
    adapter,
  }) => {
    const first = await adapter.decide(cubesWithoutASum, 100);
    const second = await adapter.decide(cubesWithoutASum, 300);

    expect([first, second]).toEqual([
      { status: 'unknown', reason: 'timeout' },
      { status: 'unknown', reason: 'timeout' },
    ]);
  });

  it('settles two decisions requested together, each with its own answer', async ({
    adapter,
  }) => {
    const holds = '(declare-const x Int)\n(assert (not (>= (* x x) 0)))';

    const answers = await Promise.all([
      adapter.decide(holds, budgetMs),
      adapter.decide(xIsFour, budgetMs),
    ]);

    expect(answers).toEqual([
      { status: 'unsat' },
      { status: 'sat', model: { x: 4n } },
    ]);
  });

  it('starts the budget of a decision only when the decision before it has settled', async ({
    adapter,
  }) => {
    const answers = await Promise.all([
      adapter.decide(cubesWithoutASum, 1500),
      adapter.decide(xIsFour, 100),
    ]);

    expect(answers).toEqual([
      { status: 'unknown', reason: 'timeout' },
      { status: 'sat', model: { x: 4n } },
    ]);
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2147482648])(
    'rejects a budget of %s with a RangeError naming budgetMs',
    async (invalid) => {
      const { adapter } = setup();

      await expect(adapter.decide(xIsFour, invalid)).rejects.toThrow(
        new RangeError(
          `budgetMs must be a whole number from 0 to 2147482647, got ${String(invalid)}`,
        ),
      );
    },
  );

  it('answers a decision with the largest budget, 2147482647, after rejecting a budget', async ({
    adapter,
  }) => {
    const rejected = adapter.decide(xIsFour, -1).catch(() => 'rejected');
    const after = adapter.decide(xIsFour, 2147482647);

    expect([await rejected, await after]).toEqual([
      'rejected',
      { status: 'sat', model: { x: 4n } },
    ]);
  });

  // Timer delays set during one decision; vitest and z3 set timers of their own, so the tests look for one delay.
  async function delaysWhileDeciding(adapter: Z3Adapter, budget: number) {
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');

    try {
      const answer = await adapter.decide(xIsFour, budget);

      return {
        answer,
        delays: setTimeoutSpy.mock.calls.map(([, delay]) => delay),
      };
    } finally {
      setTimeoutSpy.mockRestore();
    }
  }

  it('sets a watchdog one second past a budget of 2000, and decides with a budget of 0 setting none', async ({
    adapter,
  }) => {
    const timed = await delaysWhileDeciding(adapter, 2000);
    const unlimited = await delaysWhileDeciding(adapter, 0);

    expect([timed.answer, unlimited.answer]).toEqual([
      { status: 'sat', model: { x: 4n } },
      { status: 'sat', model: { x: 4n } },
    ]);
    expect(timed.delays).toContain(3000);
    expect(unlimited.delays).not.toContain(1000);
  });

  it('returns without error when dispose is called a second time', async () => {
    const adapter = createZ3Adapter();
    await adapter.decide('(declare-const x Int)\n(assert (> x 0))', budgetMs);
    await adapter.dispose();

    await expect(adapter.dispose()).resolves.toBeUndefined();
  });

  it('stops z3’s threads when disposed after a decision', async () => {
    const adapter = createZ3Adapter();
    await adapter.decide(xIsFour, budgetMs);
    const before = threadStops.count;

    await adapter.dispose();

    expect(threadStops.count - before).toBe(1);
  });

  it('disposes only after a pending decision settles, which answers as it would without dispose', async () => {
    const { adapter } = setup();
    const before = threadStops.count;
    const order: string[] = [];

    const decided = adapter.decide(xIsFour, budgetMs).then((answer) => {
      order.push('decided');

      return answer;
    });
    const disposed = adapter.dispose().then(() => {
      order.push('disposed');
    });
    const answer = await decided;
    await disposed;

    expect({ answer, order, stops: threadStops.count - before }).toEqual({
      answer: { status: 'sat', model: { x: 4n } },
      order: ['decided', 'disposed'],
      stops: 1,
    });
  });

  it('rejects a decision whose z3 load fails naming z3-solver, and loads z3 again for the next decision', async () => {
    const { adapter } = setup();
    loadFailures.remaining = 1;
    onTestFinished(() => {
      loadFailures.remaining = 0;
    });

    const failed = await adapter.decide(xIsFour, budgetMs).then(
      () => 'answered',
      (error: unknown) =>
        error instanceof Error && error.cause instanceof Error
          ? { message: error.message, cause: error.cause.message }
          : error,
    );
    const next = await adapter.decide(xIsFour, budgetMs);

    expect({ failed, next }).toEqual({
      failed: {
        message:
          'the z3 adapter could not load z3-solver, an optional peer dependency of @nuenen/smt: install z3-solver 5.4.1 or later to decide obligations',
        cause: 'z3 could not start',
      },
      next: { status: 'sat', model: { x: 4n } },
    });
  });

  it('leaves no timer pending once a decision is answered', async ({
    adapter,
  }) => {
    const { default: process } = await import('node:process');
    const timers = () =>
      process
        .getActiveResourcesInfo()
        .filter((resource) => resource === 'Timeout').length;
    // z3 sets and ends timers of its own while it loads, so the counted decision is the second.
    await adapter.decide(xIsFour, budgetMs);
    const before = timers();

    await adapter.decide(xIsFour, budgetMs);

    expect(timers()).toBe(before);
  });

  const operators = { div, mod, quot, rem, exactDivide };
  const signCases = [
    [7n, 2n],
    [-7n, 2n],
    [7n, -2n],
    [-7n, -2n],
    [6n, 2n],
    [-6n, 2n],
    [6n, -2n],
    [-6n, -2n],
    [7n, 0n],
  ] as const;
  const divisions = Object.entries(operators).flatMap(([name, operator]) =>
    signCases.map(([a, b]) => ({ name, operator, a, b })),
  );

  // One adapter for the whole table: each adapter starts a z3 instance of its own, and dozens exhaust Wasm memory.
  it('agrees with evaluate on div, mod, quot, rem and exact division for the four sign cases and divisor 0', async ({
    adapter,
  }) => {
    const quotientOf = (operator: (typeof operators)[keyof typeof operators]) =>
      operator(variable('a'), variable('b'));
    const expected = divisions.map(({ name, operator, a, b }) => ({
      name,
      a,
      b,
      answer:
        evaluate(quotientOf(operator), { a, b }) === undefined
          ? { status: 'sat', model: { a, b } }
          : { status: 'unsat' },
    }));

    const decided = await Promise.all(
      divisions.map(async ({ name, operator, a, b }) => {
        const quotient = quotientOf(operator);
        const value = evaluate(quotient, { a, b });
        const pinned = and(
          equal(variable('a'), integer(a)),
          equal(variable('b'), integer(b)),
        );
        // An implication asks for its consequent to be defined in every state, so cor confines the quotient to the
        // pinned state.
        const obligation: Obligation = {
          name: 'postcondition',
          predicate: cor(
            not(pinned),
            equal(
              quotient,
              typeof value === 'bigint' ? integer(value) : quotient,
            ),
          ),
        };

        return {
          name,
          a,
          b,
          answer: await adapter.decide(toSmtLib(obligation), budgetMs),
        };
      }),
    );

    expect(decided).toEqual(expected);
  });

  it('answers sat with the divisor at 0 for an obligation that holds wherever its division is defined', async ({
    adapter,
  }) => {
    const x = variable('x');
    const y = variable('y');
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: bool(true),
      body: skip(),
      postcondition: equal(add(multiply(div(x, y), y), mod(x, y)), x),
    });

    const answer = await adapter.decide(toSmtLib(obligation), budgetMs);

    expect(answer).toMatchObject({ status: 'sat', model: { y: 0n } });
  });

  it('answers unsat for a division under a precondition that rules out a zero divisor', async ({
    adapter,
  }) => {
    const x = variable('x');
    const y = variable('y');
    const obligation = postconditionOf({
      variables: { x: 'integer', y: 'integer' },
      precondition: notEqual(y, integer(0n)),
      body: assign(['x'], [div(x, y)]),
      postcondition: equal(x, x),
    });

    const answer = await adapter.decide(toSmtLib(obligation), budgetMs);

    expect(answer).toEqual({ status: 'unsat' });
  });

  it('decides a quantified obligation over a bounded range', async ({
    adapter,
  }) => {
    const i = variable('i');
    const n = variable('n');
    const obligation = postconditionOf({
      variables: { n: 'integer' },
      precondition: atLeast(n, integer(1n)),
      body: skip(),
      postcondition: exists(
        'i',
        and(atMost(integer(0n), i), less(i, n)),
        equal(multiply(i, i), integer(0n)),
      ),
    });

    const answer = await adapter.decide(toSmtLib(obligation), budgetMs);

    expect(answer).toEqual({ status: 'unsat' });
  });

  it('keeps the model values of variables named div0 and mod0, which z3 also uses for division by zero', async ({
    adapter,
  }) => {
    // An unguarded division by a y that may be 0 makes z3 add its own div0 and mod0 functions to the model.
    const divisionByZero = [
      '(declare-const |div0| Int)',
      '(declare-const |mod0| Int)',
      '(declare-const |y| Int)',
      '(assert (= |div0| 7))',
      '(assert (= |mod0| 9))',
      '(assert (= |y| 0))',
      '(assert (= (div |div0| |y|) (mod |mod0| |y|)))',
    ].join('\n');

    const answer = await adapter.decide(divisionByZero, budgetMs);

    expect(answer).toEqual({
      status: 'sat',
      model: { div0: 7n, mod0: 9n, y: 0n },
    });
  });

  it('decides an obligation naming a logical constant, with the constant’s value in the model', async ({
    adapter,
  }) => {
    const obligation = postconditionOf({
      variables: { x: 'integer' },
      precondition: equal(variable('x'), constant('X')),
      body: assign(['x'], [add(variable('x'), integer(1n))]),
      postcondition: greater(variable('x'), integer(5n)),
    });

    const answer = await adapter.decide(toSmtLib(obligation), budgetMs);

    expect(answer.status).toBe('sat');
    expect(
      answer.status === 'sat' && {
        hasConstant: typeof answer.model['X'] === 'bigint',
        holds: evaluate(obligation.predicate, answer.model),
      },
    ).toEqual({ hasConstant: true, holds: false });
  });

  // Last in the file: z3 work in a process after its threads were stopped mid-check hung the process in about one
  // run in ten.
  it('answers unknown from the watchdog when z3 does not stop by itself, and for every decision after it', async () => {
    const { adapter } = setup();
    z3Timeouts.ignored = true;
    onTestFinished(() => {
      z3Timeouts.ignored = false;
    });

    const stuck = await adapter.decide(cubesWithoutASum, 100);
    const after = await adapter.decide(xIsFour, budgetMs);

    expect([stuck, after]).toEqual([
      { status: 'unknown', reason: 'watchdog' },
      { status: 'unknown', reason: 'watchdog' },
    ]);
  });
});
