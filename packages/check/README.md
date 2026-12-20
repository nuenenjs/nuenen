# @nuenen/check: Edsger W. Dijkstra's proof obligations, decided, for JavaScript and TypeScript

Give `check` a program value built with `@nuenen/calculus` and get back one result per proof obligation, in the order
`obligations` lists them, each saying how the obligation was decided: by rule, by the z3 solver, over a finite domain
you declare, or by sampling. Only the first three are proofs, and a result never claims more than its decider showed.

## Requirements

Node.js 26.0.0 or later, or a current browser. The package ships TypeScript sources that Node.js runs by type
stripping, and it reads and writes no files. The solver route needs `@nuenen/smt` with its optional peer `z3-solver`,
in Node.js only; a browser gets `refused` wherever the solver would be needed.

## Derive first

Write the specification, then the invariant and the variant, and only then the body; `check` then confirms what the
derivation argued. The `@nuenen/calculus` derivation guide walks through that order. Checking a program written without
it works the same way, but it is the weaker route: when an obligation fails, the invariant has to be guessed after the
fact.

The examples below share these imports and names:

```ts
import {
  add, and, assign, atLeast, atMost, bool, compose, constant, entry, equal, guard, integer, less, program, repetition,
  specificationStatement, subtract, variable, type Expression,
} from '@nuenen/calculus';
import { check } from '@nuenen/check';

const x = variable('x');
const y = variable('y');
const i = variable('i');
const n = variable('n');
```

## The walking skeleton

One assignment, `x := x + 1`, from `x = 0` to `x = 1`. Its one obligation, `postcondition`, says that the precondition
implies the body's weakest precondition of the postcondition: `x = 0` implies `x + 1 = 1`. The rules reduce that to
`true`, so no solver is loaded:

```ts
const increment = program({
  variables: { x: 'integer' },
  precondition: equal(x, integer(0n)),
  body: assign(['x'], [add(x, integer(1n))]),
  postcondition: equal(x, integer(1n)),
});

const [skeleton] = await check(increment);

skeleton.kind; // 'proved by rule'
skeleton.obligation; // 'postcondition'
skeleton.premises.map(({ number }) => number); // [1, 2, 3]
```

Every proved result carries the premises its proof rests on. The first two are the same for every proof:

1. The transformers of `calculus`, the SMT-LIB emitter of `smt` and the solver are right. Each is tested, not proved.
2. Integers are `bigint`, so the arithmetic of the proof is the arithmetic that runs. The proof is about a machine
   without limits.

Then comes one premise, numbered on from 3, for each step `check` took between the obligation `calculus` states and
the verdict, in the order it took them:

- the variant pinned: in `step lowers the variant`, the fresh constant for the variant before the step replaced by the
  variant itself;
- the one-point rule: a specification statement's quantified frame replaced by the values the statement gives it;
- the rules: substituting the values an antecedent fixes and computing with integer literals, for `proved by rule`;
- the subrange assumption: each name declared with a subrange read only inside it, for a `proved by the solver` whose
  obligation reads such a name.

The skeleton's third premise is the rules.

## The seven results

| `kind`                 | What it means                                                         | Proof? | Carries                                    |
| ---------------------- | --------------------------------------------------------------------- | ------ | ------------------------------------------ |
| `proved by rule`       | the rules reduced the obligation to `true`                            | yes    | `premises`                                 |
| `proved by the solver` | z3 found the obligation's negation unsatisfiable                      | yes    | `premises`                                 |
| `proved over a domain` | the obligation holds in every state of the finite domain you declared | yes    | `premises`, `domain`                       |
| `refuted`              | a state where the obligation is false                                 | no     | `counterexample`, and loop values (below)  |
| `checked by sampling`  | no sampled state made it false                                        | no     | `samples`, `seed`                          |
| `unknown`              | the solver gave up, for example when the time budget ran out          | no     | `budgetMs`, `reason`                       |
| `refused`              | the obligation needs something the chosen decider does not support   | no     | `reason`                                   |

A `proved over a domain` result is a proof only of the obligation over that domain: say so wherever you report it.
Its `domain` gives each name the obligation reads with the range it was enumerated over, cut down to the name's
subrange where it has one.
[`docs/results.md`](docs/results.md) explains each result, why a sampled, unknown or refused result is never a proof,
and the refusal reasons. A `refused` result's `reason` is one of `solver not available`, `solver failed`,
`obligation not expressible in SMT-LIB`, `empty or inverted domain`, `name without a finite domain`,
`domain entry of another kind than its name`, `domain entry outside its subrange`, `quantifier range not declared` and
`undefined in a checked state`.

## Choosing a decider

`check` tries the rules first for every obligation. What it does with an obligation the rules cannot reduce depends on
the options:

| Option        | Values                                                     | What it does                                                                                                    |
| ------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `domain`      | `{ min, max }` for an integer name, or `'boolean'`         | enumerates every state of the finite domain; a subrange name is enumerated only inside its subrange             |
| `samples`     | a whole number of 1 or more                                | samples that many states with fast-check, each name drawn from its declared type (see Declared types)           |
| `seed`        | a whole number from -2147483648 to 2147483647              | the seed fast-check samples from, reported as given; read only with `samples`                                   |
| neither       |                                                            | asks z3 through `@nuenen/smt` with each name's declared sort, a subrange name read inside its subrange          |
| `budgetMs`    | `0` (no time limit) or a whole number from 1 to 2147482647 | the time z3 may take per obligation, 10 000 by default; enumeration and sampling ignore it                      |
| `correctness` | `'total'` (the default) or `'partial'`                     | `'partial'` leaves out the two variant obligations of each loop                                                 |
| `workers`     | a whole number of 0 (the default) or more                  | decides in up to that many Workers (see Workers); with `loadSolver` the check stays in the calling thread       |
| `loadSolver`  | a function that resolves to `@nuenen/smt`'s seam           | replaces the way `check` loads `@nuenen/smt`                                                                    |

`check` rejects, before deciding anything, each numeric option (`samples`, `seed`, `budgetMs` and `workers`) that is
not a whole number within the values above, with a `RangeError` naming the option; and, with a `TypeError`, `domain`
together with `samples`, `seed` without `samples`, a `domain` entry that is neither `'boolean'` nor `{ min, max }`
with two `bigint` bounds, and a `correctness` other than the two above. A domain entry that fits the option's shape
but not the program comes back `refused` for each obligation that reads its name: an entry of the other kind than the
name's declared type, such as a range for a boolean, or a range that lies wholly outside the name's subrange.

### Declared types

The deciders read a name with the type the program declares for it where the obligation speaks: the program's
variables for `postcondition`, `subrange narrowing` and `invariant on entry`, and for a loop's other four obligations
also the local blocks around the loop, the innermost first. Any other name, such as one the precondition reads but the
program never declares, is read for every value, so a local block's subrange never bounds a free name of the same
spelling. An obligation inside a loop body, such as a narrowing there, reads the program's variables alone, which may
refute or refuse where a reading with the loop's local types would prove.

Here one program goes through each decider:

```ts
const step = program({
  variables: { x: 'integer' },
  precondition: atLeast(x, integer(0n)),
  body: assign(['x'], [add(x, integer(1n))]),
  postcondition: atLeast(x, integer(1n)),
});

await check(step, { domain: { x: { min: -3n, max: 3n } } });
// [{ kind: 'proved over a domain', obligation: 'postcondition', premises: [...], domain: { x: { min: -3n, max: 3n } } }]
await check(step, { samples: 100, seed: 42 });
// [{ kind: 'checked by sampling', obligation: 'postcondition', samples: 100, seed: 42 }]
await check(step, { loadSolver: () => Promise.reject(new Error('no solver here')) });
// [{ kind: 'refused', obligation: 'postcondition', reason: 'solver not available' }]
```

Without options and with `z3-solver` installed, the same call answers `proved by the solver`. `loadSolver` replaces the
way `check` loads `@nuenen/smt`; the last line uses it to show what a browser, or a Node.js install without
`z3-solver`, gets.

## Loops

Each repetition yields five obligations, named in the results: `invariant on entry`, `step keeps the invariant`,
`invariant and negated guards give the goal`, `variant positive while a guard holds` and `step lowers the variant`.
They follow _The Science of Programming_ Ch.11. With `{ correctness: 'partial' }` the two about the variant are left
out.

The examples count `i` up to `n`, with a step and a variant to choose:

```ts
const counting = (next: Expression, variant: Expression) =>
  program({
    variables: { i: 'integer', n: 'integer' },
    precondition: atLeast(n, integer(0n)),
    body: compose(
      assign(['i'], [integer(0n)]),
      repetition([guard(less(i, n), assign(['i'], [next]))], {
        invariant: and(atMost(integer(0n), i), atMost(i, n)),
        variant,
      }),
    ),
    postcondition: equal(i, n),
  });
const small = { i: { min: 0n, max: 3n }, n: { min: 0n, max: 3n } };
```

### A step that does not lower the variant

An off-by-one step, `i := i + 0`, never moves. The refuted step reports the state before it, the state after it, and
the variant in each:

```ts
const stuck = await check(counting(add(i, integer(0n)), subtract(n, i)), { domain: small });

stuck.find(({ obligation }) => obligation === 'step lowers the variant');
// {
//   kind: 'refuted',
//   obligation: 'step lowers the variant',
//   counterexample: { i: 0n, n: 1n },
//   after: { i: 0n, n: 1n },
//   variantBefore: 1n,
//   variantAfter: 1n,
// }
```

`after` and `variantAfter` are left out when the step reaches no state from the counterexample, as when its body
aborts.

### A variant that goes negative

The variant must stay positive while a guard holds. `n - i - 2` is `-1` when `i = 0` and `n = 1`, and the refuted
bound reports that value:

```ts
const low = await check(counting(add(i, integer(1n)), subtract(subtract(n, i), integer(2n))), { domain: small });

low.find(({ obligation }) => obligation === 'variant positive while a guard holds');
// { kind: 'refuted', obligation: 'variant positive while a guard holds', counterexample: { i: 0n, n: 1n }, variantBefore: -1n }
```

## Specification statements and `entry`

A program may still hold a specification statement where code will go; `check` checks the rest of the program against
it, so each refinement step can be checked on its own. These two are specified with `entry(x)`, the value `x` had when
the statement started. An increment is proved by rule:

```ts
const specifiedIncrement = program({
  variables: { x: 'integer' },
  precondition: equal(x, integer(0n)),
  body: specificationStatement({
    frame: ['x'],
    precondition: bool(true),
    postcondition: equal(x, add(entry('x'), integer(1n))),
  }),
  postcondition: equal(x, integer(1n)),
});

await check(specifiedIncrement);
// [{ kind: 'proved by rule', obligation: 'postcondition', premises: [...] }]
```

A swap relates the final values to the starting ones through the logical constants `X` and `Y`, which the precondition
pins, and is proved over a domain:

```ts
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

await check(swap, { domain: { x: values, y: values, X: values, Y: values } });
// [{ kind: 'proved over a domain', obligation: 'postcondition', premises: [...], domain: { x: values, y: values, X: values, Y: values } }]
```

## Logical constants

Every decider reads a logical constant for every value it can take. A postcondition that names a constant the
precondition does not pin with an equation therefore has to hold for all of them, and a counterexample gives the
constant a value that breaks it:

```ts
const settingXToZero = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: assign(['x'], [integer(0n)]),
  postcondition: equal(x, constant('X')),
});

await check(settingXToZero, { domain: { x: { min: 0n, max: 1n }, X: { min: 0n, max: 1n } } });
// [{ kind: 'refuted', obligation: 'postcondition', counterexample: { X: 1n } }]
```

A counterexample holds the names the obligation reads once the program's statements are applied, so `x`, assigned
before the postcondition is reached, is not in it.

## Workers

`{ workers: n }` decides the obligations in up to `n` Workers (`worker_threads` in Node.js, Web Workers in a browser),
dealt round robin. The results are exactly those of the sequential run, in the same order, except with `samples` and
no `seed`: each Worker then picks its own seed, as each sequential run does, so the seeds and the states sampled
differ from run to run. Give a `seed` to make sampled results repeat. The default is `0`, which
decides in the calling thread; a count that is not a whole number of zero or more throws a `RangeError`. A check given
`loadSolver` stays in the calling thread, because a function cannot be sent to a Worker.

Each Worker that needs the solver loads its own z3 instance, and each instance reserves about 2 GB of address space.
Keep the count small, and leave Workers off where memory is tight, such as on a small CI runner.

## For AI coding agents

- Report a result by its `kind`. Only the three `proved` kinds are proofs; never round `checked by sampling`,
  `unknown` or `refused` up to proved, and never read an empty or partial list as "all proved".
- A `refuted` result is a real state: read its `counterexample`, and for a loop its `after` and variant values, before
  changing the invariant, the variant, the guard or the body.
- Prefer deriving (specification, invariant, variant, then body) over checking finished code; see the `@nuenen/calculus`
  derivation guide.
- Integers are `bigint` literals (`0n`). A domain's bounds are `bigint` too.

## Sources

[`ATTRIBUTION.md`](ATTRIBUTION.md) credits the works this package draws on.

## License

MIT
