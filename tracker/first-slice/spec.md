# Spec: the first slice, from a TypeScript function to a proof

Label: `ready-for-agent`

Written on 2026-11-23 by Claude from the composition map (`tracker/composition/map.md`), its resolved tickets and
the design spec (`tracker/composition/spec.md`), which this spec does not replace. It covers steps 1 to 3 of the
design spec's order of work. Where the two differ, the design spec wins and this spec gets corrected. Refreshed on
2026-11-30 against the map's tickets 28 to 41: their step 1 to 3 parts are folded in below, and their later parts are
listed under Out of Scope with their step.

## Problem Statement

A JavaScript or TypeScript developer who wants a function to be correct has tests, types and lint. Tests sample a few
inputs; types check shapes, not values; lint checks form. None of them says whether a loop keeps its invariant, ends,
or meets its postcondition for every input. The tools that can (Dafny, Lean, TLA+) make the developer leave the
language, write the program twice, or trust a translation nobody checked. Edsger W. Dijkstra's method, weakest
preconditions over guarded commands, answers exactly this question, but nothing brings it to code a JavaScript
developer ships. A developer today cannot write an ordinary TypeScript function, state what it requires and ensures
in the function itself, and get back, per obligation, "proved", "refuted with this input" or "refused, and why".

## Solution

The developer writes an ordinary TypeScript function in a small verifiable subset: `bigint` and `boolean` values,
`while` loops, `if`, and one `return` at the end. The body opens with contract calls: `ensures`, `requires`, and a
loop's `invariant` and `variant`. The developer runs `npx nuenen check src/isqrt.ts`. The command lowers the
function to a program value, computes its proof obligations with weakest preconditions, and decides each one: by a
law of the calculus, by the z3 solver, or by sampling. Each obligation comes back proved, refuted, checked by
sampling, unknown or refused. A refuted obligation comes with a counterexample replayed against the real function or
the interpreter. Code outside the subset is refused at its line, with the reason. Every proved result lists the
premises it rests on. A manifest beside the file records the result, and the command fails when the file changes
under it. The same contracts run as cheap checks at run time, which a production build removes, and as sampled
Vitest tests. The function that was proved is the function that ships.

## User Stories

### Writing a verifiable function

1. As a TypeScript developer, I want to write a function with `bigint` and `boolean` parameters and locals, so that
   the arithmetic of the proof is the arithmetic that runs.
2. As a TypeScript developer, I want to state the postcondition with `ensures((result) => ...)` at the top of the
   body, so that the specification sits beside the code it describes.
3. As a TypeScript developer, I want to state the precondition with `requires(() => ...)`, so that callers and the
   checker read the same condition.
4. As a TypeScript developer, I want to state a loop's invariant and variant with calls at the head of the loop's
   body, so that the loop carries its own proof outline.
5. As a TypeScript developer, I want a parameter named in `ensures` to mean its value on entry, so that I need no
   `old` construct.
6. As a TypeScript developer, I want assignment to a parameter refused, so that the entry value of a parameter is never
   ambiguous.
7. As a TypeScript developer, I want a destructuring swap (`[x, y] = [y, x]`) read as concurrent assignment, so that
   I can write simultaneous updates the way the calculus does.
8. As a TypeScript developer, I want an exported function's boundary check to be one `typeof` test per argument and
   one precondition test, written as plain code, so that the types hold at run time even when contract calls are
   removed.
9. As a TypeScript developer, I want the checker to accept exactly that boundary-check form at the top of the body
   and read it as the precondition, so that I never state the precondition twice in different words.
10. As a TypeScript developer, I want the contract calls imported from one package, so that the checker recognises
    them by resolving the import, not by their names.

### Running the check

11. As a TypeScript developer, I want to run `nuenen check <file>`, so that every function the file holds in the
    subset is checked.
12. As a TypeScript developer, I want to name single functions in a file, so that I can check one function while I
    work on it.
13. As a TypeScript developer, I want each obligation reported by its loop obligation name (invariant on entry, each
    step keeps the invariant, invariant and negated guards give the goal, variant positive while a guard holds, each
    step lowers the variant), with a refuted step of the variant showing the states before and after it and the
    variant's value in both, and a refuted bound showing the value that went negative, so that I know which part of
    the argument fails (ticket 29, "The variant call for a lexicographic variant", in its one-component form).
14. As a TypeScript developer, I want each result to be one of proved by rule, proved by the solver, proved over a
    domain, refuted, checked by sampling, unknown or refused, so that I never mistake a sample for a proof.
15. As a TypeScript developer, I want every proved result to list its premises, so that I know what the proof trusts:
    the calculus, the emitter and the solver; unbounded integers; a faithful lowering; types that hold at run time;
    shipped text equal to checked text.
16. As a TypeScript developer, I want a result on source to read "proved, of the lowered model", so that the claim is
    no stronger than the evidence.
17. As a TypeScript developer, I want a refuted obligation over the entry state replayed against my real function, so
    that I see the actual wrong output.
18. As a TypeScript developer, I want a refuted obligation over a state inside a loop replayed in the interpreter, so
    that a counterexample no argument reaches still shows the failing step.
19. As a TypeScript developer, I want every counterexample to name its source position, so that I can go straight to
    the line.
20. As a TypeScript developer, I want an obligation the solver gives up on reported as unknown, with the time budget
    it ran out of, so that I can tell slow from false.
21. As a TypeScript developer, I want nonlinear obligations sent to the solver under a time budget, so that a hard
    multiplication does not hang the command.
22. As a TypeScript developer, I want a non-zero exit code when any obligation is refuted, refused or unknown, so that
    CI fails on it.
23. As a TypeScript developer, I want the check to run as an Nx target, so that the workspace caches and orders it like
    any other task.

### Refusals

24. As a TypeScript developer, I want every construct outside the subset refused with its position and reason, so
    that I know what to change and the checker never crashes on my code.
25. As a TypeScript developer, I want a `return` before the end refused in this slice, including one inside an `if`,
    so that the lowering never misreads control flow until the step that admits ticket 41, "Loop exits", lowers its
    forms.
26. As a TypeScript developer, I want a shadowing block-scoped name, assignment to a `const` and assignment to a member
    refused, so that names in the proof mean what they mean in JavaScript.
27. As a TypeScript developer, I want a `number` or `string` parameter refused, so that the proof never reasons about
    floating point it does not model.
28. As a TypeScript developer, I want a loop `break`, a `number` literal, compound assignment, `async`, `else if`, an
    `if` without braces and a conditional expression `c ? a : b` refused in the first slice, each at its position, so
    that the subset stays small enough to trust. Ticket 40, "The conditional expression", admits `?:` at step 4, and
    ticket 41, "Loop exits", admits one exit per loop at the step the roadmap sets.
29. As a TypeScript developer, I want a contract call with the wrong number of arguments, an argument that is not an
    arrow function written in place, or a second `variant` call in one loop refused, so that a typo never silently
    drops a condition (ticket 29, "The variant call for a lexicographic variant").
30. As a TypeScript developer, I want the subset to be an allowlist inside the checker, so that switching off a lint
    rule can never widen what is proved.

### The manifest

31. As a TypeScript developer, I want a manifest written beside each checked file, so that the proof result is
    recorded with the code.
32. As a TypeScript developer, I want the manifest to record the source digest, each function's obligations and
    results, the premises and the package versions, so that a reviewer can see what was proved, of what text, by
    what.
33. As a TypeScript developer, I want the command to fail and name the stale functions when the file no longer
    matches its manifest's digest, so that a proof never outlives the code it was about.
34. As a reviewer, I want the manifest's verified functions to be those the command proved with every obligation
    proved, so that "verified" has one meaning.

### Run-time contracts

35. As an application developer, I want `requires` and the loop calls checked at run time by default, so that a broken
    contract fails loudly in development.
36. As an application developer, I want a failed contract call to report its source position, so that I find the
    broken condition quickly.
37. As an application developer, I want `ensures` never to run at run time, so that a postcondition costs nothing in
    production.
38. As an application developer, I want the check level `nuenenRuntimeChecks` (`'all'`, `'requires'`, `'none'`), so
    that I choose what runs in production.
39. As an application developer, I want each contract call to test the level inline, so that a production build that
    defines it lets the bundler delete the calls it turns off.
40. As an application developer, I want the boundary check kept at every level, so that no setting lets a wrong type
    into a proved function.
41. As an application developer, I want contracts and lint to need no calculus package, so that adopting run-time
    checks adds almost nothing to my bundle.
42. As an application developer, I want a checked conversion from `number` to `bigint` that refuses non-integers,
    `NaN`, infinities, `-0` and values beyond the safe range by name, so that numbers enter the integer world only
    when they are exact.

### Programs as values

43. As a library developer, I want to build programs, predicates and specifications as immutable values with a typed
    builder, so that a program can be inspected, transformed and checked without parsing text.
44. As a library developer, I want skip, abort, concurrent assignment, composition, alternative and repetition over
    guarded commands, local declarations, assertion points and specification statements, so that the builder covers
    the guarded command language.
45. As a library developer, I want an empty alternative to abort and an empty repetition to skip, so that the edge
    cases follow the calculus.
46. As a library developer, I want quantifiers with a dummy, range and term, and the conditional operators `cand` and
    `cor`, so that predicates with partial terms stay defined.
46a. As a library developer, I want logical constants built with `constant('X')` as a kind of their own, refused as an
    assignment target and anywhere in statements and guards, and allowed in predicates, invariants and
    specifications, so that a name fixed for a run cannot slip into code (ticket 43, rows 1 and 3).
46b. As a library developer, I want `entry(x)` in a specification statement's postcondition to name `x`'s value when
    the statement starts, so that a swap, an increment or a loop body's variant clause can be specified (ticket 43,
    rows 2 and 3).
47. As a library developer, I want Euclidean `div` and `mod`, truncating `quot` and `rem`, and exact division under
    distinct names, each emitting its definedness condition, so that no proof rests on an undefined division.
48. As a library developer, I want subrange types over the unbounded integer that widen freely and narrow with an
    obligation, so that bounds are proved, not assumed.
49. As a library developer, I want weakest liberal preconditions and weakest preconditions computed for every statement,
    so that partial and total correctness are both available.
50. As a library developer, I want a loop's obligations generated from its invariant and variant, with termination as
    a separate obligation, so that I can see which half of total correctness fails.
51. As a library developer, I want a variant over the natural numbers, so that termination has a well-founded order.
52. As a library developer, I want the residue of a candidate step's precondition that the invariant does not already
    give, so that I can derive a guard instead of guessing it.
53. As a library developer, I want a simplifier whose laws are published, tagged and tested per statement kind, so that
    simplification never changes the meaning of a nondeterministic statement.
54. As a library developer, I want an evaluator for a predicate in a state, so that the interpreter, replay and domain
    enumeration agree on what a predicate means.
55. As a library developer, I want `check` to take a program value and its specification and give the same results
    as the command, so that I can check programs I build directly.
56. As a library developer, I want "proved over a domain" for a declared finite domain, so that small state spaces are
    proved by enumeration without a solver.
56a. As a library developer, I want every decider to read an obligation that names a logical constant as holding for
    every value of it (the rule decider keeping a free symbol, the solver an unconstrained one, domain checks and
    sampling generating its values), and the interpreter to take its value from the precondition's equations or from
    the caller, so that a counterexample includes the constants' values (ticket 43, row 4).
57. As a library developer, I want a partly refined program checked against its specification statements, so that I
    can verify a derivation one step at a time.
58. As a library developer, I want `check` to load the solver package only when an obligation needs it, so that rule
    and domain proofs cost no Wasm.
59. As a library developer, I want parallel checking over Workers to give the same results as a sequential run, so that
    speed never changes a verdict.
60. As a library developer, I want `check` to read and write no files, so that it runs the same in Node.js and in a
    browser.

### The solver

61. As a library developer, I want an obligation's negation emitted as SMT-LIB, so that any SMT solver could decide it.
62. As a library developer, I want unsat read as proved, sat as refuted with the solver's model, and unknown kept as
    unknown, so that the solver's answer is never rounded up.
63. As a library developer, I want the z3 adapter optional, so that users who need no solver never download 39 MB of
    Wasm.

### The interpreter

64. As a library developer, I want to run a program value with a chosen strategy for true guards (seeded uniform with
    the seed printed, many seeds, adversarial, exhaustive), so that nondeterminism is explored on purpose.
65. As a library developer, I want the exhaustive mode to check the invariant in every reached state and the variant on
    every step, and report cycles, aborts and the longest path, so that small state spaces are explored completely.
66. As a library developer, I want interpreter results reported as bounded, never as proof, so that running a program
    is never confused with proving it.
67. As a library developer, I want an interpreter failure to report its position, loop depth and call depth, so that I
    can locate it.

### Tests

68. As a TypeScript developer, I want each refuted obligation turned into a failing Vitest test at its line, kept as a
    regression record, so that a refutation becomes the next red test.
69. As a TypeScript developer, I want property tests that target each guarded command's own obligations from generated
    states, so that sampling hits the steps, not only whole runs.
70. As a TypeScript developer, I want sampled results labelled "checked by sampling", with termination reported
    separately, so that a passing sample is never read as a proof.
71. As a maintainer, I want an agreement test that runs the real function and the interpreter on its lowered value over
    generated inputs, so that a lowering defect shows up as a disagreement.
72. As a TypeScript developer, I want assignment to a parameter refused in sampled tests outside the subset too, so that
    `ensures` means the same thing everywhere.

### Lint inside the slice

73. As a TypeScript developer, I want a `verifiable` rule that reports, at each node, why a function the check command
    names falls outside the subset, so that I see refusals in my editor before I run the check.
74. As a TypeScript developer, I want that rule to use the checker's own acceptance function, synchronously and with no
    solver, so that the editor and the command never disagree.
75. As a TypeScript developer, I want rules that a contract predicate is free of side effects and that a loop has its
    invariant and variant, so that removing contracts never changes behaviour and every loop is checkable.

### Adoption

76. As a developer new to the method, I want the docs to lead with derivation (specification, invariant, variant,
    then the body), so that I learn the order the method intends.
77. As an AI coding agent, I want docs written for me as a reader, so that I can use the packages without guessing.
78. As a maintainer, I want every package named `@nuenen/<name>` with Dijkstra named in each README's first line, so
    that the credit is visible and the family is findable.
79. As a maintainer, I want every package released at one fixed version while 0.x, driven by Conventional Commits, so
    that versions never drift apart.
80. As a maintainer, I want the slice's packages linted with `@nuenen/lint` from the milestone that builds it, with
    every report fixed or covered by a named opt-out, so that the packages follow the structure rules they ship
    beside (ticket 36, "Real code bases for the lint run").

## Implementation Decisions

- Packages built in this slice: `calculus`, `check`, `smt`, `interpreter`, `lang-typescript`, `contracts`, `cli`,
  `testing`, and the `verifiable` and contract rules of `lint-calculus`. `notation` and `lint` are outside this spec.
  Each is published as `@nuenen/<name>`, runs in Node.js 26 and in browsers, except `cli`, which runs in Node.js only.
- Dependencies follow the design spec's table: `calculus` depends on nothing; `contracts` depends on nothing of ours;
  `smt` loads `z3-solver` optionally; `check` loads `smt` only when an obligation needs it; `cli` runs in Node.js only;
  `testing` takes Vitest as a peer.
- One representation: every program value is built through the `calculus` builder, including those `lower` returns.
- The weakest liberal precondition is the primary transformer; the weakest precondition of a statement is its weakest
  precondition for `true` conjoined with its weakest liberal precondition. A loop yields a sufficient precondition from
  its invariant and variant as obligations.
- Results are a closed set of seven: proved by rule, proved by the solver, proved over a domain, refuted, checked by
  sampling, unknown, refused. Every proved result carries its premises; a result on source carries premises 3 to 5 of
  the design spec as well.
- `lower(module, function)` takes a typescript-estree module tree and one function node; it returns the program value,
  its specification and a map to source positions, or refusals naming node and reason. The subset is an allowlist in
  `lower`, and one acceptance function serves `lower` and the `verifiable` rule.
- The first slice of the subset: `bigint` and `boolean` parameters and `const` and `let` locals with annotated
  parameters and results; `+`, binary and unary `-`, `*`, `<`, `<=`, `>`, `>=`, `===`, `!==`, `&&`, `||`, `!`; plain
  assignment and the destructuring swap; braced `if` with or without `else`; `while`; one `return` at the end; the
  boundary check. Ticket 41, "Loop exits", admits a `return` outside loops and one exit per loop later, at the step
  the roadmap sets; until then `lower` refuses both, and from then on it refuses what those forms leave out.
- `lower` generates fresh names for the variant's constant, the result and the entry values of parameters, so no user
  name is captured. It recognises contract calls by resolving their import in the module tree and checks their arity.
  It refuses a contract call whose argument is not an arrow function written in place, and a second `variant` call in
  one loop. In this slice `variant` takes exactly one arrow; ticket 29, "The variant call for a lexicographic
  variant", lets it take more at step 4.
- A loop obligation holds in every state the loop reaches, so it assumes only the part of the program's precondition
  about names that nothing before the loop or in its body assigns; facts about any other name must come through the
  invariant. A name assigned before the loop is left out too, because the precondition's fact about it may no longer
  hold when the loop starts (Lars, 2026-12-05, on that reading: "2b, spec line 277: OK"). Ticket 32,
  "Element assignment", measured the trap: with the whole precondition assumed, an aliased program was proved while
  JavaScript broke its contract. In the subset parameters are never assigned, so every precondition fact about a
  parameter may be assumed everywhere; `check` on a program value applies the rule itself.
- Logical constants are a kind of their own in the builder, `constant('X')` (ticket 43, "Logical constants"). The
  builder refuses one as an assignment target and anywhere in statements and guards. An obligation that names one
  holds for every value of it, substitution for a program variable leaves it untouched, and nothing assigns it, so a
  loop obligation may assume every precondition fact about it. `lower`'s fresh names for the variant's constant and
  for parameters' entry values are built as logical constants.
- A specification statement's postcondition may name a changed variable's starting value as `entry(x)`, meaning a
  fresh logical constant `X` with `x = X` added to the precondition and `X` written for `entry(x)`. Its weakest
  precondition is `wp(w:[P, Q], A) = P ∧ (∀w · Q ⇒ A)` with `entry(x)` then replaced by `x` (Morgan Ch.8 §8.2 and
  Ch.23 §23.3.2). Morgan binds the fresh constant in a `con` block, whose meaning is existential; here it is a
  logical constant read for every value, and the equation `x = X` that pins it makes the two give the same weakest
  precondition (ticket 43, Analysis). `entry` is refused anywhere else in the builder. In `gcl` text both enter as
  holes.
- There is no `con` block, a statement declaring a constant partway through a program: its existential weakest
  precondition fails conjunctivity, which Dijkstra and Gries require of every statement, and leaving it out departs
  from Morgan. A value established partway through is named by a local declared with its value and never assigned
  again (ticket 43, row 5).
- The boundary check of an exported function is ordinary code: one `if` per argument that throws a `TypeError` when
  `typeof` is not `'bigint'`, then one `if` that throws a `RangeError` when the precondition fails. It sits after
  `ensures` and `requires`, and `lower` reads it as the precondition. The design spec shows only the `bigint` test; a
  `boolean` parameter gets the same form with `'boolean'` (Claude's reading, since the subset admits `boolean`
  parameters).
- Contract calls take arrow functions. The body order is `ensures`, `requires`, then the boundary check. `ensures`
  never runs at run time. Each checking call tests `nuenenRuntimeChecks` inline: `'all'` (default when unset) runs
  `requires` and the loop calls, `'requires'` runs only `requires`, `'none'` runs neither.
- The parser is typescript-estree on the installed TypeScript 6; the TypeScript 7.1 API becomes an adapter when it
  leaves beta. Parsing TypeScript in a browser is not part of this slice.
- `cli` installs the `nuenen` command with a `check` subcommand. For each named function it parses, lowers, decides,
  replays counterexamples and writes `<file>.proof.json` with the source digest, obligations, results, premises and
  package versions. A stale digest fails the command. QuickJS in Wasm is an optional sandbox for replaying untrusted
  modules.
- Counterexamples over the entry state replay against the real function; counterexamples inside a loop replay in the
  interpreter.
- `check` reads and writes no files, uses fast-check as its sampler, and gives the same results over Workers as
  sequentially. The Command Code branch's Executor seam for Workers and its verdict type are a first draft worth
  borrowing, not a base.
- The variant ranges over natural numbers in this slice; lexicographic variants are step 4.
- Every partial term carries its definedness condition into SMT-LIB. Reals appear only as solver symbols; there is no
  floating point.
- Each package is an Nx project whose `lint` target `@nx/eslint`'s plugin infers, tagged so that `@nx/eslint-plugin`'s
  `enforce-module-boundaries` refuses an import the dependency table does not allow (Lars, 2026-11-23: "Adopt
  @nx/eslint and @nx/eslint-plugin: OK"). From the milestone that builds `@nuenen/lint`, the workspace lints these
  packages with it, and every report is fixed or covered by a named opt-out in the workspace's config (ticket 36,
  "Real code bases for the lint run", confirmed by Lars on 2026-11-28).
- Build order inside the slice: step 1 is `calculus`, `check`, `smt` with z3 in Node.js, and `interpreter`; step 2 is
  `lang-typescript`, `contracts` and `cli`, ending with one function proved and one refuted end to end; step 3 is
  `testing` with the agreement test, premises on every result, and the `verifiable` rule. If the agreement test finds a
  lowering defect that a new test of `lower` cannot pin down, work stops for a rethink.

## Testing Decisions

- A good test drives a package through its public entry point and asserts what a user of that package observes:
  results, refusals, positions, exit codes, manifest contents, run-time errors. It never asserts an internal data
  structure, a private function or the order of internal calls.
- The seams, highest first. Lars, 2026-11-23: "Test seams for the first slice: OK".
  1. **The `nuenen check` command** on a TypeScript file: the end-to-end seam. Acceptance tests run it on fixture files
     and assert the per-obligation results, the replayed counterexamples, refusals with positions, the manifest and
     the exit code. The spike's integer square root (proved) and its off-by-one variant (two obligations refuted) are
     the first two fixtures.
  2. **`check` on a program value and its specification**: the seam for the step 1 core (`calculus`, `check`, `smt`,
     `interpreter`) before any TypeScript is read. Tests build programs with the builder and assert results and
     premises.
  3. **`lower` on a module tree**: the seam for the subset. Each refusal requirement of the design spec (early
     `return`, shadowing, `const` and member assignment, unannotated or `number` parameters, captured generated names,
     entry values in `ensures`, contract-call resolution and arity, unsupported nodes) becomes one test here.
  4. **The `testing` package's Vitest API**: the seam for sampled tests, refuted-obligation tests and the agreement
     test.
- `contracts` is tested through its exported calls at each check level, in Node.js and in Browser Mode.
- The `verifiable` rule is tested with typescript-eslint's RuleTester, as the lint package is (its spec says why),
  and must agree with `lower` on every fixture of seam 3.
- Every package tests with Vitest 5 in one file run by a Node.js project and a Browser Mode project on Playwright's
  headless Chromium; `cli` runs only in Node.js. StrykerJS with its Vitest runner mutation-tests each package once per
  checkpoint.
- Prior art: the spike of ticket 16, "How far proof reaches ordinary TypeScript" (`.scratch/spikes/08-source-lowering/`,
  git-ignored) proved the square root, refuted the off-by-one guard and refused a `break` and a `number` literal; the
  interrogation probes under `.scratch/interrogate/verification-reach/` hold the measured lowering defects. The
  workspace's own tests (`tools/`, `.claude/hooks/`) use `node:test`; the packages use Vitest per ticket 21, "Test
  runner, browser testing and benchmarks".

### Required tests harvested from the Command Code branch

The branch `design/arena-proposals` (kept as the tag `archive/command-code-arena`) found soundness defects in its own
calculus and checker by review, reproduced each one, and fixed it. Lars, 2026-11-23: "Harvest it into the first slice:
OK". Each defect below is a mistake this slice can make too, so each becomes a required regression test at the seam
named; the commit that found it is cited. The tests are written fresh; no code is copied.

At the `check` seam (seam 2):

1. Substitution under a quantifier renames a binder that would capture a free variable: the weakest precondition of
   `y := i` for "for all `i`, `i <= y`" must not become "for all `i`, `i <= i`" and prove by rule (`95094f8`).
2. Substitution does not descend under a binder of the substituted name: `i := 5` leaves "for all `i`, `i <= 0`"
   unchanged (`4a74d8f`).
3. An empty or inverted domain is refused, never "proved over a domain" (`95094f8`).
4. A quantifier whose range is not declared is refused, never decided over an invented range (`95094f8`).
5. A boolean variable is sampled and enumerated as a boolean: `not b` is refuted at `b = true`, by sampling and by
   enumeration alike (`95094f8`, `3e2bde9`). The branch refused a domain for a boolean; this slice may enumerate
   `{false, true}` instead (Claude's reading).
6. A loop's entry obligation is stated about the state the loop is reached in: for `x := 2` followed by a loop with
   invariant `x = 2`, the obligation is the precondition implying the weakest precondition of `x := 2` for the
   invariant. The branch's measured failure: a setup-then-loop program refuted, and a right and a wrong program given
   identical results (`12b7daa`).
7. A sample budget of zero is refused, never reported as "checked by sampling" (`b1d5178`).
8. Every refusal reason the result type declares has a code path that produces it, and every produced reason is
   declared (`b1d5178`, `eda0a62`).
9. A nonlinear obligation over a declared finite domain is decided by enumeration (`x * x >= 0` proved over
   `[-3, 3]`, `x * x = 2` refuted); only the solver path applies the time budget (`5342e98`).
10. The variant-decrease obligation is tested in both directions, so a reversed comparison fails a test (`95094f8`).
11. A partial-correctness claim carries only the obligations that apply to it; the five loop obligations are the
    total-correctness set (`eda0a62`).
12. Parallel checking with zero Workers runs sequentially, and an empty result list is never reported as all proved
    (`4a74d8f`).

At the `lower` seam (seam 3):

13. Fresh names are counted per variable, not by name prefix: a program assigning `x`, `x` and `xy` keeps every
    generated name distinct (`24e853c`).

At the `testing` seam (seam 4):

14. A sampled `ensures` is evaluated in the state after the body runs, never at the input state: with `requires 0 <= n`,
    `ensures 0 <= n` and `n := n - 1`, the result is refuted (`4a74d8f`). In this slice a parameter is not assignable,
    so the case is written with a local.
15. A failed `requires` in a sampled run is reported as an input outside the contract, not as a broken contract
    (`4a74d8f`).

The branch's four ADRs, checked against this spec (Claude, 2026-11-23):

- "A repetition has no computed transformer; it contributes obligations": agrees. This slice defines a loop's
  transformers as extreme solutions and computes a sufficient precondition from the invariant and variant as
  obligations.
- "A program's state has one name per value: the passive-form convention": an implementation choice this spec leaves to
  `pstack:architect`. The branch's form cannot express a conditional, and this slice's subset has `if`, so it does not
  carry over as written.
- "A loop's init obligation is `pre ⇒ wp(S1, I)`": agrees, and is test 6 above. The branch refused a loop that follows
  a loop; this slice instead composes through the first loop's invariant and negated guards, because a function in the
  subset may hold two loops in sequence (Claude's reading).
- "`unknown` is a spent budget; refusal is a question not asked": agrees with the result table. Each refusal carries a
  reason code a caller can act on, and neither `unknown` nor `refused` has a path to "proved".

### Required tests from the map's later tickets

At the `check` seam (seam 2):

16. A loop obligation does not assume a precondition fact about a name the loop body assigns: a program built with
    the builder whose precondition fixes a variable that the loop then changes, and whose invariant does not carry the
    fact, is refuted, not proved (ticket 32, "Element assignment").

At the `lower` seam (seam 3):

17. A `variant` call with no argument or with two arrows, a contract call whose argument is not an arrow written in
    place, and a second `variant` call in one loop are each refused with their position (ticket 29, "The variant call
    for a lexicographic variant").
18. A conditional expression, a `break`, and a `return` before the end, inside or outside a loop, are each refused
    with their position, so that the later steps of ticket 40, "The conditional expression", and ticket 41, "Loop
    exits", start from a tested refusal.

## Out of Scope

- Steps 4 to 6 of the design spec, and the decisions the map recorded for them:
  - Step 4: wider control and arithmetic; the conditional expression as a whole right side (ticket 40, "The
    conditional expression"); calls through contracts, with the contract reader, premise 7, callee records in the
    manifest and "verified" holding transitively (ticket 30, "Calls across modules and the callee's standing");
    lexicographic variants as one `variant` call with several arrows (ticket 29, "The variant call for a
    lexicographic variant"); `notation` and the `gcl` tag with its ASCII grammar (ticket 31, "The `gcl` grammar").
  - Step 5: read-only arrays and bounded quantifiers, with `ReadonlyBigInt64Array` and a refused plain
    `BigInt64Array` parameter (ticket 38, "Mutable array parameters"), and the verdict over ten array programs
    (ticket 37, "Useful beyond integer algorithms"). After step 5: element assignment with `push` and `pop` on local
    arrays (ticket 32, "Element assignment"), and in-place array parameters after ticket 37's verdict (ticket 38).
  - Step 6: `print`; the LemmaScript exporter with Dafny, and Lean as an opt-in target outside `npm run check`
    (ticket 33, "The LemmaScript exporter and a second prover"); direct recursion with a `variant` call after
    `requires` (ticket 34, "The recursion rule's unsourced half"); call cycles stay refused (ticket 39, "Mutual
    recursion").
  - At the step the roadmap sets: a `return` outside loops and one exit per loop (ticket 41, "Loop exits").
  - In M006, after step 5's verdict: the verifier's run on 20 published npm functions (ticket 35, "Real-world
    programs for the verifier").
- The structured-programming `lint` package, which has [its own spec](../structure-lint/spec.md), and its run on real
  code bases (ticket 36, "Real code bases for the lint run").
- Parsing TypeScript in a browser; the z3 adapter in a browser (it works only on a cross-origin-isolated page, ticket
  23, "The solver in a browser").
- Floating point, a simulation layer with processes and a clock, class and multi-object invariants, the TLA+ exporter,
  unbounded choice, and language models.
- The Claude Code plugin, which waits for the packages on [its own map](../claude-plugin/map.md).
- Ticket 28, "Exact decimals", which waits for this slice to ship.
- The mark of ticket 27, "The package family's name and mark", until the documentation site needs it.

## Further Notes

- Risks carried from the design spec: the lowering is unverified and grows with every construct; only Rollup, Vite and
  esbuild at one version each were measured removing contract calls; `bigint` costs 6.7 to 20 times `number` on two of
  three measured algorithms, and the number model stays.
- The lint and this slice differ on loop exits for a while: `@nuenen/lint` allows one exit per loop (ticket 41, "Loop
  exits"), while this slice's `lower` refuses every `break` and early `return` until the roadmap's step admits them.
  Code the lint accepts can therefore still be refused here, with a position and a reason.
- Claims about Dijkstra's and other authors' methods in this spec rest on the oracle answers cited in the design spec;
  this spec adds none.
- Creating the `@nuenen` npm organisation is Lars's action and comes before the first publish.
