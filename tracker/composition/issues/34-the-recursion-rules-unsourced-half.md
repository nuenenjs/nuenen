# The recursion rule's unsourced half

Type: grilling
Status: resolved
Confirmed: Lars, 2026-11-28, rows 1 to 3 (see `## Answer`).
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-28. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### 2. What is already settled

1. The partial-correctness half has a source: EWD372 (1973), within its limits (parameterless, deterministic, no
   locals). Dahl and Hoare argue the same way informally, with parameters (§4.2, §5.2).
2. The termination half has a source since the round of 2026-11-28: Morgan, _Programming from Specifications_ Ch.13
   §13.2, lets a recursive procedure's own specification be assumed at an inner call only together with a variant
   below its entry value and not below zero, with parameters through the ordinary call laws of Ch.11. The book
   states the rule and does not prove it sound (the oracle's reading). All 14 store entries have now been asked
   (below, Consults and The oracle round on the remaining entries); no other entry gives a termination rule for
   recursive calls.
3. The termination method has a source for loops: _Predicate Calculus and Program Semantics_ Ch.9 proves loop
   termination by well-founded induction over a variant, in a proof that uses no program concept. Carrying it to
   recursive calls is an inference (the oracle's and Claude's), not a source's statement.
4. The non-recursive call rule with parameters has a source: _The Science of Programming_ Ch.12 (ticket 19).
5. Beyond EWD372's partial-correctness theorem, Dijkstra gives no rule for recursion in the entries read, and treats
   it as a way of sequencing. §17 of the 1972 notes holds that a recursive procedure has to be understood on one
   level and classes it with repetition; EWD303 (c. 1971) recommends recursion as one of the disciplined sequencing
   means, beside the conditional, alternative and repetitive clauses. The 1972 notes back recursion as a language
   feature (§12); EWD450 (1975) records a later, tentative doubt about it as a language feature. None of them
   forbids a proof rule.
6. A parameter is never assigned and there is no `old` (spec, `contracts`), so a variant over parameters means its
   value on entry at every call site in the body.

### 4. What the decision turns on

| Part of the rule                                   | Source                                                                    | Label in the docs            |
| -------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------- |
| Assume the function's own contract at a call       | EWD372 (formal, narrow); Dahl and Hoare (loose)                           | Credited to EWD372           |
| Termination by a variant falling at each call      | Morgan Ch.13 §13.2 (stated; not proved in the book, the oracle's reading) | Credited to Morgan           |
| Soundness of that rule                             | Dijkstra and Scholten Ch.9, for loops only                                | Our own argument, after Ch.9 |
| Parameters: substitute the arguments into the pair | Gries Ch.12; Morgan Ch.11 with Ch.13                                      | Credited to both             |
| Locals: each call changes nothing but its result   | none (Hoare §11.1 only saves and restores)                                | Our own, from the subset     |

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

Second round, 2026-11-28 (The oracle round on the remaining entries):

| Entry                                       | Position on recursive calls                                                                             | Gated               |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------- |
| Morgan, _Programming from Specifications_   | Ch.13: own specification assumed only with a falling variant; not proved in the book (oracle's reading) | Yes: pass (round 2) |
| Dijkstra, _Notes on Structured Programming_ | No rule; §17: recursion understood on one level, like repetition                                        | Yes: pass (round 2) |
| EWD manuscripts, the twelve added           | No rule; EWD303: recursion as a sequencing means; EWD450: a tentative doubt                             | Yes: pass (round 2) |
| Hoare, _The Emperor's Old Clothes_          | No reasoning; recursion valued in practice                                                              | Yes: pass (round 1) |
| Meyer, 1992                                 | Not covered; no variant at all                                                                          | Yes: pass (round 1) |
| Rosenblum, 1995                             | Not covered; run-time checks only                                                                       | Yes: pass (round 1) |
| De Millo, Lipton and Perlis, 1979           | Not covered                                                                                             | Yes: pass (round 1) |
| Pollack, 1997                               | Not covered                                                                                             | Yes: pass (round 1) |

Every first-round row is gated by `oracle-reviewer`, on 2026-11-23, against this ticket. The Prior art table is from primary
documentation outside the store and is not gated.

### 6. What only Lars can decide

1. Ship recursion, and how to credit it. (a) Ship the rule in Answer with the labels in section 4: EWD372
   for the assumption, Morgan Ch.13 for the variant discipline, and a note in the docs that Dijkstra gave no
   termination rule for recursion and classed it with repetition (settled item 5). (b) Leave recursion out of the
   packages, on the doubt EWD450 records. Recommend (a): since 2026-11-28 the assumption, the variant discipline and the parameters each have a source
   (the soundness argument and the locals clause stay this project's own, section 4), and no source forbids it; the
   note keeps the docs from passing the rule off as Dijkstra's method. The earlier option of waiting for Hoare's
   1971 paper is withdrawn, since Morgan supplies the rule.
   - Decided: (a). Lars, 2026-11-28, on that recommendation: "T34R1: OK". The locals clause holds for both array forms
     while no parameter is stored into, and needs restating if ticket 38, "Mutable array parameters", admits in-place
     stores (Claude's inference).
2. Where a function's variant is written. Recommend a `variant` call in the function body's opening contract calls,
   after `requires`, the same call a loop uses at the head of its body. This is public vocabulary. Morgan writes a
   recursion's variant at the start of the body's development, apart from the precondition and the postcondition,
   which this matches; using one call for loops and recursion is this project's own choice. Every tool in Prior art
   writes the measure among the contract clauses.
   - Decided: a `variant` call among the opening contract calls, after `requires`, the same call a loop uses. Lars,
     2026-11-28, on that recommendation: "T34R2: OK".
3. Scope of the first version. Recommend direct recursion only: a call cycle through two or more functions is refused,
   and a recursive function without a variant is refused rather than given a partial-correctness result. Morgan
   Ch.13 §13.1 does not accept a recursion without a variant as a refinement; no entry gives a rule for mutual
   recursion. Dafny, Lean, Why3, SPARK and ACSL support mutual recursion with a variant per function in one order,
   so it can follow in that shape. For a missing measure, Dafny and Lean infer one, which this recommendation
   declines; Why3, SPARK functions and ACSL leave termination owed and unproved, and no tool gives partial correctness
   without an explicit marker, which agrees with refusing.
   - Decided: direct recursion only; a call cycle through two or more functions is refused, and so is a recursive
     function without a variant. Lars, 2026-11-28, on that recommendation: "1-2: OK" (item 1). Item 2 of the same
     reply approved a new open ticket, "Mutual recursion", with a curator survey of candidate sources, metadata only,
     each admission waiting for his yes.

Round table: all three rows are round 1. Row 2 and row 3 matter only if row 1 is (a).

### 7. What belongs to other tickets

- Calls to a recursive function in another module: ticket 30, "Calls across modules and the callee's standing".
- The order and shape of contract calls in general: ticket 20, "The shape of contract calls".

## Errata

- "the soundness argument and the locals clause stay this project's own" (brief; body; Answer): narrowed by ticket
  39, "Mutual recursion", row 4. Nipkow 2002, §5.2, and von Oheimb 1999, §3.3, each source a part; only joining
  them is this project's own. The Answer carries the new wording. Commit: the one that adds this line.

- Section 5, _The Science of Programming_: "Declines" now reads "No rule" (the book limits itself for simplicity and
  still recommends recursion); body unchanged. Commit: the one that adds this line.
- Section 5 and Consults, _Hints_: "Declines" now reads "No treatment of recursion", and §12 counts a simple proof rule
  as a bonus rather than asking for one (gate of 2026-11-23). Commit: the one that adds this line.
- Consults, _Predicate Calculus and Program Semantics_: `wp` and `wlp` are the extreme solutions of two equations of
  one shape, not of one equation (gate of 2026-11-23). Commit: the one that adds this line.

- "None of the seven entries consulted gives a termination rule for recursive calls" and "The four not asked ... were
  left out as unlikely": retired. All 14 entries are asked, and Morgan Ch.13 gives the rule (The oracle round on the
  remaining entries). Why: Lars's rule of 2026-11-26 and the admission of Morgan's book.
- Section 4, "Termination by a variant falling at each call ... Adapted from Ch.9, our own" and "Parameters ...
  Combination is our own": now credited to Morgan Ch.13 and Ch.11; only the soundness argument stays this project's
  own. The body's Consults closing paragraph and Answer's last paragraph carried the old labels until 2026-11-28: the
  first now has a superseding note, the second is rewritten.
- Section 6, row 1, option (b) "Wait for a source": withdrawn and replaced by leaving recursion out.
- The ticket's title names a half that is no longer unsourced; the title stays, as the file name carries it.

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

Superseded on 2026-11-28 by the round below: Morgan Ch.13 gives the variant rule for recursive calls and, with Ch.11,
the parameters, so of the labels in this paragraph only the soundness argument stays this project's own.

## The oracle round on the remaining entries (2026-11-28)

Lars's rule of 2026-11-26 asks that every question be put to every store entry before it reaches him. The store has
grown to 14 entries since this ticket was written. Eight oracle calls on 2026-11-28 cover the seven entries not asked
before and the twelve EWD manuscripts added on 2026-11-27. Each was asked four questions: a rule that assumes the
procedure's own specification at the inner call, with parameters and locals (Q1); a termination argument for recursive
calls (Q2); where a variant is written (Q3); mutual recursion, and a recursion given no termination argument (Q4).
Condensed in Claude's words; "stated" and "the oracle's inference" are the oracle's own marks.

- **Morgan, _Programming from Specifications_** (confidence 85; Ch.5, 11, 13, 14, 15, 19, 21, 23, Appendix B and the
  book's index read; the other 19 files not opened). This entry sources the termination half.
  - Q1, stated: Ch.13 §13.1 first refines an inner step into a call of the procedure itself on the strength of its
    own specification, marks the step as doubtful, and shows that the same move would justify a body that does
    nothing but call itself. Ch.13 §13.2 gives the discipline that repairs it. A variant is declared where the
    body's development starts: an integer measure of the procedure's state, whose value on entry gets a name. A
    recursive call may then rely on the procedure's specification only where the measure is at least zero and
    below that entry value. A call from elsewhere needs no such bound. The rule is in prose, without a numbered
    law. Parameters: the recursive call goes through Ch.11's ordinary
    parameter laws, and Ch.15 §15.8.1 develops a recursive procedure with a value and a result parameter the same
    way. Locals: that example keeps the results of two recursive calls in local variables by the ordinary means.
    That the book has no recursion-specific rule for parameters or locals is the oracle's inference. Ch.23 §23.3.9
    defines a recursion block as the least-refined fixed point of its body; that the book states the variant rule
    without proving it sound from that definition is the oracle's reading.
  - Q2, stated: the variant is an integer expression that at each recursive call is strictly below its value on
    entry and not below zero, which the book calls essentially the loop technique. Wider measures: the size of a
    finite set (Ch.13 §13.3), a value of a recursive type under a well-founded structural order (Ch.15 §15.6,
    applied to a procedure in §15.8.1), well-founded sets in general (a footnote in Ch.5 §5.3), and a measure that
    rises under a fixed ceiling (Ch.15 §15.3, Ch.21 §21.4).
  - Q3, stated: the variant declaration belongs to the first refinement step of the body. It is not part of the
    precondition or the postcondition; its bound shows up in the precondition of each recursive call (Ch.13 §13.2,
    Ch.14 §14.3, Ch.15 §15.8.1, Ch.21 §21.4). A loop's variant is written differently: the iteration law of Ch.5
    §5.4 has no declaration and compares the variant with its initial value in the loop body's postcondition. That
    the named variant plays the part of the loop's initial value is the oracle's inference.
  - Q4: mutual recursion was not found in the ten files read, and the book's index has no entry for it. Stated,
    Ch.13 §13.1: a development without a variant shows partial correctness only, which is not a valid refinement,
    since refinement means total correctness; the book finds such steps useful as a quick check and does not accept
    them. By the Ch.23 definition, a body that only calls itself means the program that guarantees nothing. The
    oracle's summary: the calculus refuses the refinement step, not the syntax.
- **Dijkstra, _Notes on Structured Programming_** (confidence 88; whole monograph read).
  - Q1: no rule for any procedure call. Stated, §17: for an ordinary subroutine, what the caller relies on and how
    the body achieves it can be kept on two levels. A recursive procedure loses that separation and has to be
    understood on one level, so §17 classes it with the repetition clauses, as a way of ordering steps. The oracle
    notes this is close to the opposite of a rule that treats the inner call as a primitive with an assumed
    specification. Stated, §4.2: mathematical induction is the only reasoning the author knows that copes with loops
    and recursive procedures; only the loop case is worked. Locals, stated: each activation has its own (§12, §17).
    Parameters: not covered for recursion; §17's procedure has none.
  - Q2: none. §17 calls its program correct at that level of detail and gives no proof. Q3: silent; the monograph has
    no notation for a procedure's pre- and postcondition.
  - Q4: §12 notes that ALGOL 60 lets a procedure call itself directly or indirectly, and says no more about
    indirect calls. Silent on a recursion with no termination argument. Stated, §12: the case against recursion was
    efficiency; the author ventures, as a softened opinion, that machines which penalise it heavily are out of date.
- **Dijkstra's EWD manuscripts, the twelve added on 2026-11-27** (confidence 90; all twelve read; EWD563's formulas
  are damaged in the transcription).
  - Q1: no rule. Stated, EWD303 (c. 1971): induction is often used explicitly to understand a recursive subroutine;
    recursion is recommended as a sequencing means and not counted as operational abstraction, since a recursive
    definition merges the level of use with the level of working. Stated, EWD563 (c. 1976): four annotated procedures, each
    caller proved from what its callee establishes; one grammar alternative makes a recursive call possible, and the
    manuscript sets it aside. That the callee's specification is in effect used at the call is the oracle's
    inference; the manuscript never says this is sound for a recursive call. Parameters and locals: not covered.
  - Q2: absent for recursion. Q3, stated, EWD563: the precondition sits in braces after the procedure heading, and
    the postcondition is a separate numbered formula given before the body. Where a measure goes: not covered.
  - Q4: mutual recursion is not named; that EWD563's possible recursive call is indirect is the oracle's inference.
    Stated, EWD450 (1975): comparing a design with several explicit stacks against a recursive one prompted a
    tentative doubt about recursion as a language feature; the manuscript calls its evidence inconclusive.
- **Hoare, _The Emperor's Old Clothes_** (confidence 92; whole lecture read). Q1 to Q3: nothing. Q4, stated: the
  author's ALGOL compiler was designed as mutually recursive procedures, and recursion in ALGOL 60 is what let him
  write Quicksort. That the lecture approves of recursion as a feature is the oracle's inference. Silent on reasoning
  about it.
- **Meyer, _Applying "Design by Contract"_** (confidence 90; whole article read). No reasoning about a routine that
  calls itself, no termination argument and no variant for loops or routines; the article names loop invariants as
  left out. Stated: a routine is laid out as precondition clause, body, postcondition clause.
- **Rosenblum, _A Practical Approach to Programming With Assertions_** (confidence 90; whole paper read). Not covered:
  the paper is about run-time checks. Stated, §II-A: four assertion kinds and none for a measure; a function's
  interface assertions stand before its body. The oracle's inference from §II-C: each activation of a recursive
  function would run its own checks.
- **De Millo, Lipton and Perlis, _Social Processes and Proofs of Theorems and Programs_** (confidence 95; whole
  article read). Not covered: no recursion, termination or induction.
- **Pollack, _How to Believe a Machine-Checked Proof_** (confidence 95; whole report read). Not covered: recursive
  functions appear in §4.2 only as examples of computing cost.

**What the round changes** (Claude's inference throughout).

- The termination half is no longer unsourced. Morgan Ch.13 §13.2 states, for recursive procedures with parameters,
  the two things this ticket labelled as this project's own: the procedure's specification may be assumed at an
  inner call only together with a variant that is below its entry value and not below zero, and parameters go
  through the ordinary call laws. Obligations 1 to 3 of Answer are that discipline in this project's
  notation, with two adaptations of this project's own: the entry value needs no name, because parameters are never
  assigned, and the variant may be a lexicographic tuple, where §13.2 has an integer and the wider measures are in
  other sections. Obligation 4's "nothing else changes" still rests on this project's subset.
- Row 1's option (b), waiting for a further source, loses its reason. The remaining gap is a soundness proof within the
  store: in the chapters read, Morgan states the rule without proving it (the oracle's reading) and Ch.23 refers the
  reader to other works for recursive procedures; _Predicate Calculus and Program Semantics_ Ch.9 proves the loop
  case only.
- Row 2: Morgan writes the variant at the start of the body's development, apart from the precondition and the
  postcondition. A `variant` call among the body's opening contract calls matches that. Morgan's variant for a loop
  is written differently from his variant for a recursion; this project uses one call for both, which is its own
  choice.
- Row 3: Morgan refuses a recursion without a variant as an invalid refinement and treats the partial-correctness
  result as a quick check only. That supports refusing. No entry gives a rule for mutual recursion.
- Dijkstra's own position needs stating beside the rule. §17 of the 1972 notes holds that a recursive
  procedure cannot be split into a "what" and a "how" and classes it with repetition; EWD303 groups recursion with
  the sequencing clauses in general and recommends it; EWD450 records a tentative doubt about recursion as a
  language feature. None of the three gives or forbids a proof rule. The docs must not present the
  recursion rule as Dijkstra's method: the assumption half is EWD372's theorem, and the variant discipline is
  Morgan's.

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

## Answer

Proposed by Claude on 2026-11-23. **Confirmed by Lars, 2026-11-28**, row by row: ship recursion with the credits of
section 4 ("T34R1: OK"); the variant is a `variant` call among the opening contract calls, after `requires`
("T34R2: OK"); direct recursion only, a missing variant refused ("1-2: OK", item 1 being row 3). Mutual recursion goes
to [ticket 39, "Mutual recursion"](39-mutual-recursion.md).

Ship recursion at step 6 with this rule, in this project's notation and words. Let `f` have parameters `xs`,
precondition `P`, postcondition `Q` over `xs` and `result`, and variant `t` over `xs`: a natural number, or a tuple of
natural numbers ordered lexicographically. `check` proves these obligations for `f`'s body:

1. Bounded: `P` implies that `t` is a natural number (each component of a tuple at least zero).
2. Call precondition: at each recursive call `f(es)`, the path condition implies `P` with `es` substituted for `xs`.
3. Variant falls: at each recursive call, the path condition implies that `t` with `es` substituted for `xs` is below
   `t`. Parameters are never assigned, so `t` at the call site is its value on entry and needs no fresh constant.
4. Call effect: after the call, a fresh name `r` holds the result and `Q` with `es` for `xs` and `r` for `result` is
   assumed. Nothing else changes: the caller's parameters and locals belong to its own activation, and a function in
   the subset writes no shared state (array parameters are read-only, and a store goes only into a local array the
   function made, per ticket 32, "Element assignment"; Claude's reading, to be confirmed by `lower`'s refusals).
5. Body: from `P` and those assumptions, the body establishes `Q`.

Soundness, Claude's inference: by well-founded induction on `t`, as _Predicate Calculus and Program Semantics_ Ch.9
proves its loop theorem; obligations 2 and 5 alone give EWD372's partial correctness.

The first version handles direct recursion only. A call cycle through two or more functions is refused, and so is a
recursive function without a variant. A recursive function in another module waits on ticket 30, "Calls across modules
and the callee's standing".

The docs credit, in the package's `ATTRIBUTION.md`: EWD372 for assuming the procedure's own pair at inner calls;
Morgan, _Programming from Specifications_ Ch.13, for the variant that falls at each recursive call, and Ch.11 with
Gries, _The Science of Programming_ Ch.12, for the call rule with substituted arguments; Dijkstra and Scholten,
_Predicate Calculus and Program Semantics_ Ch.9, for termination by well-founded induction over a variant, proved
there for loops. They label the soundness argument for calls in three parts: the termination order after Nipkow 2002, §5.2, which
proves it sound for parameterless procedures; parameters and locals after von Oheimb 1999, §3.3, proved sound there
for partial correctness; and joining the two, which is this project's own. They credit the clause that a call changes
nothing but its result to von Oheimb 1999, §3.3, noting that this project has no globals a callee can write (ticket
39, "Mutual recursion", row 4; Lars, 2026-11-28: "T39R4: OK"). They note that Dijkstra gave no termination rule for recursion and classed it
with repetition. Before the docs are published, an `oracle-reviewer` gate per
credited entry checks the wording.
