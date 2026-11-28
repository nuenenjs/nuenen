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
