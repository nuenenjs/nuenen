# @nuenen/interpreter: Edsger W. Dijkstra's guarded commands, run, for JavaScript and TypeScript

Give `run` a program value built with `@nuenen/calculus`, a start state and a strategy for choosing among true guards,
and get back what happened on each run. A run is a bounded experiment, never a proof: every report says
`bounded: true`. To prove a program, use `@nuenen/check`.

## Use

```ts
import { alternative, assign, bool, guard, integer, program } from '@nuenen/calculus';
import { run } from '@nuenen/interpreter';

const eitherOneOrTwo = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: alternative([
    guard(bool(true), assign(['x'], [integer(1n)])),
    guard(bool(true), assign(['x'], [integer(2n)])),
  ]),
  postcondition: bool(true),
});

run(eitherOneOrTwo, { strategy: 'uniform', seed: 42, maxSteps: 100, start: { x: 0n } });
// { bounded: true, strategy: 'uniform', seeds: [42],
//   runs: [{ seed: 42, outcome: 'terminated', final: { x: ... }, steps: 1 }] }
```

## Strategies

The strategy decides which command runs if several guards hold at once.

- `uniform` picks uniformly at random from a generator seeded with `seed` (0 when left out). The generator is its own,
  not `Math.random`, so the same seed gives the same run in Node.js and in every browser. Each run carries its seed.
- `many seeds` runs `seeds` times (1 when left out), with the seeds `seed`, `seed + 1`, and so on.
- `adversarial` searches the choices depth first for a run that fails, aborts or reaches the step limit, and reports
  the first one it finds. When every run it tries terminates cleanly, it reports the first run. It tries at most
  `maxSteps` runs and draws no seed, so its report lists none.
- `exhaustive` is not available yet: `run` throws rather than return a partial report.

## Runs

Each run has an `outcome`, the number of `steps` it took and its `final` state:

- `terminated`: the body ended and the postcondition holds.
- `aborted`: an `abort` ran, or no guard of an alternative was true.
- `failed`: a condition was false or not defined (see below).
- `step limit`: a loop was about to start another iteration after `maxSteps` steps. The limit is checked before each
  iteration, so a run without loops always finishes.

An aborted or failed run has a `failure` with its `kind`, a `message`, and where it happened: its `position` as a path
from the program (`precondition`, `body`, `body.statements[1]`, `body.commands[0].body`, `postcondition`), its
`loopDepth` (how many loops enclose it) and its `callDepth` (0, since program values have no calls yet).

The kinds are `precondition`, `postcondition`, `assertion`, `invariant` and `variant` for a condition that is false, the
same names after `undefined ` for one that is not defined in the state (a division by zero, a missing variable),
`undefined guard`, `undefined value` for an assigned or declared value that is not defined, `abort`, and
`specification statement`: the interpreter cannot run a specification statement, so reaching one fails the run.

A loop's invariant is checked before every iteration and when the loop ends; its variant must be at least 0 while a
guard is true and must go down with every iteration.

## Logical constants

A logical constant (`constant('C')`) gets its value before the run starts, from the caller's `constants` option, or
else from an equation `C = <expression>` among the precondition's conjuncts, evaluated in the start state. When it has
neither, `run` throws and names the constant; it never invents a value. A caller's value takes the place of the
equation, and the precondition is then checked as usual, so a value that contradicts the equation fails the run at
the start with kind `precondition`. Constants appear in the final state beside the variables.

## Requirements

Node.js 26.0.0 or later, or a current browser. The package ships TypeScript sources that Node.js runs by type
stripping, and it reads and writes no files.

## License

MIT
