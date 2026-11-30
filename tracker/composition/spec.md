# Spec: the packages and the plugin

This spec is the map's destination, written on 2026-11-23 from the map's tickets. Lars, 2026-11-23, on the grilling
tickets: "use the oracle's recommendations for the interview round". Each package is named `@nuenen/<name>` (ticket 27,
"The package family's name and mark") and runs in Node.js 26 and in browsers, except `cli`, which runs in Node.js only. `pstack:architect` turns this spec
into types and signatures.

Ticket 16, "How far proof reaches ordinary TypeScript", which sets everything about source, from "What can be proved"
to the `lang-typescript` and `cli` packages and the order of work, was confirmed by Lars on 2026-11-23, as was ticket 20,
"The shape of contract calls", and ticket 25, "Publishing and documentation". The plugin waits until the
packages are designed, built and verified, on [its own map](../claude-plugin/map.md).

The Command Code branch `design/arena-proposals`, archived as the tag `archive/command-code-arena`, is inspiration
only. Lars, 2026-11-23: "The Command Code branch
should only serve as inspiration. The wayfinder map will steer our direction." Every claim about a source rests on an
oracle answer, cited where the claim is made.

## What the packages support

| You write                                                       | You get                                                                                                | Packages                                                                                                     |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Any JavaScript or TypeScript                                    | Structured control enforced by lint. `requires` and loop contracts checked at run time. Sampled tests. | `lint`, `contracts`, `testing`                                                                               |
| TypeScript in the verifiable subset, with contracts in the body | Each obligation proved, refuted, unknown or refused, and every proved result with its premises         | `lang-typescript`, `contracts`, `calculus`, `check`, `smt`, `cli`, `interpreter`, `lint-calculus`, `testing` |
| A program as a value, derived from its specification            | Derivation, nondeterministic choice and exhaustive exploration. Later, shipped as printed source.      | `calculus`, `notation`, `interpreter`, `check`, `smt`, `lang-typescript`                                     |
| A specification first, then the program step by step            | Guidance through the derivation, later                                                                 | the Claude Code plugin                                                                                       |

A program value is built with the `calculus` builder or the `gcl` tagged template. The history of this design is in
ticket 16, "How far proof reaches ordinary TypeScript".

### What can be proved

A function held only as a closure cannot be proved. At run time a library can read the function's text with
`toString()`, but without its type annotations, its module's imports and its captured bindings, and the proof needs
all three. The function's source can be proved inside a verifiable subset. The `lang-typescript` package lowers the function
to the same program value the builder makes, and `check` decides its obligations.

Measured on 2026-11-23 with Node.js 26.13.0, in `.scratch/spikes/08-source-lowering/`:

- z3 proved all five obligations of an integer square root written as an ordinary TypeScript function.
- With an off-by-one loop guard, two obligations were refuted with concrete states.
- A loop `break` and a `number` literal were refused, each with its line.

Code outside the subset keeps its contracts. Its results read "checked", never "proved".

### Results and their premises

`check` gives each obligation one of these results:

| Result               | Meaning                                                                           |
| -------------------- | --------------------------------------------------------------------------------- |
| proved by rule       | a law of the calculus discharged it                                               |
| proved by the solver | z3 found the obligation's negation unsatisfiable                                  |
| proved over a domain | every state of a declared finite domain satisfies it                              |
| refuted              | a counterexample state was found                                                  |
| checked by sampling  | no counterexample in the sampled states; partial correctness on those states only |
| unknown              | the decider gave up, for example at its time budget                               |
| refused              | the obligation uses something the decider does not support                        |

Every proved result lists these premises:

1. The transformers of `calculus`, the SMT-LIB emitter of `smt` and the solver are right. Each is tested, not
   proved.
2. Integers are `bigint`, so the arithmetic of the proof is the arithmetic that runs. The proof is about a machine
   without limits. A real run that ends without a capacity error meets the postcondition. A capacity error is a
   `bigint` `RangeError` or running out of memory. Termination comes from the proof, never from a run. This reading
   follows _A Discipline of Programming_ Ch.26, per the oracle.

A result on source reads "proved, of the lowered model" and adds:

3. The lowering is faithful to JavaScript for the subset. The lowering is tested, not proved. An agreement test runs
   the real function and the interpreter on the lowered value over generated inputs.
4. The types hold at run time. TypeScript does not guarantee this. The exported function's boundary check (see
   `lang-typescript`) makes it hold.
5. What ships is the checked text, apart from type stripping and the removal of contract calls. Type stripping, the
   bundler and the engine are trusted.
6. For a function over arrays, the three array premises of ticket 18, "Arrays in the calculus and the verifiable
   subset".
7. For a function with calls, each callee meets its contract. The premise lists each callee by module and name with
   its standing: verified, or not verified with the reason (an obligation refuted, unknown or refused; checked only,
   outside the subset; no manifest; a stale manifest). Ticket 30, "Calls across modules and the callee's standing", confirmed by Lars on
   2026-11-23: "1-5: OK".

The interrogation of 2026-11-23 measured the evidence for premise 4 and the boundary check. Its report and probes
are in `.scratch/interrogate/verification-reach/` (git-ignored): `REPORT.md`, `adversary-3/f5-guard-boundary.mts` and
`adversary-3/f6-strip-requires.mts`. The arena judge measured that the spike's function, called with `10.5` and no
run-time check, returned `3n` and raised no error (`.scratch/arena/verification-reach/SYNTHESIS.md`).

Writing down the arithmetic and operation properties a proof relies on is advised in Notes on Structured Programming
§6, per the oracle. The manifest of a verified file records them (see `cli`).

### How a verified algorithm reaches an application

The text that was proved is the text that runs. Per the oracle, claims about a program's computations rest on the
program's own text (EWD372), and the text's structure should mirror the computation's (Notes on Structured
Programming §7). In the works the two consults covered, the oracle found no proved design kept apart from a separate
executable. The nearest case is EWD413, which carries a proved program to other variables through a coordinate
transformation: it states the relations that couple the old variables to the new, translates the guards and moves
through them, and presents the result (per the oracle). From that, this project takes the rule that a translation
needs a correctness argument of its own (Claude's inference).

- Ordinary code in the subset ships as written. Type stripping and the removal of contract calls are the only
  changes, and premise 5 trusts both.
- A program value reaches an application as source, later (step 6). `lang-typescript` prints it in the subset, and `check`
  proves the printed function against the same specification, as for hand-written code. Printing resolves each
  nondeterministic choice, so the printed function is a refinement. Proving it again is its correctness argument.
  EWD472 allows nondeterminism to be removed in a later step, per the oracle. The printer is not trusted.
- The interpreter runs program values in development and in tests only. As evidence, running a program is no
  stronger than testing it (EWD372, per the oracle). Nothing the interpreter reports is called proved.

### Derivation comes first

The docs and the plugin lead with derivation: the specification, the invariant and the variant come first, then the
body. Per the oracle, the sources put the structure of the proof before the program and call proving a finished
program the wrong order (EWD361 and EWD340). Reading that as a rule for this subset is the oracle's inference.
Derivation is offered, not required (ticket 14, "Derivation and test-driven development"). Checking existing code stays
available, labelled the weaker route.

## The packages

### `calculus`

Programs, predicates and specifications as immutable data, built by a typed builder, and the transformers over them.

- Statements: skip, abort, concurrent assignment (`x, y := e1, e2`), composition, alternative and repetition over
  guarded commands, a local declaration with its scope, an assertion point, a call through a contract (step 4), and
  a specification statement that stands for an unrefined part.
- The builder permits an empty guard set. An empty alternative aborts and an empty repetition skips. _The Science of
  Programming_ Ch.10 and Ch.11 allow zero guarded commands and leave both cases as exercises; the two results follow
  from those chapters' weakest preconditions (per the oracle, which derived them).
- Expressions: integers as `bigint`, booleans, quantifiers with a dummy, a range and a term, the conditional
  operators `cand` and `cor` for partial terms, and logical constants that relate initial and final values: a kind of
  their own, `constant('X')`, and `entry(x)` in a specification statement's postcondition, both in step 1, with no
  `con` block (ticket 43, "Logical constants").
- Numbers: Euclidean `div` and `mod`, truncating `quot` and `rem`, and exact division. Subrange types over the
  unbounded integer widen freely and narrow with an obligation. Every partial operation emits an "is defined"
  condition.
- A specification is a precondition and a postcondition over named variables. `lang-typescript` reads one from contract
  calls, and a specification statement holds one.
- An evaluator gives a predicate's value in a state. The interpreter, replay and `check`'s domain enumeration use
  it.
- Transformers:
  - The weakest liberal precondition is primary. The weakest precondition of a statement is its weakest precondition
    for `true` conjoined with its weakest liberal precondition. For a loop, each transformer is an extreme solution
    of its own equation: the liberal one the weakest solution of an equation built on the body's liberal transformer,
    the total one the strongest solution of an equation built on the body's total transformer. The two equations share
    one form (_Predicate Calculus and Program Semantics_ Ch.7 and Ch.9, per the oracle).
  - A loop yields a sufficient precondition from its required invariant and variant, as obligations, with
    termination as a separate obligation. A summed variant, one that decreases across several guarded commands
    together, emits obligations that span them (ticket 08, "How programs and predicates are written").
  - The variant ranges over natural numbers in the first slice. Lexicographic tuples come next. The loop theorem of
    _Predicate Calculus and Program Semantics_ Ch.9 holds for any well-founded order, and _The Science of Programming_
    Ch.17 turns a decreasing tuple into one integer bound, both per the oracle.
- Derive the guard: `calculus` computes the part of a candidate step's precondition that the invariant does not
  already give, as a syntactic residue. `check` confirms the implication.
- A simplifier whose allowed and forbidden laws are published and tested per statement kind. Each law is tagged as
  general, deterministic only, or continuity only. It does not distribute over disjunction for nondeterministic
  statements. The iterated form of a loop's weakest precondition applies only to bodies with finite choice.

### `lang-typescript` (new)

Reads TypeScript and turns it into program values, and later prints program values as TypeScript.

- `lower(module, function)` takes a typescript-estree module tree and one function node in it. It returns the program
  value, its specification, and a map from the value to source positions. For code outside the subset, it returns
  refusals that name the node and the reason. The module tree carries the type annotations and the import
  declarations that `lower` checks.
- From the step that admits calls (ticket 30, "Calls across modules and the callee's standing"): a contract reader takes a module tree and a
  function node and returns the exported function's contract, its `requires` and `ensures` calls and its boundary
  check. `lower` takes the contracts of the imported callees as an argument, so `lang-typescript` and `check` still
  read no files. A callee's contract may name only its parameters and its result, and its predicates must lower;
  otherwise the call is refused. The caller proves the precondition with the arguments substituted and assumes the
  postcondition for a fresh result name.
- Today the parser is typescript-estree, which runs on the installed TypeScript 6. The TypeScript 7.1 API becomes an
  adapter when it leaves beta. Measured in the spike of ticket 16, "How far proof reaches ordinary TypeScript": the 7.1 beta API
  returned a walkable tree of 42 nodes from Node.js 26. Running the parser and `lower` in a browser is not measured.
- The subset is an allowlist inside `lower`, so turning off a lint rule cannot widen what is proved.
- First slice, named in full:
  - `bigint` and `boolean` parameters and `const` and `let` locals, with annotated parameters and results;
  - the operators `+`, binary and unary `-`, `*`, `<`, `<=`, `>`, `>=`, `===`, `!==`, `&&`, `||` and `!`;
  - plain assignment `=`, and a destructuring swap as concurrent assignment;
  - `if` with or without `else`, with braces;
  - `while`;
  - one `return` at the end;
  - the boundary check at the top of an exported function (below).
- Later: truncating `/` and `%` with definedness, guard clauses, `throw` as abort, the counted `for`, the conditional
  expression `c ? a : b` as a whole right side (the operand of a `return`, an assignment or an initialiser, lowered to
  an `if`/`else` with one assignment in each branch; refused anywhere else, per ticket 40), a `return` outside loops, with the second postcondition of ticket 41's form 1, and one exit per loop by `break` or
  `return`, with its form 2 (a second exit from one loop, a labelled `break` and `continue` stay refused; the step is
  the roadmap's to set), calls to
  contracted functions through their contracts, read-only `bigint` arrays (`readonly bigint[]`, and a typed array
  annotated `ReadonlyBigInt64Array`, with a constant-time guard and its element range as a premise) with bounded quantifiers, and recursion with a
  variant.
- Never planned: `number` arithmetic, mutable objects and aliasing, classes, `this`, closures over mutable state,
  `async`, exceptions as control flow, `any`, casts and the non-null `!`.
- The spike's lowering was not yet an allowlist. The interrogation of 2026-11-23 measured programs that the spike
  proved while the JavaScript broke the contract, threw, or ran forever. Merged by root cause, they set these
  requirements, and each becomes a test of `lower`:
  - Refuse a `return` before the end, including one inside an `if`, until the step that admits ticket 41's forms;
    from then on, refuse what those forms leave out.
  - Refuse a block-scoped name that shadows another, assignment to a `const`, and assignment to a member.
  - Check every parameter and result annotation. A `number` or `string` parameter is refused.
  - Generate fresh names for the variant's constant and the result, so no user name is captured. A local named
    like a generated name made an endless loop prove terminating.
  - Read a parameter in `ensures` as its value on entry, through a fresh name.
  - Recognise contract calls by resolving their import in the module tree, check their arity, and refuse extra
    arguments.
  - Refuse every unsupported node with its position, never crash: destructuring other than the swap, compound
    assignment, `async`, `else if` until it is supported, and an `if` without braces.
- The boundary check of an exported function in the subset is ordinary code, not a contract call, so removing
  contract calls never removes it. It is one `if` per argument, `if (typeof x !== 'bigint') { throw new TypeError(...) }`,
  then one `if` that throws a `RangeError` when the precondition fails. `lower` accepts exactly this form at the top
  of the body, after any `ensures` and `requires` calls, and reads it as the precondition. The interrogation measured that a `requires` call alone, or an
  `instanceof BigInt` test, let `10.5`, `"9"`, `true`, an object with `valueOf` and a Proxy through. It also
  measured that removing a boundary precondition changed what a caller outside the contract got: `-4n` returned `0n`
  and broke `ensures`.
- Values are built only through the `calculus` builder, so there is one representation.
- One acceptance function serves `lower` and the `verifiable` lint rule.
- Later (step 6): `print(program value)` returns TypeScript text in the subset, with its specification as contract
  calls. It refuses a value the subset cannot express, such as Euclidean `div`, a subrange type or a quantifier in
  code, with the reason.
- Later (step 6): an exporter writes a generated copy with LemmaScript's comments, for a second, independent proof
  in Dafny. Users never write those comments. Lean runs beside Dafny as an opt-in target and its own CI job outside
  `npm run check`; Lean is never the reason a program counts as proved, Dafny and `check`'s own tests stay when Lean
  passes, and the report says the result covers `print` and LemmaScript's translation, not the lowering (ticket 33,
  "The LemmaScript exporter and a second prover", confirmed by Lars on 2026-11-28: "T33R1 Step 6 Lean backend: OK").

### `cli` (new)

The check command that ticket 10, "Compile time and run time" decided, in Node.js only, also run as an Nx target. The
package installs one command, `nuenen`, and the check is its `check` subcommand: `npx nuenen check src/isqrt.ts`.

- It checks the functions its input names: files, or functions in files. For each, it parses the file, calls
  `lower`, decides the obligations with `check`, replays each counterexample, and writes the manifest.
- A verified function is one that the command proved, with every obligation proved. Its file's manifest records it.
  The `verifiable` lint rule takes the same input, so ordinary functions with contracts are not reported.
- The manifest sits beside the file as `<file>.proof.json`. It records the source digest, each function's
  obligations and results, the premises, and the package versions. A manifest whose digest no longer matches makes
  the command fail and report the stale functions.
- From the step that admits calls (ticket 30, "Calls across modules and the callee's standing"): the command resolves each named import of a
  call with TypeScript's module resolution and the project's tsconfig, and reads the callee's contract from its file.
  A bare package import, an import that resolves to a `.d.ts`, a default or namespace import, and a cycle are refused
  with their reasons. Each function's manifest records its callees once each: the callee's relative module path,
  exported name, contract digest and standing. The caller's manifest is stale when its own source digest or a callee's
  contract digest changes. A function is verified when every obligation is proved and every callee is verified in a
  fresh manifest; a missing or stale callee manifest makes the caller not verified without failing the command, while
  a stale manifest of a file in the command's input still fails it.
- QuickJS in Wasm is the optional sandbox for running a module whose code is not trusted, during replay (tickets
  ticket 04, "Runtime AI and execution platforms" and ticket 10, "Compile time and run time").

### `notation`

The `gcl` tagged template is a notation for the same program values, with no features of its own. Its holes carry
values, such as `bigint` values, predicates and program parts, and never text. Any Standard Schema validator
validates the holes, Zod included. Each call site is parsed once.

### `check`

Decides obligations over program values and gives the results in the table above. It runs in Node.js and in
browsers, and it reads and writes no files.

- A loop's failures are named by its five obligations (_The Science of Programming_ Ch.11, per the oracle):
  1. The invariant holds on entry.
  2. Each step keeps the invariant.
  3. The invariant and the negated guards give the goal.
  4. The variant is positive while a guard holds.
  5. Each step lowers the variant.
- A counterexample over the entry state replays against the real function. A counterexample over a state inside a
  loop need not be reachable from any argument, so it replays against the lowered value in the interpreter.
- A partly refined program is checked against the specifications of its specification statements.
- "Proved over a domain" enumerates every state of a declared finite domain against one obligation. The interpreter's
  exhaustive mode explores runs from given start states instead, and is never proof.
- It loads `smt` only when an obligation needs the solver.
- fast-check is the sampler.
- Parallel checking over Workers gives the same results as the sequential run.

Worth borrowing from the Command Code branch: its Executor seam for Workers, and its verdict type as a first draft.

### `smt`

Emits an obligation's negation as SMT-LIB and adapts a solver to it. Unsat means proved, sat means refuted with the
solver's model, and unknown stays unknown. Every partial term carries its definedness condition, so no result rests
on an unspecified value for division by zero. Reals appear only as solver symbols (ticket 09, "The number model").

- The z3 adapter is optional. It loads 39 MB of Wasm, 5.4 MB with Brotli, and needs a cross-origin-isolated page in
  browsers (ticket 23, "The solver in a browser").
- Nonlinear terms go to the solver with a time budget. Lars, 2026-11-23, approving that recommendation of ticket
  ticket 15, "Compare with the Command Code branch": "3: OK".

### `interpreter`

Runs program values in development and in tests. It chooses among true guards by a strategy: seeded uniform with the
seed always printed, many seeds, adversarial, or exhaustive for small state spaces.

- The exhaustive mode checks the invariant in every reached state and the variant on every step. It reports cycles
  that never exit, aborts, and the longest path. Its result is reported as bounded, never as proof.
- A failure reports its text position, its loop depth and its call depth.
- Generators drive the exhaustive search internally.
- Applications do not ship it.

### `contracts`

Contracts as calls in a function body: `requires`, `ensures`, a loop's `invariant` and `variant` at the head of its
body, and bounded `forall` and `exists` over `bigint` ranges (ticket 20, "The shape of contract calls"). Each call
takes an arrow function, so a bundler can strip it.

- The body opens with `ensures((result) => ...)`, then `requires`, then the boundary check. `ensures` is a statement:
  `testing` samples it and `check` proves it, and it never checks at run time.
- There is no `old`. A parameter may not be assigned, so a parameter named in `ensures` means its value on entry.
  `lower` refuses an assignment to a parameter, and `testing` refuses it outside the subset.
- The check level `nuenenRuntimeChecks` decides which calls run: `'all'` (the default when unset) runs `requires`
  and the loop calls, `'requires'` runs only `requires`, and `'none'` runs neither. Each checking body tests the level
  inline, so a production build that defines it lets the bundler delete the calls it turns off. The docs recommend
  `'requires'` for production. The boundary check is plain code, which no level removes.
- `check` proves every contract call when the function is in the subset. Outside the subset their results read
  "checked", never "proved".
- A failed contract call reports its text position, as a run-time check does (ticket 10, "Compile time and run time").
- Predicates passed to them must be free of side effects. Otherwise, stripping them would change behaviour.
- The checked conversion from JavaScript `number` refuses each of these by name: non-integers, `NaN`, infinities,
  `-0`, and values beyond the safe range.

### `testing`

Turns contracts and program values into Vitest tests.

- A refuted obligation becomes a failing test at its line and stays as a regression record. The test calls the real
  function for a counterexample over the entry state, and runs the guarded command in the interpreter for a state
  inside a loop.
- Property tests target each guarded command's own obligations from generated states, with fast-check. Whole traces
  are a second mode.
- It owns the lowering-agreement test, which runs the real function and the interpreter on its lowered value over
  generated inputs.
- "Checked by sampling" means partial correctness on the sampled states. Termination is reported separately.

### `lint`

ESLint rules for structured control in any code, on by default with named opt-outs. Lars, 2026-11-23, approving that
recommendation of ticket 15, "Compare with the Command Code branch": "2: OK".

- Banned: labels, `continue`, a second exit (`break` or `return`) from one loop, switch fall-through, a switch that
  is not exhaustive, loose equality, side effects in guards, assignment to a `for` counter in its body, `for...in`,
  `var`, and mutable state shared across calls (ticket 12, "The structured-programming lint subset").
- One exit per loop, by `break` or `return`, is allowed, as the verifier admits it (Lars, 2026-11-29, ticket 41,
  "Loop exits": "T41R4: OK"). Any further exit belongs in the loop condition, and the rule message says so.
- Conditions are booleans.
- Allowed: `do...while`, recursion, and guard clauses at the top of a function. "One return at the end" is an
  opt-in rule. Per the oracle, nothing in the sources asks for one return per function, and a guard clause at the top
  of a body reads as an `if` with an `else` (the oracle's inference, ticket 12, "The structured-programming lint subset").
- These rules allow more than the verifiable subset does. Inside the subset, `lower` refuses guard clauses and
  `do...while` in the first slice.

### `lint-calculus`

Rules that read program values and contracts.

- `verifiable` reports, at each node, why a function the check command's input names falls outside the subset. It
  calls the acceptance function of `lang-typescript` synchronously, with no solver.
- Contract predicates are free of side effects.
- A loop has its invariant and its variant.
- The text of a `gcl` tag parses.

### The Claude Code plugin (later)

- Skills and agents that guide a derivation: the specification, the invariant by weakening the goal, the variant,
  and guarded steps with each step's precondition computed.
- A refuted obligation leads to a recalculation, not a patch, and pairs with the lz-tdd cycle at the failing test.
- It uses the LemmaScript exporter of `lang-typescript`, and a TLA+ exporter read with the `statechart` skill of pstack.

Out of scope for this effort (Lars, 2026-11-23): the plugin waits until the packages are designed, built and verified.
[The Claude Code plugin map](../claude-plugin/map.md) takes it up; its ticket 01, "The plugin's shape" (formerly
ticket 26 here) keeps a proposal of its parts.

## Dependencies

| Package           | Depends on                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| `calculus`        | nothing                                                                                            |
| `smt`             | `calculus`; optionally `z3-solver`                                                                 |
| `check`           | `calculus`, `smt` (loaded only when needed), `fast-check`                                          |
| `interpreter`     | `calculus`                                                                                         |
| `notation`        | `calculus`, a Standard Schema validator chosen by the user                                         |
| `lang-typescript` | `calculus`, `@typescript-eslint/typescript-estree`                                                 |
| `cli`             | `lang-typescript`, `check`, `interpreter`; optionally QuickJS in Wasm                              |
| `contracts`       | nothing                                                                                            |
| `testing`         | `calculus`, `lang-typescript`, `check`, `interpreter`, `contracts`, `fast-check`, Vitest as a peer |
| `lint`            | ESLint and typescript-eslint as peers                                                              |
| `lint-calculus`   | `lang-typescript`, `notation`; ESLint and typescript-eslint as peers                               |

`contracts` and `lint` depend on no package of ours, so linting and run-time contract checks need no calculus.
Sampled tests need `testing`, which does.

## Toolchain

- The packages test with Vitest 5, one test file in a Node.js project and a Browser Mode project on Playwright's
  headless Chromium. Benchmarks use Vitest's `bench` fixture, and a timing limit inside a test uses `node:bench`
  (ticket 21, "Test runner, browser testing and benchmarks").
- StrykerJS with its Vitest runner mutation-tests each package once per checkpoint (ticket 22, "Mutation-testing setup").
- Releases: Nx Release with one fixed version for every package while 0.x, Conventional Commits driving the bump and
  the changelog (ticket 25, "Publishing and documentation"). Docs are written for developers new to the domain and for
  AI coding agents that use the packages.

## Order of work

The first slice is steps 1 to 3.

1. `calculus`, `check`, `smt` with z3 in Node.js, and `interpreter`: the core the rest reuses. `lint` can be built at
   any time, because it depends on nothing of ours.
2. `lang-typescript` and `contracts` from the spike: the first slice of the subset, refusals with positions, the boundary
   check, and `cli` with one function proved and one refuted end to end.
3. `testing` with the agreement test, premises on every result, and the `verifiable` rule. If the agreement test
   finds a lowering defect that a new test of `lower` cannot pin down, stop and rethink.
4. Wider control and arithmetic, calls through contracts, lexicographic variants, and `notation`.
5. Read-only arrays (`readonly bigint[]` and `ReadonlyBigInt64Array`) and bounded quantifiers. This step decides
   whether the subset is useful beyond integer algorithms. `ReadonlyBigInt64Array` is a type of Nuenen's own, checked
   at compile time only, that accepts an ordinary `BigInt64Array` from a caller. A parameter annotated with the plain
   `BigInt64Array` is refused, so that the plain type stays free to mean "changed in place" later (ticket 38,
   "Mutable array parameters").
6. `print`, the LemmaScript exporter, and recursion. Recursion is direct only, with a `variant` call among the
   opening contract calls after `requires`, and a recursive function without one is refused; the rule and its credits
   are ticket 34's, "The recursion rule's unsourced half", confirmed by Lars on 2026-11-28. Mutual recursion stays
   refused (ticket 39, "Mutual recursion").

## Not in the first slice

Steps 4 to 6 above, and with no step yet: floating point, a simulation layer with processes and a clock,
class and multi-object invariants, the TLA+ exporter, and anything with language models, which Lars deferred. A statement with unbounded
choice stays out of every planned step.

## Risks

- The lowering is unverified, and it grows with every construct. The allowlist, the agreement test and the optional
  second proof limit the risk, but they do not remove it.
- A bundler spike (ticket 16, "How far proof reaches ordinary TypeScript") measured one function in Rollup 4.68.8,
  Vite 8.3.8 and esbuild 0.28.2: each kept the boundary check and the loop. With an on/off flag defined as `false`, all three
  removed every contract call. Other bundlers, other versions and other constructs are untested, and an application
  that does not define the flag runs its checks in production.
- Parsing TypeScript in a browser is not measured, so the verifiable subset has no browser route yet.
- The spike for ticket 18, "Arrays in the calculus and the verifiable subset" proved a linear search over a
  `readonly bigint[]`. Element assignment and its solver cost are not measured.
- `bigint` costs 6.7 to 20 times as much as `number` on two of three measured algorithms, in Node.js 26 and in
  Chromium, and wins on the third (ticket 24, "The cost
  of `bigint`"). The number model stays. A `number` or Wasm `i64` version for proved ranges is a later translation
  with its own proof.
- The three books admitted on 2026-11-23 were checked through partial reads. No oracle opened every chapter. The
  ticket 17, "Check the spec against the three books" lists the chapters each oracle left unread.
