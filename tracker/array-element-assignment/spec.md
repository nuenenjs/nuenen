# Spec: element assignment and arrays changed in place

Label: `ready-for-agent`

Written on 2026-11-30 by Claude from the composition map (`tracker/composition/map.md`), its resolved tickets and the
design spec (`tracker/composition/spec.md`), which this spec does not replace. It covers no numbered step of the design
spec's order of work: it covers the array work that waits for step 5's verdict and comes after step 6, namely element
assignment into local arrays (ticket 32, "Element assignment"), array parameters changed in place (ticket 38, "Mutable
array parameters"), array writes in the `gcl` grammar (ticket 31, "The `gcl` grammar"), and the recursion rule's
call-effect clause restated for in-place stores (ticket 39, "Mutual recursion", row 4). It is built only if step 5's
verdict is yes (ticket 37, "Useful beyond integer algorithms", row 5). Where this spec and the design spec differ, the
design spec wins and this spec gets corrected. It assumes everything [the first slice](../first-slice/spec.md) (steps 1
to 3), [the wider subset](../wider-subset/spec.md) (step 4), [the read-only arrays spec](../read-only-arrays/spec.md)
(step 5) and [the export and recursion spec](../export-and-recursion/spec.md) (step 6) deliver. Its test seams are the
three of the step 5 spec, proposed by Claude during an AFK run and confirmed by Lars, 2026-11-30: "5: OK". The same
ruling leaves the public surface (the run-time store check's form and the `entry` call) to `pstack:architect` when the
milestone is planned.

## Problem Statement

This work runs only on a yes from step 5's verdict; on a no, the array steps after step 5 wait and none of it is
built (ticket 37, row 5).

After steps 5 and 6, a TypeScript developer can prove functions that read arrays, and recursive functions over
integers. Nothing that builds or changes an array can be proved: every store is refused, a function cannot return an
array, and a function that must change a large array it was given has to copy it, which the subset also refuses. Fill,
reverse, partition, a prefix sum into a new array and an in-place sort step all fall outside. Performance-sensitive
code needs the in-place form, and Lars wants it kept open for that reason. Each of these needs more than a new form in
`lower`: a store must be proved in range and still refused at run time, because JavaScript checks neither the index of
a plain array store nor the element range of a typed one; an array changed in place needs a name for its entry value,
since `ensures` has no `old`; two array arguments that share storage break the proof, and two typed array views can
share storage while being different objects; and the recursion rule's "a call changes nothing but its result" stops
being true once a callee can change an array argument.

## Solution

A function may make a local array, a `bigint[]` that starts empty and grows with `push` and shrinks with `pop`, or a
zero-filled `BigInt64Array` of a given length, store into it as `b[Number(i)] = v`, and return it with `ensures` over
the result. Each store brings an obligation that its index lies in range and, for a `BigInt64Array`, that its value
lies in the 64-bit range; the store is also checked when the function runs, in production builds too, so a store that
escapes the proof throws instead of growing the array, adding a property or wrapping the value.

A function may also change an array parameter in place. The parameter's annotation marks it: plain `bigint[]` or plain
`BigInt64Array` may be stored into, and `readonly bigint[]` or `ReadonlyBigInt64Array` may not. The entry value of a
changed array is a constant bound by a contract call, `const a0 = entry(a)`, which only contract calls read. `lower`
writes the condition that a changed array parameter shares no storage with any other array parameter: it proves the
condition at every call inside the subset, and the exported function checks it at entry for callers outside, in
production builds too. A call to a function that changes an array argument, recursive or not, assumes the callee's
postcondition for the result and for each changed array, and nothing else changes.

Array writes join the `gcl` grammar, so a program value with stores can be written in the notation.

## User Stories

### Local arrays and element assignment

1. As a TypeScript developer, I want to declare a local `bigint[]` that starts empty and grow it with `push`, so that I
   can build an array without copying one.
2. As a TypeScript developer, I want to shrink a local `bigint[]` with `pop`, so that I can use it as a stack.
3. As a TypeScript developer, I want to declare a zero-filled local `BigInt64Array` of a `bigint` length, so that I can
   build a typed array, which cannot grow.
4. As a TypeScript developer, I want to store into a local array as `b[Number(i)] = v` with `i` a `bigint` expression,
   so that the index the proof reasons about is the index that runs.
5. As a TypeScript developer, I want each store to bring an obligation that its index lies within the array's bounds,
   so that a store one place too far is refuted with a counterexample before the code runs.
6. As a TypeScript developer, I want a store into a `BigInt64Array` to bring an obligation that the value lies in
   -2^63 to 2^63 - 1, so that a silent wrap is refuted and the counterexample names the value that overflows.
7. As a TypeScript developer, I want `push` to bring an obligation that the length stays at most 2^32 - 1 and `pop` an
   obligation that the array is not empty, so that the length premise holds after every change.
8. As a TypeScript developer, I want a loop invariant that quantifies over an array the loop changes to be proved, so
   that fill, reverse and partition steps can be proved as written.

### Returning an array

9. As a TypeScript developer, I want a function to return a local `bigint[]` or `BigInt64Array`, so that a function
   can compute an array.
10. As a TypeScript developer, I want `ensures` to state facts about the returned array with `forall`, `exists` and
    `BigInt(result.length)`, so that the result's contents and length are part of the contract.
11. As a TypeScript developer, I want `ensures` to relate the result to a read-only parameter, which names its entry
    value, so that "the result is the input reversed" needs no `entry` call.
12. As a caller, I want a called function's array result to come with the callee's postcondition and no other facts,
    so that I prove my function through the contract, as for a `bigint` result.

### The run-time store check

13. As an application developer, I want every store to throw when its index is out of range, on both array forms, so
    that a store that escapes the proof never grows a plain array, adds a property, or is silently ignored.
14. As an application developer, I want every store into a `BigInt64Array` to throw when its value is outside the
    64-bit range, so that a value is never wrapped silently.
15. As an application developer, I want the store check to stay in production builds whatever the check level, so that
    the machine refuses a failed store instead of carrying on with a wrong result.
16. As a TypeScript developer, I want a store written without the accepted check refused with its position, so that
    no unchecked store reaches a published function.

### Arrays changed in place

17. As a TypeScript developer, I want to annotate a parameter plain `bigint[]` or plain `BigInt64Array` and store into
    it, so that a performance-sensitive function changes the caller's array without a copy.
18. As a TypeScript developer, I want a parameter annotated `readonly bigint[]` or `ReadonlyBigInt64Array` still
    refused as a store target, so that the annotation alone tells a reader which arrays a function changes.
19. As a TypeScript developer, I want to bind the entry value of a changed array with `const a0 = entry(a)` and read
    it in `ensures` and in loop invariants, so that "the array is now sorted and holds the same elements as on entry"
    can be stated without `old`.
20. As a TypeScript developer, I want a changed parameter named in `ensures` to mean its value at return, and the
    `entry` constant its value on entry, so that each name has one meaning.
21. As a TypeScript developer, I want the `entry` constant refused anywhere but inside contract calls, and refused as a
    store target, so that code never depends on a copy that a production build removes.
22. As a TypeScript developer, I want an `entry` call on a read-only parameter refused with the reason, so that the
    one way to name an entry value is the parameter itself where it never changes.
23. As a TypeScript developer, I want a loop obligation never to assume a precondition fact about an array the body
    changes, so that an aliased or changed array cannot make an unsound proof pass.

### Distinct arrays

24. As a TypeScript developer, I want `lower` to add, for each changed array parameter, the condition that it shares no
    storage with any other array parameter, without my writing it, so that the condition cannot be forgotten.
25. As a TypeScript developer, I want every call inside the subset to a function with a changed array parameter to
    prove that condition at the call, and a failure reported at the call's position with the two arguments named, so
    that passing one array twice is refuted where it happens.
26. As an application developer, I want an exported function with a changed array parameter to check at entry that
    the condition holds and throw otherwise, in production builds too, so that an unverified caller cannot break the
    proof by passing one array twice.
27. As an application developer, I want that check, for two `BigInt64Array` arguments, to compare their buffers and
    byte ranges and treat an empty view as overlapping nothing, so that two `subarray` views of one buffer are caught
    and adjacent views are accepted.
28. As a reviewer, I want every proved result for a function with a changed array parameter to list the
    no-shared-storage condition among its premises, and the manifest to record it, so that a reader knows what the
    proof trusts about callers.

### Calls and recursion

29. As a TypeScript developer, I want a call to a function that changes an array argument to assume the callee's
    postcondition with the argument's value before the call as the entry value and a fresh array as its value after,
    and nothing else changed, so that the caller's proof uses the call exactly as the callee promised.
30. As a TypeScript developer, I want a recursive function that changes an array parameter in place to be proved by
    the step 6 rule with the call-effect clause restated for stores, so that an in-place recursive algorithm can be
    proved as written.
31. As a TypeScript developer, I want a local array passed to a callee's changed parameter to be changed by the call
    and every other local left as it was, so that the caller's facts about its other names survive the call.
32. As a developer new to the method, I want the docs to credit the call-effect clause to its source only for the part
    without arrays, and to label the array part as this project's own, so that the restated rule is never passed off
    as a source's.

### Refusals

33. As a TypeScript developer, I want each of these refused with its position: a spread copy, `new BigInt64Array(a)`,
    `slice` and the other copy-returning methods, the `with` store, an alias such as `let c = b`, a store with a
    `bigint` index without `Number`, an array method other than `push` and `pop`, `push` or `pop` on a parameter, an
    assignment to `length`, and returning an array parameter, so that nothing outside the accepted forms reaches the
    proof.
34. As a TypeScript developer, I want the `verifiable` lint rule to report the same refusals in my editor, so that the
    editor and the command never disagree.

### The notation

35. As a library developer, I want element assignment, `push` and `pop` in the `gcl` grammar, in ASCII, so that a
    program value that changes an array can be written in the notation and checked like a built one.

### Testing and replay

36. As a TypeScript developer, I want a refuted obligation over a changed array to come with a counterexample that
    names the arrays' elements and lengths on entry, replayed against my real function with the final array shown, so
    that I see the wrong output on a concrete array.
37. As a maintainer, I want the agreement test to compare the real function and the interpreter on the result and on
    every changed array argument, over generated arrays in both forms, so that a lowering defect in stores shows up as
    a disagreement.

## Implementation Decisions

- Packages changed: `calculus`, `smt`, `check`, `interpreter`, `lang-typescript`, `contracts`, `cli`, `testing`,
  `lint-calculus` and `notation`. No package is added, and the dependency table stays as the design spec gives it.
  Every claim about a source below rests on the oracle answers recorded in tickets 32, 38 and 39; this spec adds none.

### Element assignment

- **The store in the calculus.** A store gives the whole array a new value that equals the old one except at one
  index, the meaning _The Science of Programming_ Ch.5 and Ch.9 give element assignment (per the oracle, ticket 32).
  Its weakest precondition is the index in range, then the value defined, then the postcondition over the changed
  array, joined with a conditional and. For a `BigInt64Array` the value's 64-bit range is a further conjunct (ticket
  32, row 4). `push` stores at the length and raises the length by one, with the obligation that the length stays at
  most 2^32 - 1; `pop` needs a non-empty array and lowers the length by one (ticket 32's spike, part 4). _A Discipline
  of Programming_ Ch.11 gives growing and shrinking at the ends rules of their own, beside the element change (per the
  oracle, ticket 32).
- **The solver encoding.** `smt` encodes a store as SMT's `store` and the length as a substitutable scalar, with no
  change of the step 5 encoding (ticket 18, ticket 32). Ticket 32's spike decided every obligation of eight programs
  with quantified invariants over a changing array, and of their buggy variants, in a median of 10 to 50 ms, with no
  `unknown` outside the may-alias heap form (measured on hand-built guarded commands, not on TypeScript source).
- **The local array.** Two starting forms, then in-place stores (ticket 32, row 1; Lars, 2026-11-28: "T32R1: OK"): a
  `bigint[]` declared empty and grown with `push`, and a zero-filled `BigInt64Array` of length `Number(n)` with `n` a
  `bigint` expression, which brings the obligation that `n` lies in 0 to 2^32 - 1 (Claude's reading of the length
  premise; an engine's own limit on buffer size is not measured). `push` and `pop` apply to a local `bigint[]` only,
  since a `BigInt64Array` has a fixed length (ticket 32, row 3; Lars, 2026-11-28: "T32R3: OK"). TypeScript types the
  value of `pop` as `bigint | undefined`; whether `lower` accepts using that value, or only `pop` as a statement, is
  left to `pstack:architect` (Claude's observation).
- **The array return type.** A function may return `bigint[]` or `BigInt64Array`, with `ensures` over the result
  (ticket 32, row 2; Lars, 2026-11-28: "T32R2: OK"). The returned array is a local the function made; returning an
  array parameter is refused, so a result never shares storage with an argument (Claude's reading of ticket 32's
  "a local array that the function makes and returns"). A caller assumes the callee's postcondition for the result
  and nothing more, by step 4's call rule.
- **Refusals that stay.** The spread copy, `new BigInt64Array(a)`, slicing and the other copy-returning methods
  (`toReversed`, `toSorted`, and `toSpliced` on `bigint[]`), and the value-style `with` store (ticket 32, rows 1 and
  3). _A Discipline of Programming_ Ch.11 withholds copying one array into another because the copy costs time in the
  array's size while looking as cheap as a scalar assignment (per the oracle, ticket 32). An alias such as `let c = b`
  stays refused, so a fresh local array has one name. Every array method other than `push` and `pop` stays refused,
  as does an assignment to `length`.
- **Loop obligations.** A loop obligation assumes only precondition facts about names the body never assigns or
  stores into (ticket 32, "A soundness trap found by the spike", measured). For a local array the rule is already met;
  for a changed parameter, `lower` makes the split itself (ticket 32's spike).

### The run-time store check

- Every store is proved in range and also checked at run time: the check throws on an index out of range on both
  array forms, and on a value outside the 64-bit range on a `BigInt64Array` (ticket 32, row 4; Lars, 2026-11-28:
  "T32R4: OK"). JavaScript checks neither: a plain array stored at its length grows, one stored at `-1` gains a
  property, a typed array stored at its length ignores the write, and a typed array given 2^63 stores -2^63 (ticket
  32's spike, measured on Node.js 26.13.0).
- The check is plain behaviour of the shipped function, which no check level removes, as for the boundary check. What
  ships is the checked text apart from type stripping and the removal of contract calls (premise 5), so the check is
  written in the source, not added by a build step (Claude's reading of premise 5). It is a public call of `contracts`;
  whether that call performs the store or guards a store written beside it is left to `pstack:architect`, within these
  checks, and `lower` accepts exactly that form and refuses an unchecked store (Claude's reading).
- With the check in place the proof still refutes an out-of-range store: the range is a conjunct of the store's weakest
  precondition, and the check adds the refusal, not a weaker "proved unless it throws" result (ticket 32, part 2).
- The docs credit the element-range check to _A Discipline of Programming_ Ch.26 and _Hints on Programming Language
  Design_ §3.2, and the index check to _The Emperor's Old Clothes_ and _Hints_ §3.2 (ticket 32, row 4, per the oracle).
- Cost, measured in ticket 32's part 5 on an in-place fill: 0.69 to 0.75 of the unchecked rate on `bigint[]` and 0.55
  to 0.65 on `BigInt64Array`, about 5 to 7 ns a store at 1,000 elements.

### Arrays changed in place

- **The marker.** The annotation carries the choice: `readonly bigint[]` and `ReadonlyBigInt64Array` are read-only,
  plain `bigint[]` and plain `BigInt64Array` may be stored into (ticket 38, row 2; Lars, 2026-11-28: "T38R2: OK.
  `readonly bigint[]` is also not enforced at runtime so `ReadonlyBigInt64Array` matches its precedence."). This lifts
  step 5's refusal of a plain array parameter. There is no `modifies` call and no run-time-enforced read-only variant.
- **What a changed parameter allows.** Element stores, under the same proved range and run-time check as a local. It
  keeps its length: `push` and `pop` stay on local arrays (ticket 32, row 3), so a changed parameter is never grown or
  shrunk (Claude's reading). A parameter stays unassignable; a store into it is not an assignment to it (ticket 20's
  rule stands).
- **The entry value.** A named constant bound at entry by a contract call, `const a0 = entry(a)`, which the body
  never assigns and only contract calls read (ticket 38, row 3; Lars, 2026-11-28: "T38R3: OK"). Every proving source
  names an entry value with a name outside the program (ticket 38, settled item 8, per the oracle); the `entry` call
  extends ticket 20's vocabulary, which keeps having no `old`. In `ensures`, the changed parameter means its value at
  return and the constant its value on entry (Claude's reading). In the calculus the constant is a second array symbol
  and costs nothing (ticket 32's spike, part 3).
- **`entry` at run time.** `ensures` never runs at run time, but loop invariants run at the level `'all'` and the
  `testing` collector applies `ensures` after the call, so a constant they read must hold a copy. Claude's reading, to
  settle in `pstack:architect`: `entry` returns a copy when the level is `'all'` or a collector is active, and is
  removed with the other contract calls when a production build defines a lower level. The copy costs about 5 to 50
  times an in-place reverse on `BigInt64Array` and about 1.3 to 2 times on `bigint[]` (ticket 38's spike, one run,
  rough). Its place among the opening lines is not decided; Claude recommends after the boundary check, so it copies
  an array already checked.
- **Refused around `entry`:** reading the constant outside a contract call, storing into it, and an `entry` call on a
  read-only parameter, which already names its entry value (Claude's reading).

### The no-shared-storage condition

- A changed array parameter shares no storage with any other array parameter, read-only ones included. `lower` writes
  this condition, not the programmer; it proves it at each call inside the subset, and a guard checks it at entry for
  calls from outside, and the guard stays in production builds (ticket 38, row 4; Lars, 2026-11-28: "T38R4: OK" and
  "The guard in production builds: OK").
- It adapts Hoare's 1971 condition that each changed argument is distinct from the other changed arguments and occurs
  in none of the read-only ones (_Procedures and Parameters_, p.106, per the oracle). Restating it as "no shared
  storage", limiting it to array parameters, checking it per function, and throwing on a breaking call are this
  project's own; Hoare would leave such a call undefined (ticket 38, row 4). The docs say so.
- **The guard.** For two `bigint[]` arguments, `a !== b`. For two `BigInt64Array` arguments, a comparison of their
  buffers and then their byte ranges, with an empty view overlapping nothing; the spike's first version got the empty
  case wrong (ticket 38's spike). It costs about 20 ns a call against about 2 ns for `a !== b` (one run, rough). A
  `bigint[]` and a `BigInt64Array` cannot share storage, so the guard skips that pair (Claude's inference). The guard
  is part of an exported function's boundary check; its exact text is left to `pstack:architect` within these checks,
  and `lower` accepts exactly that text (Claude's reading).
- **In the proof.** The condition is a premise of the function's own proof and an obligation at every call inside the
  subset. With a distinctness premise the aliased `reverseInto` was proved in 40 ms per run; without it the obligation
  was refuted, as JavaScript's own run is (ticket 32's spike, part 3, measured).
- **Premises.** A result for a function with a changed array parameter lists the condition as a premise for callers
  outside the subset, and the manifest records it. The step 5 premise "nothing changes the array during the call"
  reads, for a changed parameter, "nothing but this function changes it during the call" (Claude's reading).

### Calls and the recursion rule

- **The call-effect clause, restated.** For a call `f(es)` to a function whose changed array parameters are `cs`:
  after the call, a fresh name `r` holds the result, each array argument passed to a parameter in `cs` gets a fresh
  array value of the same length, and `Q` is assumed with `es` for the parameters, each argument's value before the
  call for the matching `entry` constant, the fresh array values for the changed parameters, and `r` for `result`.
  Nothing else changes: the caller's other locals and parameters belong to its own activation, and the callee writes
  only the arrays passed to its changed parameters. The call precondition gains the no-shared-storage condition over
  `es`. This holds for every call inside the subset and, through step 6, for a recursive call (ticket 39, row 4:
  "the call-effect clause is restated for both array forms"; the statement in this notation is Claude's).
- The step 6 rule's other obligations stand unchanged. A variant over a changed array is out: parameters in a variant
  mean their entry values, and a changed array's contents are not an entry value (Claude's reading; a variant over
  array contents is not planned).
- The docs narrow the credit: the clause that a call changes nothing but its result is credited to von Oheimb 1999,
  §3.3, for the part without arrays only, and the restatement for arrays is labelled this project's own (ticket 39,
  row 4; Lars, 2026-11-28: "T39R4: OK"). An `oracle-reviewer` gate per credited entry checks the wording before
  publishing, and Hoare 1971 gets its line in the `ATTRIBUTION.md` of the package that ships the condition, in the
  change that first ships it.

### `lower` and the acceptance function

- **Accepted forms**, each a test at the acceptance-function seam: an empty local `bigint[]`; a zero-filled local
  `BigInt64Array`; a store `b[Number(e)] = v` in the accepted checked form into a local array or a changed parameter;
  `push` and `pop` on a local `bigint[]`; an array return type with `ensures` over the result; a plain `bigint[]` or
  `BigInt64Array` parameter; `const a0 = entry(a)` on a changed parameter; the boundary check with the storage guard.
- **Refused forms**, each with its position: those listed under "Refusals that stay"; a store into a read-only
  parameter; a store with a `bigint` index without `Number`; a store not in the checked form; `push` or `pop` on a
  parameter or on a `BigInt64Array`; returning an array parameter; the `entry` constant read outside a contract call
  or stored into; `entry` on a read-only parameter; an exported function with a changed array parameter whose
  boundary check lacks the storage guard.
- The `verifiable` rule reports the same refusals; it calls the same acceptance function.

### `contracts`

- New public calls: `entry`, the store check, and the storage guard. `entry` follows the check level; the store check
  and the storage guard follow no level and stay in production builds (ticket 32, row 4; ticket 38, row 4). Each
  failure throws an error that names the check and its text position, as the other contract calls do.

### Interpreter, `testing`, `check` and replay

- The interpreter evaluates stores, `push` and `pop` with the same evaluator as `check`, and throws where the run-time
  check would.
- `check` reads changed arrays from the solver's model on entry, and a counterexample over the entry state replays
  against the real function with fresh arrays; the report shows each changed array before and after the call.
- The agreement test generates arrays in both forms, of every length from empty upward, and compares the result and
  every changed array argument. It generates distinct arrays for the proof's premise, and separately tries shared and
  overlapping arguments against the guard.

### `notation`

- Element assignment, `push` and `pop` join the `gcl` grammar (ticket 31; the step 5 spec moved element assignment out
  of step 5). Their spelling is not decided by any ticket; it follows the grammar's ASCII rules and is fixed with the
  grammar's tests. Code stays ASCII; comments and docs may show symbols through the published table (Lars,
  2026-11-24: "Code syntax should use ASCII. Comments and documentation may use Unicode.").

### Order inside the work

- First element assignment on local arrays: the store in `calculus`, `smt` and `check`, the run-time store check,
  `push` and `pop`, the zero-filled typed array, array returns, and the grammar. Then arrays changed in place: the
  marker, `entry`, the storage condition and its guard, and the restated call-effect clause for plain and recursive
  calls. Ticket 32's rows stand without ticket 38's; ticket 38 builds on them.

## Testing Decisions

- A good test drives a package through its public entry point and asserts what a user observes: results per
  obligation, counterexamples and their replays, refusals and their positions, premises, the manifest, thrown errors
  and exit codes. It never asserts the SMT text, an internal data structure or the order of internal calls.
- The seams are the three of the step 5 spec (Lars, 2026-11-30: "5: OK"):
  1. **`npx nuenen check` on a source file**, with the result read per obligation. Fixtures, each in both array forms
     where the form allows it, all written fresh:
     - fill a section with a value, the rest unchanged, proved; with the guard one past the end, refuted with a
       counterexample;
     - reverse into a new array, proved; with the second index starting at the length, refuted on the empty array;
     - a partition step with swaps, proved, without the permutation clause;
     - copy a read-only array into a new `bigint[]` with `push`, proved; pop a local down to a given length, proved;
     - increment every element of a new `BigInt64Array`, refuted without a headroom precondition with the element
       2^63 - 1 named, and proved with one;
     - a zero-filled `BigInt64Array` whose length comes from a parameter, proved, and refuted when the length can be
       negative;
     - reverse in place on a changed parameter with `entry`, proved; the same function called with one array as two
       arguments from inside the subset, refuted at the call; the in-place reverse with an invariant that leans on a
       precondition fact about the changed array, refuted;
     - a caller that passes a local array to a callee's changed parameter, proved through the callee's contract, with
       a fact about another local kept across the call;
     - a recursive function that changes an array parameter in place, proved by the step 6 rule with the restated
       clause, and a variant of it that breaks the storage condition at its recursive call, refuted;
     - the manifest of a function with a changed array parameter, recording the storage condition.
  2. **The acceptance function of `lang-typescript`**, which returns a refusal with its position. One test per accepted
     form and per refused form listed under Implementation Decisions.
  3. **The public calls of `contracts` at run time.** A store out of range throws on both forms; a value outside the
     64-bit range throws on a `BigInt64Array`; both still throw with the check level set to `'none'`. The storage guard
     throws for one `bigint[]` passed twice, for two overlapping `subarray` views of one buffer, and for a view and a
     `Uint8Array` over the same bytes, and accepts adjacent views and an empty view. `entry` returns a copy that a
     later store does not change at the level `'all'`.
- The `verifiable` rule must agree with `lower` on every fixture of seam 2.
- The agreement test of `testing` runs on every fixture of seam 1, over generated arrays in both forms, the empty array
  included, comparing the result and every changed argument.
- Every package tests with Vitest 5 in a Node.js project and a Browser Mode project on Playwright's headless Chromium;
  `cli` runs only in Node.js. StrykerJS with its Vitest runner mutation-tests each changed package once per checkpoint.
- Prior art: ticket 32's spike (eight programs with quantified invariants over a changing array, their bugs refuted,
  proved against checked stores, aliasing, `push`, `pop`, and the run-time cost of the checks); ticket 38's spike (the
  read-only typed array type, the storage guard for typed views and its empty-view case, and the cost of an entry
  copy).

## Out of Scope

- What steps 1 to 6 deliver is assumed: read-only arrays, bounded quantifiers, the boundary checks over arrays and
  the array premises (step 5); `print`, the LemmaScript exporter and direct recursion (step 6).
- All of this work, if step 5's verdict is no (ticket 37, row 5).
- Slicing, the spread copy, `new BigInt64Array(a)`, the other copy-returning methods and the `with` store, which stay
  refused (ticket 32, rows 1 and 3).
- A permutation postcondition ("the result is a reordering of the input"), which bounded quantifiers over integers
  cannot state; a sorting routine needs it, and it is the next solver risk for arrays (ticket 32, inferred there).
- A frame over part of an array, an array passed together with one of its elements, overlapping sections as separate
  arguments, and whether one function should accept both array forms (left open by ticket 38).
- A run-time-enforced read-only array; `ImmutableBigInt64Array` is the name recorded for it if the language's immutable
  array buffers ship without a flag (ticket 38).
- Growing or shrinking a changed parameter, and a variant over array contents (Claude's readings above).
- Mutual recursion and call cycles, which stay refused (ticket 39, rows 1 to 3).
- Printing and exporting stores: whether `print` and the LemmaScript exporter carry element assignment is not decided
  by any ticket; by step 6's rule the exporter refuses each form its measurement does not confirm (ticket 33, "The
  LemmaScript exporter and a second prover").
- `BigUint64Array` and the `number` typed arrays (ticket 18).
- Never planned, as in the design spec: mutable objects and aliasing beyond arrays, classes, `this`, closures over
  mutable state, `async`, `any`, casts and the non-null `!`.

## Further Notes

- Open for `pstack:architect`: the store check's form (a call that stores, or a check beside a store); the storage
  guard's text in the boundary check; where `entry` stands among the opening lines and when it copies; whether `pop`'s
  value may be used. The store check and `entry` are public surface that becomes tests and docs, so the chosen forms
  may need Lars's word.
- Conflicts with the design spec, to settle when this work lands:
  - Its Risks say element assignment and its solver cost are not measured; ticket 32's spike measured the solver cost
    on hand-built guarded commands. What stays unmeasured is the cost from TypeScript source, through the lowering.
  - Its `contracts` section says there is no `old` and a parameter named in `ensures` means its value on entry. That
    stays true for read-only parameters; a changed parameter means its value at return, and `entry` names its entry
    value. The design spec and ticket 20's vocabulary need the `entry` call in the change that ships it.
  - Its order of work names no step for this work; the roadmap sets it. Ticket 31 says element assignment joins the
    grammar in step 5; the step 5 spec and this spec place it here, after the verdict.
- Ticket 34's call-effect clause rests on "array parameters are read-only, and a store goes only into a local array";
  ticket 38's in-place form ends that, which is why ticket 39's row 4 restates the clause here.
- Ticket 42, "Shared memory under a read-only array", concerns another thread changing a typed array during a call;
  it bears on a changed `BigInt64Array` parameter in the same way, and step 5 is not built before it resolves.
- Risks carried from the design spec: the lowering is unverified and grows with stores, `entry` and the storage
  condition; the may-alias heap form timed out in 3 of 28 solves in ticket 32's spike, which the refusal of aliasing
  avoids.
