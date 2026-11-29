# Spec: read-only arrays and bounded quantifiers

Label: `ready-for-agent`

Written on 2026-11-30 by Claude from the composition map (`tracker/composition/map.md`), its resolved tickets and the
design spec (`tracker/composition/spec.md`), which this spec does not replace. It covers step 5 of the design spec's
order of work: read-only arrays (`readonly bigint[]` and `ReadonlyBigInt64Array`) and bounded quantifiers, ending in
the verdict on whether the subset is useful beyond integer algorithms, and then the one-time run of the verifier on 20
published npm functions. Where the two differ, the design spec wins and this spec gets corrected. It assumes everything
[the first slice](../first-slice/spec.md) (steps 1 to 3) and [the wider subset](../wider-subset/spec.md) (step 4)
deliver. Lars, 2026-11-30, approving Claude's recommendations that steps 4, 5 and 6 get one spec each and that this
spec's test seams are the two the first slice already uses: "1-2: OK".

## Problem Statement

After step 4, a TypeScript developer can prove integer functions with division, guard clauses, counted loops, loop
exits and calls. Almost every useful function past that reads a sequence: it searches, counts, sums, finds a maximum,
tests for order or compares two inputs. The subset refuses every array, so none of these can be proved, and the
contracts have no way to say "for every index" or "for some index". Nobody yet knows whether the method reaches
past integer algorithms at all, or whether the solver gives up as soon as an array appears. The roadmap after this
step (element assignment, arrays changed in place) depends on that answer, and the answer needs a bar fixed before
the work starts, not one chosen after the results come in.

## Solution

The developer writes a function whose parameters include read-only `bigint` arrays, annotated `readonly bigint[]` or
`ReadonlyBigInt64Array`, a read-only typed array type that Nuenen exports and that accepts an ordinary
`BigInt64Array` from any caller. An element is read as `a[Number(i)]` with a `bigint` index, and the length as
`BigInt(a.length)`. Contracts state facts about every or some index in a half-open `bigint` range with `forall` and
`exists`. Each read of an element brings an obligation that its index lies in range, so a search that reads one place
too far is refuted with the empty array as its counterexample. An exported function opens with a boundary check for
each array: one pass over the elements for a plain array, and a constant-time check for a typed one. Every proved
result over arrays lists the array premises. The step closes with a recorded verdict: ten array programs, each with a
faulty variant, proved and refuted in both array forms under a bar Lars fixed beforehand. After the verdict, the
verifier runs once on 20 functions from published npm packages, and the share it proves becomes the baseline later
runs must not fall below.

## User Stories

### Writing a function over arrays

1. As a TypeScript developer, I want to annotate a parameter `readonly bigint[]`, so that I can prove a function that
   reads an ordinary array.
2. As a TypeScript developer, I want to annotate a parameter `ReadonlyBigInt64Array` and still pass it an ordinary
   `BigInt64Array`, so that callers need no conversion and the function cannot store into what it was given.
3. As a TypeScript developer, I want a parameter annotated with the plain `BigInt64Array` refused with its position,
   so that the plain type stays free to mean "changed in place" when that form arrives (ticket 38, "Mutable array
   parameters").
4. As a TypeScript developer, I want to read an element as `a[Number(i)]` with `i` a `bigint` expression, so that the
   index the proof reasons about is the index that runs.
5. As a TypeScript developer, I want to read the length as `BigInt(a.length)`, so that the length is a `bigint` like
   every other integer in the proof.
6. As a TypeScript developer, I want a function to take two or three array parameters, so that I can prove functions
   that compare or merge arrays.
7. As a TypeScript developer, I want both array forms to give the same proof for a function that only reads, so that
   I choose a form for its run-time behaviour, not for what the checker accepts.

### Bounded quantifiers

8. As a TypeScript developer, I want `forall` and `exists` contract calls over a half-open `bigint` range, so that I
   can say "every element before `i` differs from `x`" in a loop invariant or a postcondition.
9. As a TypeScript developer, I want a quantifier whose term reads an array to bring the read's range obligation, so
   that a contract cannot itself read out of range unnoticed.
10. As a TypeScript developer, I want `forall` and `exists` imported from the contracts package and recognised by
    resolving that import, so that a local function with the same name is never read as a quantifier.
11. As an application developer, I want a `requires` or a loop call that holds a quantifier checked at run time at
    the levels that run it, so that a broken quantified condition fails loudly in development like any other.

### Definedness and refutation

12. As a TypeScript developer, I want every element read to carry the condition `0 <= i < length` into its
    definedness, so that the proof never rests on the `undefined` JavaScript returns past the end.
13. As a TypeScript developer, I want a guard that reads an element before testing the range refuted, even where
    JavaScript happens to give the right answer, so that the program is right for a reason I can state.
14. As a TypeScript developer, I want `&&` and `||` to keep their left-to-right order in the definedness condition, so
    that `i < n && a[Number(i)] !== x` is defined where the left side is false.
15. As a TypeScript developer, I want a refuted obligation over arrays to come with a counterexample that names the
    array's elements and length, replayed against my real function, so that I see the wrong output on a concrete
    array.

### Refusals

16. As a TypeScript developer, I want each of these refused with its position: a `bigint` index without `Number`, a
    bare `a.length`, element assignment, a store into a parameter, array methods, an alias such as `let b = a`, a
    spread copy, `new BigInt64Array(a)` and slicing, so that nothing outside the read-only forms reaches the proof.
17. As a TypeScript developer, I want a bare `a.length`, a mutable `bigint[]` parameter and an alias refused by the
    checker itself, so that what TypeScript allows never widens what is proved.
18. As a TypeScript developer, I want the `verifiable` lint rule to report the same array refusals in my editor, so
    that the editor and the command never disagree.

### The boundary check over arrays

19. As a TypeScript developer, I want an exported function's boundary check for a `readonly bigint[]` to check in one
    pass that the array has no holes and holds only `bigint` values, so that the "no holes" premise holds at run time.
20. As a TypeScript developer, I want the boundary check for a `ReadonlyBigInt64Array` to check the typed-array tag
    through its getter and refuse a resizable or growable buffer, in constant time, so that a Proxy or an object
    made from the prototype is refused and the length cannot change during the call.
21. As a TypeScript developer, I want an `instanceof` test refused as a boundary check, so that the form that let
    fakes through is never accepted.

### Premises

22. As a TypeScript developer, I want every proved result over a `readonly bigint[]` to list that the length is at
    most 2^32 - 1, that the array has no holes and holds only `bigint` values, and that nothing changes it during the
    call, so that I know what the proof trusts.
23. As a TypeScript developer, I want a result over a `ReadonlyBigInt64Array` to list the element range -2^63 to
    2^63 - 1 in place of the "no holes" premise, so that the proof uses the range the typed array guarantees.
24. As a reviewer, I want the manifest to record the array premises with each result, so that a reader of the proof
    file sees them without running the command.

### The verdict

25. As a maintainer, I want ten array programs written fresh in the subset from their specifications, each with at
    least one faulty variant, so that the verdict rests on a list fixed before the work.
26. As a maintainer, I want each program proved in both array forms with no `unknown` and no obligation at the 10 s
    solver timeout, and each faulty variant refuted with a counterexample, so that "yes" has one checkable meaning.
27. As a maintainer, I want the verdict's report to give, per program, the invariant reworks, the lines of contract
    against the lines of code, and the median solver time, so that the cost of a proof is on record beside its
    result.
28. As a developer new to the method, I want the docs to word the verdict as a statement about that list and to say
    the bar is this project's own, so that a "yes" is never read as more than it is.
29. As a maintainer, I want a "no" verdict to ship the packages for integer programs and say so, to hold the array
    steps after this one, and to name each failing program and its cause, so that a ticket can decide between a
    stronger encoding and a smaller class of programs.

### The run on published functions

30. As a maintainer, I want the verifier run once on 20 functions from published npm packages after the verdict, so
    that its reach on real code is measured, not guessed.
31. As a maintainer, I want each function recorded at the level it reached (unmodified, ported, still refused) with
    every refusal code it met, so that the count shows which constructs block real code.
32. As a maintainer, I want the share that run proves recorded as a baseline that a later run must not fall below, so
    that the verifier's reach never shrinks unnoticed.
33. As a maintainer, I want each ported fixture named as a port with its edits listed and the origin of its contract
    recorded, so that a reader never mistakes a port for the published code.
34. As a contributor, I want the run's fixtures reproducible from a fresh clone, in CI and in `npm run check`, so that
    everyone measures the same files.
35. As a maintainer, I want the licence conditions of every copied function kept: a `NOTICE` for the MIT functions,
    and the one LGPL-3.0 function as a pinned development dependency with its port in a folder of its own under that
    licence, so that the repository stays compliant.

## Implementation Decisions

- Packages changed in this step: `calculus`, `smt`, `check`, `interpreter`, `lang-typescript`, `contracts`, `cli`,
  `testing` and `lint-calculus`, plus `notation` for array reads in the grammar. No new package. Every claim about a
  source below rests on the oracle answers recorded in tickets 18, 32, 37 and 38; this spec adds none.
- **The array value.** In `calculus` an array is one value with a length, as ticket 18, "Arrays in the calculus and
  the verifiable subset", decided: its bounds belong to the value, and an empty array still has a position (_A
  Discipline of Programming_ Ch.11; _The Science of Programming_ Ch.5, per the oracle). The builder gains an element
  read and a length expression. Reading an element is defined only for an index within the bounds, and that condition
  joins the expression's definedness condition with a conditional and (_A Discipline of Programming_ Ch.4 and Ch.11;
  _The Science of Programming_ Ch.9, per the oracle). `&&` and `||` record their left-to-right order there, as `cand`
  and `cor` do.
- **The solver encoding.** `smt` encodes an array with SMT's array theory and a length constant bounded by
  `0 <= length <= 2^32 - 1`. Read-only arrays need only reads and the range condition. Element assignment later
  becomes a `store` with no change of encoding (ticket 18). A `ReadonlyBigInt64Array` adds the element range as a
  fact about every element.
- **One abstract array, two representations.** A read-only `BigInt64Array` is treated as the same abstract array as a
  `readonly bigint[]` with one more premise, the element range. That adapts Hoare's split between an abstract type and
  its representation (_Notes on Data Structuring_ §1.2, §2.3, §6.2, per the oracle); Hoare would type the bounded form
  separately, and treating it as one value with a range fact is this project's choice (ticket 18).
- **Quantifiers.** The calculus already holds quantifiers with a dummy, a range and a term. This step adds the
  `forall` and `exists` contract calls of ticket 20, "The shape of contract calls", over half-open `bigint` ranges, and
  their lowering. A quantifier's term may read arrays, and each read inside it brings its range condition under the
  quantifier's range. A quantifier stays in contracts: `print` refuses one in code (step 6). At run time, a `requires`
  or loop call holding a quantifier evaluates it over its range when the check level runs that call (Claude's reading
  of ticket 20; no ticket measures its cost).
- **The accepted forms in `lower`.** These forms are accepted, each becoming a test at the acceptance-function seam: a
  parameter typed `readonly bigint[]`; a parameter typed `ReadonlyBigInt64Array`; a read written exactly
  `a[Number(e)]` with `e` a `bigint` expression; the length written exactly `BigInt(a.length)`; bounded `forall` and
  `exists` over half-open `bigint` ranges (ticket 18, as narrowed by ticket 38).
- **The refused forms in `lower`.** Each is refused with its position: a `bigint` index without `Number`, a bare
  `a.length`, element assignment, a mutable array parameter (plain `bigint[]` or plain `BigInt64Array`), array
  methods, an alias such as `let b = a`, a spread copy, `new BigInt64Array(a)`, slicing and the other copy-returning
  methods. TypeScript alone allows a bare `a.length`, a mutable parameter and an alias, so `lower` refuses those three
  itself (ticket 18). Ticket 32, "Element assignment", lists the spread copy, `new BigInt64Array(a)` and slicing as
  refusals that stay when element assignment arrives.
- **`ReadonlyBigInt64Array`.** A type of Nuenen's own, checked at compile time only. Ticket 38's spike measured on
  TypeScript 6.0.3 that a type derived from the standard one refuses the element store and the five mutating methods,
  hides the buffer, returns read-only views, is not assignable back to `BigInt64Array`, and accepts an ordinary typed
  array from a caller with no conversion; it behaves the same on the TypeScript 7.1 beta. `lower` enforces it too, by
  refusing every store and method. There is no run-time-enforced variant. Lars, 2026-11-28: "T38R2: OK. `readonly
  bigint[]` is also not enforced at runtime so `ReadonlyBigInt64Array` matches its precedence." The packages export
  the type; which package exports it is not decided (ticket 38), and `lower` recognises it by resolving its import, as
  it does contract calls (Claude's reading).
- **Both forms, the typed one by default.** Both array forms stay, the typed one by default (ticket 32, settled item
  6, Lars, 2026-11-28). Every accepted form, refusal and fixture of this step exists in both forms, and the docs say
  where the two differ: the boundary check's cost, the element range, holes, and aliasing through `subarray` and a
  shared buffer.
- **The boundary check over arrays.** The boundary check of an exported function gains one accepted form per array
  type, after `ensures` and `requires`, as for scalars. For a `readonly bigint[]` it checks in one pass that the array
  has no holes and that every element is a `bigint`. For a `ReadonlyBigInt64Array` it calls the typed-array
  `Symbol.toStringTag` getter on the argument and requires `'BigInt64Array'`, then refuses a resizable or growable
  buffer, in constant time. It never uses `instanceof`: a Proxy of a real `BigInt64Array` and an object made with its
  prototype both pass `instanceof`, and the tag getter rejects both (measured, ticket 18). The exact text of each form
  is left to `pstack:architect`, within these checks; `lower` accepts exactly that text and refuses any other.
- **Premises.** A result over arrays adds premise 6 of the design spec, ticket 18's three array premises: an array's
  length is at most 2^32 - 1 (ECMAScript), so `Number(i)` is exact for every index in range; at run time the array has
  no holes and every element is a `bigint`; nothing changes the array during the call. For a `ReadonlyBigInt64Array`
  the element range -2^63 to 2^63 - 1 is a premise and "no holes" drops out. The manifest records them with each
  result.
- **Counterexamples over arrays.** `check` reads an array from the solver's model as its length and its elements, and
  a counterexample over the entry state replays against the real function as an ordinary array or `BigInt64Array`,
  as in ticket 18's spike, where an empty array replayed showed a read out of range.
- **Loop obligations.** The first slice's rule stands unchanged: a loop obligation assumes only precondition facts
  about names the body never assigns. With read-only array parameters, every precondition fact about an array may be
  assumed everywhere (ticket 32).
- **Interpreter and agreement test.** The interpreter evaluates element reads and quantifiers with the same evaluator
  as `check`. The agreement test of `testing` generates arrays in both forms, of every length from empty upward, and
  runs the real function and the lowered value on them.
- **`notation`.** Array reads join the `gcl` grammar in this step (ticket 31, "The `gcl` grammar"). Their spelling is
  not decided by any ticket; it follows the grammar's ASCII rules and is fixed with the grammar's tests.
- **The verdict's list.** Ten programs, each written fresh in the subset from its specification, never from a
  source's text: a linear search for the first occurrence, the maximum, a count of occurrences, a test for order, a
  binary search, the sum, a test that every element equals a given value, equality of two arrays, the longest run of
  equal values in an ordered array, and the first value common to three ordered arrays. Each has at least one faulty
  variant. Two are adapted, and the adaptation is this project's own: Gries §16.4 assumes ordered arrays unbounded
  above and a common value that exists, where this list uses finite arrays and a result that says none was found;
  Gries §16.3 requires a non-empty array, where this list also takes the empty one (ticket 37, "Useful beyond integer
  algorithms", per the oracle).
- **The verdict's bar.** Every program proved in each array form with no `unknown`; every faulty variant refuted with
  a counterexample; no obligation at the 10 s solver timeout. The report gives, per program, the invariant reworks,
  the lines of contract against the lines of code, and the median solver time. The verdict is a statement about that
  list, and the docs label the bar as this project's own; no store entry gives one (ticket 37). Lars, 2026-11-28:
  "T37R1: A fixed list of small programs over read-only arrays first, then attempt a share of ticket 35's real
  functions proved, setting the threshold, if any, after the fact to the share that is proven", "T37R2: OK", "T37R3:
  OK", "T37R4: OK".
- **If the verdict is no.** The packages ship for integer programs and say so; the array steps after step 5 wait; the
  report names each failing program and its cause; a new ticket decides between a stronger encoding and a smaller
  class (ticket 37, row 4).
- **The run on published functions (ticket 35, "Real-world programs for the verifier").** One recorded run in M006,
  after the verdict, on the 20 functions of ticket 35's table. Each is checked at three levels: unmodified (the
  published TypeScript with only contract calls and, if exported, the boundary check added), ported (the smallest
  rewrite that removes each refusal marked "port", one listed edit per refusal code, the same contract), and refused
  (what still blocks it, by code). The run reports, per step, the functions proved, refuted with the counterexample
  replayed, unknown or refused at levels 1 and 2, and counts the refusal codes twice: every occurrence, and the first
  code that blocks each function. A refuted unmodified function counts as reach. The share proved becomes the
  baseline; a later run that proves fewer functions fails the check; the M006 run itself cannot fail on a threshold.
  Lars, 2026-11-28: "T35R1: OK", "T35R2: OK", "T35R3: OK", "T35R4: OK", "T35R5: OK".
- **Fixtures for that run.** The ported MIT functions are fixtures in the private fixtures project with a `NOTICE`;
  each is named and reported as a port and lists its edits, and each contract records whether it came from the
  package's documentation or tests or was written from the body. The LGPL-3.0 function is a pinned development
  dependency, tested unmodified, with its port in a folder of its own under LGPL-3.0, carrying the licence texts and a
  header naming the origin and the changes; the root `LICENSE` and `README` say that this one folder is LGPL-3.0. Any
  tarball the run reads is fetched by one committed script that pins each version and checks the registry's
  integrity hash, so CI and a contributor get the same files; Lars, 2026-11-28: "The fixtures setup should be
  reproducible for CI and contributor purposes. `.worktreeinclude` may be used to copy fixtures for subagents/sessions
  with separate worktreees." Ported functions that prove join the fixtures project as ordinary tests.
- **Findings, not work.** Bitwise operators with `**`, and `number | bigint` parameters, are recorded as findings of
  the run; no step plans them (ticket 35, row 4).
- **Order inside the step.** First the array value and its encoding in `calculus`, `smt` and `check`; then the
  accepted and refused forms in `lower`, the boundary checks, `ReadonlyBigInt64Array`, `forall` and `exists`, and the
  premises; then the ten programs and the verdict; then the M006 run. The verdict decides what follows; the run does
  not.

## Testing Decisions

- A good test drives a package through its public entry point and asserts what a user observes: results per
  obligation, counterexamples, refusals and their positions, premises, the manifest and exit codes. It never asserts
  the SMT text, an internal data structure or the order of internal calls.
- The seams are the two the first slice already uses (Lars, 2026-11-30: "1-2: OK"), plus a third for `contracts`:
  its public calls at run time. A failing `forall` or `exists`, and the array guard given a Proxy, a fake typed array,
  a resizable or a growable buffer, each throw their error when the function runs. Lars, 2026-11-30, approving
  Claude's recommendation of this seam over reaching the checks only through seam 1's fixtures: "1: OK".
  1. **`npx nuenen check` on a source file**, with the result read per obligation. Fixtures, each in both array forms:
     - ticket 18's linear search for the first occurrence, proved, with every index-in-range obligation proved;
     - the same search with the guard `i <= BigInt(a.length)`, refuted with the empty array as counterexample and the
       replay showing the read out of range;
     - a guard that reads the element before testing the range, refuted although JavaScript returns the right answer;
     - each of the ten programs of the verdict, proved, and each faulty variant, refuted with a counterexample;
     - a `ReadonlyBigInt64Array` function whose postcondition needs the element range, proved, with the range among
       its premises, and its premise list differing from the `readonly bigint[]` form's exactly as decided;
     - a contract whose quantifier reads out of range, refuted;
     - the manifest of an array function recording its array premises.
     The verdict's report is produced from this seam's results over the ten programs, with the median solver time
     taken from the same runs. The M006 run on ticket 35's functions uses this seam too.
  2. **The acceptance function of `lang-typescript`**, which returns a refusal with its position. One test per
     accepted form and per refusal of this step: a `bigint` index without `Number`, a bare `a.length`, element
     assignment, a store into a parameter, a plain `bigint[]` parameter, a plain `BigInt64Array` parameter, an array
     method, an alias, a spread copy, `new BigInt64Array(a)`, `slice`, a boundary check that uses `instanceof`, a
     boundary check other than the accepted form, and a `forall` or `exists` imported from elsewhere.
- The `verifiable` rule must agree with `lower` on every fixture of seam 2; it calls the same acceptance function.
- The agreement test of `testing` runs on every fixture of seam 1, over generated arrays in both forms, the empty
  array included.
- Every package tests with Vitest 5 in a Node.js project and a Browser Mode project on Playwright's headless Chromium;
  `cli` runs only in Node.js. StrykerJS with its Vitest runner mutation-tests each changed package once per checkpoint.
- Prior art: ticket 18's spike, which proved `indexOf` over a `readonly bigint[]` (10 of 10 obligations, 264 to 559 ms
  for all ten with `z3-solver` 5.4.1), refuted the off-by-one guard and the read before the range test, and agreed
  with `Array.prototype.indexOf` on 1000 of 1000 random inputs; its typed-array guard probes; ticket 38's spike of the
  read-only typed array type; ticket 35's table of refusal codes, whose R11 this step lifts.

## Out of Scope

- What step 4 delivers is assumed: division, guard clauses, `throw`, the counted `for`, `else if`, `?:`, loop exits,
  calls through contracts, lexicographic variants and `notation` ([the wider subset](../wider-subset/spec.md)).
- After step 5, and only if the verdict is yes:
  - element assignment into a local array, `push` and `pop` on a local `bigint[]`, a zero-filled local
    `BigInt64Array`, array return types with `ensures` over the result, and a store proved in range and checked at
    run time (ticket 32, "Element assignment");
  - array parameters changed in place, with the `entry` contract call, the no-shared-storage condition that `lower`
    writes and its guard in production builds (ticket 38, "Mutable array parameters").
- `BigUint64Array`, which waits for a caller who needs it, and the `number` typed arrays, which stay out with `number`
  (ticket 18).
- A run-time-enforced read-only array; `ImmutableBigInt64Array` is the name recorded for it if the language's
  immutable array buffers ship without a flag (ticket 38).
- Whether one function should accept both array forms, a frame over part of an array, an array passed together with
  one of its elements, and overlapping sections as separate arguments (left open by ticket 38).
- A permutation postcondition ("the result is a reordering of the input"), which bounded quantifiers over integers
  cannot state; a sorting routine needs it (ticket 32, inferred there).
- Step 6: `print`, which refuses a quantifier in code; the LemmaScript exporter with Dafny, and Lean beside it, where
  whether the exporter handles a `BigInt64Array` is owed at step 6's build (ticket 33, "The LemmaScript exporter and a
  second prover"); recursion (ticket 34, "The recursion rule's unsourced half").
- Bitwise operators, `**` and `number | bigint` parameters, beyond counting them in the M006 run (ticket 35).
- Parsing TypeScript in a browser, and the z3 adapter outside a cross-origin-isolated page.

## Further Notes

- Conflict to settle: the step 4 spec lists element assignment into local arrays (ticket 32) under step 5, and ticket
  31 says array reads and element assignment join the grammar in step 5. Tickets 18, 32, 37 and 38 place element
  assignment after step 5, and ticket 37's row 4 holds it behind this step's verdict; the design spec's step 5 names
  read-only arrays only. This spec follows the design spec and those tickets: array reads join the grammar here,
  element assignment does not. The design spec's order of work names no step for element assignment; the roadmap
  sets it.
- Ticket 18 recommended `readonly bigint[]` as the first form for its faster reads; ticket 32's settled item 6 (Lars,
  2026-11-28) makes the typed form the default. This step builds both alike, so the difference bears only on which
  form the docs show first.
- Ticket 35's text says step 5 adds `BigInt64Array`; ticket 38 changed the read-only annotation to
  `ReadonlyBigInt64Array` after it. Its fixtures follow ticket 38.
- A `BigInt64Array` over a fixed-length `SharedArrayBuffer` passes both guard checks, yet another thread could change
  it during the call, which would break the premise that nothing changes the array (Claude's inference, not
  measured). Lars, 2026-11-30, on opening a ticket for it: "2: OK". It is ticket 42, "Shared memory under a read-only
  array", and this step is not built before it resolves.
- `notation`'s array reads reach seam 1 only where a fixture is checked against a program written with the tag, and
  `notation`'s own seam (the step 4 spec) covers the tag.
- Risks carried from the design spec: the lowering is unverified and grows with every construct; element assignment
  and its solver cost are not measured from TypeScript source; `bigint` costs 6.7 to 20 times `number` on two of three
  measured algorithms. Ticket 18 measured that per call with the guard neither array form wins everywhere: the typed
  form wins early hits by the plain guard's full pass, and loses full scans of 1,000 elements.
