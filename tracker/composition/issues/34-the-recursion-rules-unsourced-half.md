# The recursion rule's unsourced half

Type: grilling
Status: proposed
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### 2. What is already settled

1. The partial-correctness half has a source: EWD372 (1973), within its limits (parameterless, deterministic, no
   locals). Dahl and Hoare argue the same way informally, with parameters (§4.2, §5.2).
2. None of the seven entries consulted gives a termination rule for recursive calls, nor a proof rule for recursive
   calls with parameters (below, Consults). The four not asked (Dijkstra's 1972 notes, _The Emperor's Old Clothes_,
   Meyer, Rosenblum) were left out as unlikely to hold a proof rule for recursion, Claude's judgement.
3. The termination method has a source for loops: _Predicate Calculus and Program Semantics_ Ch.9 proves loop
   termination by well-founded induction over a variant, in a proof that uses no program concept. Carrying it to
   recursive calls is an inference (the oracle's and Claude's), not a source's statement.
4. The non-recursive call rule with parameters has a source: _The Science of Programming_ Ch.12 (ticket 19).
5. A parameter is never assigned and there is no `old` (spec, `contracts`), so a variant over parameters means its
   value on entry at every call site in the body.

### 4. What the decision turns on

| Part of the rule                                   | Source                                          | Label in the docs          |
| -------------------------------------------------- | ----------------------------------------------- | -------------------------- |
| Assume the function's own contract at a call       | EWD372 (formal, narrow); Dahl and Hoare (loose) | Credited to EWD372         |
| Termination by a variant falling at each call      | Dijkstra and Scholten Ch.9, for loops only      | Adapted from Ch.9, our own |
| Parameters: substitute the arguments into the pair | Gries Ch.12, for non-recursive calls only       | Combination is our own     |
| Locals: each call changes nothing but its result   | none (Hoare §11.1 only saves and restores)      | Our own, from the subset   |

### 5. What each source gives

| Entry                                      | Position on recursive calls                                         | Gated             |
| ------------------------------------------ | ------------------------------------------------------------------- | ----------------- |
| EWD manuscripts                            | EWD372: partial-correctness rule; no termination rule anywhere      | pass              |
| _Predicate Calculus and Program Semantics_ | No recursion; loop theorem by well-founded induction, program-free  | revise, then pass |
| _A Discipline of Programming_              | Declines: procedures left out on purpose; integer variant for loops | pass              |
| _The Science of Programming_               | No rule: Ch.12 assumes no recursion; Ch.18 shows recursion unproved | pass              |
| Dahl and Hoare, 1972                       | Informal own-specification arguments with parameters; no rule       | pass              |
| Hoare, _Notes on Data Structuring_         | Recursive functions with parameters, unproved; no rule              | pass              |
| Hoare, _Hints_                             | No treatment of recursion                                           | revise, then pass |

Every row is gated by `oracle-reviewer`, on 2026-11-23, against this ticket. The Prior art table is from primary
documentation outside the store and is not gated.

### 6. What only Lars can decide

1. Ship or wait. (a) Ship the rule in Answer (proposed) with the labels in section 4. (b) Wait for a source: admit a
   work that gives a recursive call rule (Hoare's 1971 paper on procedures and parameters, which Gries Ch.23 names) and
   consult it before step 6. Recommend (a): every part has a sourced method or is a direct consequence of the subset,
   and (b) costs an admission and delays step 6 for a rule whose shape would not change. (b) can still follow without
   blocking.
2. Where a function's variant is written. Recommend a `variant` call in the function body's opening contract calls,
   after `requires`, the same call a loop uses at the head of its body. This is public vocabulary. The sources hold no
   view; every tool in Prior art writes the measure among the contract clauses.
3. Scope of the first version. Recommend direct recursion only: a call cycle through two or more functions is refused,
   and a recursive function without a variant is refused rather than given a partial-correctness result. The sources
   hold no view; Dafny, Lean, Why3, SPARK and ACSL support mutual recursion with a variant per function in one order,
   so it can follow in that shape. For a missing measure, Dafny and Lean infer one, which this recommendation
   declines; Why3, SPARK functions and ACSL leave termination owed and unproved, and no tool gives partial correctness
   without an explicit marker, which agrees with refusing.

Round table: all three rows are round 1. Row 2 and row 3 matter only if row 1 is (a).

### 7. What belongs to other tickets

- Calls to a recursive function in another module: ticket 30, "Calls across modules and the callee's standing".
- The order and shape of contract calls in general: ticket 20, "The shape of contract calls".

## Errata

- Section 5, _The Science of Programming_: "Declines" now reads "No rule" (the book limits itself for simplicity and
  still recommends recursion); body unchanged. Commit: the one that adds this line.
- Section 5 and Consults, _Hints_: "Declines" now reads "No treatment of recursion", and §12 counts a simple proof rule
  as a bonus rather than asking for one (gate of 2026-11-23). Commit: the one that adds this line.
- Consults, _Predicate Calculus and Program Semantics_: `wp` and `wlp` are the extreme solutions of two equations of
  one shape, not of one equation (gate of 2026-11-23). Commit: the one that adds this line.

## Question

Step 6 of [the spec](../spec.md) plans recursion with a variant and says the rule needs a source first, or the docs
label it as this project's own. An oracle consult of 2026-11-23 found a partial-correctness rule for recursive
procedures in EWD372 (1973), limited to parameterless, deterministic procedures without local variables, and no
termination rule for recursive calls in the manuscripts read. Do the packages ship recursion with the partial half
credited to EWD372 and the termination half (a variant that falls at each recursive call) and the extension to
parameters and local variables labelled as this project's own? Or does recursion wait for a further source?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (item 6c and finding A18), after Lars's ruling
"Opening the wayfinder tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- Ticket 19, "Recursion and unbounded choice", consulted the three books and found no rule; it did not consult the
  manuscripts.
- Oracle, 2026-11-23, EWD manuscripts entry, condensed in Claude's words: EWD372 gives an invariance theorem for a
  recursive procedure by induction on recursion depth, a partial-correctness rule with termination left as a separate
  conjunct. EWD550 (1976) designs mutually recursive procedures against their callees' specifications, informally.
  Variants appear for loops only (EWD418, EWD472, EWD413, EWD592, EWD597). Stated. That a verifier adds a variant
  falling at each call for termination is the oracle's inference.
- Calls with parameters need the call rule first, so this waits on ticket 30, "Calls across modules and the callee's
  standing", only where the recursive function calls across modules; same-module calls are decided.
- Product direction, so it stays a proposal until Lars confirms it.

## Consults

Six oracle calls on 2026-11-23, one entry each, asking for a termination argument for recursive calls (the books) or a
treatment of recursive procedures with parameters (Hoare's and Dahl and Hoare's works). Condensed in Claude's words.

- _The Science of Programming_ (confidence 85; Ch.11, 12, 16 to 19, 23 and the appendices read, the rest checked
  through the index). No termination argument for recursive calls and no rule assuming a procedure's own
  specification. Ch.12 excludes recursion and defines a call by expanding the body; its call theorems take the body's
  proved pair as a premise. Ch.18 shows recursive versions unproved and replaces them by loops; its termination
  exercises bound loop iterations, not calls. Ch.17's lexicographic bound theorem is for loops. Ch.23 names Hoare's
  1971 paper on procedures and parameters as history only. Stated. That expanding the body would be circular for a
  recursive procedure is the oracle's inference.
- _A Discipline of Programming_ (confidence 88; Ch.0, 1, 3 to 6, 9, 10, 25 to 27 read). No termination rule or
  semantics for recursion. Ch.27 repeats that leaving out procedures was deliberate. Ch.4 defines the loop by an
  indexed recurrence over the number of steps; Ch.6 proves loop termination by an integer function that every step
  lowers by at least one; Ch.9 proves continuity and the one-step unfolding of a loop. Stated. That the same induction
  with call depth in place of step count would give a recursion rule is the oracle's inference, and the book does not
  take that step.
- _Predicate Calculus and Program Semantics_ (confidence 85; Ch.0, 7 to 10 and the index read). No semantics for
  recursion or procedures; its one recursion index entry is a passing remark in Ch.7. Ch.8 develops strongest and
  weakest solutions of predicate equations (Knaster-Tarski, fixpoint induction, simultaneous equations). Ch.9 defines
  the loop's `wp` and `wlp` as the least and greatest solutions of two equations of the same shape, one built on the body's `wp` and one on
  its `wlp`, treats well-founded sets (transitivity
  not required, lexical order on tuples well-founded), and proves its main loop theorem by well-founded induction over
  a variant, in a proof that uses only that `wp` solves the equation and that the equation is monotonic; it needs no
  continuity. Ch.10 shows the unfolding equation alone has several solutions, so the extreme choice is what excludes
  endless runs. Stated. The oracle's inferences: a recursive function's `wp` is the least solution of its one-step
  unfolding, the Ch.9 proof carries over to "assume the specification at calls with a smaller variant", and Ch.8's
  simultaneous equations fit mutual recursion; lifting the theory from predicates to predicate transformers is
  standard but not in the book.
- Dahl and Hoare, _Hierarchical Program Structures_ (confidence 88; whole work read). Recursive procedures with
  parameters appear in §4.2, §5.1 and §5.2. §4.2 and §5.2 argue informally by assuming the inner call meets the
  procedure's intended effect, then showing the body has that effect. No formal rule, no variant, no termination
  argument; activation records appear only to explain execution (§2.3, §5.2). Stated. That the parameters' movement
  toward a base value would give termination is the oracle's inference.
- Hoare, _Notes on Data Structuring_ (confidence 92; whole work read). §9 pairs recursive types with recursive
  procedures and gives recursive functions with parameters and locals (§9, §9.2), unproved. §9.1 mentions an
  induction principle for recursive structures in passing. §11.1 has a recursive procedure whose locals save and
  restore shared state, argued informally by invariants, with no termination argument. §12's axioms cover no
  recursive types and no procedures. Stated.
- Hoare, _Hints on Programming Language Design_ (confidence 92; whole work read). No treatment of recursion: §10
  treats parameter mechanisms, §9 locality and stack storage, and §12 counts a simple proof rule, where one can be
  given, as the best credit a feature can earn; none concerns recursion. Stated.

What they change: the termination half no longer lacks a method. Its method, well-founded induction over a variant in a
proof free of program concepts, is sourced for loops in _Predicate Calculus and Program Semantics_ Ch.9; only its
application to recursive calls is this project's own. The parameter extension combines _The Science of Programming_
Ch.12's call rule with EWD372's assumption; the combination is this project's own, with Dahl and Hoare as informal
precedent. No consulted entry gives a rule for recursive calls; that a consult of the four entries not asked would not
change the answer is Claude's inference from their subjects.

## Prior art

For rows 2 and 3 of the decision brief, which the sources leave open. Lars, 2026-11-23: "Generally, oracle takes
priority over aligning with prior art, especially where they conflict. When the oracle doesn't hold an opinion,
consider prior art as inspiration." Read on 2026-11-23 from primary documentation, saved under
`.scratch/research/t34-prior-art/` (git-ignored).

| Tool                     | Where a recursive function's measure is written                  | Mutual recursion                                                           | No measure given                                                                                                        |
| ------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Dafny (reference §7.1.3) | `decreases` clause in the function or method specification       | Checked at each call within a cycle, callee's measure below caller's       | Usually guesses one; a method may opt out with `decreases *`                                                            |
| Lean (reference §7.6)    | `termination_by` clause after the definition                     | If one function in the group gives `termination_by`, all must, of one type | Infers a measure or rejects the definition; `partial` opts out                                                          |
| Why3 (WhyML, source)     | `variant { ... }` in the spec of a `let rec` function            | `let rec ... with ...`; the variants' first components share one order     | Marked as possibly diverging; an unprovable termination goal and a warning unless the spec says `diverges`              |
| SPARK (user's guide 5.2) | `Subprogram_Variant` aspect, numeric or structural               | Every function in the cycle has a compatible variant                       | A function's termination is checked by default; a procedure gets partial correctness unless it says `Always_Terminates` |
| ACSL (manual §2.5)       | `decreases` in the function contract, after `requires`           | Functions in one call-graph cluster share one relation                     | Termination is owed by default (`terminates \true`); a `terminates` clause narrows or drops it                          |
| Theorem (README)         | `decreases(n)` in the body, after `requires` and `ensures`       | Not covered                                                                | Not covered                                                                                                             |
| LemmaScript (`SPEC.md`)  | `//@ decreases` before the first statement of a loop or function | Not covered                                                                | Not covered                                                                                                             |

Where each "No measure given" and "Mutual recursion" cell comes from:

- Dafny: `docs/DafnyRef/Specifications.md` (dafny-lang/dafny, `master`, fetched 2026-11-23), lines 123 to 158.
- Lean: [reference, recursive definitions](https://lean-lang.org/doc/reference/latest/Definitions/Recursive-Definitions/),
  the termination-analysis steps and §7.6.3.5 (Mutual Well-Founded Recursion). Inference also tries, for mutual groups,
  a measure that ranks the functions themselves, so a call need not lower a parameter.
- Why3: source at commit `788e434` on `gitlab.inria.fr/why3/why3`. `src/mlw/expr.ml` lines 1256 to 1271: the
  functions of one `let rec` must share the well-founded order of the variant's first component, and a program function
  with no variant gets the divergence effect. `src/mlw/vc.ml` lines 618 to 623: a divergent expression whose outer spec
  lacks `diverges` raises the warning and adds a termination goal of `false`. Read, not run.
- SPARK: [user's guide 5.2](https://docs.adacore.com/spark2014-docs/html/ug/en/source/subprogram_contracts.html),
  §5.2.10 (functions' termination verified by default; procedures partial unless `Always_Terminates`), the passage on
  recursive subprograms (their postcondition is assumed at recursive calls, provided they terminate), and the
  `Subprogram_Variant` section (compatible variants for mutual recursion). What GNATprove prints for a recursive
  function with no variant is not shown there; that it reports termination unproved is Claude's inference from
  "verified by default".
- ACSL: [manual](https://frama-c.com/download/acsl.pdf) §2.5.5 (a missing `terminates` clause means `terminates \true`)
  and §2.5.6 (measures are owed only where the `terminates` condition holds). This is the specification language; what
  Frama-C's WP plugin does was not checked.

What it shows (Claude's reading): every tool puts the recursion measure among the function's contract clauses, as
row 2 recommends; the only TypeScript tool with a recursion example, Theorem, uses the same call form in the body that
this project uses. Mutual recursion is common (Dafny, Lean, Why3, SPARK, ACSL), always with a variant per function in
one shared order, so refusing it in the first version, as row 3 recommends, is a narrower first step rather than a
departure; it can come later in that shape. For a missing measure, Dafny and Lean infer one; Why3, SPARK functions and
ACSL leave termination owed and unproved. None turns a missing measure into a silent partial-correctness result: each
that allows partial correctness asks for an explicit marker (`decreases *`, `partial`, `diverges`, a SPARK procedure
without `Always_Terminates`, `terminates`). That agrees with row 3's refusal; an explicit "may not terminate" marker is
a possible later option, outside this ticket. LemmaScript's spec names the placement but gives no rule for recursive
calls; Theorem's README does not say what it checks at a call.

Not reached: Dafny's rendered reference (too long for the fetch tools; its source chapter was read instead). No tool
was run: none is installed here, and installing one is outside this ticket's scope.

## Answer (proposed)

Proposed by Claude on 2026-11-23; waits on Lars (decision brief, section 6).

Ship recursion at step 6 with this rule, in this project's notation and words. Let `f` have parameters `xs`,
precondition `P`, postcondition `Q` over `xs` and `result`, and variant `t` over `xs`: a natural number, or a tuple of
natural numbers ordered lexicographically. `check` proves these obligations for `f`'s body:

1. Bounded: `P` implies that `t` is a natural number (each component of a tuple at least zero).
2. Call precondition: at each recursive call `f(es)`, the path condition implies `P` with `es` substituted for `xs`.
3. Variant falls: at each recursive call, the path condition implies that `t` with `es` substituted for `xs` is below
   `t`. Parameters are never assigned, so `t` at the call site is its value on entry and needs no fresh constant.
4. Call effect: after the call, a fresh name `r` holds the result and `Q` with `es` for `xs` and `r` for `result` is
   assumed. Nothing else changes: the caller's parameters and locals belong to its own activation, and a function in
   the subset writes no shared state (arrays are read-only; Claude's reading of the spec, to be confirmed by `lower`'s
   refusals).
5. Body: from `P` and those assumptions, the body establishes `Q`.

Soundness, Claude's inference: by well-founded induction on `t`, as _Predicate Calculus and Program Semantics_ Ch.9
proves its loop theorem; obligations 2 and 5 alone give EWD372's partial correctness.

The first version handles direct recursion only. A call cycle through two or more functions is refused, and so is a
recursive function without a variant. A recursive function in another module waits on ticket 30, "Calls across modules
and the callee's standing".

The docs credit, in the package's `ATTRIBUTION.md`: EWD372 for assuming the procedure's own pair at inner calls;
Dijkstra and Scholten, _Predicate Calculus and Program Semantics_ Ch.9, for termination by well-founded induction over
a variant, which this project adapts from loops to calls; Gries, _The Science of Programming_ Ch.12, for the call rule
with substituted arguments. They label as this project's own the variant at each recursive call, the extension to
parameters and locals, and the combination of the three. Before the docs are published, an `oracle-reviewer` gate per
credited entry checks the wording.
