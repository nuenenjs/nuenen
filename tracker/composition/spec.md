# Spec: the packages and the plugin

The map's destination, written 2026-11-23 from the resolved tickets (Lars, 2026-11-23: "use the oracle's
recommendations for the interview round"). Each package is `@layzee/dijkstra-<name>`, runs in Node.js 26 and in
browsers, and is ready for `pstack:architect` to turn into types and signatures. Every package is built from this spec.
The Command Code branch `design/arena-proposals` is inspiration only (Lars, 2026-11-23: "The Command Code branch
should only serve as inspiration. The wayfinder map will steer our direction."); a "Borrow" line names what is worth
taking from it. Every claim about a source rests on the tickets' oracle answers, which cite it.

## What the packages support, in three levels

| Level | You write                                       | You get                                                                                                | Packages                                                                          |
| ----- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| 1     | Ordinary JavaScript or TypeScript               | Structured control enforced by lint; contracts checked at run time and by tests, labelled checked      | `lint`, `contracts`, `testing`                                                    |
| 2     | An algorithm as a guarded-command program value | Proof obligations, proved, refuted with a counterexample, or unknown; counterexamples as failing tests | `calculus`, `notation`, `check`, `smt`, `testing`, `interpreter`, `lint-calculus` |
| 3     | A specification, then the program, step by step | Guidance to derive the program from its specification, and exports to other checkers                   | the Claude Code plugin                                                            |

Structured programming lives at level 1 for any code base. Formal verification lives at level 2: it applies to code
written as program values, not to arbitrary JavaScript, because a JavaScript function cannot be proved (measured in
"Spike: one contract, three surfaces"). Level 1 code reaches level 2 by rewriting an algorithm as a program value, and
level 2 code reaches an application through the interpreter.

## The packages

### `calculus`

Programs and predicates as immutable data, built by a typed builder, and the transformers over them.

- Statements: skip, abort, assignment (concurrent, `x, y := e1, e2`), composition, alternative and repetition over
  guarded commands. Empty guard sets decided explicitly.
- Expressions: integers as `bigint` and booleans; quantifiers with a dummy, a range and a term; a conditional and/or
  for partial terms; logical constants relating initial and final values.
- Numbers: Euclidean `div` and `mod`, truncating `quot` and `rem`, exact division; subrange types over the unbounded
  integer, widening free and narrowing checked; every partial operation emits an "is defined" condition.
- Transformers: weakest precondition and weakest liberal precondition. A loop yields a sufficient precondition from its
  required invariant and variant, as obligations, with termination separate. Summed variants emit cross-command
  obligations.
- "Derive the guard": the part of a candidate step's precondition the invariant does not already give.
- A simplifier whose allowed and forbidden laws are published and tested per statement kind (no distribution over
  disjunction for nondeterministic statements).
- Borrow: the branch's immutable statement values and its tests of wp and wlp as a starting checklist.

### `notation`

The `gcl` tagged template: a notation for the same program values, with no features of its own. Holes carry values
(numbers, predicates, program parts), never text, and are validated by any Standard Schema validator, Zod included.
Parsed once per call site.

### `check`

Decides obligations without a solver and says how far each answer goes: proved by rule, proved exhaustively over a
declared domain, refuted with a counterexample that replays, not refuted after sampling, unknown, refused. Every proved
result lists its premises (the assumed properties of the operations). Partly refined programs are checked against the
contracts of their unrefined parts. fast-check is the sampler. Parallel checking over Workers gives the same results
as the sequential run. Borrow: the branch's Executor seam for Workers and its verdict type as a first draft.

### `smt`

SMT-LIB emission of an obligation's negation and a solver adapter: unsat is proved, sat is refuted with its model,
unknown stays unknown. An optional z3 adapter (39 MB of Wasm; a cross-origin-isolated page in browsers). Nonlinear
terms go to the solver with a time budget (Lars: "3: OK"); every partial term carries its definedness condition, so
no result rests on an unspecified value for division by zero.

### `interpreter`

Runs program values. Choice among true guards by strategy: seeded uniform (the seed always printed), many seeds,
adversarial, and exhaustive for small state spaces. The exhaustive mode checks the invariant in every reached state,
the variant on every step, reports cycles that never exit and aborts, and the longest path; it is reported as bounded,
never as proof. Failures report their text position plus loop and call depth. Generators drive the exhaustive search
internally. Proposed (Claude's design, for Lars): compile a verified program value to a plain JavaScript function on
`bigint`, so verified algorithms run in an application without the interpreter.

### `contracts`

Contracts for ordinary functions: requires, ensures, old values and a decreasing measure, with predicates passed as
thunks so a bundler can strip them. Checked at run time, never reported as proved; the docs present them as a safety
net for finished code. Guards only where a relation is claimed. The checked door for JavaScript `number` (refuses
non-integers, `NaN`, infinities, `-0`, values beyond the safe range, each by name). The word "invariant" is kept for
loops in the calculus, not used for contracts.

### `testing`

Turns contracts and program values into tests on `node:test` or Vitest. A refuted obligation becomes a failing test
and stays as a regression record. Property tests target each guarded command's own obligations from generated states
(fast-check), with whole traces as a second mode. "Checked by sampling" means partial correctness on the sampled
states; termination is reported separately.

### `lint`

ESLint rules for structured control in ordinary code, on by default with named opt-outs (Lars: "2: OK"): no labels, no
`continue`, no `break` out of a loop (fold the exit into the guard), no `return` inside a loop, no switch
fall-through, no loose equality, boolean guards free of side effects, no `var` and no mutable state shared across
calls. `do...while` and recursion allowed; guard clauses at the top of a function allowed, "one return at the end" an
opt-in.

### `lint-calculus`

Rules that read program and contract values through type information: a loop needs its invariant and variant, a
contract is referenced, the text of a `gcl` tag parses. Kept apart from `lint` so structured control needs no calculus.

### The Claude Code plugin (later)

Skills and agents that guide a derivation (specification, invariant by weakening the goal, variant, guarded steps,
each step's precondition computed), turn a refuted obligation into a recalculation rather than a patch, and pair it
with the lz-tdd cycle at the failing test. A TLA+ exporter read with pstack's `statechart` skill. Its shape is decided
after the packages.

## Dependencies

`calculus` has no dependencies. `notation`, `check`, `smt`, `interpreter`, `testing` and `lint-calculus` depend on
`calculus`; `testing` also on `check` and `contracts`; `smt` optionally on `z3-solver`. `contracts` and `lint` depend
on nothing of ours, so level 1 needs no calculus.

## Not in the first slice

Floating point; recursive procedures; unbounded nondeterminacy; a simulation layer with processes and a clock; class
and multi-object invariants; the TLA+ exporter; anything with language models (deferred by Lars).
