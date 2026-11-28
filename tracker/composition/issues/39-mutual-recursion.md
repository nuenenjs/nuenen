# Mutual recursion

Type: research
Status: claimed
Blocked by: 34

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
  example orders the names first and the variables after (§5.2). Soundness is proved against a big-step operational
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
- Hoare 1971: termination is set aside, and no soundness proof is given; the rules are motivated informally and
  explicitly not claimed complete (pp.104, 109, stated).

### What a call changes

- Von Oheimb 1999 (stated, §2, §3.3): the state is a store of globals and a store of locals. A call that assigns its
  result starts the callee with a fresh local store holding the one value parameter, and afterwards restores the
  caller's locals and assigns the callee's result variable. Globals are neither saved nor restored. There is no
  modifies clause: a fact about a global survives a call only if the callee's specification carries it, through an
  auxiliary variable (the "only" is the oracle's inference). After the proofreading the rule for this call reads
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
- America and de Boer is a warning with a source: a variant that the proof rules themselves can quantify away makes
  a recursion rule unsound. Ticket 34's rule should be checked against that failure.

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
without objects (§1, stated), and it says recursion needs a dedicated logic without giving one (§3.1, stated). Of
methods it says only that a body is wrapped so that a return becomes normal termination (§4.2, stated). Its variants
are for loops (§3, §6.2). It adds nothing to this ticket; it stays a source for ticket 41, "Loop exits".

## Next

The brief, the rows on the subset itself, and one `oracle-reviewer` gate per entry.
