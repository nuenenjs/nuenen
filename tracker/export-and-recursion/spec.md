# Spec: printing, the LemmaScript exporter and recursion

Label: `ready-for-agent`

Written on 2026-11-30 by Claude from the composition map (`tracker/composition/map.md`), its resolved tickets and the
design spec (`tracker/composition/spec.md`), which this spec does not replace. It covers step 6 of the design spec's
order of work: `print`, the LemmaScript exporter, and recursion. Where the two differ, the design spec wins and this
spec gets corrected. It assumes everything [the first slice](../first-slice/spec.md) (steps 1 to 3), [the wider
subset](../wider-subset/spec.md) (step 4) and the read-only arrays spec (step 5) deliver. Lars, 2026-11-30, approving
Claude's recommendations that steps 4, 5 and 6 get one spec each and that the test seams are the two the first slice
already uses, with one more for this step, the exporter's output checked by running LemmaScript and Dafny on it: "1-2:
OK".

## Problem Statement

After step 5, a TypeScript developer can prove an ordinary function in a wide subset, and a library developer can
build a program value, derive it from its specification and check it. Three gaps remain. First, a program value never
leaves the development tools: the interpreter runs it in tests, but an application cannot ship it, and nothing turns
a derived program into source a reader can review and a bundler can ship. Second, every proof rests on this project's
own lowering, its own encoding of the obligations and the z3 solver; the design spec names the unverified lowering as
its first risk, and no check made by someone else ever looks at the same function. Third, a function that calls
itself is refused, although recursion is ordinary TypeScript and many integer algorithms are written that way; the
developer has to turn every recursion into a loop by hand before the checker says anything.

## Solution

`lang-typescript` gains `print`: it takes a program value with its specification and returns TypeScript text in the
verifiable subset, with the specification as contract calls and the boundary check in place. Printing resolves each
nondeterministic choice, so the printed function is a refinement, and the developer proves it again with `npx nuenen
check`, as for hand-written code; the printer itself is not trusted. A value the subset cannot express is refused
with the reason.

`lang-typescript` also gains an exporter: from the same printed function it writes a generated copy carrying
LemmaScript's annotation comments, which LemmaScript translates for Dafny or Lean. The developer never writes those
comments. This project's own tests run LemmaScript and Dafny on the exported copy of every fixture the exporter
accepts, so a function that `check` proves and Dafny refutes, or the reverse, points at a defect in one of them. A Lean run beside Dafny is an
opt-in Nx target and CI job outside `npm run check`; it is never the reason a program counts as proved, and its
result covers `print` and LemmaScript's translation only.

The subset admits direct recursion. A recursive function states a `variant` among its opening contract calls, after
`requires`, and `check` proves that each recursive call meets the precondition and lowers the variant, assuming the
function's own contract at the call. A call cycle through two or more functions, and a recursive function without a
variant, are refused with their reasons.

## User Stories

### Printing a program value

1. As a library developer, I want to print a program value with its specification as a TypeScript function in the
   verifiable subset, so that a program I derived can ship in an application.
2. As a library developer, I want the specification printed as contract calls (`ensures`, `requires`, and each loop's
   `invariant` and `variant`), so that the printed function carries its own proof outline.
3. As a library developer, I want the printed function to open with the boundary check the first slice defines, so
   that the types and the precondition hold at run time once it is exported and its contract calls are removed.
4. As a library developer, I want each nondeterministic choice resolved by `print`, so that the printed function runs
   deterministically in JavaScript.
5. As a library developer, I want to prove the printed function with `npx nuenen check` against the same
   specification, so that the printed text, not the printer, is what the proof is about.
6. As a library developer, I want the printed text to be exactly what `lower` accepts, so that no printed function is
   refused by the checker it was printed for.
7. As a library developer, I want a value the subset cannot express (Euclidean `div` or `mod`, a subrange type, a
   quantifier in code, a specification statement left unrefined) refused with the reason, so that I know which part
   to refine or rewrite before it can ship.
8. As a library developer, I want a concurrent assignment printed so that every right side reads the old values, so
   that the printed function means what the program value means.
9. As a library developer, I want a bounded quantifier in a specification printed as the `contracts` package's
   bounded `forall` or `exists` call, so that the printed contract states what the value's specification states.
10. As a library developer, I want the printed function's manifest to be the same as a hand-written function's, so
    that a shipped printed function is verified by the same rule.
11. As an application developer, I want printed source to need no Nuenen package beyond `contracts` at run time, so
    that shipping a derived program costs what shipping a hand-written one costs.

### Exporting to LemmaScript

12. As a TypeScript developer, I want an exporter that turns a function in the subset into a copy with LemmaScript's
    annotation comments, so that I can get a second proof without writing those comments.
13. As a TypeScript developer, I want the exported copy generated from the program value through `print`, so that a
    hand-written function and a derived one take the same route.
14. As a TypeScript developer, I want the precondition written as LemmaScript's requires comment, the postcondition
    as its ensures comment with the result renamed to LemmaScript's result name, each loop's invariant as its
    invariant comment and each variant as its decreases comment, so that the second prover checks the same contract.
15. As a TypeScript developer, I want every integer variant exported in the form Lean accepts as a natural number,
    so that one exported copy serves both of LemmaScript's backends.
16. As a TypeScript developer, I want a function the exporter cannot carry over refused with the reason, so that a
    missing second proof is never silent.
17. As a maintainer, I want the exporter pinned to one exact LemmaScript version, so that a release of a tool still
    in preview cannot change what the second proof checks.
18. As a maintainer, I want this project's tests to run LemmaScript and Dafny on the exported copy of every fixture
    the exporter accepts, with each refused fixture's refusal tested, so that a disagreement between `check` and Dafny
    shows a defect in the lowering, in `check` or in the exporter.
19. As a maintainer, I want a fixture that `check` refutes to fail in Dafny too, at the same clause, so that the
    second check can be seen to fail.
20. As a maintainer, I want an opt-in Nx target and its own CI job that run the Lean backend on the exported copies,
    outside `npm run check`, so that the one check that shares neither z3 nor this project's encoding runs without
    putting its 13 GB on every checkout.
21. As a maintainer, I want the Lean target to write the default two-line proof file for each function, and hints to
    be added by hand where a function matters, so that the Lean route needs no proof writing for simple functions.
22. As a reviewer, I want a function Lean does not prove reported as "not proved by Lean", never as refuted, so that a
    weak proof is not read as a wrong program.
23. As a reviewer, I want every Lean result to say that it covers `print` and LemmaScript's translation, not this
    project's lowering, so that the claim is no stronger than the evidence.
24. As a reviewer, I want a Lean result never to be the reason a function counts as proved, and Dafny and `check`'s
    own tests never dropped because Lean passed, so that the opt-in route adds evidence and replaces none.

### Recursion

25. As a TypeScript developer, I want a function that calls itself admitted in the subset, so that a recursive
    integer algorithm can be proved as written.
26. As a TypeScript developer, I want to state a recursive function's variant with a `variant` call among the opening
    contract calls, after `requires`, so that I use the same call a loop uses.
27. As a TypeScript developer, I want that variant to be one arrow or several, compared lexicographically, so that a
    recursion whose termination needs a tuple can be proved.
28. As a TypeScript developer, I want a parameter in the variant to mean its value on entry at every recursive call,
    so that the variant needs no fresh constant and no `old`.
29. As a TypeScript developer, I want each recursive call to be proved to meet the function's precondition with my
    arguments, and a failure reported at the call's position, so that a bad argument is found where it is passed.
30. As a TypeScript developer, I want each recursive call to be proved to lower the variant, and a failure to report
    the entry values, the argument values and the variant at both, so that I see why the recursion might not end.
31. As a TypeScript developer, I want the precondition to be proved to keep the variant a natural number, with a
    failure naming the component that can go negative, so that the order is well founded.
32. As a TypeScript developer, I want the result of a recursive call to be assumed to meet the postcondition with my
    arguments, and nothing else in the caller's activation to change, so that the body's proof can use the call.
33. As a TypeScript developer, I want each obligation of a recursive function reported by its name (bounded, call
    precondition, variant falls, call effect, body), so that I know which part of the argument fails.
34. As a TypeScript developer, I want a recursive function without a variant refused, never given a partial
    correctness result, so that a proof of a function that may not end is never reported.
35. As a TypeScript developer, I want a call cycle through two or more functions refused with a reason that names the
    cycle, so that I know mutual recursion is not yet admitted.
36. As a TypeScript developer, I want a caller in another module to call a recursive function through its contract,
    as it calls any contracted function, so that recursion needs nothing new from callers.
37. As a maintainer, I want the agreement test to run the real recursive function and the interpreter on its lowered
    value over generated inputs, so that a lowering defect in recursion shows up as a disagreement.
38. As a developer new to the method, I want the docs to credit each part of the recursion rule to its source, label
    the parts that are this project's own, and say that Dijkstra gave no termination rule for recursion and classed it
    with repetition, so that the rule is never passed off as Dijkstra's method.

## Implementation Decisions

- Packages changed in this step: `lang-typescript` (`print`, the exporter, recursion in `lower` and the acceptance
  function), `calculus` (the recursion obligations), `check` (their names and reports), `interpreter` (recursive
  calls, with the call depth its failures already report), `testing` (the agreement test over recursion), and `cli`
  (refusal reasons for cycles and missing variants). No package is added, and the dependency table stays as the
  design spec gives it. LemmaScript, Dafny and Lean are tools of this project's tests and targets, not dependencies of
  any published package (Claude's reading).

### `print`

- `print` takes a program value and its specification and returns TypeScript text in the subset, with the
  specification as contract calls (design spec, `lang-typescript`). It reads and writes no files.
- Printing resolves each nondeterministic choice, so the printed function is a refinement of the value. Proving the
  printed function again against the same specification is its correctness argument; the printer is not trusted
  (design spec, "How a verified algorithm reaches an application"). EWD472 allows nondeterminism to be removed in a
  later step, per the oracle (design spec).
- How `print` resolves a choice is not set by any ticket. Claude's reading, to confirm in `pstack:architect`: an
  alternative prints as an `if` and `else if` chain over its guards in order, and an alternative whose guards may all
  be false gets a final branch that throws, which step 4 reads as abort, so the second proof refutes it where it is
  reachable; a repetition prints as a `while` over the disjunction of its guards with that chain as its body and its
  `invariant` and `variant` calls at the head.
- A concurrent assignment prints as temporaries, or as the destructuring swap where it is one, so every right side
  reads the old values (ticket 33, "The LemmaScript exporter and a second prover", per-construct table). `cand` and
  `cor` print as `&&` and `||`. Truncating `quot` and `rem` print as `/` and `%`.
- Refused, each with its reason: Euclidean `div` and `mod`, a subrange type, a quantifier in code (design spec), and,
  as Claude's reading, a specification statement, since the subset has no form for an unrefined part. A quantifier in
  a specification prints as the `contracts` package's bounded `forall` or `exists` call over a `bigint` range.
- The printed function opens with `ensures`, then `requires`, then the boundary check in the first slice's form, so
  premise 4 holds for printed code as for hand-written code (Claude's reading of the design spec's "as for
  hand-written code").
- The printed text uses ASCII only in code. If `print` shows the method's symbols anywhere, it is in comments and
  through ticket 31's published table of ASCII forms and symbols ("Comments, docs and the `print` step may show
  them"; Lars, 2026-11-24: "Code syntax should use ASCII. Comments and documentation may use Unicode.").
- A printed function ships under premise 5 like any checked text: what ships is the printed text, apart from type
  stripping and the removal of contract calls.

### The LemmaScript exporter

- The exporter lives in `lang-typescript` and starts from what `print` produces: a function in the subset with its
  specification (ticket 33). A hand-written function reaches it by `lower` and then `print`, so both routes are one
  (Claude's reading). It returns the generated copy's text and reads and writes no files; the caller saves it (Claude's
  reading, matching `lower` and `print`).
- It rewrites the contract calls as LemmaScript's annotation comments: the precondition as a requires comment, the
  postcondition as an ensures comment with the result renamed to LemmaScript's result name, each invariant as an
  invariant comment and each variant as a decreases comment (ticket 33). Users never write those comments; the map's
  reading of Lars's preference, "LemmaScript is liked, annotation comments are not", holds.
- Per construct, from ticket 33's table: `bigint` values and literals stay as they are and map to the unbounded
  integer in both backends; truncating `quot` is `bigint` division, which LemmaScript lowers to its truncating
  division; a bounded quantifier in a specification becomes LemmaScript's `forall` or `exists` over the range implying
  the term; `cand` and `cor` become the short-circuit operators; nondeterministic choice, concurrent assignment,
  Euclidean division, subrange types and quantifiers in code are already resolved or refused by `print`.
- Every integer variant is exported with Lean's conversion to a natural number. Lean rejects an integer variant, and
  the Dafny backend drops the conversion, so one copy serves both (ticket 33, measured).
- The exporter is pinned to one exact LemmaScript version (Lars, 2026-11-23, row 1: "When to build the exporter:
  OK"). Ticket 33 measured 0.6.11, whose CI pins Dafny 4.11.0 and whose Lean library pins Lean 4.34.0, Velvet 2 on its
  `lemma2` branch and Mathlib. The pins move only together, by a deliberate change.
- What ticket 33 did not measure is measured at this step's build, and the exporter refuses each form the measurement
  does not confirm, with the reason: a `ReadonlyBigInt64Array` parameter and its 64-bit element range (owed by ticket
  33's answer; until measured, the exporter is known to cover `bigint[]` programs only), a lexicographic variant, a
  recursive function and a call to another function (Claude's placement and rule; ticket 33's spike exported three
  integer functions with one loop each).
- Dafny is the second prover of this project's tests, used first as a differential check (ticket 33, row 1). Dafny
  has no Windows ARM64 build; the x64 release runs under Windows's emulation from an unpacked folder, with no install
  and no PATH change, called with the arguments LemmaScript's own check passes (ticket 33, measured). Dafny's verifier
  also uses Z3, so its proof is independent of this project in its translation and its condition generator, not in its
  solver (ticket 33, inferred).
- The Lean backend runs beside Dafny as an opt-in Nx target and its own CI job outside `npm run check`, under three
  conditions: Lean is never the reason a program counts as proved; Dafny and `check`'s own tests are not dropped
  because Lean passed; the report says the result covers `print` and LemmaScript's translation, not this project's
  lowering (Lars, 2026-11-28: "T33R1 Step 6 Lean backend: OK").
- The Lean target writes the default two-line proof file for each function; hints are added by hand where a function
  matters. A result is "proved by Lean" or "not proved by Lean", never "refuted": a failed Lean proof cannot tell a
  wrong program from a weak proof (ticket 33, measured on the broken square root and the unhinted bisection).
- The Lean route costs about 13 GB on disk per checkout and about ten minutes of cold setup, then 20 to 40 s per
  function under emulation (ticket 33, measured). Every cache it uses is redirected into the target's own folder;
  nothing is written to the user's home caches and PATH is not changed.
- Each Dafny and Lean target is cached under the inputs the workspace's rules require: the exported copies, the pinned
  LemmaScript version, and a `runtime` input for each tool outside `node_modules` (AGENTS.md, Nx workspace).

### Recursion

- Direct recursion ships in this step with the rule of ticket 34, "The recursion rule's unsourced half", stated here
  in this repository's notation. Let `f` have parameters `xs`, precondition `P`, postcondition `Q` over `xs` and
  `result`, and variant `t` over `xs`, a natural number or a tuple of natural numbers ordered lexicographically.
  `check` proves these obligations for `f`'s body:
  1. Bounded: `P` implies that `t` is a natural number, each component of a tuple at least zero.
  2. Call precondition: at each recursive call `f(es)`, the path condition implies `P` with `es` for `xs`.
  3. Variant falls: at each recursive call, the path condition implies that `t` with `es` for `xs` is below `t`.
  4. Call effect: after the call, a fresh name `r` holds the result, and `Q` with `es` for `xs` and `r` for `result` is
     assumed; nothing else changes.
  5. Body: from `P` and those assumptions, the body establishes `Q`.
- Parameters are never assigned, so `t` at a call site is its value on entry and needs no fresh constant (ticket 34).
  The call-effect clause holds because the caller's parameters and locals belong to its own activation and a function
  in the subset writes no shared state: array parameters are read-only, and a store goes only into a local array the
  function made (ticket 32, "Element assignment"; Claude's reading in ticket 34, to be confirmed by `lower`'s refusals).
- Soundness, Claude's inference in ticket 34: by well-founded induction on `t`, as _Predicate Calculus and Program
  Semantics_ Ch.9 proves its loop theorem; obligations 2 and 5 alone give EWD372's partial correctness.
- The variant is a `variant` call among the opening contract calls, after `requires`, the same call a loop uses
  (Lars, 2026-11-28: "T34R2: OK"). It takes one or more arrows, most significant first, as step 4's lexicographic
  `variant` does (ticket 29, "The variant call for a lexicographic variant"); the lexicographic reports of step 4 apply
  to obligations 1 and 3.
- The first version handles direct recursion only. A call cycle through two or more functions is refused with a
  reason, and so is a recursive function without a variant (Lars, 2026-11-28: "1-2: OK", item 1; ticket 39, "Mutual
  recursion", row 1: "T39R1: OK"). Step 4's refusal of a direct recursive call is lifted; its refusal of a cycle
  stays.
- A recursive call stands where step 4 lets a call stand, and gets one fresh result name (Claude's reading, carried
  from the wider subset spec's reading for calls, to confirm in `pstack:architect`).
- A caller in another module calls a recursive function through its contract by step 4's rule; the callee's standing
  in premise 7 and its manifest record are as for any callee (ticket 30, "Calls across modules and the callee's
  standing").
- Counterexamples follow the first slice's replay rule. Replaying a refuted "variant falls" against the real function
  could run without end, so replay of a recursive function is bounded in depth and the report says so (Claude's
  reading, to confirm in `pstack:architect`).
- The docs credit, in the `ATTRIBUTION.md` of the package that ships the rule: EWD372 for assuming the procedure's
  own pair at inner calls; Morgan, _Programming from Specifications_ Ch.13, for the variant that falls at each
  recursive call, and Ch.11 with Gries, _The Science of Programming_ Ch.12, for the call rule with substituted
  arguments; Dijkstra and Scholten, _Predicate Calculus and Program Semantics_ Ch.9, for termination by well-founded
  induction over a variant, proved there for loops (Lars, 2026-11-28: "T34R1: OK").
- They label the soundness argument in three parts: the termination order after Nipkow 2002, §5.2, which proves it
  sound for parameterless procedures; parameters and locals after von Oheimb 1999, §3.3, proved sound there for
  partial correctness; and joining the two, which is this project's own. They credit the clause that a call changes
  nothing but its result to von Oheimb 1999, §3.3, noting that this project has no globals a callee can write (Lars,
  2026-11-28: "T39R4: OK"). They note that Dijkstra gave no termination rule for recursion and classed it with
  repetition (ticket 34).
- Before the docs are published, an `oracle-reviewer` gate per credited entry checks the wording, and both Nipkow's
  and von Oheimb's works get their line in `ATTRIBUTION.md` in the change that first ships the rule (tickets 34 and
  39).

## Testing Decisions

- A good test drives a package through its public entry point and asserts what a user observes: per-obligation
  results, refusals with positions and reasons, premises, manifest contents, exit codes, and the second prover's
  verdict. It never asserts an internal data structure, a private function, the exact layout of printed or exported
  text, or the order of internal calls.
- The seams are the two the first slice already uses and the one this step adds, and no others (Lars, 2026-11-30:
  "1-2: OK"):
  1. **`npx nuenen check` on a source file**, with the result read per obligation. Fixtures here:
     - printing: a program value printed and saved as a fixture file, proved against its specification; a value
       with overlapping guards, printed and proved; a value whose alternative may find no true guard, printed and
       refuted where that is reachable; a printed function's manifest the same as a hand-written one's;
     - recursion: a direct recursion proved with a one-component variant and one with a two-component variant; a
       recursive call that breaks the precondition, refuted at the call's position; a call that does not lower the
       variant, refuted with the entry values, the argument values and the variant at both; a precondition that lets
       the variant go negative, refuted as a bound; a caller in another module proved through a recursive callee's
       contract, with premise 7 naming it.
  2. **The acceptance function of `lang-typescript`**, which returns a refusal with its position. One test per
     refusal this step adds or keeps: a recursive function without a variant, a call cycle through two functions and
     one through three, a `variant` call before `requires`; and for `print`, a value with Euclidean `div`, with a
     subrange type, with a quantifier in code, and with a specification statement. Every printed fixture of seam 1 is
     also accepted here with no refusal, so `print` never writes what `lower` refuses.
  3. **The exporter's output, checked by running LemmaScript and Dafny on it.** Every fixture of seam 1 that `check`
     proves is exported, translated by the pinned LemmaScript and verified by Dafny, and Dafny must verify it; every
     fixture `check` refutes must fail in Dafny, at the clause `check` refuted where both name one. The integer square
     root, its bisection and its off-by-one variant of ticket 33's spike, written fresh, are the first three fixtures.
     A function over `readonly bigint[]` is exported and verified. Each form the exporter refuses has one test that
     asserts the refusal and its reason.
- The Lean target is not a test seam. Its runs are reported per function as "proved by Lean" or "not proved by Lean",
  with the coverage note, and never fail `npm run check`.
- The agreement test of `testing` runs the real function and the interpreter on the lowered value for every recursive
  fixture and every printed fixture, driven through seam 1's fixtures, as for the earlier steps' forms.
- The `verifiable` rule must agree with `lower` on every fixture of seam 2; it calls the same acceptance function.
- Every package tests with Vitest 5 in a Node.js project and a Browser Mode project on Playwright's headless
  Chromium; `cli` and seam 3 run only in Node.js. StrykerJS with its Vitest runner mutation-tests each changed package
  once per checkpoint.
- Prior art: ticket 33's spike exported three functions, verified two in Dafny and refuted the third at the right
  clause, and proved the linear search in Lean with the default proof and the bisection with one hint; its rerun
  commands are in the ticket.

## Out of Scope

- Mutual recursion and call cycles: refused in the first version. When they are admitted, every function in a cycle
  carries a `variant` of the same length, compared lexicographically, with a rank as a constant component (ticket 39,
  "Mutual recursion", rows 2 and 3).
- Restating the call-effect clause for in-place array stores, if ticket 38, "Mutable array parameters", admits them
  after ticket 37's verdict (ticket 39, row 4 of its answer; ticket 34, row 1).
- Variant components that are not numbers, which return with recursive data types (ticket 39).
- A recursion rule for unbounded choice: a statement with unbounded choice stays out of every planned step (ticket
  19, "Recursion and unbounded choice").
- How the Claude Code plugin calls the exporter, and whether it writes Lean proof hints (plugin ticket 01, "The
  plugin's shape", on [its own map](../claude-plugin/map.md)); the TLA+ exporter.
- Contracts for third-party code, declared at the import site or shipped as a generated artifact (ticket 30, a later
  ticket not yet opened).
- A second exit from one loop, labelled `break` and `continue` (ticket 41, "Loop exits"); a conditional expression as
  a form of its own (ticket 40, "The conditional expression").
- The real-world run on 20 published npm functions, in M006 after step 5's verdict (ticket 35, "Real-world programs
  for the verifier").
- A `number` or Wasm `i64` version of a proved function for proved ranges, a later translation with its own proof
  (design spec, Risks).
- Never planned, as in the design spec: `number` arithmetic, mutable objects and aliasing, classes, `this`, closures
  over mutable state, `async`, exceptions as control flow, `any`, casts and the non-null `!`. Also out: parsing
  TypeScript in a browser, floating point, exact decimals (ticket 28, "Exact decimals"), and language models.

## Further Notes

- Open for `pstack:architect`: how `print` orders guards and closes an alternative; whether the exporter is reached
  through a `nuenen` subcommand or only as a function (no ticket decides); what a function-level `variant` call does
  at run time under `nuenenRuntimeChecks`, since ticket 34 places it but no ticket says whether `contracts` checks it
  (Claude's recommendation: the bound at entry at the level `'all'`, the decrease proved only); and how far replay of a
  recursive function runs.
- The Dafny run joins `npm run check`, with Dafny 4.11.0 fetched at that pinned version by a committed script, so the
  second proof gates every check; Lean stays outside it (ticket 33). Lars, 2026-11-30, approving Claude's
  recommendation over an opt-in Dafny target: "1: OK". The download's size is not measured.
- Step 5's details are in [the read-only arrays spec](../read-only-arrays/spec.md), written the same day.
- Risks carried from the design spec: the lowering is unverified and grows with recursion; the exporter's second
  proof limits the risk only for the forms it carries over, and shares Z3 with `check` on the Dafny route.
- Claims about Dijkstra's and other authors' methods in this spec rest on the oracle answers cited in the design spec
  and tickets 19, 33, 34 and 39; this spec adds none.
