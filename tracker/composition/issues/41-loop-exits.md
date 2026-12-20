# Loop exits

Type: research
Status: resolved
Blocked by: 36

## Decision brief

Written 2026-11-29 by Claude from this ticket's own body; last revised 2026-11-29. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. The five works Lars approved are in the store: Roberts (1995), Soloway, Bonar and Ehrlich (1983), Knuth (1974),
   Huisman and Jacobs (2000) and EWD215: A case against the GO TO statement, 1968. Lars, 2026-11-28: "T41R1: OK", and the three intake deliveries quoted
   under What only Lars can decide.
2. Until this ticket rules, the lint ban on a loop `break` stays (Lars, 2026-11-28: "T36R5: OK"), and the verifier's
   subset refuses a loop `break` and a `return` before the end (the spec, `lower`'s subset).
3. The two restrictions are not the same rule today. The lint subset bans a `break` out of a loop and a `return`
   inside a loop, with one `return` at the end as an opt-in rule (the structure-lint spec); the verifier refuses every
   `return` before the end, inside an `if` too (the composition spec).

4. Each form has a rule in this repository's notation that needs no source's wording (The forms and their rules): a
   `return` outside loops takes a second postcondition; one exit from a loop adds one exit pass to the invariant
   rule, with the invariant needed only at the head; any number of exits needs one postcondition per exit target.
5. The array form does not bear on the decision: no option changes for `BigInt64Array` or `bigint[]` (Claude's
   inference, stated in What is known).

### What the decision turns on

The store's sources split on loop exits; only Roberts's general `return` rule reaches a guard `return`, and none
names one (Claude's tally of the body's blocks;
each absence holds for the parts each oracle read):

| Form                      | For it                                                                                                                                                       | Against it                                                                                                                                     | Reaches in ticket 35   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1. `return` outside loops | Huisman and Jacobs give a `return` without a value a rule (none printed for a value); every tool surveyed but Why3 admits it                                 | no source argues against it                                                                                                                    | R1 lifted from 8 of 10 |
| 2. one exit from a loop   | Soloway and Roberts (students), Knuth (mid-test loop and its rule), Morgan (the `break` case's meaning, no stance)                                           | Gries (§15.2, grants no exit)                                                                                                                  | rows 17 and 19         |
| 3. any exits              | Knuth (several named events per construct; jumps across levels for errors), Hoare's label assertions as Knuth reports them, Huisman and Jacobs, ACSL and JML | none of the student evidence (Soloway's test, the studies Roberts reports) concerns several exits from one loop (by absence, both papers read) | nothing more           |

### What each source gives

| Source                                                | Position                                                                                                                                                                                                                                                                              | Gate      |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Roberts (1995)                                        | teach a mid-body `break` and a `return` wherever the result becomes known, search in a loop being the model case, on reported student evidence (stated, §3, §4); one exit per loop is the oracle's reading; no proof rule (by absence, whole paper read)                              | pass      |
| Soloway, Bonar and Ehrlich (1983)                     | one guarded mid-body exit gave more correct programs, 52% against 33% overall, p < 0.001, not significant for first-course students (stated, §5); one small program, students only, writing only (stated, §6); no proof and no `return` (by absence, whole paper read)                | pass      |
| Knuth (1974)                                          | wants the mid-test loop (Dahl's) and Zahn's events, and gives Dahl's loop a rule (stated, part 1); argues for several named events per construct (stated, part 1); early `return` not discussed as such (by absence, whole paper read)                                                | pass      |
| Huisman and Jacobs (2000)                             | rules for a `return` without a value and for a loop left by `break`, one judgement per outcome; full loop rules for `break` only (stated, §5, §6); no wp form and no rule for a value `return` or a `return` out of a loop (by absence, whole paper read)                             | pass      |
| Morgan (1994)                                         | one exit defined by an equality with a recursion block (stated, Ch.13 §13.4); no stance and no early `return` (by absence, the parts read: Ch.13, Ch.23 and the index)                                                                                                                | pass      |
| Gries (1981)                                          | answers the standard case with guarded commands (stated, §15.2); grants no exit and gives no rule (by absence, the parts read)                                                                                                                                                        | pass      |
| EWD215: A case against the GO TO statement, 1968      | silent on both (by absence, read in full); gives a test; the oracle reads a fixed-landing exit as closer to the accepted clauses than to a free jump, against a second way out of a construct, and the manuscript as neither forbidding nor licensing either (the oracle's inference) | pass      |
| Prior art: Dafny, Why3, SPARK, ACSL, JML, LemmaScript | all admit a loop `break`, and all but Why3 a `return` (Why3 by an exception, inferred); none of Dafny, SPARK, ACSL and JML needs the invariant at an exit (stated)                                                                                                                    | not gated |

### What only Lars can decide

1. **Rule now, or wait for the lint run's counts.** The ticket asks for a ruling with the counts in hand; ticket 36
   chose the code bases, but the run waits for the lint package. (a) Rule now on the sources and ticket 35's
   functions, and have ticket 36's run count the admitted and the refused forms apart, so the ruling can be reopened
   on its numbers. (b) Wait for the counts. Recommendation: (a); the counts say how often code meets a refusal, not
   whether a rule is sound, and ticket 35 already measures the verifier's case.
   - Ruling: (a). Lars, 2026-11-29: "T41R1: OK".
2. **A `return` outside loops in the verifier.** (a) Keep refusing it; ports stay. (b) Admit it with form 1.
   Recommendation: (b): no source argues against it; Roberts's `return` rule, stated generally, reaches it; Huisman
   and Jacobs give a `return` without a value a rule; the prior art admits it (Why3 by an exception), and Lars: "When
   the oracle doesn't hold an opinion, consider prior art as inspiration"; and it lifts R1 from eight of ticket 35's
   ten.
   - Ruling: (b). Lars, 2026-11-29: "T41R2: OK".
3. **An exit from a loop in the verifier.** (a) Keep refusing it. (b) One exit per loop, form 2, as `break` or
   `return`. (c) Any exits, form 3. Recommendation: (b): the student evidence (Soloway's test, the studies Roberts
   reports) supports exits and none of it concerns several exits from one loop, Knuth gives its mid-test loop a rule and Morgan gives its `break` case a meaning (neither covers the `return`); it departs from Gries, which the lint's documentation already reports
   (ticket 36). (c) has Knuth's case for several named events, but none of the student evidence concerns it and ticket 35's
   functions do not need it.
   - Ruling: (b). Lars, 2026-11-29: "T41R3: OK".
4. **The lint.** (a) Keep its bans on a loop `break` and a `return` inside a loop. (b) Admit what row 3 admits, and
   keep the message that folds every other exit into the guard. Recommendation: (b) if row 3 is (b) or (c), so that
   the lint never flags a program the verifier proves; (a) if row 3 is (a).
   - Ruling: (b). Lars, 2026-11-29: "T41R4: OK".

Round table: rows 1, 2 and 3 have no open prerequisite (round 1); row 4 hangs on row 3 (round 2).

### What belongs to other tickets

- `continue` and labels stay banned; nothing here reopens [ticket 12, "The structured-programming lint
  subset"](12-the-structured-programming-lint-subset.md).
- The lint run itself and its counts: [ticket 36, "Real code bases for the lint run"](36-real-code-bases-for-the-lint-run.md).
- Ticket 35's baseline moves if row 2 or row 3 relaxes a refusal: [ticket 35, "Real-world programs for the
  verifier"](35-real-world-programs-for-the-verifier.md).

## Errata

- 2026-11-29, Next: "a proofread of one of them needs the file delivered to the intake folder again" was stale; the
  store record shows the PDFs were delivered again and kept in their entries. Repaired in the body; the brief never
  carried the claim.
- 2026-11-29, Oracle round, Knuth: the rule for Dahl's loop named B as the condition for staying, from a garbled
  glyph; after the proofread Knuth's B is the exit test and the staying condition is its negation, written C here.
  The logic is unchanged. Repaired in the body; the brief never carried the claim.
- 2026-11-29, Oracle round, Huisman and Jacobs: "Which premises are total and which partial is the oracle's
  moderately confident reading" is retired by the proofread, which confirms the reading. Repaired in the body.
- 2026-11-29, gate (Huisman and Jacobs): the block's lead-in kept the retired hedge; "proved sound" became soundness
  said to be easy and sketched for the partial rule; "follow the `break` pattern" became the paper's remark that the
  other kinds of abrupt exit get similar rules; the `return` rule is printed for a `return` without a value only,
  carried into form 1, both brief tables and row 2; the source row's absences now say the whole paper was read.
  Repaired in the body and the brief.
- 2026-11-29, gate (Morgan): the absences "no new predicate transformer", "without arguing for exits" and "only one
  exit" now say what was read; Ex.13.3 treats a two-exit loop as an obvious rewriting of the block, not a case left
  without meaning; the stance line had a quoted gloss close to the book's phrase, restated in new words and tied to
  the equality; Morgan matches form 2 only with C true, X empty and a `break`, carried into the turns-on table and
  row 3. Repaired in the body and the brief.
- 2026-11-29, re-gate (Huisman and Jacobs): the rules the paper does not print sat under the oracle's readings (I)
  while the brief marked them by absence; the body now marks them by absence, whole paper read. Repaired in the body.
- 2026-11-29, gate (Gries): "no slower" was a gloss on the compiler remark; the no-exit absence now exempts Ch.22's
  translation convention; the end target and the portability reason belong to the FORTRAN form; four absences now say
  the parts read; the mid-body mapping is the oracle's; the example's one-letter name is replaced. Repaired in the
  body.
- 2026-11-29, gate (Knuth): "No source argues for several exits" was wrong: Knuth argues for several named events per
  construct and for a jump across levels on an error, now in the body, the turns-on table, the source row, row 3's
  option (c) and the weigh paragraph; the label assertions are Hoare's as Knuth reports them; the structure loss
  belongs to a trivial emulation scheme, not Jacopini's construction; the quicksort saving is of the whole sort's
  time; the flag point is two points from two examples; Landin's jump is judged equal, not endorsed; form 2's match
  with Knuth adds a variant and is marked as Claude's; two absences now say what was read. Repaired in the body and
  the brief.
- 2026-11-29, gate (Roberts): his `return` rule is stated generally, with search in a loop as the model case only, so
  "none speaks to a guard `return`" and the oracle's guard-clause reading were too narrow; he reports evidence rather
  than testing, so "the empirical sources test one exit only" became "the student evidence bears on one exit only";
  "one" in the source row is the oracle's reading; rows 17 and 19 as his search case is Claude's reading; the limits'
  locators and the absence of abuse at Stanford; the sufficiency point is about language design. Repaired in the
  body, both brief tables and rows 2 and 3.
- 2026-11-29, gate (Soloway, Bonar and Ehrlich): half the second-course group drew a flowchart; the suited-strategy
  result is limited to the cells Table V supports; "in Pascal" for the common bug is the oracle's reading; the
  first-course result's reason is the paper's; three reported points are no longer filed as stated limits; the
  source row carries the study's limits. Repaired in the body and the brief.
- 2026-11-29, re-gate (Roberts): "bears on one exit only" overreached for the Sheppard citation, which concerns exits
  without counting them; it now reads "none of the student evidence concerns several exits from one loop", in the
  turns-on table, row 3 and the weigh paragraph.
- 2026-11-29, gate (EWD215): induction is one of two reasons for keeping repetition clauses, not the reason for the
  count; the coordinates come from the text's layout or the process's unfolding; the condition on further clauses is
  a requirement, not a licence; only the alarm-exit and flow-diagram paragraphs are absent from the typescript; the
  weigh paragraph and the source row now carry the oracle's comparison with free jumps, its counterweight and its
  neither-forbids-nor-licenses reading; the brief cites the manuscript by number, title and year. Repaired in the
  body and the brief.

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
  (Ch.13 §13.4, stated) without arguing for exits (by absence, the parts read); _Notes on Structured Programming_ grants no exit (per the oracle,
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
symbols where they matter, the curator should proofread them"). Lars delivered the three PDFs a second time the same day, and
the curator keeps each in its entry beside the conversion, so a proofread needs no further delivery
(`references/oracle-store.md`, the 2026-11-28 record). The lint run's counts (ticket 36) are the other input.

Done on 2026-11-29: the oracle round, the curator's proofread, seven passed gates and Lars's four rulings. The answer
is below.

## Prior art (2026-11-29)

From a researcher agent's reading of each tool's public documentation, fetched 2026-11-29, and Claude's reading of
the local LemmaScript clone at `0716641`. Not gated: none of it is in the store. "Stated" means the documentation says
it; the rest is marked.

| Tool                             | `break`       | `continue`       | `return` in a loop | Early `return`          | What the user states for an exit                                                                                                                                             |
| -------------------------------- | ------------- | ---------------- | ------------------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dafny (reference manual, latest) | yes, labelled | yes              | yes                | yes (methods)           | nothing extra; the invariant is not checked at a `break`, every path to a `return` meets the postconditions                                                                  |
| Why3 (WhyML reference)           | yes, labelled | yes              | no `return`        | by exception (inferred) | an exceptional postcondition (`raises`)                                                                                                                                      |
| SPARK (reference manual, 2026)   | yes (`exit`)  | not in the pages | yes                | yes                     | nothing extra; `Loop_Invariant` may sit anywhere at the top level of the loop body                                                                                           |
| ACSL 1.24                        | yes           | yes              | yes                | yes                     | `breaks`, `continues` and `returns` clauses on a statement contract                                                                                                          |
| JML (reference manual, 2026-04)  | yes, labelled | yes              | yes                | yes                     | `breaks`, `continues` and `returns` clauses; an exit with no clause defaults to false                                                                                        |
| LemmaScript (`SPEC.md` §4.3)     | yes           | not read         | yes                | yes                     | Dafny backend: nothing extra; Lean backend: a `done_with` note on each loop with a `break`; an early `return` in an outer loop is lowered to a result variable and a `break` |

Common finding (stated by Dafny, SPARK, ACSL and JML): none requires the loop invariant to hold at a `break` or at a
`return` that leaves the loop. Two add a clause per exit (ACSL, JML); the others take the exit's facts from the code
on the exit path. Every tool surveyed admits a loop `break`; all but Why3 admit a `return`, which Why3 expresses with an exception
(inferred from its grammar).

## Early returns in ticket 35's functions (2026-11-29)

Ticket 35 refuses 10 of its 20 functions for a `return` before the end (code R1). Claude read the published source of
each at the version ticket 35 names (unpkg, fetched 2026-11-29) [measured, by reading]:

| #   | Function                | Where the early `return`s are                                           |
| --- | ----------------------- | ----------------------------------------------------------------------- |
| 1   | `factorial`             | one guard at the top, before the loop                                   |
| 2   | `sign`                  | two guards, then the final `return`                                     |
| 3   | `abs`                   | one guard                                                               |
| 7   | `sqrt` (with `sqrtPos`) | one guard in `sqrt`; `sqrtPos` returns once, at the end                 |
| 10  | `gcd`                   | two guards at the top, before the loops                                 |
| 13  | `pow`                   | two guards, and a `return` at the end of the square-and-multiply branch |
| 17  | `checksort`             | inside the `for` loop, on the first pair out of order                   |
| 18  | `max(...values)`        | two guards, before the loop                                             |
| 19  | `indexOf`               | inside the `while` loop, on a match                                     |
| 20  | `sqrt` (`bigint-isqrt`) | two guards, before the `do ... while`                                   |

Eight of the ten return early only outside any loop, as guards or at the end of a branch; two (rows 17 and 19, both
JavaScript and port-only for other reasons) return from inside a loop, which Claude reads as Roberts's search case (`checksort` returns on a
failed test rather than a found element, so the match is looser there). None of the
ten has a loop `break` [measured, by reading]; the other ten were not reread for this.

## Oracle round (2026-11-29)

One `oracle` call per entry, each asked the ticket's question with the two restrictions as context. S marks what the
oracle reports the source states, I the oracle's inference; Claude's inferences are marked as Claude's.

### Roberts, _Loop Exits and Structured Programming: Reopening the Debate_ (1995)

Read in full, references included; the conversion has minor letter-spacing noise that hides no meaning.

- Position (S, §1, §3, §4). Teach two early exits in a first course, and only in restricted cases: a `break` out of a
  loop that must do some work before it can test whether to stop (the loop-and-a-half, whose name he credits to
  Dijkstra, in the general form he credits to Knuth, §3), and a `return` placed where the function's result becomes
  known, even inside a loop, with sequential search as the model case (§4).
- Not argued for (S, by absence, whole paper read): `goto`, `continue`, labelled or multi-level exits, several exits
  from one loop. The oracle's reading (I): his case covers one mid-body exit. His `return` rule is stated generally,
  a `return` wherever in a function the result becomes known, with search in a loop as the model case only (from the
  2026-11-29 gate's reading of §4); a guard that returns a result already settled falls under it (the gate's reading),
  though the paper names no guard clause as such.
- Evidence (S, §3, §4). He runs no test of his own; he reports others' studies, a textbook survey and classroom
  observation. The Soloway study, cited without figures; he found no study with objective evidence against
  loop exits. Five best-selling Pascal textbooks all read once before the loop and again at the end of the body, and
  four of them first show the read-then-process version. Over three years and more than 2,500 first-course students
  at Stanford, the teaching assistants reported no overuse of `break`. Shapiro (1980) on sequential search: every
  student who used an exit was correct, against 7 of the 42 who did without one; he calls this more conclusive than
  Soloway. He cites Sheppard and others (1979) as finding that exits do not make programs harder to read.
- Alternatives (S, §3, §4). Repeating the first part of the body before the loop invites edits to one copy only (he
  calls this cost objective) and runs the body in the reverse of the natural order (subjective, he grants). One
  textbook's search with a flag is correct but takes 11 lines against 3. Folding the match test into the guard can
  index past the array where `and` evaluates both operands, and testing the element after the loop fails on an empty
  list; he grants the texts' versions are defensible under their stated assumptions.
- Proof (S, by absence, whole paper read): no proof rule, invariant or correctness argument for exits; §2 grants the
  basic structures suffice in theory and argues that sufficiency alone is not the main yardstick for a language's control structures.
- Setting and limits (S, §1, §3, §5): introductory courses and Stanford's move from Pascal to C; Modula-2, Ada and C
  all offer a loop exit and a `return` (§1, §5); intuitiveness may be individual bias, and students could abuse exits,
  which he reports did not happen at Stanford (§3).

### Gries, _The Science of Programming_ (1981)

Read in full: Ch.6, Ch.8, Ch.10 to Ch.20, Ch.22, Ch.23 and the front matter. Not read: Ch.1 to Ch.5, Ch.7, Ch.9,
Ch.21 and the appendices; the store does not hold the answers to exercises.

- §15.2 (S): searching a two-dimensional array that may be empty, which the book names as the usual case made for
  jumps or loop exits. Its answer is one loop with two guarded commands, one stepping the column while the cell is not
  the value sought (with conditional-and), one moving to the next row at a row's end; the result follows from the invariant and all
  guards false, with a bound over untested cells and rows (termination again in Ch.17). It prints the conventional
  version, nested loops with a jump out of the inner one, and prefers the guarded loop as simpler for a reader who
  knows the method, derived rather than improvised from test cases; and it notes that a compiler that analyses the
  guards could produce the jump version's control paths. Its one concession: the loop's shape is unfamiliar to most.
- No exit granted (S, by absence, parts read): no case where a program is designed with an exit, a jump or a
  mid-body test; jumps appear only in Ch.22's translation convention, below.
- Elsewhere (S): abort has weakest precondition false and signals a wrong program or proof (Ch.8); an alternative
  command with no true guard aborts (Ch.10); prefer strong guards in an alternative command and weak guards in a loop
  (Ch.14, principle 14.10; Ch.15 §15.1, principle 15.1.2). Jumps get no rule (by absence, parts read); Ch.23
  mentions their axiomatic treatment in passing; Ch.22 §22.3 uses jumps to translate guarded loops into FORTRAN and
  PL/I, with a restart label per loop in the PL/I form, and in the FORTRAN form an end target per loop as well, so
  that a command moves into another program unchanged. A procedure call means copy in, run the body, copy out
  (Ch.12), with no `return` statement or early exit (by absence, parts read).
- For a loop whose natural test falls mid-body, the technique the oracle maps to it (I; the steps S, Ch.15 §15.1,
  strategy 15.1.4; §15.2): form the guard by negating what, with the
  invariant, gives the result; keep an element access behind the index test with conditional-and; add guarded
  commands until the invariant with all guards false gives the result. Linear search in Ch.16 §16.2 and §16.4, and,
  where the value may be missing, in Ch.11 (exercise 9) and Ch.12. Reading up to a stop value was not found in the parts read.
- Costs (S): the flag is named as the conventional way to avoid an exit but its cost is not weighed (by absence, parts read); an extra
  variable needs a reason (Ch.16 §16.3, principle 16.3.2); many weakly guarded commands make correctness easier
  (Ch.16 §16.4, principle 16.4.6). That starting the loop with part of an iteration fails on empty input is the
  oracle's inference from warnings in Ch.15 §15.1 and Ch.16 §16.3.
- The oracle's reading (I): the book argues against relaxing either restriction and gives neither a proof rule.

### EWD215: A case against the GO TO statement, 1968

Read in full; published as _Go To Statement Considered Harmful_. No other manuscript's index row names loop exits,
early exits or jumps, so no other was opened.

- The argument (S): what a programmer makes is the process the text evokes, and people grasp static relations better
  than processes in time, so the text should map simply onto the process. Progress is pinned by what one would record
  to rerun a stopped process to the same point: one place in the text for a sequence and for conditional, alternative
  and case clauses; a stack of such places for procedure calls; and a count of the current pass for each active
  repetition. Repetition clauses are kept although recursion would do, because they are cheap to implement and
  induction lets us reason about them. These coordinates come from the text's layout or from how the process
  unfolds, not from the writer's choice, and a variable's value can only be read correctly once one knows where
  execution stands. Free use of jumps leaves no useful coordinates.
- Substitutes (S): the accepted clauses need not be the complete list; any further clause must keep the
  writer-independent coordinates workable, a condition it has to meet rather than a licence, and "abortion clauses" is his one example, undefined. He recalls a
  suggestion, perhaps Hoare's, to keep jumps for alarm exits, reported without a verdict. He warns that mechanically
  removing jumps from an arbitrary flow diagram gives nothing clearer. The paragraphs on alarm exits and on flow
  diagrams are in the printed version and not in the typescript, by the transcriber's note; the condition on further
  clauses is in both.
- Absence (S, by absence, the manuscript read in full): nothing on leaving a loop from the middle or a procedure
  before its end.
- The oracle's readings (I): a mid-loop exit and an early `return` each land at a fixed place, so on his test they sit
  closer to the clauses he accepts than to a free jump; against that, each adds a second way out of a construct, which
  loosens the link between the text's shape and the induction he keeps loops for. EWD215 neither forbids nor licenses
  either relaxation; it gives a test.

### Morgan, _Programming from Specifications_ (second edition, 1994)

Read in full: Ch.13, Ch.23 and the book's index. Not read: the other chapters, among them Ch.19's history.

- Meaning (S, Ch.13 §13.4; "no new predicate transformer" by absence, Ch.13 and Ch.23 read): no new predicate
  transformer. A loop whose body is a first part A, an exit when G holds,
  then a second part B, is defined as equal to a recursion block that runs A and, only if G is false, runs B and calls
  itself. A recursion block is shorthand for a local procedure without parameters, declared and called once (§13.4);
  its meaning is the least fixed point of its body in the refinement order, and the block that only calls itself is
  abort (Ch.23 §23.3.9, Definition 23.12).
- What is proved (S, Ch.13 §13.2, by absence of a loop-specific law in Ch.13 and Ch.23): no law of its own for the
  loop with an exit; it is developed as a recursion block, with a variant fixed on entry that every recursive call
  must lie strictly below and not below zero; a branch that does not recurse needs no variant. Ex.13.5 links this to
  the invariant form.
- The oracle's reading (I): the block's specification plays the invariant's part. On an exiting pass, A must make Q
  hold where G holds, with no variant; on a normal pass, A then B must restore the specification's precondition with
  a lower variant. In weakest-precondition terms the loop is the least fixed point of
  `X ↦ wp(A, (G ⇒ R) ∧ (¬G ⇒ wp(B, X)))`.
- Translations (S, §13.4, Ch.23 §23.3.9): plain iteration equals a tail-recursive block, which is how Ch.23 gives
  iteration its meaning; the tail-recursive form reaches further than plain iteration. One exit in mid-body is covered
  by an equality. Ex.13.3 (§13.5) targets a loop with two exits: it treats rewriting a recursion block into that loop
  as obvious and puts the work into reaching the block. No direct
  translation between the loop with an exit and plain iteration was found (S, by absence, parts read). The oracle's
  inference (I): the loop equals `A; do ¬G → B; A od`, which repeats A.
- Not found (S, by absence; index searched for exit, loop, return, goto, break, exception and handler): a meaning for
  leaving a procedure early, for an exit across several loops, or for an exceptional exit. The nearest is abort, whose
  weakest precondition is false (Ch.23 §23.3.1), a failure, not an exit.
- Stance (S, by absence, parts read): none on whether exits are good practice. What the book gives as the equality's use
  (S): it pins down what the exit form means and so lets one develop programs that use it.

### Huisman and Jacobs, _Java Program Verification via a Hoare Logic with Abrupt Termination_ (2000)

Read in full. Outside the passages proofread on 2026-11-29 (§5, §6.1, §6.2), the conversion loses inference bars and
garbles arrows and brackets.

- Semantics (S, §2, §4): a statement maps a state to one of three results: it hangs, ends normally with a state, or
  ends abnormally by an exception, a `return`, a `break` or a `continue`, the last two with an optional label. The
  setting is higher-order logic shared by PVS and Isabelle/HOL; soundness against it is said to be easy, with the
  argument sketched for the partial `break` rule only (§6.1, §6.2), and
  no completeness claim was found (I). The tool is the authors' Java translator with PVS for the worked example (§7).
- Judgement shape (S, §4.4, §5): one kind of judgement per outcome, each partial or total, rather than one judgement
  with a postcondition per outcome. A partial judgement about one outcome says nothing about the others; a total one
  requires that this outcome happens.
- Rules printed (S, §5, §4.4, §6): a `return` ends in return mode with its precondition unchanged; a statement after
  a `return` never runs; a method body catches a `return`, and partially it must show that both the return exit and
  the normal exit reach the postcondition. A value `return` saves the value in a hidden variable first (§4.2), with no
  proof rule printed for it. In a sequence an abnormal outcome of the first statement skips the second (§4.3).
- Loop with a `break` (S, §6.1, §6.2). Partial: from the invariant alone, a normal pass of the body restores the
  invariant and a `break` from the body reaches Q; then a loop left by that `break` ends in Q. Total: from the
  invariant with the loop condition, the body with the `break` caught always ends normally (total), a normal pass
  keeps the invariant and the condition and lowers a variant, and a `break` reaches Q. The exit may come on any pass.
- After the curator's proofread of §5, §6.1 and §6.2 (2026-11-29), the oracle reread the rules (S): the first premise
  of the total rule is total and the other two partial, as first read; the `return` statement's rule is a partial
  axiom with no premises; in the total `break` rule the catcher for the label encloses the loop body after the
  condition is evaluated, not the whole pass; a normal pass keeps the condition true, which the paper's prose also
  says.
- The oracle's reading (I): the total rule fits loops that leave only by the exit, such as an always-true condition,
  because a normal pass keeps the condition true.
- Not printed (S, by absence, whole paper read): a rule for a loop that may end either way, for a `return` out of a
  loop, which §7 names and uses, for a lone `break` or for `continue`; §4.4 and §6 say the other kinds of abrupt exit
  get similar rules.
- Weakest preconditions (S, §1): the approaches it adapts, Cristian's and Leino and van de Snepscheut's, are mostly
  phrased with weakest preconditions; the paper gives no weakest-precondition form, and neither Dijkstra's name nor
  the term predicate transformer appears (S, by absence, whole paper read).
- Limits (S, §1, §4.2, §6, §8): a sequential fragment of Java without objects; loop rules in full for `break` only;
  `continue` and exceptions only sketched; extension to JML left for later.

### Knuth, _Structured Programming with go to Statements_ (1974)

Read in full, appendix and bibliography included. The paper numbers only its three parts, so the oracle cites the part
with a topic of its own. The conversion garbles symbols (inequality, negation bars, the fraction in the loop's name).

- The need (S, part 1, simple iterations): the most common real call for a jump is a loop whose test falls in the
  middle, the "n and a half" loop, a name he credits to Dijkstra. He finds the usual work-arounds unsatisfactory.
- What he endorses (S, part 1): Zahn's event construct, in a looping and a non-looping form, where each named event
  leaves the construct and a tail clause gives the code for each event; Landin's restricted jump as Clint and Hoare
  recast it, which he judges equal in meaning though he prefers Zahn's layout for reading; and Dahl's loop, which puts its `while` test between two halves of the body, the
  first proposal he credits with solving the mid-test case. He judges `exit`, `break` and `leave` statements nearly
  equivalent to events but prefers events, because an event names the state reached rather than the next action. He
  cites Kosaraju: exits express every program without jumps or extra work only if one exit may cross any number of
  levels. The language he would design has Dahl's loop, Zahn's construct, a `for` loop and `if ... fi`.
- Several exits (S, part 1, from the 2026-11-29 gate's reading of the paper, which the oracle's answer had not
  drawn out): he argues for several named events leaving one construct, preferring a form with two events to one
  with a single event because each event carries its own assertion, and he judges a direct jump best for an error
  exit across several levels.
- Proof rules (S, part 1, simple iterations; part 2, the axioms of jumps). For Dahl's loop, a Hoare-style rule: if P
  before the first half yields Q, and Q with C before the second half yields P again, then P before the loop yields Q
  with C false at its end. C is the condition for staying, which Knuth writes as the negation of his exit test; P is
  the invariant at the start of each pass and Q the assertion at the test in the middle. Read again after the
  curator's proofread of the rule (2026-11-29); the negation is now printed plainly. The text around the rule, which
  introduces Dahl's syntax, is not proofread and still drops negation marks.
  For jumps, Hoare's treatment as Knuth reports it: each label has one assertion, which a jump to it must establish,
  and a jump never falls through, so its postcondition is false. Clint and Hoare had covered jumps that enter no loop
  or conditional. Each event has an assertion of its own, apart from the loop invariant (part 1, comparing features;
  part 3).
- The oracle's reading in weakest-precondition terms (I; the paper never uses wp): the precondition of a jump to a
  label is that label's assertion whatever the postcondition, which suggests one postcondition per exit target.
- Leaving a procedure early (S, by absence, whole paper read): not discussed as such. Nearest: an error exit across
  several levels is best a direct jump (part 1, error exits); a procedure ending in a call may jump to the callee
  (part 2, recursion removal).
- What removing exits costs (S, part 1, part 2): merging two tests with a short-circuit `and` repeats a comparison,
  reads and runs slightly worse, and fails once a statement sits between the tests; in tree search he does not want a flag
  tested in the inner loop; in the text scanner a flag spreads the special case through the routine, and copying the
  shared code makes upkeep harder. A trivial scheme that emulates the flowchart removes every jump but keeps no
  structure, whereas Jacopini's construction keeps much of a well-behaved flowchart's structure; some programs
  provably need extra computation without jumps. In the other direction, removing a flag by repeating code saved over
  a quarter of the whole sort's running time in quicksort.
- Examples (S, described in the oracle's words): table lookup with insertion, open-addressing hashing, a character
  scanner, tree search with insertion, table overflow, read-then-process and convergence loops, binary search,
  traversal with a stack, quicksort partitioning.
- Empirical evidence (S): anecdotes and timings only; no controlled study (by absence, whole paper read) (managers' reports relayed by Dijkstra, a
  group of PL/I programmers whose favoured flag solution had a bug, profiles of where run time goes).

### Soloway, Bonar and Ehrlich, _Cognitive Strategies and Looping Constructs: An Empirical Study_ (1983)

Read in full. The conversion is noisy in Tables IV and V; the oracle rebuilt their cells from the N column.

- Design (S, §2, §4). Students wrote one program, reading integers up to a stop value and averaging those before it,
  either in Pascal or in a Pascal whose three loops are replaced by one loop with a guarded exit that may stand
  anywhere in the body. Before the program, each wrote a plan in no programming language, except half the second-course
  group, who drew a flowchart; the results pool the two halves. Three groups: first-course, second-course
  and upper-year students. The paper names two orders: read a value then process it on the same pass, or read one
  value before the loop and process then read on each pass, the order Pascal's `while` pushes towards.
- Results (S, §5). Most plans (80%) and most programs (73%) used read-then-process. Pascal users switched strategy
  between plan and program more often than users of the exit loop (23 of 73 against 12 of 85). Correct programs, exit
  loop against Pascal: 24% against 14% for the first-course group (not significant), 61% against 36% for the second
  (p = 0.01), 96% against 69% for the upper-year group (p < 0.02), 52% against 33% overall (p < 0.001). The strategy that
  suits the language did better for the second-course group, and in Table V significantly only for that group and
  for upper-year Pascal users; some cells are too small to test.
- The common bug (S, §5): read-then-process counting the stop value in the sum and the count; that it is written in
  Pascal is the 2026-11-29 gate's reading of Table V, an inference. The
  student work-arounds the paper shows (S, §2) are a Boolean flag with a nested `if`, a repeated test, and a
  `repeat` loop that subtracts the stop value afterwards; the paper treats them as extra code that makes up for the
  wrong strategy.
- Stated limits (S, §5, §6): one small program; students, not professionals; writing only, not reading, so the claim
  that a mid-loop exit hurts readability was not tested; the first-course result not significant, which the paper puts
  down to the many incorrect programs. Reported but not framed as limits (S, §5): Table V's small cells; many plans
  set aside as unclassifiable; minutes of exposure to the exit loop against a term of Pascal, which the paper cites
  as making the result more striking.
- Recommendations (S, §6): teach both strategies and which problems need the less natural one; designers should weigh
  the mental load of a construct. The paper reports, from other researchers' studies with professionals, no reliable
  difference in understanding, changing or debugging between loops with and without a mid-loop exit.
- Absences (S, by absence, parts read as above): no early `return`, no proof, invariant or weakest precondition;
  "correct" means the graded program does the task (I).
- The oracle's reading (I): the evidence favours one guarded exit placed mid-body, for writing programs correctly; it
  says nothing about several exits or about leaving a function.

## The forms and their rules (2026-11-29)

Claude's, in this repository's notation; each rule is a formal statement, which the firewall allows (Lars,
2026-11-21: "Formal statements: OK"). `wp` takes a second postcondition `Rr` where a statement may return: it is the
function's postcondition with `result` replaced by the returned value.

1. **A `return` outside any loop.** `wp(return e, R, Rr) = D(e) cand Rr[result := e]`; a statement with no `return`
   in it ignores `Rr`; `wp(S; T, R, Rr) = wp(S, wp(T, R, Rr), Rr)`; each branch of an `if` takes both postconditions.
   The body must satisfy `Pre ⇒ wp(body, false, Post)`: falling off the end of a function with a result type is
   already a TypeScript error. Where the `if` holding the `return` is followed by statements in its block, `lower`
   could instead move them into an `else`; both give the same precondition (Claude's inference). Precedent:
   Huisman and Jacobs's `return` rule and its catcher at the method body (§5), printed for a `return` without a
   value only (a value `return` has no printed rule), read in weakest-precondition terms by Claude; Dafny, SPARK,
   ACSL and JML admit it.
2. **One exit from a loop.** `while (C) { A; if (G) { X; break; } B }`, or `return e` in place of `break`, where A, X
   and B hold no exit, with invariant P and variant t at the loop head as now. The obligations: `P ∧ C ⇒ 0 ≤ t`;
   `P ∧ C ∧ t = t₀ ⇒ wp(A, D(G) cand ((G ⇒ wp(X, Rx)) ∧ (¬G ⇒ wp(B, P ∧ t < t₀))))`; and `P ∧ ¬C ⇒ R`, where
   `Rx` is R after a `break` and `Rr[result := e]` after a `return`. The invariant is needed only at the head, not at
   the exit, as in Dafny, SPARK, ACSL and JML. Claude's inference from the Knuth and Morgan answers: with C true this
   is Knuth's partial-correctness rule for Dahl's loop with a variant and the definedness term added (P at the head;
   his midpoint assertion is the postcondition handed to `wp(A, …)`), and with C true, X empty and a `break`, it is
   Morgan's loop with an exit (Ch.13 §13.4); neither covers the `return`. With A empty the exit folds into the guard, `while (C ∧ ¬G)`, which the subset already takes.
3. **Any exits.** Several exits per loop, nested inside `if`s, or labelled across loops: one postcondition per exit
   target, as Knuth reports for Hoare's label assertions and argues for with several named events per construct, as Huisman and Jacobs give one judgement per outcome, and as
   ACSL and JML state with a clause per exit. Morgan gives an equality for one exit only (by absence, the parts
   read); Ex.13.3 treats a two-exit loop as an obvious rewriting of a recursion block.

What each form reaches, by Claude's count from the table above: form 1 lifts R1 from the eight functions whose early
`return`s sit outside loops, each of which keeps its other refusals; form 2 adds rows 17 and 19, whose loops return once, as Roberts's
search does; no function of the ten needs form 3.

What the sources weigh, by Claude's reading of the answers above: Soloway and Roberts report better results for
students with one mid-body exit and, for search, with a `return` inside the loop; Knuth wants the mid-test loop and
gives its rule; Morgan gives one exit a meaning; Gries answers the standard case with guarded commands and grants no
exit (by absence, the parts read); EWD215 gives a test; the oracle reads a fixed-landing exit as closer to the
clauses it accepts than to a free jump, against which each exit adds a second way out of a construct, and reads the
manuscript as neither forbidding nor licensing either relaxation. Knuth alone argues for several exits from one construct (named events, each
with its own assertion) and for a direct jump out of several levels on an error; none of the student evidence,
Soloway's test and the studies Roberts reports, concerns several exits from one loop. Only Roberts's general `return` rule reaches a guard
`return`; no source names one.

## Answer

Decided by Lars row by row on 2026-11-29 ("T41R1: OK" to "T41R4: OK"):

- The ruling is made now, on the sources and ticket 35's functions. Ticket 36's lint run counts the admitted and the
  refused exits apart, so the ruling can be reopened on its numbers.
- The verifier admits a `return` outside loops, with form 1: `wp` takes a second postcondition for the return, and
  the body must establish the function's postcondition on every path. `lower` can check the rule against the
  equivalent body that moves the statements after each guard into an `else` branch.
- The verifier admits one exit per loop, as `break` or `return`, with form 2: the invariant is needed at the loop head
  only, the exit path establishes the loop's postcondition after a `break` and the function's after a `return`, and
  the variant falls on the path that goes round. A second exit from one loop, a labelled `break` and `continue` stay
  refused.
- The lint follows the verifier: one exit per loop is allowed, and a second exit from the same loop is reported with
  the message that folds the exit into the loop's guard. Guard clauses stay allowed and one `return` at the end stays
  opt-in.

Grounds: no store source argues against either form; Roberts states his `return` rule generally and argues for one
mid-body exit on reported student evidence; Soloway, Bonar and Ehrlich measured more correct programs with one guarded
exit; Knuth gives the mid-test loop a rule; Morgan gives the `break` case a meaning; Huisman and Jacobs give a
`return` without a value a rule. The verifier departs from Gries, who grants no exit, and the lint's docs say so. The
forms' rules are this repository's own (above), not a source's. Form 3, several exits per loop, is not taken: only
Knuth argues for it and none of ticket 35's functions needs it. The step that admits each form is the roadmap's to set.
