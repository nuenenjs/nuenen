# Deriving a program with @nuenen/calculus

This guide builds one small program in the order the package is meant for: the specification first, then the
invariant and the variant, and the body last. It is written for developers new to the method and for AI coding agents.
Every code block runs as written in the package's tests.

## Why this order

Dijkstra's manuscripts put the structure of the proof ahead of the program, and treat proving a program after it is
finished as working in the wrong order (EWD340: The humble programmer, 1972; EWD361: Programming as a discipline of
mathematical nature, 1973). Reading that as the order this package recommends is an inference, not a rule the
manuscripts state. Checking a finished program stays possible; it is the weaker route, because the invariant then has
to be guessed after the fact.

## The task

Set `y` to three times `n`, for any `n` that is not negative, using only addition.

```ts
import {
  add, and, assign, atLeast, atMost, compose, equal, evaluate, guard, integer, less, multiply, obligations, program,
  repetition, residue, specificationStatement, subtract, variable, wp,
} from '@nuenen/calculus';

const i = variable('i');
const y = variable('y');
const n = variable('n');
const three = integer(3n);
```

## 1. The specification

The precondition says what the caller promises, the postcondition what the program delivers. Before there is a body, a
specification statement stands in for it, so the program value exists from the first step:

```ts
const precondition = atLeast(n, integer(0n));
const postcondition = equal(y, multiply(three, n));

const specified = program({
  variables: { i: 'integer', y: 'integer', n: 'integer' },
  precondition,
  body: specificationStatement({ frame: ['i', 'y'], precondition, postcondition }),
  postcondition,
});

obligations(specified).map(({ name }) => name); // ['postcondition']
```

## 2. The invariant

A loop reaches the postcondition step by step, so the invariant is a weaker form of it that is easy to start and easy
to keep. Let a new variable `i` take the place of `n`, and bound it by `n`:

```ts
const invariant = and(equal(y, multiply(three, i)), atMost(i, n));
```

When the loop stops with `i` no longer below `n`, the bound gives `i = n`, and the first conjunct becomes the
postcondition.

## 3. The variant

The variant is an integer that stays at or above zero while the loop runs and drops with every step, so the loop
cannot run for ever. The distance still to go does both:

```ts
const variant = subtract(n, i);
```

## 4. The start

`i, y := 0, 0` makes the invariant true. Its weakest precondition shows what the start needs:

```ts
const start = assign(['i', 'y'], [integer(0n), integer(0n)]);

wp(start, invariant);
// and(equal(integer(0n), multiply(three, integer(0n))), atMost(integer(0n), n))
evaluate(wp(start, invariant), { n: 4n }); // true
```

The first conjunct always holds and the second is the precondition.

## 5. The step and its guard

Each step moves `i` one closer to `n` and keeps `y` three times `i`. The residue is what the step needs that the
invariant does not already state:

```ts
const step = assign(['i', 'y'], [add(i, integer(1n)), add(y, three)]);

residue(step, invariant);
// and(equal(add(y, three), multiply(three, add(i, integer(1n)))), atMost(add(i, integer(1n)), n))
```

The first conjunct follows from `y = 3 * i` by arithmetic; the residue compares by form, so it keeps it, and
`@nuenen/check` confirms it. The second, `i + 1 <= n`, is what the guard must supply, so the guard is `i < n`.

## 6. The body

Put the parts together. The repetition carries the invariant and the variant it was derived with:

```ts
const tripled = program({
  variables: { i: 'integer', y: 'integer', n: 'integer' },
  precondition,
  body: compose(start, repetition([guard(less(i, n), step)], { invariant, variant })),
  postcondition,
});
```

## 7. The obligations

`obligations` lists what must hold for the program to be correct. Each argument above is one of them:

```ts
obligations(tripled).map(({ name, loop }) => [name, loop]);
// [
//   ['postcondition', undefined],
//   ['invariant on entry', 1],
//   ['step keeps the invariant', 1],
//   ['invariant and negated guards give the goal', 1],
//   ['variant positive while a guard holds', 1],
//   ['step lowers the variant', 1],
// ]
```

The obligations are predicates. Hand the program to `@nuenen/check`, which decides each one and gives its result.
`evaluate` in a few states is a spot check while you work, never a proof:

```ts
const [, onEntry, , atExit] = obligations(tripled);

evaluate(onEntry.predicate, { n: 4n }); // true
evaluate(atExit.predicate, { i: 4n, y: 12n, n: 4n }); // true
```

## When a step goes wrong

A wrong invariant, variant or guard shows up as an obligation that fails. Guard the loop with `i <= n` instead of
`i < n`, and the loop can run one step too far: the step no longer keeps `i <= n`, so in a state where `i` is already
`n` the obligation `step keeps the invariant` is false.

```ts
const tooFar = program({
  variables: { i: 'integer', y: 'integer', n: 'integer' },
  precondition,
  body: compose(start, repetition([guard(atMost(i, n), step)], { invariant, variant })),
  postcondition,
});
const [, , keeps] = obligations(tooFar);

evaluate(keeps.predicate, { i: 4n, y: 12n, n: 4n }); // false
```
