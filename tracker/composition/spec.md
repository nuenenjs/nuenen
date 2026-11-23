# Spec: the packages and the plugin

This spec is the map's destination. It was written on 2026-11-23 from the resolved tickets. Lars, 2026-11-23: "use
the oracle's recommendations for the interview round". Each package is named `@layzee/dijkstra-<name>` and runs in
Node.js 26 and in browsers. `pstack:architect` turns this spec into types and signatures.

The Command Code branch `design/arena-proposals` is inspiration only. Lars, 2026-11-23: "The Command Code branch
should only serve as inspiration. The wayfinder map will steer our direction." Every claim about a source rests on an
oracle answer, cited where the claim is made.

The first version limited proof to programs written as values. Lars asked whether that limit was researched. It was
not: the earlier prior-art research lists tools that prove ordinary JavaScript and TypeScript by reading the source.
A design arena replaced the limit on the same day. Three candidates (Opus, Fable and Sonnet) wrote designs, and a
Fable cross-judge scored them. Two oracle consults answered how a proved program reaches execution. The records are
git-ignored, in `.scratch/arena/verification-reach/` and `.scratch/research/oracle-reach-notes-*.md`.

## What the packages support

| You write                                                       | You get                                                                                    | Packages                                                         |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| Any JavaScript or TypeScript                                    | Structured control enforced by lint. Contracts checked at run time and by sampled tests.   | `lint`, `contracts`, `testing`                                   |
| TypeScript in the verifiable subset, with contracts in the body | Each obligation proved, refuted with a counterexample, unknown, or refused, with premises  | `source`, `calculus`, `check`, `smt`, `lint-calculus`, `testing` |
| A program as a value, derived from its specification            | Derivation, nondeterministic choice and exhaustive exploration. Shipped as printed source. | `calculus`, `notation`, `interpreter`, `source`                  |
| A specification first, then the program step by step            | Guidance through the derivation, later                                                     | the Claude Code plugin                                           |

A program value is built with the `calculus` builder or the `gcl` tagged template.

### What can be proved

A function held only as a closure cannot be proved, because a run-time library sees its values and not its text. The
spike "One contract, three surfaces" measured this. The function's source can be proved inside a verifiable subset.
The `source` package lowers the function to the same program value the builder makes, and the calculus decides its
obligations.

Measured on 2026-11-23 with Node.js 26.13.0, in `.scratch/spikes/08-source-lowering/`:

- z3 proved all five obligations of an integer square root written as an ordinary TypeScript function.
- With an off-by-one loop guard, two obligations were refuted with concrete states.
- A loop `break` and a `number` literal were refused, each with its line.

Code outside the subset keeps run-time contracts. Their results read checked, never proved.

### What "proved" means for source

A result on source reads "proved, of the lowered model" and lists these premises:

1. The lowering is faithful to JavaScript for the subset. The lowering is tested, not proved. An agreement test runs
   the real function and the interpreter on the lowered value over generated inputs.
2. Integers are `bigint`, so the arithmetic of the proof is the arithmetic that runs. Memory is the only resource the
   proof assumes. The subset has no `number`. The proof is about a machine without limits. A real run that ends
   without a capacity error (a `bigint` `RangeError`, out of memory) meets the postcondition, and termination is
   known from the proof, not from a run. This reading follows _A Discipline of Programming_ Ch.26, per the oracle.
3. The types hold at run time. TypeScript does not guarantee this. Measured: the spike's function, without a run-time
   guard and called with `10.5`, returned `3n` and raised no error. An exported verified function therefore keeps a
   run-time guard on its argument types and its `requires`.
4. What ships is the checked text. Type stripping, the bundler and the engine are trusted.
5. The decider is a rule, an exhaustive enumeration over a declared domain, or z3.

The sources advise writing down the arithmetic and operation properties that a proof relies on. That advice is in
Notes on Structured Programming §6, per the oracle. A manifest beside each verified file records the source digest,
the obligations proved, the premises and the package versions.

### How a verified algorithm reaches an application

The text that was proved is the text that runs. Claims about a program's computations rest on the program's own text
(EWD372), and the text's structure should mirror the computation's (Notes on Structured Programming §7). In the
works the two consults covered, Claude found no proved design kept apart from a separate executable. The nearest case
is EWD413, which carries a proved program to other variables through a coordinate transformation and justifies each
step. So a translation needs a correctness argument of its own (EWD413).

- Ordinary code in the subset ships as written. Nothing is translated.
- A program value reaches an application as source. `source` prints it once in the subset, and `check` proves the
  printed function against the same specification, as for hand-written code. Printing resolves any nondeterministic
  choice, so the printed function is a refinement. Proving it again is its correctness argument. EWD472 allows
  nondeterminism to be removed in a later step. The printer is not trusted.
- The interpreter runs program values in development and in tests only. As evidence, running a program is no
  stronger than testing it (EWD372, per the oracle). Nothing the interpreter reports is called proved.

### Derivation comes first

Programs in the verifiable subset are derived in it. The subset is not a target for checking finished code. The
sources put the structure of the proof before the program, and they call proving a finished program the wrong order
(EWD361 and EWD340, per the oracle). The docs and the plugin start from the specification, the invariant and the
variant, and then write the body. Checking existing code stays available, labelled the weaker route.

## The packages

### `calculus`

Programs and predicates as immutable data, built by a typed builder, and the transformers over them.

- Statements: skip, abort, concurrent assignment (`x, y := e1, e2`), composition, alternative and repetition over
  guarded commands. The behaviour of an empty guard set is decided explicitly. Where an empty set is permitted, an
  empty alternative aborts and an empty repetition skips (_A Discipline of Programming_ Ch.4, per the oracle).
- Expressions: integers as `bigint`, booleans, quantifiers with a dummy, a range and a term, a conditional and and a
  conditional or for partial terms, and logical constants that relate initial and final values.
- Numbers: Euclidean `div` and `mod`, truncating `quot` and `rem`, and exact division. Subrange types over the
  unbounded integer widen freely and narrow with a check. Every partial operation emits an "is defined" condition.
- Transformers: the weakest precondition and the weakest liberal precondition. A loop yields a sufficient
  precondition from its required invariant and variant, as obligations, with termination as a separate obligation.
  Summed variants emit obligations that span several guarded commands. The variant ranges over natural numbers in the
  first slice. Lexicographic tuples come next. The loop theorem of _Predicate Calculus and Program Semantics_ Ch.9
  holds for any well-founded order, and _The Science of Programming_ Ch.17 turns a decreasing tuple into one integer
  bound, both per the oracle.
- The weakest liberal precondition is primary. The weakest precondition is that of `true` conjoined with it, and a
  loop's two transformers are the weakest and the strongest solutions of one equation (_Predicate Calculus and Program
  Semantics_ Ch.7 and Ch.9, per the oracle).
- Derive the guard: the part of a candidate step's precondition that the invariant does not already give.
- A simplifier whose allowed and forbidden laws are published and tested per statement kind. Each law is tagged as
  general, deterministic only, or continuity only. It does not distribute over disjunction for nondeterministic
  statements. The iterated form of a loop's weakest precondition applies only to bodies with finite choice.

### `source` (new)

Reads TypeScript and turns it into program values, and prints program values as TypeScript.

- `lower(function node)` returns the program value, its contract, and a map from the value to source positions. For
  code outside the subset, it returns refusals that name the node and the reason.
- The input is an ESTree node, so any parser works. Today that parser is typescript-estree, which runs on the
  installed TypeScript 6. The TypeScript 7.1 API becomes an adapter when it leaves beta. Measured: the 7.1 beta API
  returns a walkable tree from Node.js 26. `lower` itself runs in browsers.
- The subset is an allowlist inside `lower`, so turning off a lint rule cannot widen what is proved.
- First slice: `bigint` and `boolean` parameters and locals, with annotated parameters and results. The operators
  `+`, `-`, `*`, the comparisons, `===`, `&&`, `||` and `!`. Assignment, and a destructuring swap as concurrent
  assignment. `if` with `else`, `while`, and one `return` at the end.
- Later: truncating `/` and `%` with definedness, guard clauses, `throw` as abort, the counted `for`, calls to
  contracted functions through their contracts, read-only `bigint` arrays with bounded quantifiers, and recursion
  with a variant.
- Never planned: `number` arithmetic, mutable objects and aliasing, classes, `this`, closures over mutable state,
  `async`, exceptions as control flow, `any`, casts and the non-null `!`.
- The spike's lowering was not yet an allowlist. An interrogation on 2026-11-23 measured programs that the spike
  proved while the JavaScript broke the contract, threw, or ran forever. Merged by root cause, they set these
  requirements, and each becomes a test of `lower`:
  - Refuse a `return` before the end, including one inside an `if`.
  - Refuse a block-scoped name that shadows another, assignment to a `const`, and assignment to a member.
  - Check every parameter and result annotation. A `number` or `string` parameter is refused.
  - Generate fresh names for the variant's constant and the result, so no user name is captured. A local named
    like a generated name made an endless loop prove terminating.
  - Refer to the initial values of parameters in `ensures`, or refuse reassigning a parameter.
  - Recognise contract calls by resolving their import, check their arity, and refuse extra arguments.
  - Refuse every unsupported node with its position, never crash: destructuring other than the swap, `async`,
    `else if` until it is supported, and an `if` without braces.
- The boundary guard of an exported verified function is `typeof x === 'bigint'` for each argument, followed by its
  `requires`, and is never stripped. A `requires` thunk alone or an `instanceof` test let `10.5`, `"9"`, `true`, an
  object with `valueOf` and a Proxy through (measured). `lower` accepts this guard form at the top of the body.
- A bundler strips only the contract calls inside a verified function. Stripping a boundary `requires` changes what
  a caller outside the contract gets (measured: `-4n` returned `0n` and broke `ensures`).
- Values are built only through the `calculus` builder, so there is one representation.
- One acceptance function serves `lower` and the `verifiable` lint rule.
- `print(program value)` returns TypeScript text in the subset, with its specification as contract calls.

### `notation`

The `gcl` tagged template is a notation for the same program values, with no features of its own. Its holes carry
values, such as numbers, predicates and program parts, and never text. Any Standard Schema validator validates the
holes, Zod included. Each call site is parsed once.

### `check`

Decides obligations and says how far each answer goes. The answers are: proved by rule, proved exhaustively over a
declared domain, refuted with a counterexample that replays, not refuted after sampling, unknown, and refused.

- Every proved result lists its premises.
- A loop's failures are named by its five obligations: the invariant holds on entry, each step keeps it, the
  invariant and the negated guards give the goal, the variant is positive while a guard holds, and each step lowers
  the variant (_The Science of Programming_ Ch.11, per the oracle).
- A result on source carries "of the lowered model" and points at source lines. Its counterexample replays against
  the real function.
- A partly refined program is checked against the contracts of its unrefined parts.
- fast-check is the sampler.
- Parallel checking over Workers gives the same results as the sequential run.
- It writes the manifest for a verified file.

Worth borrowing from the Command Code branch: its Executor seam for Workers, and its verdict type as a first draft.

### `smt`

Emits an obligation's negation as SMT-LIB and adapts a solver to it. Unsat means proved, sat means refuted with the
solver's model, and unknown stays unknown. The z3 adapter is optional. It loads 39 MB of Wasm and needs a
cross-origin-isolated page in browsers. Nonlinear terms go to the solver with a time budget (Lars: "3: OK"). Every
partial term carries its definedness condition, so no result rests on an unspecified value for division by zero.

### `interpreter`

Runs program values in development and in tests. It chooses among true guards by a strategy: seeded uniform with the
seed always printed, many seeds, adversarial, or exhaustive for small state spaces.

- The exhaustive mode checks the invariant in every reached state and the variant on every step. It reports cycles
  that never exit, aborts, and the longest path. Its result is reported as bounded, never as proof.
- A failure reports its text position, its loop depth and its call depth.
- Generators drive the exhaustive search internally.
- It runs the lowering-agreement test.
- Applications do not ship it.

### `contracts`

Contracts as calls in a function body. The calls are `requires`, `ensures`, old values, a loop's invariant and
variant at the head of its body, and bounded `forall` and `exists` over `bigint` ranges. Each call takes an arrow
function, so a bundler can strip it. The boundary guard of an exported verified function is the exception and stays
(see `source`).

- The same calls are checked at run time, sampled by `testing`, and proved by `check` when the function is in the
  subset. Outside the subset their results read checked, never proved.
- Predicates passed to them must be free of side effects. Otherwise, stripping them would change behaviour.
- The checked door for JavaScript `number` refuses each of these by name: non-integers, `NaN`, infinities, `-0`, and
  values beyond the safe range.

Open for `pstack:architect` until Lars confirms the ticket "The shape of contract calls". Its proposal:

- The call names are `requires`, `ensures`, `old`, `invariant`, `variant`, `forall` and `exists`.
- `ensures` is a statement form that only tests and proof check, not a wrapper.

### `testing`

Turns contracts and program values into tests on `node:test` or Vitest.

- A refuted obligation becomes a failing test at its line and stays as a regression record.
- Property tests target each guarded command's own obligations from generated states, with fast-check. Whole traces
  are a second mode.
- The lowering-agreement test compares a function with its lowered value.
- "Checked by sampling" means partial correctness on the sampled states. Termination is reported separately.

### `lint`

ESLint rules for structured control in any code, on by default with named opt-outs (Lars: "2: OK").

- Banned: labels, `continue`, a `break` out of a loop, a `return` inside a loop, switch fall-through, loose
  equality, side effects in guards, `var`, and mutable state shared across calls.
- A loop exit belongs in the guard, and the rule message says so.
- Guards are booleans.
- Allowed: `do...while`, recursion, and guard clauses at the top of a function. "One return at the end" is an
  opt-in rule.
- Guard clauses depart from the one-entry, one-exit discipline of Notes on Structured Programming §7. Allowing them
  is the project's choice, made because a guard clause reads as an `if` with an `else` (the oracle's inference,
  ticket 12). Inside the verifiable subset, `lower` refuses them in the first slice.

These rules are the first half of the verifiable subset.

### `lint-calculus`

Rules that read program values and contracts.

- `verifiable` reports, at each node, why a function with contract calls falls outside the subset. It calls the
  acceptance function of `source` synchronously, with no solver.
- Contract predicates are free of side effects.
- A loop has its invariant and its variant.
- The text of a `gcl` tag parses.

### The Claude Code plugin (later)

- Skills and agents that guide a derivation: the specification, the invariant by weakening the goal, the variant,
  and guarded steps with each step's precondition computed.
- A refuted obligation leads to a recalculation, not a patch, and pairs with the lz-tdd cycle at the failing test.
- An exporter writes a generated copy with LemmaScript's comments, for a second, independent proof in Dafny or Lean.
  Users never write those comments.
- A TLA+ exporter, read with the `statechart` skill of pstack.

The plugin's shape is proposed in the ticket "The plugin's shape", for Lars to confirm.

## Dependencies

- `calculus` depends on nothing.
- `notation`, `check`, `smt`, `interpreter` and `source` depend on `calculus`.
- `lint-calculus` and `testing` also depend on `source`. `testing` also depends on `check` and `contracts`.
- `smt` optionally depends on `z3-solver`. `source` optionally depends on `@typescript-eslint/typescript-estree`,
  for parsing files.
- `contracts` and `lint` depend on no package of ours, so checking any code needs no calculus.

## Order of work

1. `calculus` and `check`, the core that the rest reuses.
2. `source` from the spike: the first slice, refusals with positions, and one function proved and one refuted end to
   end.
3. The agreement test, premises on every result, and the `verifiable` rule. If the agreement test shows that the
   lowering is hard to keep right, stop and rethink.
4. Wider control and arithmetic, and calls through contracts.
5. Read-only arrays and bounded quantifiers. This step decides whether the subset is useful beyond integer
   algorithms.
6. `print`, the LemmaScript exporter, and recursion.

## Not in the first slice

Floating point, arrays (step 5), recursive procedures, unbounded nondeterminacy, a simulation layer with processes
and a clock, class and multi-object invariants, the TLA+ exporter, and anything with language models, which Lars
deferred.

## Risks

- The lowering is unverified, and it grows with every construct. The allowlist, the agreement test and the optional
  second proof limit the risk, but they do not remove it.
- Without arrays, the subset proves integer algorithms only. The spike for the ticket "Arrays in the calculus and the
  verifiable subset" proved a linear search over a `readonly bigint[]` read as `a[Number(i)]`. The accepted forms and
  three new premises are in that ticket. Element assignment and its solver cost are not measured.
- The speed of `bigint` against `number` in verified code is not measured.
- A proved result on source must never lose "of the lowered model" and its premises.
- The three books admitted on 2026-11-23 were checked through partial reads: no oracle opened every chapter. The
  ticket "Check the spec against the two books" lists the chapters each oracle left unread.
