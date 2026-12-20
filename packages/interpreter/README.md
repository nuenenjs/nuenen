# @nuenen/interpreter: Edsger W. Dijkstra's guarded commands, run, for JavaScript and TypeScript

Give `run` a program value built with `@nuenen/calculus`, a start state and a strategy for choosing among true guards,
and get back what happened on each run. Running a program is an experiment over the runs it tried, never a proof:
every report says `bounded: true`, whatever the strategy, the exhaustive one included. To prove a program, use
`@nuenen/check`.

## Requirements

Node.js 26.0.0 or later, or a current browser. The package ships TypeScript sources that Node.js runs by type
stripping, and it reads and writes no files.

## Derive first

Write the specification, then the invariant and the variant, and only then the body; the interpreter then lets you
watch the derived program choose among its true guards. [`docs/exploring-a-derivation.md`](docs/exploring-a-derivation.md)
derives one small program in that order and runs it under the exhaustive and adversarial strategies. The
`@nuenen/calculus` derivation guide explains the order itself.

## Choosing among true guards

When several guards of an alternative or a repetition hold at once, the program does not say which command runs. The
strategy decides. The examples below run one program whose two guards are both always true:

```ts
import { alternative, assign, bool, guard, integer, program } from '@nuenen/calculus';
import { run } from '@nuenen/interpreter';

const oneOrTwo = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: alternative([
    guard(bool(true), assign(['x'], [integer(1n)])),
    guard(bool(true), assign(['x'], [integer(2n)])),
  ]),
  postcondition: bool(true),
});
const start = { x: 0n };
```

### `uniform`

Picks uniformly at random among the true guards, from a generator seeded with `seed` (0 when left out). The generator
is the package's own, not `Math.random`, so a seed gives the same run in Node.js and in every browser. The report lists
the seed, and so does each run:

```ts
run(oneOrTwo, { strategy: 'uniform', seed: 42, maxSteps: 100, start });
// { bounded: true, strategy: 'uniform', seeds: [42],
//   runs: [{ seed: 42, outcome: 'terminated', final: { x: 2n }, steps: 1 }] }

run(oneOrTwo, { strategy: 'uniform', seed: 7, maxSteps: 100, start });
// { bounded: true, strategy: 'uniform', seeds: [7],
//   runs: [{ seed: 7, outcome: 'terminated', final: { x: 1n }, steps: 1 }] }
```

### `many seeds`

Runs `seeds` times (1 when left out) with the seeds `seed`, `seed + 1`, and so on, one run per seed:

```ts
run(oneOrTwo, { strategy: 'many seeds', seed: 10, seeds: 4, maxSteps: 100, start });
// { bounded: true, strategy: 'many seeds', seeds: [10, 11, 12, 13],
//   runs: [
//     { seed: 10, outcome: 'terminated', final: { x: 2n }, steps: 1 },
//     { seed: 11, outcome: 'terminated', final: { x: 2n }, steps: 1 },
//     { seed: 12, outcome: 'terminated', final: { x: 1n }, steps: 1 },
//     { seed: 13, outcome: 'terminated', final: { x: 2n }, steps: 1 },
//   ] }
```

### `adversarial`

Searches the choices depth first for a run that fails, aborts or reaches the step limit, and reports the first one it
finds. When every run it tries terminates cleanly, it reports the first run. It tries at most `maxSteps` runs and draws
no seed, so its report lists none:

```ts
run(oneOrTwo, { strategy: 'adversarial', maxSteps: 100, start });
// { bounded: true, strategy: 'adversarial', seeds: [],
//   runs: [{ outcome: 'terminated', final: { x: 1n }, steps: 1 }] }
```

### `exhaustive`

Runs once for every sequence of choices among true guards, depth first, and draws no seed. Besides the runs, the
report carries an `exhaustive` summary:

- `reachedStates`: how many distinct states the runs passed through, the start and final states included.
- `cycles`: for each loop that returned to a state it had already been in at the top of an iteration, the states from
  that one up to the last iteration before the return. A step that returns to such a state cannot lower the variant, so its run also fails with kind `variant`.
- `aborts`: for each run that aborted, the states it passed through.
- `longestPath`: the most steps any run took.

A path that hits `maxSteps` stops there with outcome `step limit`, so even the exhaustive search is bounded by
`maxSteps` and by the one start state you give it.

```ts
run(oneOrTwo, { strategy: 'exhaustive', maxSteps: 100, start });
// { bounded: true, strategy: 'exhaustive', seeds: [],
//   runs: [
//     { outcome: 'terminated', final: { x: 1n }, steps: 1 },
//     { outcome: 'terminated', final: { x: 2n }, steps: 1 },
//   ],
//   exhaustive: { reachedStates: 3, cycles: [], aborts: [], longestPath: 1 } }
```

## A cycle, an abort and the longest path

This loop goes from `x = 0` to 1. From 1 it can go back to 0, or set `x` to 3 and abort. The variant `2 - x` claims the
loop ends, and the exhaustive strategy shows where it does not:

```ts
import { abort, compose, equal, integer, repetition, subtract, variable } from '@nuenen/calculus';

const x = variable('x');

const backOrBreak = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: repetition(
    [
      guard(equal(x, integer(0n)), assign(['x'], [integer(1n)])),
      guard(equal(x, integer(1n)), assign(['x'], [integer(0n)])),
      guard(equal(x, integer(1n)), compose(assign(['x'], [integer(3n)]), abort())),
    ],
    { invariant: bool(true), variant: subtract(integer(2n), x) },
  ),
  postcondition: bool(true),
});

run(backOrBreak, { strategy: 'exhaustive', maxSteps: 10, start: { x: 0n } });
// { bounded: true, strategy: 'exhaustive', seeds: [],
//   runs: [
//     { outcome: 'failed', final: { x: 0n }, steps: 2,
//       failure: { kind: 'variant', position: 'body', loopDepth: 1, callDepth: 0,
//                  message: 'the step did not lower the variant: 1 before, 2 after' } },
//     { outcome: 'aborted', final: { x: 3n }, steps: 3,
//       failure: { kind: 'abort', position: 'body.commands[2].body.statements[1]', loopDepth: 1, callDepth: 0,
//                  message: 'abort was executed' } },
//   ],
//   exhaustive: {
//     reachedStates: 3,
//     cycles: [[{ x: 0n }, { x: 1n }]],
//     aborts: [[{ x: 0n }, { x: 1n }, { x: 3n }]],
//     longestPath: 3,
//   } }
```

Read it as: from 0 the loop can come back to 0 through 1, which is the cycle; it can abort after 0, 1 and 3; and no
path takes more than 3 steps. Nothing here says what happens from another start state.

## Runs

Each run has an `outcome`, the number of `steps` it took and its `final` state:

- `terminated`: the body ended and the postcondition holds.
- `aborted`: an `abort` ran, or no guard of an alternative was true.
- `failed`: a condition was false or not defined (see below).
- `step limit`: a loop was about to start another iteration after `maxSteps` steps. The limit is checked before each
  iteration, so a run without loops always finishes. It is checked before a command is chosen, so the exhaustive
  search reports one such run where the limit cuts it, not one for each true guard.

`maxSteps` must be a whole number, 0 or more; `seed`, when given, a whole number; and `seeds`, when given, a whole
number, 1 or more. `run` throws a `RangeError` that names the option for any other value (`NaN`, `Infinity`, a
fraction, a negative number), so no option lets a run go without a step bound. It throws a `RangeError` too for a
`strategy` other than the four above, before any run, rather than run it as another strategy.

A repetition whose guards are all false ends; it does not abort.

An aborted or failed run has a `failure` with its `kind`, a `message`, and where it happened: its `position` as a path
from the program (`precondition`, `body`, `body.statements[1]`, `body.commands[0].body`, `postcondition`), its
`loopDepth` (how many loops enclose it) and its `callDepth` (0, since program values have no calls yet). A failure of
a loop's own invariant or variant has the loop's position and counts the loop in its `loopDepth`.

The run's `final` state is the state it stopped in; the `failure` holds no state of its own. `failure.kind` has the
exported type `FailureKind`, a union of exactly these strings: `precondition`, `postcondition`, `assertion`,
`invariant` and `variant` for a condition that is false; the same names after `undefined ` for one that is not defined
in the state (a division by zero, a missing variable); `undefined guard`; `undefined value` for an assigned or declared
value that is not defined; `abort`; and `specification statement`: the interpreter cannot run a specification
statement, so reaching one fails the run.

A loop's invariant is checked before every iteration and when the loop ends. While a guard is true its variant must be
at least 0, and each iteration must lower it.

## Logical constants

A logical constant (`constant('C')`) gets its value before the run starts, from the caller's `constants` option, or
else from an equation `C = <expression>` among the precondition's conjuncts, evaluated in the start state. When it has
neither, `run` throws and names the constant; it never invents a value. A caller's value takes the place of the
equation, and the precondition is then checked as usual, so a value that contradicts the equation fails the run at
the start with kind `precondition`. Constants appear in the final state beside the variables. A name such as
`toString` or `constructor` is an ordinary name here, for a constant, a variable or a local name alike: the
interpreter reads only the names a state holds itself.

## For AI coding agents

- Every report reads `bounded: true`. Never report a run, many seeds, an adversarial search that found nothing, or an
  exhaustive search with no failure as a proof; prove the program with `@nuenen/check`.
- Always pass and report the `seed` for `uniform` and `many seeds`, so the run can be replayed.
- Read a failed run's `failure.kind` and `position` before changing the invariant, the variant, a guard or the body.
- Prefer deriving (specification, invariant, variant, then body) over running finished code; see
  [`docs/exploring-a-derivation.md`](docs/exploring-a-derivation.md).
- Integers are `bigint` literals (`0n`), in the start state, in `constants` and in every final state.

## Sources

[`ATTRIBUTION.md`](ATTRIBUTION.md) says what this package draws on.

## License

MIT
