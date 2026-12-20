# Deciding a derivation with @nuenen/smt

This guide builds one small program in the order the Nuenen packages are meant for, the specification first, then the
invariant and the variant, and the body last, and asks z3 about each proof obligation along the way. It is written for
developers new to the method and for AI coding agents. The package's tests, in `src/z3-adapter.test.ts`, decide each
program below and check the answers shown.

## The task

Set `total` to `m * m`, for any `m` that is not negative, by adding up the first `m` odd numbers: 1, 3, 5 and so on.

```ts
import {
  add, and, assign, atLeast, atMost, compose, equal, guard, integer, less, multiply, obligations, program, repetition,
  specificationStatement, subtract, variable, type Expression, type Program,
} from '@nuenen/calculus';
import { createZ3Adapter, toSmtLib } from '@nuenen/smt';

const count = variable('count');
const total = variable('total');
const m = variable('m');
const zero = integer(0n);
const one = integer(1n);
const variables = { count: 'integer', total: 'integer', m: 'integer' } as const;

const adapter = createZ3Adapter();
const decide = (value: Program) =>
  Promise.all(
    obligations(value).map(async (obligation) => [
      obligation.name,
      (await adapter.decide(toSmtLib(obligation), 2000)).status,
    ]),
  );
```

One adapter serves the whole guide: each adapter holds a z3 instance of its own. Call `await adapter.dispose()` when you
are done.

## 1. The specification

The caller promises that `m` is not negative; the program promises that `total` ends as the square of `m`. Until there
is a body, a specification statement that may change `count` and `total` stands in for it:

```ts
const precondition = atLeast(m, zero);
const postcondition = equal(total, multiply(m, m));

const specified = program({
  variables,
  precondition,
  body: specificationStatement({ frame: ['count', 'total'], precondition, postcondition }),
  postcondition,
});

await decide(specified);
// [['postcondition', 'unsat']]
```

## 2. The invariant

Put a counter in place of `m`: after `count` odd numbers, `total` is the square of `count`. Keeping `count` between 0
and `m` lets the loop stop exactly at `m`:

```ts
const invariant = and(and(atLeast(count, zero), atMost(count, m)), equal(total, multiply(count, count)));
```

Both counters at 0 make it true at the start. Once `count` is no longer below `m`, the bound gives `count = m`, and the
last conjunct becomes the postcondition.

## 3. The variant

`m - count`, the number of odd numbers still to add. The invariant keeps it at 0 or more, and every step takes 1 off
it.

## 4. The body

Start both at 0. While `count` is below `m`, add the next odd number, `2 * count + 1`, and move `count` on, in one
concurrent assignment so the odd number is computed from the old `count`. The new total is a parameter here so that
step 5 can swap it:

```ts
const squares = (nextTotal: Expression) =>
  program({
    variables,
    precondition,
    body: compose(
      assign(['count', 'total'], [zero, zero]),
      repetition(
        [guard(less(count, m), assign(['count', 'total'], [add(count, one), nextTotal]))],
        { invariant, variant: subtract(m, count) },
      ),
    ),
    postcondition,
  });
const nextOdd = add(multiply(integer(2n), count), one);

await decide(squares(add(total, nextOdd)));
// [
//   ['postcondition', 'unsat'],
//   ['invariant on entry', 'unsat'],
//   ['step keeps the invariant', 'unsat'],
//   ['invariant and negated guards give the goal', 'unsat'],
//   ['variant positive while a guard holds', 'unsat'],
//   ['step lowers the variant', 'unsat'],
// ]
```

Every obligation is `unsat`: z3 found no state that breaks any of them, so the program is totally correct for its
specification, given that `calculus`, this package and z3 are right. The squares make these obligations nonlinear,
which z3 settles here well within the budget; a harder nonlinear obligation may come back `unknown` instead.
`@nuenen/check` reports the same through its solver route, with those premises attached.

## 5. A wrong step

Forget the `+ 1` and add `2 * count`, an even number. The total no longer stays a square, and z3 says so:

```ts
const keeps = obligations(squares(add(total, multiply(integer(2n), count)))).find(
  ({ name }) => name === 'step keeps the invariant',
);

await adapter.decide(toSmtLib(keeps), 2000);
// { status: 'sat', model: { ... } }: some state with count below m
```

The model is a state where the invariant and the guard hold but the step breaks the invariant: whatever `count` is,
the new total falls 1 short of the square of `count + 1`. z3 picks the state; any state it gives makes the obligation
false, which the test checks with `evaluate` from `@nuenen/calculus`. Read the model before changing anything, and
change the part the derivation got wrong, here the step, not the invariant to fit the step.
