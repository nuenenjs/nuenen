# The shape of contract calls

Type: grilling
Status: resolved
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. Contracts are calls in the function body, each taking an arrow function. Ticket 16, "How far proof reaches ordinary
   TypeScript", fixed this and the subset they live in.
2. `invariant` does not clash with the calculus: the call means the relation a loop keeps, the word all three books
   use for it (per the oracle).
3. The loop calls go at the head of the loop body, so they run at every step; `lower` reads them as the loop's
   annotations. This is Claude's reasoning on where a run-time check must sit, not a source's rule.
4. Entry values are named by parameters that are never assigned, as the three books name them (per the oracle). No
   book has an `old` operator in the chapters read.
5. Bundlers remove contract calls when a production build defines `nuenenRuntimeChecks`: esbuild, Rollup and Vite
   all did (ticket 16's bundler spike).
6. All four rows were decided by Lars on 2026-11-23; the answers are under `## Answer`.

### What the decision turns on

| `ensures` as                                   | Production                                                 | Exported function      | Bundler removes it |
| ---------------------------------------------- | ---------------------------------------------------------- | ---------------------- | ------------------ |
| A statement at the head of the body (proposed) | No postcondition check; tests sample it, `check` proves it | Unchanged              | Yes, one call      |
| A wrapper around the function                  | Checked on every call                                      | New identity, `length` | No                 |

### What each source gives

| Source                                            | Position                                                                                                               | Gated |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----- |
| _A Discipline of Programming_                     | "invariant" for the loop relation; "bound" for array bounds and bounded choice; its oracle advised against `bound`     | Yes   |
| _The Science of Programming_                      | "invariant"; "bound function"; annotations above the loop; entry values by name                                        | Yes   |
| _Predicate Calculus and Program Semantics_        | "invariant"; "variant" for the decreasing function                                                                     | Yes   |
| esverify, Theorem, LemmaScript (prior-art survey) | `requires`, `ensures`, `invariant`, `old`; Theorem and LemmaScript say `decreases`                                     | No    |
| Bundler spike                                     | A development flag defined `false` removes the calls in esbuild, Rollup and Vite; declaration annotations miss esbuild | No    |

The books settle the meaning of `invariant` and `variant`, not what a TypeScript call should be called; that is public
vocabulary.

### What only Lars can decide

1. **The call names** `requires`, `ensures`, `old`, `invariant`, `variant`, `forall`, `exists`. Recommendation: yes.
   The one split with prior art is `variant`: Theorem, LemmaScript and Dafny say `decreases`. `variant` keeps the
   word of the calculus the packages implement, which ticket 17, "Check the spec against the three books" kept.
2. **`ensures` as a statement**, checked by tests and proof but not in production. Recommendation: yes; the three
   consults of 2026-11-23 on postcondition checks (body) side with proof and testing, and none advocates a check on
   every call. A wrapper can be added later as an opt-in without changing the statement.
3. **Entry values.** Was: refuse `old` outside the subset. The consults found the sources name entry values with
   parameters that are never assigned. Recommendation now: drop `old`; a parameter may not be assigned, so in `ensures`
   it means its value on entry, inside the subset and out. This reopens `old` in row 1, which Lars accepted.
4. **Removing the calls in production**: decided, a check level `nuenenRuntimeChecks` (`'all'`, `'requires'`,
   `'none'`) that production builds define (body, "Removing contract calls in production"). It replaced the first
   proposal, declaration annotations and an esbuild note, and then an on/off flag.

Round table: all four rows are independent; round 1 takes them together.

### What belongs to other tickets

- [Ticket 25, "Publishing and documentation"](25-publishing-and-documentation.md): where the production-build setting of `nuenenRuntimeChecks` is documented.
- [Ticket 27, "The package family's name and mark"](27-the-package-familys-name-and-mark.md): the flag's prefix follows the family's name.
- `pstack:architect`: how `testing` gets a function's source text, methods and constructors.

## Errata

- The advice against `bound` (brief, sources table): it is the oracle's advice, not the book's; the book only uses the
  word for other things. The body already said so. Commit: "docs(tracker): brief ticket 20".
- `old` (brief item 4 and row 1; body, call names): dropped; parameters may not be assigned and name their entry
  values. Commit: "docs(tracker): resolve ticket 20".
- Removing the calls (brief item 5 and row 4; body): the on/off flag `dijkstraDevMode` became the check level
  `dijkstraRuntimeChecks`. Commit: "docs(tracker): resolve ticket 20".
- The check level's name and the command (brief item 5 and row 4; body): the level is now `nuenenRuntimeChecks` and
  the command `nuenen check`, after ticket 27 renamed the family. Commits: "docs(tracker): rename the check level to
  nuenenRuntimeChecks" and "docs(tracker): brief ticket 27 and name the family @nuenen".

## Question

Contracts are calls in a function body, read as syntax for proof and run as checks. Two points are open: the loop
contract's call name, since "invariant" belongs to loops in the calculus, and how `ensures` sees a function's result
at run time (a wrapper around the function, or a statement form that only tests and proof check). What are the call
names and the call shapes?

## Answer (2026-11-23)

Resolved through the oracle where it settles the question (Lars, 2026-11-23: "When grilling tickets can be resolved
via the oracle, do so"), and confirmed by Lars on 2026-11-23 where it is public vocabulary or a contract (his answers
are under "Lars's answers" below, and the flag's name: "Q4, the name: OK"). The
consults are condensed in `.scratch/research/oracle-books-2026-11-23.md` (git-ignored). It builds on ticket 16, "How far proof
reaches ordinary TypeScript", which Lars confirmed on 2026-11-23.

**Call names.** Decided: `requires`, `ensures`, `invariant`, `variant`, `forall` and `exists`.

- `invariant` is the word all three books use for the relation a loop keeps, per the oracle. The worry in the question was a clash,
  but the call means exactly what the calculus means, so it does not clash.
- `variant` names the decreasing function, as in _Predicate Calculus and Program Semantics_. _The Science of
  Programming_ says "bound function", and the _A Discipline of Programming_ oracle advised against `bound`. That book
  also uses "bound" for array bounds and for bounded choice (per the oracle).
- No `old`. In the chapters the consults read, none of the three books has such an operator, per the oracle (ticket 17
  lists the chapters left unread); they name entry values with values never assigned (see the consults below). A
  parameter may not be assigned, so a parameter named in `ensures` means its value on entry. `lower` refuses an
  assignment to a parameter, which closes the interrogation's finding on reassigned parameters, and `testing` refuses
  it outside the subset. A function that needs a changing value copies the parameter into a `let`.

**Where the loop calls go.** At the head of the loop body. _The Science of Programming_ puts its annotations just
above the loop (per the oracle). A call at the head of the body runs at every iteration, and a call above the loop
runs once, so the body is the place that checks each step at run time. The lowering reads the calls as the loop's
annotations wherever they run.

**How `ensures` sees the result.** Recommendation: a statement form that only tests and proof check.

- The call is `ensures((result) => ...)`. The body opens with `ensures`, then `requires`, then the boundary check, in
  that order, so `lower` and `testing` read one layout. In production `ensures` does nothing, and a bundler deletes it
  like the other contract calls.
- Named `nuenenRuntimeChecks` on 2026-11-23 by ticket 27, "The package family's name and mark" (Lars: "Q4: OK");
  it was `dijkstraRuntimeChecks` until then.
- Removing contract calls in production: a check level, `nuenenRuntimeChecks`, decided by Lars on 2026-11-23. Lars
  proposed a development mode after Angular's; the audit against the sources turned the on/off flag into a level.
  - Values: `'all'` (the default when unset), `'requires'` and `'none'`. `requires` runs unless the level is
    `'none'`; the loop calls run only at `'all'`. Each checking body in `contracts` tests the level inline, after
    Angular's `ngDevMode`. The docs recommend `'requires'` for production builds.
  - "Runtime" sets it apart from the other checks, which have their own switches: proof (`check`, `nuenen check`),
    lint rules, sampled tests. The name follows NgRx's `runtimeChecks`, which, unlike this level, is a run-time object
    that a bundler cannot remove, and which NgRx turns off in production by default.
  - Measured in ticket 16's bundler spike (`.scratch/spikes/16-bundler/RESULT.md`): with an on/off flag defined
    `false`, esbuild 0.28.2, Rollup 4.68.8 (with `@rollup/plugin-replace`) and Vite 8.3.8 each removed all four contract
    calls and kept the boundary check and the loop. With the level defined `'requires'`, esbuild and Vite kept
    `requires` and removed the loop calls; with `'none'`, every call. A test wrapped in a function was not inlined by
    esbuild or Vite, so the test is written in each body.
  - It replaces the first proposal: annotations on the declarations, which esbuild ignored inside a function body, and
    a note telling esbuild users to annotate each call.
  - Cost: an application's production build must define the level. Unset, every check runs in production, which is
    correct because predicates are free of side effects, and slower. Node.js code without a bundler can set
    `globalThis.nuenenRuntimeChecks`; the calls then stay and do only what the level allows.
- `check` reads it through `lower`.
- `testing` calls the real function with a collector active. While a collector is active, `ensures` hands its
  predicate to the collector instead of doing nothing. After the call returns, `testing` applies the predicate to the
  result. This works for code outside the subset too, because it needs no lowering.
- The collector must take the tested function's own predicate, not a callee's. `testing` decides that from the
  function's source, with the parser `lang-typescript` uses, not from a flag the test sets or from `lint`:
  - `testing` finds `ensures` through its import, as `lower` does, so an aliased import still counts.
  - When the body opens with `ensures`, its argument is an arrow function written in place, and the parameters have no
    default values and no destructuring, nothing runs before that call, so the first collected predicate is the
    function's own. Later `ensures` calls, from callees or
    recursive calls, are ignored.
  - When the body has no `ensures`, `testing` ignores what it collects.
  - Any other layout, and async functions and generators, are reported as "postcondition not checkable" with the
    reason. Their results are a promise or an iterator, which needs its own form.
  - Open for `pstack:architect`: where `testing` gets the source text (a function's `toString` under Vitest is
    transformed code, and a bound function has no body), methods and constructors, and the `testing` section of the
    spec, which `pstack:architect` writes.
- Entry values outside the subset: with no `old` and unassignable parameters, the predicate that runs after the return
  sees the entry values. A capture shape that hands the predicate the entry arguments stays an option for later.
- A wrapper was rejected. It changes the exported function's identity, its name, and its `length`, and a bundler
  cannot strip it by deleting one call. It would also add a run-time check to code whose result is proved, or, outside
  the subset, a check that tests already make.
- Cost: code outside the subset gets no production check of its postcondition. Its `ensures` is checked by sampling in
  tests only. If production checks are wanted later, an opt-in wrapper can be added without changing the statement
  form.

**The spec follows this answer.** Its `contracts` section lists the call names, the check level and the parameter
rule.

**Consults on postcondition checks (2026-11-23).** Lars asked of the statement form: "What would be aligned with the
oracle? Does this affect Q3?" One consult each went to the EWD manuscripts, _A Discipline of Programming_ and _The
Science of Programming_. No source discusses executable assertions in a delivered program, so what follows is what each
says nearby; the step to this design is Claude's inference.

- Proof and testing, not per-call checks. Testing shows errors but not their absence, and proof grows with the program
  (EWD340, EWD361, EWD372; _A Discipline of Programming_ Ch.27; _The Science of Programming_ Ch.13). A program ships
  with its specification and its argument (EWD1060). Running one state proves nothing general (EWD372), so a check on
  every call cannot replace the proof. _The Science of Programming_ keeps testing to raise confidence (Ch.13). Its
  opening story shows production checks as a view its characters outgrow; it never rules on keeping them.
- The one run-time check _A Discipline of Programming_ requires belongs to the implementation: a machine that runs out
  of capacity must refuse recognisably (Ch.26). The boundary check and `bigint`'s `RangeError` play that part here.
- Cheap robustness comes from guards, not added checks: the weakest guard that works, so an overshoot does not end in a
  wrong state (EWD413; _A Discipline of Programming_ Ch.8; _The Science of Programming_ Ch.14 frames the same aim as
  strong guards). A diagnostic beats a wrong answer (EWD667).
- Entry values. All three name them with values that are never assigned: "temporary constants" (EWD413; _A Discipline
  of Programming_ Ch.8), capital-letter inputs copied into working variables (EWD418, EWD472), and extra identifiers fixed
  in the precondition (_The Science of Programming_ Ch.6). _The Science of Programming_ Ch.12 lets a postcondition name a
  value parameter when it is never assigned. None has an `old` operator.

From this Claude infers: the statement form fits the sources; and `old` is not needed if parameters are never
assigned, which removes the question of what `old` sees outside the subset. A function that needs a changing value
copies the parameter into a `let`, as the sources' examples do.

**Lars's answers so far (2026-11-23).**

- Call names: "Q1: OK", then `old` dropped by Q3.
- `ensures` as a statement, checked by tests and proof, never in production: "Q2: OK".
- No `old`; parameters may not be assigned, so a parameter named in `ensures` means its value on entry: "Q3: OK".
  `lower` refuses an assignment to a parameter, and `testing` refuses it outside the subset. A capture shape such as
  `ensures({ n }, (result, { n: n0 }) => …)` stays recorded as an option if code outside the subset needs entry
  values; it would be shallow.
- A check level in place of the on/off flag, values `'all'` (unset), `'requires'` and `'none'`, with the docs
  recommending `'requires'` for production: "Q4: OK". Measured in the bundler spike: with `'requires'`, esbuild and
  Vite kept `requires` and removed the loop calls; with `'none'`, every call. The level's name is still open.
- The four curated entries stay: "Provenance: Keep."

**Consults on the curated sources and the development flag (2026-11-23).** Lars asked for sources outside the
Dijkstra school ("Curation: I want additional source(s) curated") and for an audit of the development flag against them.
Four works were admitted: Hoare's _Hints on Programming Language Design_ (1973) and _The Emperor's Old Clothes_ (1981),
Meyer's _Applying "Design by Contract"_ (1992) and Rosenblum's _A Practical Approach to Programming With Assertions_
(1995). Each was consulted, and the three earlier entries were asked about development-only checks.

- Against a development-only split: _Hints on Programming Language Design_ §3.2 rejects checking hard in trial runs and
  running production unchecked, since production is where a mistake costs most; it asks for cheap checks that stay the
  same in both (§2, §3.4). Its subject is a language's own checks, not assertions. _The Emperor's Old Clothes_ p.2
  reports customers refusing an option to turn subscript checks off in production runs.
- Keeping checks, cheaply: Rosenblum's preprocessor builds one self-checking program whose checking level is chosen at
  run time (§II-B, §II-C). Over five years, checked binaries were 3.7% larger with no speed difference noticed, and 8
  of 19 faults found after release were caught by assertions (§IV). It states no rule to keep or strip.
- Preconditions outlast postconditions: Meyer sets monitoring per class as a compilation option, default preconditions
  only (p.46). A released, trusted library may drop its postcondition checks but keep its preconditions, which catch new
  callers' bugs (p.46). Monitoring is for debugging; the contract is first a specification (pp.43, 46).
- Strip only what a proof covers: the EWD manuscripts (EWD372 on preconditions discharged at each call, EWD667 on
  diagnostics over wrong output) and _A Discipline of Programming_ Ch.26 (an implementation must refuse recognisably when
  it runs out of capacity) support removing checks a proof covers and keeping the boundary check; a check that stands in
  for a missing proof is the only alarm left. _The Science of Programming_ tests even proved code (Ch.13), puts bad-input
  handling in the specification (Ch.6), and has no position on the split.
- Entry values: Meyer's `old` is evaluated on entry and allowed only in postconditions (pp.42-43). Rosenblum's `in` is
  captured at entry by the preprocessor into temporaries, shallowly, so comparing contents needs an explicit copy
  (§II-A, §II-C, §III-A.5). Both checks run at the routine's exit, generated by the compiler or preprocessor, not by a
  wrapper the programmer writes.

From this Claude infers: the sources agree on keeping precondition checks and the boundary check in production, and
differ on loop checks and postconditions, which only the Dijkstra school and Meyer's trusted-library case would strip.

The names go into the `contracts` package's own glossary when it lands, not the workspace's `GLOSSARY.md`, which
defines the workspace's words only.
