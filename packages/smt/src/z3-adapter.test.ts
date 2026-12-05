import {
  and,
  atLeast,
  equal,
  integer,
  not,
  obligations,
  program,
  skip,
  variable,
  type Obligation,
} from '@nuenen/calculus';
import { describe, expect, it, onTestFinished } from 'vitest';
import { createZ3Adapter, toSmtLib } from './index.ts';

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

describe('the z3 adapter', () => {
  it('answers unsat for an obligation that holds', async () => {
    const { adapter } = setup();
    const holds = postconditionOf({
      variables: { x: 'integer' },
      precondition: atLeast(variable('x'), integer(1n)),
      body: skip(),
      postcondition: atLeast(variable('x'), integer(0n)),
    });

    const answer = await adapter.decide(toSmtLib(holds), budgetMs);

    expect(answer).toEqual({ status: 'unsat' });
  });

  it('answers sat with a model of bigint and boolean values under the program names for an obligation that fails', async () => {
    const { adapter } = setup();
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

  it('answers unknown with reason timeout when z3 runs out of the budget', async () => {
    const { adapter } = setup();

    const answer = await adapter.decide(cubesWithoutASum, 200);

    expect(answer).toEqual({ status: 'unknown', reason: 'timeout' });
  });

  it('sets the z3 timeout on every call, so each of two decisions in a row times out by itself', async () => {
    const { adapter } = setup();

    const first = await adapter.decide(cubesWithoutASum, 100);
    const second = await adapter.decide(cubesWithoutASum, 300);

    expect([first, second]).toEqual([
      { status: 'unknown', reason: 'timeout' },
      { status: 'unknown', reason: 'timeout' },
    ]);
  });

  it('settles two decisions requested together, each with its own answer', async () => {
    const { adapter } = setup();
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

  it('starts the budget of a decision only when the decision before it has settled', async () => {
    const { adapter } = setup();

    const answers = await Promise.all([
      adapter.decide(cubesWithoutASum, 1500),
      adapter.decide(xIsFour, 100),
    ]);

    expect(answers).toEqual([
      { status: 'unknown', reason: 'timeout' },
      { status: 'sat', model: { x: 4n } },
    ]);
  });

  it('returns without error when dispose is called a second time', async () => {
    const adapter = createZ3Adapter();
    await adapter.decide('(declare-const x Int)\n(assert (> x 0))', budgetMs);
    await adapter.dispose();

    await expect(adapter.dispose()).resolves.toBeUndefined();
  });

  // Last in the file: z3 work in a process after its threads were stopped mid-check hung the process in about one
  // run in ten. A budget of 0 sets no z3 timeout, which leaves the watchdog as the only stop.
  it('answers unknown from the watchdog when z3 does not stop by itself, and for every decision after it', async () => {
    const { adapter } = setup();

    const stuck = await adapter.decide(cubesWithoutASum, 0);
    const after = await adapter.decide(xIsFour, budgetMs);

    expect([stuck, after]).toEqual([
      { status: 'unknown', reason: 'watchdog' },
      { status: 'unknown', reason: 'watchdog' },
    ]);
  });
});
