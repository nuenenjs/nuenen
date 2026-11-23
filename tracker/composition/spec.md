# Spec: the packages and the plugin

The map's destination, written 2026-11-23 from the resolved tickets (Lars, 2026-11-23: "use the oracle's
recommendations for the interview round"). Each package is `@layzee/dijkstra-<name>`, runs in Node.js 26 and in
browsers, and is ready for `pstack:architect` to turn into types and signatures. Every package is built from this spec.
The Command Code branch `design/arena-proposals` is inspiration only (Lars, 2026-11-23: "The Command Code branch
should only serve as inspiration. The wayfinder map will steer our direction."). Every claim about a source rests on
an oracle answer, cited where it is used.

Revised the same day after Lars asked whether the first version's limit on proof had been researched. It had not been
applied: the earlier prior-art research lists tools that prove ordinary JavaScript and TypeScript by reading the
source. A three-candidate design arena (Opus, Fable, Sonnet, with a Fable cross-judge) and two oracle consults on how
a proved program reaches execution replaced that limit; the record is in `.scratch/arena/verification-reach/` and
`.scratch/research/oracle-reach-notes-*.md` (git-ignored).

## What the packages support

| You write                                                       | You get                                                                                  | Packages                                                         |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Any JavaScript or TypeScript                                    | Structured control enforced by lint; contracts checked at run time and by sampled tests  | `lint`, `contracts`, `testing`                                   |
| TypeScript in the verifiable subset, with contracts in the body | Each obligation proved, refuted with a counterexample, unknown or refused, with premises | `source`, `calculus`, `check`, `smt`, `lint-calculus`, `testing` |
| A program as a value (builder or `gcl`), derived from its spec  | Derivation, nondeterministic choice, exhaustive exploration; shipped as printed source   | `calculus`, `notation`, `interpreter`, `source`                  |
| A specification first, then the program step by step            | Guidance through the derivation (later)                                                  | the Claude Code plugin                                           |

**What can be proved.** A function held only as a closure cannot be proved: a run-time library sees its values, not
its text (measured in "Spike: one contract, three surfaces"). Its source can, inside a verifiable subset: a reader
lowers the function to the same program value the builder makes, and the calculus decides its obligations. Measured
on 2026-11-23 (`.scratch/spikes/08-source-lowering/`, Node.js 26.13.0): an ordinary integer-square-root function
written in TypeScript was proved from its source by z3 (five obligations), an off-by-one guard was refuted with two
concrete states, and a loop `break` and a `number` literal were refused with their line. Code outside the subset keeps
run-time contracts, reported as checked, never as proved.

**What "proved" means for source.** A result reads "proved, of the lowered model" and lists its premises:

1. The lowering is faithful to JavaScript for the subset. It is tested, not proved: an agreement test runs the real
   function and the interpreter on the lowered value over generated inputs.
2. Integers are `bigint`, so the arithmetic of the proof is the arithmetic that runs; memory is the only resource
   assumed. The subset has no `number`.
3. The types hold at run time. TypeScript does not guarantee this (measured: the spike's function without its run-time
   guard, called with `10.5`, returned `3n` without an error), so an exported verified function keeps a run-time guard on its
   argument sorts and its `requires`.
4. What ships is the checked text: type stripping, the bundler and the engine are trusted.
5. The decider: a rule, exhaustive enumeration over a declared domain, or z3.

This follows the sources' advice to write down the arithmetic and operation properties a proof relies on (Notes on
Structured Programming §6, per the oracle). A manifest beside a verified file records the source digest, the
obligations proved, the premises and the package versions.

**How a verified algorithm reaches an application.** The text that was proved is the text that runs. Both oracle
consults found the sources keep no proved design apart from a separate executable; the text reasoned about is the one
executed (Notes on Structured Programming §7; EWD372), and a translation step would need a correctness argument of
its own (EWD413, EWD372). So:

- Ordinary code in the subset ships as written; nothing is translated.
- A program value reaches an application by being printed once as subset source, which is then proved against the
  same specification like hand-written code. Printing resolves any nondeterministic choice; the printed function is a
  refinement, and proving it again is its correctness argument (removing nondeterminism later is allowed, EWD472).
  The printer is not trusted.
- The interpreter runs program values in development and tests only. Running a program is no stronger than testing
  as evidence (EWD372, per the oracle), so nothing it reports is called proved.

**Derivation comes first.** The verifiable subset is the language programs are derived in, not a target for checking
finished code: the sources put the proof's structure before the program and call proving a finished program the
wrong order (EWD361, EWD340, per the oracle). The docs and the plugin start from the specification, the invariant
and the variant, then write the body; checking existing code stays available, labelled the weaker route.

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

### `source` (new)

Reads TypeScript and turns it into program values, and back.

- `lower(function node)`: the program value, its contract and a map from value to source positions, or refusals that
  name the node and the reason. The input is an ESTree node, so any parser serves: typescript-estree today (it runs on
  the installed TypeScript 6), TypeScript 7.1's API as an adapter once it leaves beta (measured: it returns a walkable
  tree from Node.js 26). It runs in browsers.
- The subset is an allowlist inside `lower`, so turning off a lint rule cannot widen what is proved. First slice:
  `bigint` and `boolean` parameters and locals with annotated parameters and results; `+ - *`, comparisons, `===`,
  `&& || !`; assignment, destructuring swap as concurrent assignment; `if`/`else`; `while`; one `return` at the end.
  Later: truncating `/` and `%` with definedness, guard clauses, `throw` as abort, the counted `for`, calls to
  contracted functions through their contracts, read-only `bigint` arrays with bounded quantifiers, recursion with a
  variant. Never planned: `number` arithmetic, mutable objects and aliasing, classes, `this`, closures over mutable
  state, `async`, exceptions as control flow, `any`, casts, non-null `!`.
- Contract calls are recognised by resolving their import, not by name.
- Values are built only through the `calculus` builder, so there is one representation.
- One acceptance function serves `lower` and the `verifiable` lint rule.
- `print(program value)`: TypeScript text in the subset, with its specification as contract calls.

### `notation`

The `gcl` tagged template: a notation for the same program values, with no features of its own. Holes carry values
(numbers, predicates, program parts), never text, and are validated by any Standard Schema validator, Zod included.
Parsed once per call site.

### `check`

Decides obligations and says how far each answer goes: proved by rule, proved exhaustively over a declared domain,
refuted with a counterexample that replays, not refuted after sampling, unknown, refused. Every proved result lists
its premises; results on source carry "of the lowered model" and point at source lines, and a counterexample replays
against the real function. Partly refined programs are checked against the contracts of their unrefined parts.
fast-check is the sampler. Parallel checking over Workers gives the same results as the sequential run. Writes the
manifest for a verified file. Borrow from the branch: its Executor seam for Workers and its verdict type as a first
draft.

### `smt`

SMT-LIB emission of an obligation's negation and a solver adapter: unsat is proved, sat is refuted with its model,
unknown stays unknown. An optional z3 adapter (39 MB of Wasm; a cross-origin-isolated page in browsers). Nonlinear
terms go to the solver with a time budget (Lars: "3: OK"); every partial term carries its definedness condition, so
no result rests on an unspecified value for division by zero.

### `interpreter`

Runs program values in development and tests. Choice among true guards by strategy: seeded uniform (the seed always
printed), many seeds, adversarial, and exhaustive for small state spaces. The exhaustive mode checks the invariant in
every reached state, the variant on every step, reports cycles that never exit and aborts, and the longest path; it
is reported as bounded, never as proof. Failures report their text position plus loop and call depth. Generators
drive the exhaustive search internally. It also runs the lowering-agreement test. Applications do not ship it.

### `contracts`

Contracts as calls in a function body: requires, ensures, old values, a loop's invariant and variant at the head of
its body, and bounded `forall`/`exists` over `bigint` ranges, each taking an arrow function so a bundler can strip it.
The same calls are checked at run time, sampled by `testing`, and proved by `check` when the function is in the
subset; outside the subset they are reported as checked, never proved. Predicates passed to them must be free of side
effects, or stripping them would change behaviour. The checked door for JavaScript `number` (refuses non-integers,
`NaN`, infinities, `-0`, values beyond the safe range, each by name). Open for `pstack:architect`: the loop contract's
call name (settled in `GLOSSARY.md`, since "invariant" belongs to loops in the calculus), and how `ensures` sees the
result at run time (a wrapper, or a statement form checked only by tests and proof).

### `testing`

Turns contracts and program values into tests on `node:test` or Vitest. A refuted obligation becomes a failing test
at its line and stays as a regression record. Property tests target each guarded command's own obligations from
generated states (fast-check), with whole traces as a second mode. The lowering-agreement test compares a function
with its lowered value. "Checked by sampling" means partial correctness on the sampled states; termination is
reported separately.

### `lint`

ESLint rules for structured control in any code, on by default with named opt-outs (Lars: "2: OK"): no labels, no
`continue`, no `break` out of a loop (fold the exit into the guard), no `return` inside a loop, no switch
fall-through, no loose equality, boolean guards free of side effects, no `var` and no mutable state shared across
calls. `do...while` and recursion allowed; guard clauses at the top of a function allowed, "one return at the end" an
opt-in. These rules are the first half of the verifiable subset.

### `lint-calculus`

Rules that read program values and contracts: `verifiable` reports, at each node, why a function with contract calls
falls outside the subset (it calls `source`'s acceptance function, synchronously, with no solver); contract
predicates are free of side effects; a loop has its invariant and variant; the text of a `gcl` tag parses.

### The Claude Code plugin (later)

Skills and agents that guide a derivation (specification, invariant by weakening the goal, variant, guarded steps,
each step's precondition computed), turn a refuted obligation into a recalculation rather than a patch, and pair it
with the lz-tdd cycle at the failing test. An exporter that writes a generated copy with LemmaScript's comments, for a
second, independent proof in Dafny or Lean; users never write those comments. A TLA+ exporter read with pstack's
`statechart` skill. Its shape is decided after the packages.

## Dependencies

`calculus` has no dependencies. `notation`, `check`, `smt`, `interpreter` and `source` depend on `calculus`;
`lint-calculus` and `testing` also on `source`; `testing` also on `check` and `contracts`; `smt` optionally on
`z3-solver`; `source` optionally on `@typescript-eslint/typescript-estree` for parsing files. `contracts` and `lint`
depend on nothing of ours, so checking any code needs no calculus.

## Order of work

1. `calculus` and `check`, the core the rest reuses.
2. `source` from the spike: the first slice, refusals with positions, one function proved and one refuted end to end.
3. The agreement test, premises on every result, the `verifiable` rule. Stop and rethink if the agreement test shows
   the lowering is hard to keep right.
4. Wider control and arithmetic; calls through contracts.
5. Read-only arrays and bounded quantifiers, which decide whether the subset is useful beyond integer algorithms.
6. `print`, the LemmaScript exporter, recursion.

## Not in the first slice

Floating point; arrays (step 5); recursive procedures; unbounded nondeterminacy; a simulation layer with processes
and a clock; class and multi-object invariants; the TLA+ exporter; anything with language models (deferred by Lars).

## Risks

- The lowering is unverified and grows with every construct; the allowlist, the agreement test and the optional
  second proof bound the risk without removing it.
- Without arrays the subset proves integer algorithms only; array indices are `number`, so they need the checked door.
- `bigint` speed against `number` in verified code is not measured.
- A proved label on source must never lose "of the lowered model" and its premises.
- The new books (_A Discipline of Programming_, _The Science of Programming_) were admitted on 2026-11-23, after the
  tickets' reviews; the calculus's laws and terms get an oracle check against them before `pstack:architect` starts.
