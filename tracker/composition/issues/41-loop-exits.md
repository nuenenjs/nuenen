# Loop exits

Type: research
Status: claimed
Blocked by: 36

## Question

The lint spec bans `break` in a loop ([ticket 12, "The structured-programming lint subset"](12-the-structured-programming-lint-subset.md),
resolved), and the verifier's subset admits neither a loop `break` nor a `return` before the end. Which sources
outside the store argue for or against loop exits, or report how programmers fare with and without them, and should
any be admitted to the store? With the sources and the lint run's counts in hand: do the two restrictions stay, and
if one is relaxed, in what form and with what proof rule?

Opened by Claude on 2026-11-28 while resolving
[ticket 36, "Real code bases for the lint run"](36-real-code-bases-for-the-lint-run.md). Lars, 2026-11-28, asked
"T36R5: Should we reopen the rule and/or curate additional sources to the oracle store?" and answered "T36R5: OK" to
the recommendation: keep the ban for now, and open this ticket with a survey by the `oracle-curator` of candidate
works, metadata only, with each admission waiting for his yes.

## What is known

- The store is thin on loop exits. Gries answers one example problem that others cite in favour of loop exits with a
  guarded loop (§15.2, stated); Morgan gives a loop with an exit statement a meaning and a route of development
  (Ch.13 §13.4, stated) without arguing for exits; _Notes on Structured Programming_ grants no exit (per the oracle,
  ticket 36, The oracle round; each gate passed).
- The lint run of ticket 36 counts loop exits in two outside projects and judges, for a sample, how each rewrite
  reads. Those counts do not exist yet.
- In ticket 35's set of 20 real functions, a `return` before the end is among the refusals of 10 (its code R1, by
  Claude's reading of its table); a port removes each. A relaxed rule would raise the share that passes unmodified
  and so move that ticket's enforced baseline (Claude's inference).
- The two restrictions are one question for both packages: a loop exit and an early `return` both end a loop or a
  body at more than one point (Claude's inference).
- Candidate works, named by Claude from memory as places to look, with nothing claimed about their content: Knuth's
  1974 paper on structured programming with `go to` statements; Zahn's 1974 note on a control statement for top-down
  programming; Kosaraju's 1974 paper on the analysis of structured programs; Soloway, Bonar and Ehrlich's 1983 study
  of looping constructs; Roberts's 1995 paper on loop exits and structured programming; Dijkstra's 1968 letter on the
  `go to` statement, which predates the manuscripts the store holds.
- The array form does not bear on the decision (Claude's inference).

## The curator's survey

Run on 2026-11-28 by the `oracle-curator`. It admitted nothing, downloaded nothing and opened no landing page: every
row comes from search-result summaries or library records, so each is a lead to verify, not a finding. Licence and
access terms are all "not verified". None of the works is in the store. Kinds: A is an argument for or against exits,
P a proof rule for an exit, E an empirical study.

| Rank | Work                                                                                                                                    | Kind, per the summaries                                            | Where a copy is listed                             | Length       |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------- | ------------ |
| 1    | Eric S. Roberts, "Loop exits and structured programming: reopening the debate", SIGCSE 1995                                             | A; internal loop exits and an embedded `return` (from an abstract) | ACM; a text copy on a university page              | 5 pages      |
| 2    | Elliot Soloway, Jeffrey Bonar and Kate Ehrlich, "Cognitive Strategies and Looping Constructs: An Empirical Study", CACM 26(11), 1983    | E; compares loop forms, one with an exit                           | ACM; two course-page copies                        | 8 pages      |
| 3    | "Verifying Programs with Logic and Extended Proof Rules: Deep Embedding v.s. Shallow Embedding", arXiv 2310.17616; authors not captured | P; a rule for `break`; `return` not verified                       | arXiv                                              | Not captured |
| 4    | An LNCS chapter, DOI 10.1007/3-540-46428-X_20; authors, title and year not captured                                                     | P; `break`, `continue` and `return` as separate outcomes           | Springer, probably paid                            | Not captured |
| 5    | Donald E. Knuth, "Structured Programming with go to Statements", Computing Surveys 6(4), 1974                                           | A; a proof rule not verified                                       | ACM; a third-party copy, which is not a licence    | 41 pages     |
| 6    | Henry F. Ledgard and Michael Marcotty, "A Genealogy of Control Structures", CACM 18(11), 1975                                           | A; a survey of control structures                                  | ACM; a technical report of the same title at DTIC  | 11 pages     |
| 7    | S. Rao Kosaraju, "Analysis of structured programs", STOC 1973; Journal of Computer and System Sciences 9(3), 1974                       | Unknown; only the record was seen                                  | Elsevier                                           | 24 pages     |
| 8    | Charles T. Zahn, "A control statement for natural top-down structured programming", Programming Symposium, LNCS 19, 1974                | A; proposes a control statement                                    | Springer, probably paid                            | Not captured |
| 9    | Edsger W. Dijkstra, "Go To Statement Considered Harmful", CACM 11(3), 1968 (EWD215)                                                     | A; on jumps in general, not loop exits                             | The Dijkstra Archive (transcription and scan); CWI | 2 pages      |
| 10   | "VST-A: A Foundationally Sound Annotation Verifier", arXiv 1909.00097; authors not captured                                             | P; rules built into a tool, not stated as Hoare-style rules        | arXiv                                              | Not captured |

Not found: a second empirical study. Roberts is the only work found on an early `return` as such, and row 4 the only
one that may give it a proof rule. The URLs are in the curator's report and are looked up again at admission.

What the survey changes (Claude's inference): the three kinds are each covered by one short work or more, so the
store's gap on this rule can be closed with a few papers. Rows 3, 4 and 10 are later than, and outside, the line the
store follows, as rows 1 to 3 of ticket 39's survey are; admitting them widens the store's scope.

## What only Lars can decide

1. Which of these works to admit to the store. Recommendation (Claude's): rows 1, 2, 5 and 9, each after the curator
   has confirmed on the landing page that a lawful copy can be held, and row 4 once the curator has identified it and
   confirmed that it gives a rule for `return`. Row 3 only if row 4 cannot be held. Rows 6, 7, 8 and 10 only if the
   first five leave a gap.
   - Decided: as recommended. Lars, 2026-11-28: "T41R1: OK".
   - The curator's admission round, 2026-11-28 (`references/oracle-store.md` has the record). Admitted: row 1
     (Roberts), as a new entry from the author's own university site, and row 9 (EWD215), into the manuscript
     collection. Not acquired: rows 2 and 5, because the publisher's pages refused automated fetching and the only
     reachable copies were on third-party hosts; row 4, which the curator identified as Marieke Huisman and Bart
     Jacobs, "Java Program Verification via a Hoare Logic with Abrupt Termination", FASE 2000, LNCS 1783, whose
     abstract confirms rules for `break`, `continue` and `return`, because the full text is paid and no author or
     institutional copy was found.
2. How rows 2, 4 and 5 reach the store, if at all: Lars supplies a copy he holds lawfully, or the curator looks
   further (author pages, institutional repositories), or the ticket goes on without them.
   - Decided: Lars downloaded all three and delivered them to the intake folder. Lars, 2026-11-28: "1. Soloway: In
     intake", "2. Knuth: In intake", "3. Husman and Jacobs: Chapter PDF in intake", and on the spelling: "\"Huisman\"
     is correct, I made a typo". The curator filed each as an entry of its own. All five approved works are now in
     the store; the Huisman and Jacobs conversion is noisy where its rules use symbols.

## Next

An oracle round on the five new works (Roberts, Soloway and others, Knuth, Huisman and Jacobs, EWD215), and on Gries
§15.2 and Morgan Ch.13 again with this ticket's question, comes before any row on the rule itself. Each oracle says where it could not read a symbol; where that is
in a rule this ticket depends on, the curator proofreads the passage (Lars, 2026-11-28: "If the oracle finds garbled
symbols where they matter, the curator should proofread them"). The curator kept no PDF of the three delivered works,
so a proofread of one of them needs the file delivered to the intake folder again. The lint run's counts (ticket 36) are the other input.
