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

## Next

An oracle round on the four new entries, and on the Huisman and Jacobs entry admitted for ticket 41, with this
ticket's question, comes before any row on the subset itself. Where an oracle cannot read a rule this ticket depends
on, the curator proofreads that passage against the kept PDF.
