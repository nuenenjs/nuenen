# Exploring a derived program with @nuenen/interpreter

This guide derives one small program with a free choice in it, in the order the packages are meant for: the
specification first, then the invariant and the variant, and the body last. It then runs the program under the
exhaustive and adversarial strategies, first as derived and then with a wrong step. It is written for developers new to
the method and for AI coding agents. Every code block runs as written in the package's tests.

The runs are experiments from one start state. They show what the program does there, and they find mistakes fast,
but no run is a proof: every report reads `bounded: true`. The proof is `@nuenen/check`'s job.

## The task

Two piles hold `a` and `b` tokens. Move every token from the first pile to the second, one or two at a time, in any
order. The program is free to choose how many to move whenever both moves are possible.

```ts
import {
  add, and, assign, atLeast, constant, equal, guard, integer, program, repetition, specificationStatement, subtract,
  variable,
} from '@nuenen/calculus';
import { run } from '@nuenen/interpreter';

const a = variable('a');
const b = variable('b');
const total = add(constant('A'), constant('B'));
const start = { a: 3n, b: 4n };
```

## 1. The specification

The logical constants `A` and `B` name the piles' sizes at the start. The precondition fixes them with equations, so
the interpreter takes their values from the start state; the postcondition says the first pile is empty and the second
holds every token:

```ts
const precondition = and(
  and(equal(constant('A'), a), equal(constant('B'), b)),
  atLeast(a, integer(0n)),
);
const postcondition = and(equal(a, integer(0n)), equal(b, total));

const specified = program({
  variables: { a: 'integer', b: 'integer' },
  precondition,
  body: specificationStatement({ frame: ['a', 'b'], precondition, postcondition }),
  postcondition,
});
```

The program value exists from this step on, and the interpreter can already run it. It stops at the specification
statement, since there is no code there yet:

```ts
run(specified, { strategy: 'exhaustive', maxSteps: 50, start });
// runs: [{ outcome: 'failed', final: { a: 3n, b: 4n, A: 3n, B: 4n }, steps: 1,
//          failure: { kind: 'specification statement', position: 'body', loopDepth: 0, callDepth: 0,
//                     message: 'a specification statement cannot be run; refine it into code first' } }]
```

## 2. The invariant

Moving tokens never changes how many there are, and the first pile never goes below empty. Those two facts are the
invariant:

```ts
const invariant = and(equal(add(a, b), total), atLeast(a, integer(0n)));
```

The precondition makes it true at the start, since `a + b = A + B` there. When no move is possible, `a` is below 1 and
not below 0, so `a = 0`, and the invariant then gives `b = A + B`: the postcondition.

## 3. The variant

Each move takes at least one token from the first pile, and the pile never goes below empty while a move is possible.
Its size is the variant:

```ts
const variant = a;
```

## 4. The body

Two guarded commands, one per move. Each guard asks for enough tokens to make its move, which keeps `a` at or above 0
and lowers the variant; both moves keep the sum. When `a` is 2 or more, both guards are true and the program does not
say which runs:

```ts
const moveOne = guard(atLeast(a, integer(1n)), assign(['a', 'b'], [subtract(a, integer(1n)), add(b, integer(1n))]));
const moveTwo = guard(atLeast(a, integer(2n)), assign(['a', 'b'], [subtract(a, integer(2n)), add(b, integer(2n))]));

const derived = program({
  variables: { a: 'integer', b: 'integer' },
  precondition,
  body: repetition([moveOne, moveTwo], { invariant, variant }),
  postcondition,
});
```

## 5. Every choice from one start

The exhaustive strategy runs once for every sequence of choices. From 3 and 4 there are three: one, one, one; one,
two; and two, one. The interpreter checks the invariant before each iteration, the variant on each step and the
postcondition at the end of every run:

```ts
run(derived, { strategy: 'exhaustive', maxSteps: 50, start });
// { bounded: true, strategy: 'exhaustive', seeds: [],
//   runs: [
//     { outcome: 'terminated', final: { a: 0n, b: 7n, A: 3n, B: 4n }, steps: 3 },
//     { outcome: 'terminated', final: { a: 0n, b: 7n, A: 3n, B: 4n }, steps: 2 },
//     { outcome: 'terminated', final: { a: 0n, b: 7n, A: 3n, B: 4n }, steps: 2 },
//   ],
//   exhaustive: { reachedStates: 4, cycles: [], aborts: [], longestPath: 3 } }
```

The adversarial strategy searches the same choices for a run that goes wrong. It finds none, so it reports the first
run it tried:

```ts
run(derived, { strategy: 'adversarial', maxSteps: 50, start });
// { bounded: true, strategy: 'adversarial', seeds: [],
//   runs: [{ outcome: 'terminated', final: { a: 0n, b: 7n, A: 3n, B: 4n }, steps: 3 }] }
```

## 6. A wrong step

Suppose the second move gives the second pile only one of the two tokens it takes. The sum is no longer kept, and the
runs that make that move say so at the next check of the invariant:

```ts
const moveTwoLosingOne = guard(
  atLeast(a, integer(2n)),
  assign(['a', 'b'], [subtract(a, integer(2n)), add(b, integer(1n))]),
);
const wrong = program({
  ...derived,
  body: repetition([moveOne, moveTwoLosingOne], { invariant, variant }),
});

run(wrong, { strategy: 'adversarial', maxSteps: 50, start });
// { bounded: true, strategy: 'adversarial', seeds: [],
//   runs: [{ outcome: 'failed', final: { a: 0n, b: 6n, A: 3n, B: 4n }, steps: 2,
//            failure: { kind: 'invariant', position: 'body', loopDepth: 1, callDepth: 0,
//                       message: 'the invariant is false' } }] }
```

The failure names the loop's position and the state in which the invariant broke. The exhaustive strategy reports
every run, and two of its three fail the same way, one after each order in which the wrong move can come.

## What the runs showed

From `a = 3` and `b = 4`, the derived program ends with every token moved whichever moves it picks, and the wrong one
does not. Nothing here covers another start state. The argument in steps 2 to 4 covers every start that meets the
precondition, and `@nuenen/check` turns that argument into obligations and decides them.
