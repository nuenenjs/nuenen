# Mutual recursion

Type: research
Status: resolved
Blocked by: 34

## Decision brief

Written 2026-11-28 by Claude from this ticket's own body; last revised 2026-11-28. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### 2. What is already settled

1. Which works to admit: rows 1, 2, 3 and 8 of the survey, all now in the store. Lars, 2026-11-28: "T39R1: OK".
2. A proof rule for a cycle of procedures exists in the store. Partial correctness: von Oheimb 1999, §3.3 and §3.4,
   and Nipkow 2002, §5.1. Total correctness: Nipkow 2002, §5.2 only.
3. Nipkow's total-correctness rule is proved sound and machine-checked, for procedures without parameters.
4. Von Oheimb's call rule states that a call leaves the caller's locals as they were, apart from the variable that
   receives the result.
5. Ticket 34, "The recursion rule's unsourced half", ships direct recursion only (Lars, 2026-11-28, "1-2: OK").

### 4. What the decision turns on

No source proves sound a total-correctness rule for procedures that have both value parameters and locals, which is
what this project's functions are. The two halves have a source each, and joining them is this project's own step.

| What the subset needs                            | Nipkow 2002                  | Von Oheimb 1999               |
| ------------------------------------------------ | ---------------------------- | ----------------------------- |
| A rule for a call cycle                          | Yes (§5.1, §5.2)             | Yes (§3.3, §3.4)              |
| Termination across the cycle                     | One order over (name, state) | Not covered                   |
| Value parameters and locals                      | Not covered                  | One parameter, locals (§3.3)  |
| Soundness proved                                 | Machine-checked, both rules  | Machine-checked, partial only |
| A call changes nothing of the caller but one var | Not covered (abstract state) | Stated in the rule (§3.3)     |

A second point, Claude's inference: the system of Apt's that America and de Boer examine is unsound because one of
its rules can quantify away the termination counter that its recursion rule needs fixed. In this project the variant is an expression over parameters that are never assigned, and
`check` generates fixed obligations with no rule that could rebind it, so that failure has no route in. The rows
below do not depend on this.

### 5. What each source gives

| Entry                       | Position on mutual recursion                                                   | Gated         |
| --------------------------- | ------------------------------------------------------------------------------ | ------------- |
| Nipkow 2002                 | Rules for a cycle, partial and total; parameterless; machine-checked           | Pass, round 2 |
| Von Oheimb 1999             | Two rules for a cycle, partial only; a value parameter and locals              | Pass, round 2 |
| America and de Boer 1990    | No rule for a cycle; one procedure; shows an earlier proof system unsound      | Pass, round 2 |
| Hoare 1971                  | No rule for a cycle; one self-recursive procedure, partial; rule of adaptation | Pass, round 2 |
| Huisman and Jacobs 2000     | No rule for calls at all                                                       | Pass, round 2 |
| The 14 entries of ticket 34 | No rule for mutual recursion (ticket 34)                                       | Ticket 34     |

The prior-art table of ticket 34 (Dafny, Lean, Why3, SPARK, ACSL) is from documentation outside the store and is not
gated.

### 6. What only Lars can decide

2. When mutual recursion enters. (a) It stays refused in the first version, as ticket 34 decided, and this ticket
   records the rule it will follow. (b) It enters the first version. Recommend (a): no fixture or real function named
   in ticket 35, "Real-world programs for the verifier", or ticket 36, "Real code bases for the lint run", is recorded
   as needing a call cycle, and the rule adds to what the first version admits without changing anything it already
   accepts (Claude's inference), so it can follow without a breaking change. Both array forms: no effect.
   - Decided: (a). Call cycles stay refused in the first version. Lars, 2026-11-28, on that recommendation:
     "T39R2: OK".
3. The shape it takes when it enters. Decided: equal-length tuples, as recommended. Lars, 2026-11-28, on that
   recommendation over lengths that may differ (Dafny's reading) and a separate rank declaration: "T39R3: OK".
   Recommend: every function in a call cycle carries a `variant` of the same
   length, compared lexicographically; at a call to any function in the cycle, the callee's variant at the arguments
   must be below the caller's variant on entry. A function's rank in the cycle, where one is needed, is written by
   the author as a constant component of the tuple, so no new call or keyword is added.

   This shape is a narrowing chosen by this project, not a rule any source states. It narrows two general
   statements. Nipkow §5.2 admits any well-founded order over (name, state) pairs. _Predicate Calculus and Program
   Semantics_ Ch.9 states its loop theorem for a variant over any well-founded set, and builds lexicographic order on
   tuples of one fixed length as one such set (per the oracle; gated in ticket 29, "The variant call for a
   lexicographic variant"). The narrowing has three parts, each inherited or added here; a fourth bullet says what the first part excludes:
   - Natural-number components: inherited from ticket 29 and ticket 34, "The recursion rule's unsourced half",
     both confirmed by Lars. Natural numbers are one instance of Ch.9's well-founded set.
   - A tuple of fixed length, compared lexicographically: Ch.9's construction, applied here to calls (applying it
     to calls is Claude's inference; Ch.9 gives it as a fact about well-founded sets in general, inside its
     chapter on loops, and says nothing about calls).
   - What natural numbers exclude: _Programming from Specifications_ states its loop and recursion rules for an
     integer variant, and widens them in Ch.15 to the structural order on a recursive data type (per the oracle;
     Morgan on variants, below). The first version has no recursive data types, so that order has nothing to range
     over yet (Claude's inference).
   - The same length across a cycle, with the name written as a number: added by this row, so that `check` has one
     fixed comparison per call (Claude's reason).

   Nipkow explains its rule by treating the name as the value of one more program variable (§5.2; The round for
   row 3); that writing the rank as a tuple component is the same move is Claude's inference. Knuth 1974, Roberts
   1995 and Soloway, Bonar and Ehrlich 1983 say nothing on the question.

   Prior art, not gated. Verus requires the same number of elements in the measures of any two mutually recursive
   functions (its reference, "The decreases-measure", read 2026-11-28). Dafny does not: its manual says a "top"
   element, above every value, follows the user's list, from which a shorter list reads as padded with top (the
   padding reading is inferred; the manual gives no rule for two lists of different lengths). Lean, Why3, SPARK and
   ACSL require one type or one shared order across the group (ticket 34, Prior art; not read for length). Both
   Dafny and Verus admit components that are not numbers (sets, sequences, datatypes), which this narrowing
   excludes.

   The alternatives: a separate rank declaration per function, which adds public vocabulary for the same order;
   or Dafny's padding, which lets lengths differ at the price of a comparison rule the code does not show. Both array forms: no effect while array parameters are read-only; if
   ticket 38, "Mutable array parameters", admits in-place stores, the clause about what a call changes needs
   restating for both.

4. The two labels of ticket 34. Decided: narrow both. Lars, 2026-11-28, on that recommendation: "T39R4: OK".
   Recommend narrowing them in the docs. The soundness argument: "termination order
   after Nipkow 2002, §5.2, which proves it sound for parameterless procedures; parameters and locals after von
   Oheimb 1999, §3.3, proved sound there for partial correctness; joining the two is this project's own". The clause
   that a call changes nothing but its result: credited to von Oheimb 1999, §3.3, with the note that this project
   has no globals a callee can write. The alternative is to leave both as "this project's own", which undersells the
   sources. Both works then get a line in the package's `ATTRIBUTION.md`.

Round table: rows 2 and 4 are round 1. Row 3 matters whichever way row 2 goes, since (a) records the shape and (b)
ships it, so it is round 1 too.

### 7. What belongs to other tickets

- In-place stores into array parameters: [ticket 38, "Mutable array parameters"](38-mutable-array-parameters.md).
- A cycle across modules: ticket 30, "Calls across modules and the callee's standing".

## Errata

Repairs after the gates of 2026-11-28, each made in the brief and the body alike where both carried the claim.

- "America and de Boer's unsound system" and "shows an earlier total rule unsound" (brief, sections 4 and 5), and
  "makes a recursion rule unsound" (body): the unsound thing is Apt's proof system as a whole, through two rules
  interacting, not a rule of America and de Boer's and not one rule alone.
- "no variables at all" (brief, section 4): Nipkow's state is abstract; what it lacks is parameters and locals.
- "This is Nipkow §5.2's order" (brief, row 3): Nipkow admits any well-founded order; equal-length lexicographic
  tuples are this project's restriction.
- "orders the names first and the variables after" (body): reversed. The example compares the variables first.
- "There is no modifies clause" under a "stated" mark, cited to §2 and §3.3 (body): it is an observed absence, and
  the auxiliary-variable example is §3.1.
- "termination is set aside, and no soundness proof is given ... (pp.104, 109, stated)" (body, Hoare 1971): the
  first rests on p.102, and the second is an observed absence.
- "without giving one (§3.1, stated)" and "Of methods it says only ... (§4.2, stated)" (body, Huisman and Jacobs):
  the absence and the "only" are the oracle's observations, not the source's statements.
- The round for row 3, Nipkow (gate of 2026-11-28, round 3): "does not derive ... does not claim" and "No guidance
  is given" stood under a "Stated" mark and are observed absences; "Not covered: tuples of natural numbers, measures
  into the natural numbers" is narrowed to the form of the rule, since the examples use such orders; and "which is
  the same move" (brief, row 3) is marked as Claude's inference.
- "It also matches Dafny, Why3, SPARK and ACSL" (brief, row 3): wrong for Dafny on equal length, which its manual
  does not require; Verus does. The row now lists what each tool was read for. The same row's "this project's own
  restriction" is restated as a narrowing in three parts, after Lars asked on 2026-11-28 what backs it.
- "Ch.9 states it for loops" (brief, row 3; gate of 2026-11-28 against _Predicate Calculus and Program
  Semantics_): the tuple order is given for well-founded sets in general, inside the chapter on loops.
- The Ch.5 footnote on wider variants (body, Morgan on variants; gate of 2026-11-28): was cited to §5.4 with the
  loop law; it is in §5.3.
- The round for row 3, Soloway, Bonar and Ehrlich (gate of 2026-11-28): "every program in the study has one loop
  and no subprograms" is narrowed to the one task the study set and the programs the paper prints, and marked as the
  oracle's observation.

## Question

[Ticket 34, "The recursion rule's unsourced half"](34-the-recursion-rules-unsourced-half.md) ships direct recursion
only: a call cycle through two or more functions is refused. Which sources give a proof rule for mutually recursive
procedures, or prove the recursive rule with a variant sound, and should any be admitted to the store? With a source
in hand: does the subset admit mutual recursion, and in what form?

Opened by Claude on 2026-11-28 while resolving ticket 34. Lars, 2026-11-28, asked "Should the oracle look for sources
with a position on mutual recursion to curate?" and answered "1-2: OK" to the recommendation: this ticket, plus a
survey by the `oracle-curator` of candidate works, metadata only, with each admission waiting for his yes.

## What is known

- All 14 store entries were asked for ticket 34; none gives a rule for mutual recursion (per the oracle, ticket 34).
- Two parts of ticket 34's rule are this project's own: the soundness argument for calls and the clause that a call
  changes nothing but its result. A source for either would change those labels.
- Prior art (ticket 34, Prior art): Dafny, Lean, Why3, SPARK and ACSL support mutual recursion with a variant per
  function compared in one order.
- Mutual recursion is additive to ticket 34: it only admits programs that the first version refuses (Claude's
  inference).
- Candidate works, named by Claude from memory as places to look, with nothing claimed about their content: Hoare's
  1971 paper on procedures and parameters (which ticket 34 once waited for); Apt's 1981 survey of Hoare logic; de
  Bakker's 1980 book on program correctness; Nipkow's 2002 paper on Hoare logics for recursive procedures; Back and
  von Wright's book on the refinement calculus.

## The curator's survey

Run on 2026-11-28 by the `oracle-curator`. It admitted nothing and opened no page in full: every judgment comes from
search-result summaries of abstracts, author pages and library records, so each row is a lead to verify, not a
finding. Licence and access terms were checked on no landing page and are all "not verified". (1) is a proof rule for
mutually recursive procedures; (2) is a soundness argument for a total-correctness recursion rule with a variant.

| Rank | Work                                                                                                                     | Covers, per the summaries                                                                           | Where a copy is listed                                    | Length           |
| ---- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ---------------- |
| 1    | Tobias Nipkow, "Hoare Logics for Recursive Procedures and Unbounded Nondeterminism", CSL 2002, LNCS 2471                 | (1) and (2); proofs machine-checked in Isabelle/HOL                                                 | Author's page; Archive of Formal Proofs for the theories  | About 17 pages   |
| 2    | David von Oheimb, "Hoare Logic for Mutual Recursion and Local Variables", FSTTCS 1999, LNCS 1738                         | (1), with value parameters and local variables; (2) not verified                                    | Author-hosted copy                                        | About 13 pages   |
| 3    | Pierre America and Frank de Boer, "Proving total correctness of recursive procedures", Information and Computation, 1990 | (2); (1) not verified                                                                               | CWI repository, and an earlier CWI report                 | About 34 pages   |
| 4    | Krzysztof R. Apt, "Ten Years of Hoare's Logic: A Survey, Part I", ACM TOPLAS, 1981                                       | Probably both; a section on recursive procedures. A summary of row 3 calls one of its rules unsound | CWI repository copy, not tied to the title                | 53 pages         |
| 5    | Thomas Kleymann, "Hoare Logic and Auxiliary Variables", Formal Aspects of Computing, 1999, and the 1998 Edinburgh thesis | Probably (2), for parameterless procedures, machine-checked; mutual recursion not verified          | Edinburgh LFCS report page                                | Thesis 252 pages |
| 6    | Norbert Schirmer, PhD thesis on Simpl, c. 2006, and the Archive of Formal Proofs entry "Simpl"                           | Probably both; details not verified                                                                 | University page; Archive of Formal Proofs                 | Book length      |
| 7    | Ralph-Johan Back and Joakim von Wright, _Refinement Calculus: A Systematic Introduction_, Springer, 1998                 | Neither confirmed; has a part on recursion and iteration                                            | Publisher (paid); a draft whose posting terms are unknown | 520 pages        |
| 8    | C. A. R. Hoare, "Procedures and Parameters: An Axiomatic Approach", 1971                                                 | Unknown                                                                                             | A publication page exists; copy not verified              | Short            |
| 9    | J. W. de Bakker, _Mathematical Theory of Program Correctness_, 1980                                                      | Unknown                                                                                             | None found; commercial                                    | Long             |

The author's first name in row 5 is as Claude knows it; the curator's search results spelled it differently. The URLs
are in the curator's report and are looked up again at admission.

What the survey changes (Claude's inference): rows 1 to 3 are short papers that between them appear to cover both
gaps, and rows 1 and 2 are the closest to this project's subset, which has value parameters and locals. They are
later than, and outside, the line of Dijkstra, Hoare, Gries and Morgan that the store follows, so admitting them
widens the store's scope; that is Lars's call per work.

## What only Lars can decide

1. Which of these works to admit to the store. Recommendation (Claude's): rows 1, 2 and 3, each after the curator has
   confirmed on the landing page that a lawful copy can be held; row 8 as well if a lawful copy is found, since it is
   the one work in the store's own line. Rows 4 to 7 and 9 only if the first three leave a gap.
   - Decided: rows 1, 2, 3 and 8, each only after a lawful copy is confirmed. Lars, 2026-11-28: "T39R1: OK".
   - The curator's admission round, 2026-11-28 (`references/oracle-store.md` has the record). Admitted, each as an
     entry of its own with its PDF kept: rows 1, 2 and 3. Row 2's basis is the file's place in the author's research
     group's paper directory, with no licence statement seen, and its conversion is noisy where the rules are. Not
     acquired: row 8; the publisher offers a paid preview only (DOI 10.1007/BFb0059696) and no author or
     institutional copy was found.

   - Row 8 followed the same day: Lars downloaded it and delivered it to the intake folder ("Procedures and
     Parameters PDF placed in intake"), and the curator filed it with its PDF. It is a scan; its rules are garbled in
     the text layer. All four approved works are now in the store.

## What the four new entries say

Asked on 2026-11-28, one `oracle` call per entry, each of which read its entry in full. "Stated" and "inferred" are
the oracle's marks; "Claude's inference" is this ticket's.

### A rule for a cycle of procedures

- Von Oheimb 1999 gives two, both for partial correctness only (stated). The nested rule (§3.3) proves one
  procedure's body with that procedure's own call specification assumed, so a cycle is handled by nesting and bodies
  are proved more than once. The simultaneous rule (§3.4) picks a set of procedures containing the one called,
  assumes the call specification of every member, and proves all their bodies together. The nested rule follows from
  the simultaneous one (stated); that a one-member set gives plain self-recursion is the oracle's inference.
- Nipkow 2002, §5.1, gives the simultaneous rule for partial correctness over all procedures at once, and says any
  subset would do (stated). §5.2 gives one for total correctness, which the source calls new (stated): see below.
- America and de Boer 1990 gives none: its syntax allows several procedures, but the paper treats one parameterless
  procedure and calls the extension routine but laborious (§2.1, stated).
- Hoare 1971 gives none: its recursion rule is for one procedure that calls itself, partial correctness (p.109,
  stated; that all its rules are partial-correctness rules is the oracle's inference from p.102).

### Termination and soundness

- Nipkow 2002, §5.2 (stated): termination rests on one well-founded relation over pairs of a procedure name and a
  state, shared by the whole system of procedures. While a body is proved from a fixed entry state, a call may use
  the callee's specification only when the pair of the callee's name and the state at the call lies below the pair of
  the body's own name and its entry state. For one procedure (§4.2) the relation compares states. The source's
  example compares the numeric variables first and lets the procedure names decide only when those are equal (§5.2). Soundness is proved against a big-step operational
  semantics and machine-checked in Isabelle/HOL (stated).
- America and de Boer 1990 (stated): for one procedure, the measure is a natural-number counter that bounds how
  deeply calls can nest; the body is proved at the counter's successor with the call assumed at the counter (§3).
  The system it examines, Apt's of 1981 built on Sokolowski's recursion rule, is unsound: it derives termination for
  a procedure that never terminates, because one rule may quantify the counter away while the recursion rule needs
  it fixed (§1, §3). The repair makes the counter a separate kind of variable that programs cannot mention and those
  rules cannot touch (§4). The repaired system is proved sound by hand against a denotational semantics, and
  complete (§4, §5).
- Von Oheimb 1999: no termination argument. A call-depth counter appears only inside the soundness proof for partial
  correctness, which is machine-checked in Isabelle/HOL (§4, stated).
- Hoare 1971: the meaning it gives its notation assumes the program terminates (p.102, stated), so termination is
  set aside. The rules are motivated informally (p.109, stated) and explicitly not claimed complete (p.104, stated).
  That the paper gives no soundness proof is an absence the oracle observed in a full read, not something it states.

### What a call changes

- Von Oheimb 1999 (stated, §2, §3.3): the state is a store of globals and a store of locals. A call that assigns its
  result starts the callee with a fresh local store holding the one value parameter, and afterwards restores the
  caller's locals and assigns the callee's result variable. Globals are neither saved nor restored. The source
  shows a specification that keeps a variable's value across a call by naming it with an auxiliary variable (§3.1,
  stated). That the paper has no modifies clause is an absence the oracle observed, and that the auxiliary variable
  is the only route for a fact about a global is the oracle's inference. After the proofreading the rule for this call reads
  cleanly, and the rule itself states that the caller's locals other than the assigned variable hold their values
  from before the call, that the assigned variable holds the callee's result, and that the argument is evaluated in
  the caller's state before its locals are set aside (§3.3, stated). The rule's premise is about the call of the
  named procedure, not about its body. The simultaneous rule asks nothing of the chosen set beyond containing the
  procedure called (§3.4, stated). The consequence rule lets the auxiliary value, and the premise specification
  itself, be chosen anew per initial state, with no syntactic side condition (§3.2, stated).
- America and de Boer 1990 (stated, p.138): an invariance rule adds a conjunct to both sides of a proved call
  specification when the conjunct mentions none of the body's variables. No parameters and no locals.
- Hoare 1971 (stated, pp.105 to 110): every non-local of the body is a parameter, split into those the body may
  change and those it may not. The actual variables for the changed ones must be pairwise distinct and must not
  occur in the actual expressions. A rule of adaptation gives the precondition under which a call with a proved
  specification reaches another postcondition. After the proofreading it reads cleanly (p.110, stated): from a
  proved specification with precondition P and postcondition R for a call, and any wanted postcondition S, the
  precondition is P together with "for every value of the changed actuals, R implies S", under an existential
  over the variables of P and R that occur in neither the actuals nor S. The source gives as its motive that the
  recursion rule alone gives no ground for believing the caller's locals outside the changed list survive a
  recursive call (p.110, stated). That a conjunct of S not mentioning the changed actuals passes across the call
  is the oracle's inference from the formula's shape; the source does not say it in words.
- Nipkow 2002: not covered; its procedures have no parameters and its state is abstract (stated).

### What this changes for ticket 34's two labels (Claude's inference)

- The soundness argument for calls. No one source proves sound a total-correctness rule for procedures with value
  parameters and locals: Nipkow's rule is total but parameterless, von Oheimb's has a parameter and locals but is
  partial. The label can narrow from "this project's own" to "Nipkow 2002, §5.2 for the termination order, von
  Oheimb 1999 for parameters and locals; combining the two is this project's own".
- The clause that a call changes nothing but its result. Von Oheimb's assigning call is the same shape for locals:
  the caller's locals come back and one variable receives the result. This project's subset has no globals the
  callee can write, so the clause follows von Oheimb 1999, §3.3, which states it in the rule itself.
- America and de Boer is a warning with a source: a proof system in which another rule can quantify away the
  counter its recursion rule relies on is unsound as a whole. ("Variant" is this ticket's word for that counter.) Ticket 34's rule should be checked against that failure.

### Legibility

Nipkow: every rule relied on was readable. America and de Boer: the rules relied on were readable; many other
displays are not. Von Oheimb and Hoare 1971: the rules this ticket leans on were garbled, so the curator proofread
those passages against the kept PDFs on 2026-11-28 (Lars, 2026-11-28: "If the oracle finds garbled symbols where
they matter, the curator should proofread them") and left no symbol marked unreadable. Both entries were asked
again and now read those rules with confidence. One correction came out of it: the oracle had said von Oheimb's
call rule requires the body's precondition; it requires the precondition of the call of the named procedure.
Still unproofread and damaged: von Oheimb's nested rule, its structural rules and its soundness definitions; Hoare
1971's declaration rule and the appendix's definitions of its list symbols.

### Huisman and Jacobs 2000

Asked the same questions on 2026-11-28; the oracle read the entry in full. It has no rule for procedure or method
calls, recursion or mutual recursion, and nothing on what a call leaves unchanged: its logic covers sequential code
without objects (§1, stated), and it says recursive programs need a dedicated logic (§3.1, stated); that it then gives
no recursion rule is an absence the oracle observed. Of methods it says that a body is wrapped so that a return
becomes normal termination (§4.2, stated); that this return mechanism is all it says of methods is the oracle's
observation. Its variants
are for loops (§3, §6.2). It adds nothing to this ticket; it stays a source for ticket 41, "Loop exits".

## The round for row 3 (2026-11-28)

Lars, 2026-11-28, on row 3: "Should we run additional oracle asks to inform this decision?" Two gaps were open: three
entries admitted for ticket 41, "Loop exits", had never been asked about mutual recursion, and Nipkow had not been
asked how the order over a cycle is chosen and written. Four `oracle` calls, each on a full read.

- **Nipkow 2002, follow-up on §5.2.**
  - Stated: the source explains the rule by asking the reader to imagine all the bodies merged into one procedure,
    with a new program variable recording which procedure is being called; the name half of each (name, state) pair
    stands in for that variable. It offers this as a way to understand the rule.
  - Absences the oracle observed: the source does not derive the rule from the single-procedure rule applied to the
    merged procedure, and does not claim the two are equivalent.
  - Stated: the rules admit any well-founded relation. A lexicographic order appears only in the example, whose
    order the source presents as one choice among several. §6 names two most general orders that are enough for
    completeness, for one procedure.
  - Absence the oracle observed: no practical guidance on choosing an order, on when the name half is needed, or on
    when comparing states alone is enough.
  - Stated, §4.2, for one procedure: an earlier formulation maps states into another type that carries a
    well-founded order, and the source calls that equivalent to its own relation over states.
  - Not covered as a form of the rule: tuples of natural numbers or measures into the natural numbers, although
    the examples of §4.4 and §5.2 use orders of that kind. Not covered at all: a measure per procedure compared in
    one shared order.
  - The oracle's inferences: the example needs the name half only for the one call that leaves the counters
    unchanged, so a cycle in which every call lowers the state would need no name half; and a measure per procedure
    into one well-founded order can be written as a relation over pairs, so the pair form covers that style.
  - One correction on the way: the oracle first reported the example's order as names first, then reopened the
    passage and withdrew that. The counters are compared first and the names decide only when they are equal, as the
    gate of this ticket had found.
- **Knuth 1974.** No rule and no termination argument for procedures that call each other, and no termination measure
  of any kind. Stated, §2: a procedure whose last action is a call can jump to the callee instead, and any jump can
  be replaced by procedures that each call another as their last step; that this second construction amounts to a
  cycle of procedures is the oracle's inference, and the paper does not reason about it as recursion. On recursion
  against iteration the paper does take a position (the recursive program as the clear starting point, the iterative
  one reached by documented transformations, §2), which bears on no row here.
- **Roberts 1995.** Not covered: no recursion in any form, no termination measure, no formal reasoning.
- **Soloway, Bonar and Ehrlich 1983.** Not covered. The oracle's observation: the one task the study set, and
  every program the paper prints, has a single loop and no subprograms.

What it changes for row 3 (Claude's inference): nothing in the options, and two things in their support. The source's
own explanation treats a procedure's name as the value of one more variable, which is what writing the rank as a
component of the `variant` tuple does. And the source gives no reason to prefer a separate ranking of procedures:
it has none. Equal-length tuples of natural numbers remain a narrowing chosen by this project of a rule that admits
any well-founded order (brief, row 3, lists its three parts and where each comes from); the source says nothing on
what that narrowing costs.

## Morgan on variants (2026-11-28)

Lars, 2026-11-28, on whether natural-number components should be reopened: "Check Morgan's entry via oracle ask".
One call to _Programming from Specifications_. Read in full: Ch.5, 7, 11, 13, 14, 15, 19, 21, 23, Appendix B and the
book's index; 17 parts left unread, chosen by the book's index entries for variants, orders and recursion.

- Stated, Ch.13 §13.2 and §13.4: the variant of a recursive procedure or a recursion block is an integer expression,
  and each recursive call must find it lower and not below zero.
- Stated, Ch.13 §13.3: one recursive search takes the size of a finite set as its variant, which is still a natural
  number. Appendix B's answer to an exercise of that chapter mentions, as an aside, that variants could range over
  ordinals.
- Stated, Ch.5 §5.4: the loop law takes an integer variant; a footnote in §5.3 says more general variants range over
  well-founded sets.
- Stated, Ch.15 §15.6 and §15.7: for programs over recursive data types the variant can be a value of the type,
  compared by the order in which a part is below the whole. The book requires that order to be well-founded, lists
  that as a condition the developer meets in its law for loops over such types, and presents the integer rule as a
  special case. §15.8.1 uses it for a recursive procedure over a tree.
- Stated, Ch.15 §15.8.2: when that recursion is turned into a loop over a stack of trees, the structural order on
  the stack fails, and the book replaces it with a natural number, a count of nodes, remarking that such variants
  are harder to find.
- The oracle's observations of absence, in the parts read: no tuple or lexicographic variant; no procedures that
  call each other in a cycle; nothing on reconciling measures of different shapes; no case where an integer variant
  is impossible; no claim that a wider measure can always be replaced by a natural number.
- Inferred (oracle): the wider order is applied to recursion only in the one worked example, and a node count would
  have served there too.

From this Claude infers: the one wider order this source uses needs recursive data types, which the verifiable
subset does not have, and the source's own worked difficulty ends with a natural number. Natural-number components
therefore cost nothing this source shows for the first version. The question returns with recursive data types.

## Answer

Confirmed by Lars, 2026-11-28, row by row: "T39R1: OK", "T39R2: OK", "T39R3: OK", "T39R4: OK".

- Call cycles stay refused in the first version. Ticket 34, "The recursion rule's unsourced half", ships direct
  recursion only, and a function that calls itself through another is refused with a reason.
- When call cycles are admitted, every function in a cycle carries a `variant` of the same length, compared
  lexicographically; at a call to a function in the cycle, the callee's variant at the arguments must be below the
  caller's variant on entry. A rank among the functions, where one is needed, is a constant component. Components are
  natural numbers. This is a narrowing chosen by this project of Nipkow 2002, §5.2, which admits any well-founded
  order over name and state pairs (brief, row 3). Lengths that may differ, and a separate rank declaration, were
  the alternatives. The question of components that are not numbers returns with recursive data types.
- The docs narrow ticket 34's two labels. The soundness argument reads: termination order after Nipkow 2002, §5.2,
  which proves it sound for parameterless procedures; parameters and locals after von Oheimb 1999, §3.3, proved
  sound there for partial correctness; joining the two is this project's own. The clause that a call changes nothing
  but its result is credited to von Oheimb 1999, §3.3, with the note that this project has no globals a callee can
  write. Both works get a line in the package's `ATTRIBUTION.md` in the change that first ships the rule, after an
  `oracle-reviewer` gate on the wording.
- If ticket 38, "Mutable array parameters", admits in-place stores, the call-effect clause is restated for both
  array forms, and the credit to von Oheimb then covers only the part without arrays.

Not gated: the Verus and Dafny prior art in row 3, read once by a subagent from the tools' manuals.
