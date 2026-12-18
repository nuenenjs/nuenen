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
  compose,
  constant,
  div,
  entry,
  equal,
  greater,
  guard,
  integer,
  less,
  local,
  or,
  program,
  repetition,
  skip,
  specificationStatement,
  subtract,
  variable,
  type Expression,
  type ObligationName,
  type Statement,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check, type ObligationResult } from './index.ts';

const i = variable('i');
const n = variable('n');
const smallDomain = {
  i: { min: 0n, max: 3n },
  n: { min: 0n, max: 3n },
} as const;

function counting(step: Expression, variant: Expression) {
  return program({
    variables: { i: 'integer', n: 'integer' },
    precondition: atLeast(n, integer(0n)),
    body: compose(
      assign(['i'], [integer(0n)]),
      repetition([guard(less(i, n), assign(['i'], [step]))], {
        invariant: and(atMost(integer(0n), i), atMost(i, n)),
        variant,
      }),
    ),
    postcondition: equal(i, n),
  });
}

function countingWith(body: Statement) {
  return program({
    ...counting(add(i, integer(1n)), subtract(n, i)),
    body: compose(
      assign(['i'], [integer(0n)]),
      repetition([guard(less(i, n), body)], {
        invariant: and(atMost(integer(0n), i), atMost(i, n)),
        variant: subtract(n, i),
      }),
    ),
  });
}

function resultFor(
  results: readonly ObligationResult[],
  obligation: ObligationName,
): ObligationResult | undefined {
  return results.find((result) => result.obligation === obligation);
}

describe('the variant of a loop', () => {
  it('required test 10: proves that a step adding one to i lowers the variant n - i', async () => {
    const results = await check(counting(add(i, integer(1n)), subtract(n, i)), {
      domain: smallDomain,
    });

    expect(resultFor(results, 'step lowers the variant')).toMatchObject({
      kind: 'proved over a domain',
      premises: [{ number: 1 }, { number: 2 }],
    });
  });

  it('required test 10: refutes that a step taking one from i lowers the variant n - i', async () => {
    const results = await check(
      counting(subtract(i, integer(1n)), subtract(n, i)),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toMatchObject({
      kind: 'refuted',
    });
  });

  it('refutes an off-by-one step that adds zero to i, reporting the states before and after the step and the variant in each', async () => {
    const results = await check(counting(add(i, integer(0n)), subtract(n, i)), {
      domain: smallDomain,
    });

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: 0n, n: 1n },
      variantBefore: 1n,
      variantAfter: 1n,
    });
  });

  it('meets the bound when the variant is 0 while the invariant and a guard hold', async () => {
    const results = await check(
      counting(add(i, integer(1n)), subtract(subtract(n, i), integer(1n))),
      { domain: smallDomain },
    );

    expect(
      resultFor(results, 'variant positive while a guard holds'),
    ).toMatchObject({ kind: 'proved over a domain' });
  });

  it('refutes the bound when the variant is -1 while the invariant and a guard hold, reporting that value', async () => {
    const results = await check(
      counting(add(i, integer(1n)), subtract(subtract(n, i), integer(2n))),
      { domain: smallDomain },
    );

    expect(
      resultFor(results, 'variant positive while a guard holds'),
    ).toStrictEqual({
      kind: 'refuted',
      obligation: 'variant positive while a guard holds',
      counterexample: { i: 0n, n: 1n },
      variant: -1n,
    });
  });
});

describe('the values reported with a refuted variant obligation', () => {
  const invariant = and(atMost(integer(0n), i), atMost(i, n));

  it('come from the loop the obligation belongs to', async () => {
    const loopWith = (variant: Expression) =>
      repetition([guard(less(i, n), assign(['i'], [add(i, integer(1n))]))], {
        invariant,
        variant,
      });
    const twoLoops = program({
      variables: { i: 'integer', n: 'integer' },
      precondition: atLeast(n, integer(0n)),
      body: compose(
        assign(['i'], [integer(0n)]),
        loopWith(subtract(n, i)),
        assign(['i'], [integer(0n)]),
        loopWith(subtract(subtract(n, i), integer(2n))),
      ),
      postcondition: equal(i, n),
    });

    const results = await check(twoLoops, { domain: smallDomain });

    expect(
      results.filter(
        ({ obligation }) =>
          obligation === 'variant positive while a guard holds',
      ),
    ).toMatchObject([
      {
        kind: 'proved over a domain',
        obligation: 'variant positive while a guard holds',
      },
      {
        kind: 'refuted',
        obligation: 'variant positive while a guard holds',
        counterexample: { i: 0n, n: 1n },
        variant: -1n,
      },
    ]);
  });

  it('leave out the state after a specification statement body, reporting the state and the variant before it', async () => {
    const results = await check(
      countingWith(
        specificationStatement({
          frame: ['i'],
          precondition: bool(true),
          postcondition: equal(i, entry('i')),
        }),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      variantBefore: 1n,
    });
  });

  it('come from running a body that is a sequence of two assignments in order', async () => {
    const results = await check(
      countingWith(
        compose(
          assign(['i'], [add(i, integer(1n))]),
          assign(['i'], [subtract(i, integer(2n))]),
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: -1n, n: 1n },
      variantBefore: 1n,
      variantAfter: 2n,
    });
  });

  it('come from the branch of an alternative body that fails to lower the variant, when another true branch lowers it', async () => {
    const results = await check(
      countingWith(
        alternative([
          guard(atLeast(i, integer(0n)), assign(['i'], [add(i, integer(1n))])),
          guard(less(i, n), assign(['i'], [subtract(i, integer(1n))])),
        ]),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: -1n, n: 1n },
      variantBefore: 1n,
      variantAfter: 2n,
    });
  });

  it('come from running a local block body, with its declared names gone from the state after it', async () => {
    const k = variable('k');
    const results = await check(
      countingWith(
        local(
          { k: { type: 'integer', value: add(i, integer(2n)) } },
          assign(['i'], [subtract(k, integer(3n))]),
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: -1n, n: 1n },
      variantBefore: 1n,
      variantAfter: 2n,
    });
  });

  it('come from running a local block body that shadows a program variable, with that variable’s value back after it', async () => {
    const results = await check(
      countingWith(
        local(
          { i: { type: 'integer', value: add(i, integer(5n)) } },
          assign(['n'], [add(n, i)]),
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: 0n, n: 6n },
      variantBefore: 1n,
      variantAfter: 6n,
    });
  });

  it('come from a skip body, which leaves the state as it was', async () => {
    const results = await check(countingWith(skip()), { domain: smallDomain });

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: 0n, n: 1n },
      variantBefore: 1n,
      variantAfter: 1n,
    });
  });

  it('come from a body whose assertion holds, which leaves the state as it was', async () => {
    const results = await check(countingWith(assertion(less(i, n))), {
      domain: smallDomain,
    });

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: 0n, n: 1n },
      variantBefore: 1n,
      variantAfter: 1n,
    });
  });

  it('come from running a loop nested in the body until no guard of it holds', async () => {
    const results = await check(
      countingWith(
        compose(
          assign(['i'], [add(i, integer(2n))]),
          repetition(
            [
              guard(
                greater(i, integer(0n)),
                assign(['i'], [subtract(i, integer(1n))]),
              ),
            ],
            { invariant: atMost(i, integer(1n)), variant: i },
          ),
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: 0n, n: 1n },
      variantBefore: 1n,
      variantAfter: 1n,
    });
  });

  it('come from running loops nested two levels deep in the body, the outer one running hundreds of steps and the inner one a few at each', async () => {
    const j = variable('j');
    const k = variable('k');
    const countDown = (counter: Expression, name: string, body: Statement) =>
      repetition(
        [
          guard(
            greater(counter, integer(0n)),
            compose(assign([name], [subtract(counter, integer(1n))]), body),
          ),
        ],
        { invariant: less(counter, integer(0n)), variant: counter },
      );

    const results = await check(
      countingWith(
        local(
          { j: { type: 'integer', value: integer(900n) } },
          countDown(
            j,
            'j',
            local(
              { k: { type: 'integer', value: integer(3n) } },
              countDown(k, 'k', skip()),
            ),
          ),
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: 0n, n: 1n },
      variantBefore: 1n,
      variantAfter: 1n,
    });
  });

  it('come from every guard of a loop nested in the body, when its first guard leads to a state that lowers the variant', async () => {
    const results = await check(
      countingWith(
        repetition(
          [
            guard(equal(i, integer(0n)), assign(['i'], [integer(1n)])),
            guard(equal(i, integer(0n)), assign(['i'], [integer(-1n)])),
          ],
          {
            invariant: or(equal(i, integer(1n)), equal(i, integer(-1n))),
            variant: subtract(integer(1n), i),
          },
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: -1n, n: 1n },
      variantBefore: 1n,
      variantAfter: 2n,
    });
  });

  it('come from every guard of a loop nested in the body, when its first guard leads to a state that keeps the variant from falling', async () => {
    const results = await check(
      countingWith(
        repetition(
          [
            guard(equal(i, integer(0n)), assign(['i'], [integer(-1n)])),
            guard(equal(i, integer(0n)), assign(['i'], [integer(1n)])),
          ],
          {
            invariant: or(equal(i, integer(1n)), equal(i, integer(-1n))),
            variant: subtract(integer(1n), i),
          },
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: -1n, n: 1n },
      variantBefore: 1n,
      variantAfter: 2n,
    });
  });

  it('come from a state a loop nested in the body ends in, when another path through that loop never ends', async () => {
    const results = await check(
      countingWith(
        repetition(
          [
            guard(
              atLeast(i, integer(0n)),
              assign(['i'], [add(i, integer(1n))]),
            ),
            guard(equal(i, integer(0n)), assign(['i'], [integer(-1n)])),
          ],
          { invariant: less(i, integer(0n)), variant: i },
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      after: { i: -1n, n: 1n },
      variantBefore: 1n,
      variantAfter: 2n,
    });
  });
});

describe('a refuted step whose body has no after-state', () => {
  it('reports the state and the variant before an abort body, with no after-state', async () => {
    const results = await check(countingWith(abort()), {
      domain: smallDomain,
    });

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      variantBefore: 1n,
    });
  });

  it('reports the state and the variant before a body whose nested loop returns to a state it was in and never ends, with no after-state', async () => {
    const results = await check(
      countingWith(
        repetition([guard(atLeast(n, integer(0n)), skip())], {
          invariant: less(i, integer(0n)),
          variant: n,
        }),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      variantBefore: 1n,
    });
  });

  it('reports the state and the variant before a body whose nested loop reaches a new state at every step and passes the step bound, with no after-state', async () => {
    const results = await check(
      countingWith(
        repetition(
          [
            guard(
              atLeast(i, integer(0n)),
              assign(['i'], [add(i, integer(1n))]),
            ),
          ],
          { invariant: less(i, integer(0n)), variant: i },
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      variantBefore: 1n,
    });
  });

  it('reports the state and the variant before an alternative body with an undefined guard, with no after-state from its other branch', async () => {
    const results = await check(
      countingWith(
        alternative([
          guard(equal(div(n, i), integer(0n)), skip()),
          guard(less(i, n), assign(['i'], [subtract(i, integer(1n))])),
        ]),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      variantBefore: 1n,
    });
  });
});

describe('a refuted step whose body reaches only states that lower the variant', () => {
  it('reports the state and the variant before a body whose nested loop’s invariant does not hold on entry, with no after-state', async () => {
    const results = await check(
      countingWith(
        repetition(
          [guard(equal(i, integer(0n)), assign(['i'], [integer(1n)]))],
          {
            invariant: equal(i, integer(1n)),
            variant: subtract(integer(1n), i),
          },
        ),
      ),
      { domain: smallDomain },
    );

    expect(resultFor(results, 'step lowers the variant')).toStrictEqual({
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { i: 0n, n: 1n },
      variantBefore: 1n,
    });
  });
});

describe('the obligations of a loop in the results', () => {
  const increasing = counting(add(i, integer(1n)), subtract(n, i));

  it('are named, the five loop obligations after the postcondition', async () => {
    const results = await check(increasing, { domain: smallDomain });

    expect(results.map(({ obligation }) => obligation)).toStrictEqual([
      'postcondition',
      'invariant on entry',
      'step keeps the invariant',
      'invariant and negated guards give the goal',
      'variant positive while a guard holds',
      'step lowers the variant',
    ]);
  });

  it('required test 11: under partial correctness are the three that apply to it, with no variant obligation', async () => {
    const results = await check(increasing, {
      domain: smallDomain,
      correctness: 'partial',
    });

    expect(results.map(({ obligation }) => obligation)).toStrictEqual([
      'postcondition',
      'invariant on entry',
      'step keeps the invariant',
      'invariant and negated guards give the goal',
    ]);
  });
});

describe('the entry obligation of a loop', () => {
  const x = variable('x');

  function settingXBeforeTheLoop(value: bigint) {
    return program({
      variables: { x: 'integer', i: 'integer', n: 'integer' },
      precondition: atLeast(n, integer(0n)),
      body: compose(
        assign(['x', 'i'], [integer(value), integer(0n)]),
        repetition([guard(less(i, n), assign(['i'], [add(i, integer(1n))]))], {
          invariant: and(
            equal(x, integer(2n)),
            and(atMost(integer(0n), i), atMost(i, n)),
          ),
          variant: subtract(n, i),
        }),
      ),
      postcondition: equal(x, integer(2n)),
    });
  }

  const domain = { ...smallDomain, x: { min: 0n, max: 3n } };

  it('required test 6: is stated about the state the loop is reached in, so x := 2 before a loop with invariant x = 2 proves it', async () => {
    const results = await check(settingXBeforeTheLoop(2n), { domain });

    expect(resultFor(results, 'invariant on entry')).toMatchObject({
      kind: 'proved over a domain',
    });
  });

  it('required test 6: is stated about the state the loop is reached in, so x := 3 before a loop with invariant x = 2 refutes it', async () => {
    const results = await check(settingXBeforeTheLoop(3n), { domain });

    expect(resultFor(results, 'invariant on entry')).toMatchObject({
      kind: 'refuted',
    });
  });
});

describe('a precondition fact about a name the loop body assigns', () => {
  it('required test 16: is not assumed by a loop obligation, so a goal that needs it is refuted', async () => {
    const startingAtZero = program({
      variables: { i: 'integer', n: 'integer' },
      precondition: and(atLeast(n, integer(0n)), equal(i, integer(0n))),
      body: repetition(
        [guard(less(i, n), assign(['i'], [add(i, integer(1n))]))],
        { invariant: atMost(integer(0n), i), variant: subtract(n, i) },
      ),
      postcondition: equal(i, n),
    });

    const results = await check(startingAtZero, { domain: smallDomain });

    expect(
      resultFor(results, 'invariant and negated guards give the goal'),
    ).toStrictEqual({
      kind: 'refuted',
      obligation: 'invariant and negated guards give the goal',
      counterexample: { i: 1n, n: 0n },
    });
  });
});

describe('a program refined through specification statements', () => {
  const x = variable('x');

  it('proves an increment specified with entry, by rule', async () => {
    const increment = program({
      variables: { x: 'integer' },
      precondition: equal(x, integer(0n)),
      body: specificationStatement({
        frame: ['x'],
        precondition: bool(true),
        postcondition: equal(x, add(entry('x'), integer(1n))),
      }),
      postcondition: equal(x, integer(1n)),
    });

    const results = await check(increment);

    expect(results).toMatchObject([
      {
        kind: 'proved by rule',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }],
      },
    ]);
  });

  it('proves a swap specified with entry, over a domain', async () => {
    const y = variable('y');
    const swap = program({
      variables: { x: 'integer', y: 'integer' },
      precondition: and(equal(x, constant('X')), equal(y, constant('Y'))),
      body: specificationStatement({
        frame: ['x', 'y'],
        precondition: bool(true),
        postcondition: and(equal(x, entry('y')), equal(y, entry('x'))),
      }),
      postcondition: and(equal(x, constant('Y')), equal(y, constant('X'))),
    });
    const values = { min: 0n, max: 2n };

    const results = await check(swap, {
      domain: { x: values, y: values, X: values, Y: values },
    });

    expect(results).toMatchObject([
      {
        kind: 'proved over a domain',
        obligation: 'postcondition',
        premises: [{ number: 1 }, { number: 2 }],
      },
    ]);
  });
});

describe('a partly refined program', () => {
  const x = variable('x');
  const y = variable('y');

  function copyingThen(rest: Statement) {
    return program({
      variables: { x: 'integer', y: 'integer' },
      precondition: equal(x, integer(0n)),
      body: compose(assign(['y'], [x]), rest),
      postcondition: equal(x, add(y, integer(1n))),
    });
  }

  function raisingBy(amount: bigint) {
    return specificationStatement({
      frame: ['x'],
      precondition: bool(true),
      postcondition: equal(x, add(entry('x'), integer(amount))),
    });
  }

  it('is checked against the specification statement it still holds, one step at a time, up to the code that replaces it', async () => {
    const steps = [
      copyingThen(raisingBy(1n)),
      copyingThen(assign(['x'], [add(x, integer(1n))])),
    ];

    const results = await Promise.all(steps.map((step) => check(step)));

    expect(results).toMatchObject([
      [{ kind: 'proved by rule', obligation: 'postcondition' }],
      [{ kind: 'proved by rule', obligation: 'postcondition' }],
    ]);
  });

  it('is refused, never proved, when the specification statement gives the frame a value that is not defined everywhere', async () => {
    const z = variable('z');
    const dividing = program({
      variables: { x: 'integer', y: 'integer', z: 'integer' },
      precondition: equal(z, integer(1n)),
      body: specificationStatement({
        frame: ['x'],
        precondition: bool(true),
        postcondition: equal(x, div(y, z)),
      }),
      postcondition: equal(x, y),
    });

    const results = await check(dividing, {
      domain: {
        x: { min: 0n, max: 1n },
        y: { min: 0n, max: 1n },
        z: { min: 0n, max: 1n },
      },
    });

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'quantifier range not declared',
      },
    ]);
  });

  it('is refuted when the specification statement it holds does not give the postcondition', async () => {
    const results = await check(copyingThen(raisingBy(2n)), {
      domain: { x: { min: 0n, max: 3n }, y: { min: 0n, max: 3n } },
    });

    expect(results).toMatchObject([
      { kind: 'refuted', obligation: 'postcondition' },
    ]);
  });
});

describe('a postcondition that names a logical constant the precondition does not pin', () => {
  it('is read for every value of the constant, so it is refuted with the constant’s value in the counterexample', async () => {
    const settingXToZero = program({
      variables: { x: 'integer' },
      precondition: bool(true),
      body: assign(['x'], [integer(0n)]),
      postcondition: equal(variable('x'), constant('X')),
    });

    const results = await check(settingXToZero, {
      domain: { x: { min: 0n, max: 1n }, X: { min: 0n, max: 1n } },
    });

    expect(results).toStrictEqual([
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { X: 1n },
      },
    ]);
  });
});
