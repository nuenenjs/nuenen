import {
  add,
  and,
  assign,
  atLeast,
  atMost,
  bool,
  compose,
  div,
  equal,
  exists,
  guard,
  integer,
  less,
  or,
  program,
  repetition,
  skip,
  subrange,
  subtract,
  variable,
  type Expression,
} from '@nuenen/calculus';
import { toSmtLib, type SolverAnswer, type SolverSeam } from '@nuenen/smt';
import { describe, expect, it } from 'vitest';
import { check, type ObligationResult, type RefusalReason } from './index.ts';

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

function countingBy(step: Expression) {
  return program({
    variables: { i: 'integer', n: 'integer' },
    precondition: atLeast(n, integer(0n)),
    body: compose(
      assign(['i'], [integer(0n)]),
      repetition([guard(less(i, n), assign(['i'], [step]))], {
        invariant: and(atMost(integer(0n), i), atMost(i, n)),
        variant: subtract(n, i),
      }),
    ),
    postcondition: equal(i, n),
  });
}

const counting = countingBy(add(i, integer(1n)));

function setup(answer: SolverAnswer) {
  const loads: SolverSeam[] = [];
  const disposals: string[] = [];
  const seam: SolverSeam = {
    toSmtLib,
    createZ3Adapter: () => ({
      decide: () => Promise.resolve(answer),
      dispose: () => {
        disposals.push('disposed');

        return Promise.resolve();
      },
    }),
  };
  const loadSolver = () => {
    loads.push(seam);

    return Promise.resolve(seam);
  };

  return { loadSolver, loads, disposals };
}

describe('deciding through the solver', () => {
  it('proves an obligation whose negation the solver finds unsatisfiable, with premises 1 and 2', async () => {
    const { loadSolver } = setup({ status: 'unsat' });

    const results = await check(weakening, { loadSolver });

    expect(results).toMatchObject([
      {
        kind: 'proved by the solver',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }],
      },
    ]);
  });

  it('refutes an obligation whose negation the solver satisfies, with the model as the counterexample', async () => {
    const { loadSolver } = setup({ status: 'sat', model: { x: 7n } });

    const results = await check(weakening, { loadSolver });

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { x: 7n },
      },
    ]);
  });

  it('keeps an obligation the solver gives up on unknown, with the time budget and the solver’s reason', async () => {
    const { loadSolver } = setup({ status: 'unknown', reason: 'timeout' });

    const results = await check(weakening, { loadSolver, budgetMs: 250 });

    expect(results).toStrictEqual([
      {
        kind: 'unknown',
        obligation: 'postcondition',
        budgetMs: 250,
        reason: 'timeout',
      },
    ]);
  });

  it('disposes the solver once the check is done with it', async () => {
    const { loadSolver, disposals } = setup({ status: 'unsat' });

    await check(weakening, { loadSolver });

    expect(disposals).toStrictEqual(['disposed']);
  });

  it('reports a step the solver’s model shows not lowering the variant with both states and both variant values', async () => {
    const { loadSolver } = setup({ status: 'sat', model: { i: 0n, n: 1n } });

    const results = await check(countingBy(add(i, integer(0n))), {
      loadSolver,
    });

    expect(results.at(-1)).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: 0n, n: 1n },
      variantBefore: 1n,
      variantAfter: 1n,
    });
  });

  it('refuses, and never proves, an obligation when the loaded solver fails to decide it, apart from a solver not available', async () => {
    const seam: SolverSeam = {
      toSmtLib,
      createZ3Adapter: () => ({
        decide: () => Promise.reject(new Error('z3 stopped')),
        dispose: () => Promise.resolve(),
      }),
    };

    const results = await check(weakening, {
      loadSolver: () => Promise.resolve(seam),
    });

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'solver failed',
      },
    ]);
  });

  it('refuses an obligation SMT-LIB cannot name, as a variable holding |, and still decides the others of the check', async () => {
    const { loadSolver } = setup({ status: 'unsat' });
    const crafted = variable('a|b');
    // The postcondition obligation is false and reads the crafted name; the narrowing of x reads x alone.
    const injected = program({
      variables: { x: subrange(0n, 5n), 'a|b': 'integer' },
      precondition: atLeast(x, integer(1n)),
      body: assign(['x'], [subtract(x, integer(1n))]),
      postcondition: less(crafted, crafted),
    });

    const results = await check(injected, { loadSolver });

    expect(results).toMatchObject([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'obligation not expressible in SMT-LIB',
      },
      {
        kind: 'proved by the solver',
        obligation: 'subrange narrowing',
        premises: [{ number: 1 }, { number: 2 }, { number: 3 }],
      },
    ]);
    expect(results).toHaveLength(2);
  });
});

describe('refusals', () => {
  // Typed as a record over RefusalReason, so a reason declared without a program here, or a key that is not a
  // declared reason, fails the type check.
  const refusals: Record<
    RefusalReason,
    () => Promise<readonly ObligationResult[]>
  > = {
    'solver not available': () =>
      check(weakening, {
        loadSolver: () => Promise.reject(new Error('no solver here')),
      }),
    'empty or inverted domain': () =>
      check(weakening, { domain: { x: { min: 1n, max: 0n } } }),
    'name without a finite domain': () =>
      check(weakening, { domain: { y: { min: 0n, max: 1n } } }),
    'domain entry of another kind than its name': () =>
      check(weakening, { domain: { x: 'boolean' } }),
    'domain entry outside its subrange': () =>
      check(program({ ...weakening, variables: { x: subrange(0n, 1n) } }), {
        domain: { x: { min: 5n, max: 7n } },
      }),
    'quantifier range not declared': () =>
      check(
        program({
          ...weakening,
          postcondition: exists('j', bool(true), equal(variable('j'), x)),
        }),
        { domain: { x: { min: 0n, max: 1n } } },
      ),
    'undefined in a checked state': () =>
      check(
        program({
          ...weakening,
          precondition: bool(true),
          postcondition: equal(div(x, x), integer(1n)),
        }),
        { domain: { x: { min: 0n, max: 0n } } },
      ),
    'solver failed': () =>
      check(weakening, {
        loadSolver: () =>
          Promise.resolve({
            toSmtLib,
            createZ3Adapter: () => ({
              decide: () => Promise.reject(new Error('z3 stopped')),
              dispose: () => Promise.resolve(),
            }),
          }),
      }),
    'obligation not expressible in SMT-LIB': () =>
      check(
        program({
          variables: { 'a|b': 'integer' },
          precondition: atLeast(variable('a|b'), integer(1n)),
          body: skip(),
          postcondition: atLeast(variable('a|b'), integer(0n)),
        }),
        { loadSolver: setup({ status: 'unsat' }).loadSolver },
      ),
  };

  it('required test 8: every declared refusal reason is produced by some program, and every produced reason is declared', async () => {
    const declared = Object.keys(refusals);

    const produced = await Promise.all(
      Object.values(refusals).map(async (run) =>
        (await run()).flatMap((result) =>
          result.kind === 'refused' ? [result.reason] : [],
        ),
      ),
    );

    expect(produced).toStrictEqual(declared.map((reason) => [reason]));
  });
});

// The two tests that start z3 through the default loadSolver; the rest stand a seam in for it.
describe('deciding through z3', () => {
  it('proves x >= 1 gives x >= 0 by the solver, with premises 1 and 2', async () => {
    const results = await check(weakening);

    expect(results).toMatchObject([
      {
        kind: 'proved by the solver',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }],
      },
    ]);
  });

  it('proves that two of three booleans compared only with each other are equal, reading them as booleans', async () => {
    const a = variable('a');
    const b = variable('b');
    const d = variable('d');
    const results = await check(
      program({
        variables: { a: 'boolean', b: 'boolean', d: 'boolean' },
        precondition: bool(true),
        body: skip(),
        postcondition: or(or(equal(a, b), equal(b, d)), equal(a, d)),
      }),
    );

    expect(results).toMatchObject([
      { kind: 'proved by the solver', obligation: 'postcondition' },
    ]);
  });

  it('refutes a step that takes one from i as lowering the variant n - i, running the step from z3’s model', async () => {
    const results = await check(countingBy(subtract(i, integer(1n))));
    const step = results.at(-1);
    const { i: before } = step?.kind === 'refuted' ? step.counterexample : {};

    // From whatever state z3 picked, the step lowers i by one and raises the variant by one.
    expect(step).toMatchObject({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      after: { i: typeof before === 'bigint' ? before - 1n : 'no i' },
    });
    expect(
      step?.kind === 'refuted' &&
        step.variantBefore !== undefined &&
        step.variantAfter !== undefined
        ? step.variantAfter - step.variantBefore
        : undefined,
    ).toBe(1n);
  });
});

describe('loading the solver', () => {
  it('never happens for an obligation proved by rule', async () => {
    const { loadSolver, loads } = setup({ status: 'unsat' });
    const pinned = program({
      variables: { x: 'integer' },
      precondition: equal(x, integer(0n)),
      body: assign(['x'], [add(x, integer(1n))]),
      postcondition: equal(x, integer(1n)),
    });

    const results = await check(pinned, { loadSolver });

    expect([results.map(({ kind }) => kind), loads.length]).toStrictEqual([
      ['proved by rule'],
      0,
    ]);
  });

  it('never happens for an obligation proved over a domain', async () => {
    const { loadSolver, loads } = setup({ status: 'unsat' });

    const results = await check(weakening, {
      loadSolver,
      domain: { x: { min: -2n, max: 2n } },
    });

    expect([results.map(({ kind }) => kind), loads.length]).toStrictEqual([
      ['proved over a domain'],
      0,
    ]);
  });

  it('happens once for a check whose obligations all need the solver', async () => {
    const { loadSolver, loads, disposals } = setup({ status: 'unsat' });

    const results = await check(counting, { loadSolver });

    expect([
      results.map(({ kind }) => kind),
      loads.length,
      disposals.length,
    ]).toStrictEqual([
      Array.from({ length: 6 }, () => 'proved by the solver'),
      1,
      1,
    ]);
  });
});
