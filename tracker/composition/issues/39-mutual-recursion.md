# Mutual recursion

Type: research
Status: open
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

Pending. The survey returns titles, authors, years, where each work can be obtained and under what terms; it admits
nothing.
