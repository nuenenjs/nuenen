# Useful beyond integer algorithms

Type: grilling
Status: resolved
Blocked by: 35

## Decision brief

Written 2026-11-28 by Claude from this ticket's own body; last revised 2026-11-28. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. Step 5 admits read-only arrays only (`spec.md`); element assignment comes after it (ticket 32, "Element
   assignment", resolved 2026-11-28). So the verdict of step 5 is about programs that read arrays.
2. No store entry gives a threshold: none says what share of a set of programs must be proved, or within what time,
   for a method to count as useful (not covered in any entry, in the parts each oracle read; The oracle round).
3. No store entry says what share of programming practice its example programs stand for (not covered, same round).
   The one figure about practice is a reported estimate in De Millo, Lipton and Perlis that over half the code of a
   production system is user interface and error messages (pp.277-278, stated).
4. Read-only array programs are cheap for the solver here: `indexOf` proved 10 of 10 obligations (ticket 18, spike),
   and programs over a changing array decided every obligation in a median of 10 to 50 ms with a 10 s timeout
   (ticket 32, spike, measured).
5. Both array forms stay, the typed one by default (Lars, 2026-11-28, ticket 32, settled item 6).

### The reframing

The question asks for a share that "must prove" as if usefulness were a rate. The sources that show a method's reach
do it another way: by a series of named programs of growing difficulty, each carried through (that this is how _A
Discipline of Programming_ and Hoare's _Notes on Data Structuring_ show reach is the oracle's inference; Morgan's
preface and Ch.19 describe the case studies as running from well-known ones to harder ones, stated, and reading that
order as a show of reach is the oracle's inference). So the proposal is a fixed list of programs that
must each be proved, plus a report of what it cost, and the count from ticket 35's real functions as a reported
number beside it.

### What the decision turns on

| Way to judge "useful beyond integer algorithms"    | Sources                                                                                                                                                                                                                                            | Cost                                                                  |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| A fixed list of small array programs, each proved  | The books show reach by such programs (the oracle's inference; Gries Ch.13 gives the size of its own as one to twenty-five lines, stated); De Millo, Lipton and Perlis concede small algorithms (p.277)                                            | Says nothing about real code                                          |
| A share of real functions proved, with a threshold | Rosenblum asks for larger controlled studies, with several developers, of how to use run-time assertions, not of proof (§V, stated); De Millo, Lipton and Perlis hold that verification does not scale to production software (pp.277-278, stated) | Ticket 35 predicts that few real functions pass unmodified (inferred) |
| A written verdict with no bar                      | No entry gives a bar (settled item 2)                                                                                                                                                                                                              | Nothing checkable; the roadmap cannot branch on it                    |

### What each source gives

"Stated", "not covered" and "inference" are the oracle's marks. Each row is gated by `oracle-reviewer` once the gate
has passed; until then the column reads "No".

| Entry                                              | Position                                                                                                                                                                                                           | Gated               |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------- |
| Dijkstra, _A Discipline of Programming_ (1976)     | Small derivations are not a recommended way to develop such programs; proof length as a yardstick (Ch.8, Ch.27); programs over a given function (Ch.8, Ch.12), two that rearrange an array by swaps (Ch.13, Ch.14) | Yes: pass (round 3) |
| Dijkstra, EWD manuscripts (23 of 43 read)          | Small experiments gave the false impression the methods stop there (EWD563); one experiment measured in pages and weeks; no share of practice                                                                      | Yes: pass (round 2) |
| Dijkstra, _Notes on Structured Programming_ (1972) | Will not claim that a method shown on small examples carries over to far larger programs (§2); an over-long proof is a signal to simplify (§4.2)                                                                   | Yes: pass (round 2) |
| Dijkstra and Scholten (1990)                       | No arrays in the parts read; proofs judged short and easy to check (Ch.0); quantification over a range treated in depth (Ch.5)                                                                                     | Yes: pass (round 2) |
| Gries, _The Science of Programming_ (1981)         | Reports the objection that the method is used only on short programs and answers it (preface, Ch.13); many worked array programs and exercises                                                                     | Yes: pass (round 2) |
| Morgan, _Programming from Specifications_ (1994)   | Case studies from well known to harder (preface, Ch.19); a development that sticks reaches no code rather than wrong code, and is reworked with a stronger invariant (Ch.12, Ch.21)                                | Yes: pass (round 2) |
| Hoare, _Notes on Data Structuring_ (1972)          | Three conditions for a program's success, and a step back when early design guesses prove wrong (§1.2); the axioms are not meant for proving non-trivial programs directly (§12)                                   | Yes: pass (round 2) |
| Dahl and Hoare (1972)                              | Proof is not its subject; informal invariant arguments, none over arrays (§6.2, §7.3); a platform's usefulness tied to its ruggedness (§7)                                                                         | Yes: pass (round 2) |
| Hoare, _Hints_ (1973)                              | Proof is not its subject; success is what users really need at a fraction of the cost (§13)                                                                                                                        | Yes: pass (round 1) |
| Hoare, _The Emperor's Old Clothes_ (1981)          | Proof is not its subject; recovery by small understood steps (p.7); a feature omitted can be added later (pp.9-10)                                                                                                 | Yes: pass (round 2) |
| Meyer (1992)                                       | Proof is not its subject; no array program; quantified properties written as loop functions, the language not extended (p.45)                                                                                      | Yes: pass (round 2) |
| Rosenblum (1995)                                   | Proof is not its subject; measures a tool by counted faults caught and missed, with reasons (§IV); asks for larger controlled studies of assertion use (§V)                                                        | Yes: pass (round 2) |
| De Millo, Lipton and Perlis (1979)                 | Small algorithms can be verified, production software cannot (pp.277-278); reliability over perfection (p.279)                                                                                                     | Yes: pass (round 2) |
| Pollack (1997)                                     | About proofs of mathematics, not program proofs; a formal system must be understandable and its checking practical in time and space (§4.1)                                                                        | Yes: pass (round 2) |
| Spikes of tickets 18 and 32                        | Obligation counts and solver times for array programs                                                                                                                                                              | No                  |
| Ticket 35, "Real-world programs for the verifier"  | 20 real functions, none passing the first-slice subset unmodified (inferred there)                                                                                                                                 | No                  |

### What only Lars can decide

1. **What "useful beyond integer algorithms" means.** (a) The subset states and proves a fixed list of small programs
   over read-only arrays, each written fresh in the subset, and refutes a faulty variant of each; the count from
   ticket 35's real functions is reported beside the verdict and does not decide it. (b) Usefulness is a share of
   ticket 35's real functions proved, with a threshold. (c) A written verdict with no bar. Recommendation: (a). The
   books show reach by named programs (the oracle's inference), no entry offers a share of practice, and ticket 35 expects a low count for
   code written without contracts, which would make (b) a bar set to fail. (c) gives the roadmap nothing to branch on.
   - Decided: Lars, 2026-11-28: "T37R1: A fixed list of small programs over read-only arrays first, then attempt a
     share of ticket 35's real functions proved, setting the threshold, if any, after the fact to the share that is
     proven". Claude's reading: (a) decides step 5's verdict; the run on ticket 35's real functions follows it, and
     the share it proves is recorded as a measured baseline that may become a floor for later runs. No threshold is
     set before that run.
2. **The list.** (a) The audit's five: a linear search for the first occurrence (`indexOf`), the maximum, a count of
   occurrences, a test for order, a binary search. (b) Those five plus five more that the sources work or set as
   exercises: the sum of an array, a test that every element equals a given value, equality of two arrays, the
   longest run of equal values in an ordered array, and the first value common to three ordered arrays. (c) A list
   Lars names. Each program gets at least one faulty variant, and each is proved in both array forms, the read-only
   `bigint[]` and `BigInt64Array`. Recommendation: (b): ten programs let the report say more than pass or fail on
   five, and every added program is one a source uses (Gries §15.1, §16.3, §16.4; _Notes on Structured Programming_
   §8; per the oracle). _A Discipline of Programming_ Ch.8 has the all-equal test over a given function, not an
   array; carrying it to an array is Claude's inference. Two programs are adapted, and the adaptation is this
   project's own: Gries §16.4 assumes ordered arrays unbounded above and a common value that exists, where this list
   uses finite arrays and a result that says none was found; Gries §16.3 requires a non-empty array, where this list
   also takes the empty one. The code is this project's own, written from the
   specification, never from a source's text. The array form: the proofs should be the same in both forms, since no
   program stores an element; proving both shows it (Claude's inference). With `bigint[]` only the run halves and
   nothing else changes.
   - Decided: (b), the ten programs, in both array forms. Lars, 2026-11-28: "T37R2: OK".
3. **The bar.** (a) Every program on the list is proved with no `unknown`, every faulty variant is refuted with a
   counterexample, and no obligation reaches the 10 s solver timeout; the report adds, per program, how many times
   the invariant had to be reworked, the lines of contract against the lines of code, and the median solver time.
   (b) At least eight of ten proved, each failure explained. (c) No count; the report only. Recommendation: (a). A
   program on this list that cannot be proved is one the books prove by hand, so a miss is a real limit. Reworking an
   invariant is allowed and counted: in Morgan a development that sticks reaches no code, not wrong code, and is
   reworked with a stronger invariant (Ch.12 §12.3, a footnote; Ch.21 §21.3; stated); mapping "no code" onto an
   unproved obligation or `unknown` is Claude's reading. Dijkstra takes proof length as a yardstick (Ch.27, stated; EWD450,
   1975, reports it as accepted in his circle for a program's elegance); measuring contract length in its place is Claude's inference. No tighter time limit is proposed: the spikes measured tens of milliseconds, and no source
   gives a basis for a number (Claude's inference).
   - Decided: (a), all ten proved in each array form, with the cost report. Lars, 2026-11-28: "T37R3: OK".
4. **If the verdict is no.** (a) Hold: the packages ship as a verifier for integer programs and say so; the array
   steps after step 5 (element assignment, ticket 38's mutable parameters) wait; the report names each failing
   program and its cause, and a ticket decides between a stronger encoding and a smaller class. (b) Ship the array
   steps anyway and label array proofs experimental. (c) Drop arrays from the roadmap. Recommendation: (a). The
   entries that speak to a method falling short restrict the class, rework the program or extend the method (in
   several the grouping is the oracle's reading), and only De Millo, Lipton and Perlis give a class of programs up
   (the oracle's inference for their paper; EWD636 gives up an approach, not a class); Hoare goes back a stage
   (_Notes on Data Structuring_ §1.2, stated of designing a program whose early guesses prove wrong, not of a proof
   method; applying it here is Claude's reading) and widens by small understood steps (_The Emperor's Old Clothes_ p.7,
   stated of a software project, not of a proof method).
   - Decided: (a), hold the array steps and open a ticket on the cause. Lars, 2026-11-28: "T37R4: OK".

Round table: rows 1 to 4 are round 1. Rows 2 and 3 matter only if row 1 is (a); row 4 stands under any answer to
row 1.

### What belongs to other tickets

- The real functions and their recorded run:
  [ticket 35, "Real-world programs for the verifier"](35-real-world-programs-for-the-verifier.md).
- Programs that change an array: [ticket 32, "Element assignment"](32-element-assignment.md) and
  [ticket 38, "Mutable array parameters"](38-mutable-array-parameters.md).

## Question

Step 5 of [the spec](../spec.md) admits read-only arrays and "decides whether the subset is useful beyond integer
algorithms". What counts as useful? Over which set of array programs is it judged (the audit suggests `indexOf` and its
faulty variants, the maximum of an array, counting occurrences, an is-sorted check and a binary search, each derived
fresh), and what share must prove with no `unknown`, within what solver time, for the verdict to be yes? What happens
to the roadmap if the verdict is no?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (section C, recommendation C7). Lars, 2026-11-23:
"Bars that need your call later: OK", then "Bars that need your call later: Can we resolve these as wayfinder map
tickets after these tickets?"

## What is known

- Ticket 18, "Arrays in the calculus and the verifiable subset": `indexOf` over `readonly bigint[]` proved in a spike,
  10 of 10 obligations.
- Ticket 35, "Real-world programs for the verifier", proposes real array functions that could join the evaluation set,
  so it blocks this ticket.
- The bar is product direction, so the answer is a proposal until Lars confirms it.

## The oracle round (2026-11-28)

Every store entry was asked three questions: how the source judges a method's reach beyond small numeric examples
(Q1); which programs over arrays or sequences it proves or derives, and what arrays add (Q2); what measure of success
it gives, and what follows when a method does not reach a class of programs (Q3). "Stated" and "not covered" are the
oracle's marks; an inference names whose it is. An absence is "not covered" in the parts the oracle read, which each
entry names.

### Reach (Q1)

- _A Discipline of Programming_ (read: Preface, Ch.8, 11 to 14, 27; the later problem chapters unread). Stated, Ch.8:
  its small derivations are not offered as the way to develop such programs; they build familiarity with the
  formalism and show it can make an informal argument rigorous. Stated, Preface and Ch.27: the language is kept
  small on purpose, and effective constraints are preferred to a universal language. A general criterion of reach
  and a share of practice: not covered. That usefulness is shown by a series of problems of growing difficulty is
  the oracle's inference.
- EWD manuscripts (23 of 43 read: EWD303, 340, 361, 372, 413, 418, 450, 472, 524, 550, 563, 574, 581, 592, 597, 627,
  636, 720, 737, 835, 1012, 1219, 1300). Stated, EWD563 (c. 1976): the proof methods were already convincing for
  many small programs, and experiments on small programs had left the false impression that the methods work only
  there; its own experiment is a recognizer for a small grammar, and among its reported findings are that each
  procedure's specification stayed as simple up a four-layer hierarchy, that the routines came out more beautiful,
  and the ratio of text to code. Stated, EWD550 (1976): most formal experiments had used simple algebraic examples. Stated,
  EWD450 (1975): proof length had become an accepted yardstick of a program's elegance and of whether a language
  feature is adequate. Stated, EWD1012 (c. 1988): scaling up is a real problem, and operational reasoning breaks down
  sooner. Stated, EWD720 (c. 1979): a mechanical aid whose cost grows quadratically or worse is disqualified for
  scaling up. A share of practice: not covered.
- _Notes on Structured Programming_ (whole text read). Stated, §2: his concern is large programs while teaching
  examples must be far smaller, and he will not claim that a method shown on small examples carries over to programs
  many orders of magnitude larger. Stated in passing, §10: a person's proven ability at one scale does not guarantee
  success on a much larger job. Stated, §4.2: proving every
  simple loop in full would make programs of any size impossible. A share of practice: not covered.
- _Predicate Calculus and Program Semantics_ (read: Ch.0, 1, 5, 7, 9, 10, 12). A test of reach and a share of
  practice: not covered. Stated, Ch.0: its formal proofs turned out short and easy to check. That its
  programs are tiny and that reach is shown by the generality of the theorems are the oracle's reading.
- _The Science of Programming_ (read: front matter, Ch.5, 9, 13 to 16, 18, 20, 23). Stated, preface: it reports the
  objection that the approach had been used only on short, though hard, programs, and answers that this is no reason
  to set it aside. Stated, Ch.13: skill with small programs is necessary for large ones and perhaps not sufficient;
  the programs of Part III run from one to twenty-five lines, most ten or fewer; many algorithms need an idea the
  principles will not produce. A share of practice and an explicit test of usefulness: not covered.
- _Programming from Specifications_ (read: opening material, Ch.6, 9, 10, 12, 18 to 21, and the starts of Ch.17 and
  Ch.22). A test for usefulness beyond small numeric examples and a share of practice: not covered. Stated, preface
  and Ch.19: the earlier case studies were chosen for being well known and three later ones are harder. That this
  order is how the book shows reach is the oracle's inference.
- _Notes on Data Structuring_ (whole text read). A test of usefulness: not covered. Stated, §12: the axioms are not
  meant for proving non-trivial programs directly, since the proofs would be far too long; they derive each type's
  laws, which a proof then cites. That reach is shown by the spread of examples is the oracle's inference.
- _Hierarchical Program Structures_ (whole text read). Proof is not its subject; it gives informal invariant
  arguments (§6.2, §7.3), none over arrays. A test of reach and a share of
  practice: not covered. Stated, §2.3: what a language can express is widened by letting an instance outlive its
  call.
- _Hints on Programming Language Design_ (whole paper read). Proof is not its subject. A test of reach, a class of programs
  and a share of practice: not covered. Stated, §12: a simple proof rule is the highest mark a language feature can
  earn. Stated, §13: the test of success for language design, applied also to methodology, is to find what users
  really need and deliver it at a small part of the cost of what they ask for.
- _The Emperor's Old Clothes_ (whole lecture read). No proofs. A test of reach: not covered. Stated, p.2: a
  first subset of a language was chosen because the team lacked the skill to implement the whole; p.3: a subset can
  improve on the original; pp.10-12: the case for small languages on grounds of reliability and simplicity.
- Meyer (whole article read). Proof is not its subject. A test of usefulness and a share of practice: not covered. Stated,
  p.44: experience with Eiffel's libraries suggests that consistent strong preconditions can work well; no numbers. Stated,
  p.45: assertions have no quantifiers, and a full specification language was judged not crucial for an industrial
  language.
- Rosenblum (whole article read). No test of a proof method's reach. Stated, §V: verification and static analysis
  were not yet practical for large systems of many modules; it rests its own reach on systems of about 10,000 to
  20,000 lines (§I, §IV) and asks for larger controlled studies with several developers (§V). That its evidence is
  one developer's experience is the oracle's inference.
- De Millo, Lipton and Perlis (whole article read). Stated, pp.273-275: a proof earns trust through use by a
  community. Stated, p.277: it accepts that small algorithms will be studied, and rejects that this scales up, for
  lack of continuity between such algorithms and production software (pp.277-278). Stated, pp.277-278: a reported
  estimate that over half the code of a production system is user interface and error messages. Stated, abstract:
  a language should not be designed around how easily its programs can be verified. That it has no positive
  yardstick for a proof beyond acceptance by a community is the oracle's inference; for a program it offers
  reliability (p.279, under Q3).
- Pollack (whole paper read). About proofs of mathematics. A test of a program-proof method's reach: not covered.
  Stated, §4.1: a formal system must be understandable by a person, and checking a derivation in it must be practical
  in time and space.

### Arrays (Q2)

- _A Discipline of Programming_. Stated, over a given function, not an array: the index of a maximum over a range
  and a test that all values equal a constant, with a variant that stops early (Ch.8); the smallest index satisfying
  a test, as a theorem (Ch.12). Stated, rearranging an array by swaps: the next permutation (Ch.13) and a three-way
  partition (Ch.14). A counting program and a test for order: not covered in the parts read. Stated, Ch.11: the
  array is one variable whose value is a function on a range of consecutive integers; for the two operations that
  change it, swapping two elements and assigning one, a subscript outside the domain aborts, so membership appears
  in the weakest precondition; for reading an element it says only that the subscript must lie in the domain.
  Stated, Ch.8: a quantified invariant is reached by replacing a constant bound with a variable. Ch.12 gives its
  invariant over a prefix outright.
- EWD manuscripts. Stated, EWD413 (c. 1974): the position of a maximum, the all-equal test with an early stop, and
  invariants quantified over a prefix, reached by replacing a constant bound by a variable; a conditional
  conjunction where the function may be undefined at the top index. A model of the array value, a rule for element
  assignment and subscript bounds: not covered in the 23 read.
- _Notes on Structured Programming_. Stated: a search for the earliest term satisfying a test, over a sequence whose
  terms come from a given function, not an array, proved by induction (§4.2); a test that two arrays of one length agree everywhere, in a full-scan and an early-stop version, proved
  through an invariant (§8). A rule for assigning to an element and quantified assertions over arrays in general:
  not covered.
- _Predicate Calculus and Program Semantics_. Arrays, subscripts and programs over sequences: not covered in the
  parts read. Stated, Ch.5: quantification over a range, including the empty range.
- _The Science of Programming_. Stated, worked: the sum of an array (§15.1, §16.3); a linear search for the first
  occurrence (§16.2, §16.4); the longest run of equal values in an ordered array (§16.3); the first value common to
  three ordered lists, restated over ordered arrays unbounded above and assuming a common value exists (§16.4). Set
  as exercises (Ch.15, Ch.16): the smallest value, the position of a maximum, a
  count of odd values, an all-zero test, a binary search. A worked test for order: not covered in the parts read.
  Stated, Ch.9: a subscript out of range lies outside the states where the expression is defined. Stated, §15.1: a
  conditional conjunction keeps a subscript from being evaluated out of range, and reading the first element fails
  on an empty array. Stated, §16.2: its linear-search invariant at first left out that the value is present, and
  the invariant's upper limit on the index could not be shown to be kept by the step.
- _Programming from Specifications_. Stated: a binary search for an insertion position (Ch.10, exercise); linear
  search variants (Ch.9, exercises); a strict-majority element (Ch.18). A test for order and a stand-alone maximum:
  not covered in the parts read. Stated, Ch.9: arrays are sequences indexed from zero. Stated, Ch.10 §10.5: the
  inner loop's invariant is tricky to find, and narrowing the problem to a prefix risks reaching no code, not wrong
  code; the remedy there is a more general invariant. Stated, Ch.12 §12.3, a footnote: without a stronger invariant
  for the outer loop the development gets stuck.
- _Notes on Data Structuring_. Nothing formally proved; informal invariant arguments (§11.1). Stated, §6: an array is
  a finite mapping from a subscript type to a range type. Stated, §1.3: a subscript out of range is something a
  check at run time can detect, and careful language design lets most such errors be checked at no run-time cost.
- _Hierarchical Program Structures_. No array program formally proved or derived; quantified invariants, subscript
  bounds and a rule for element assignment: not covered.
- _Hints on Programming Language Design_, _The Emperor's Old Clothes_, Meyer, De Millo, Lipton and Perlis, Pollack:
  no array program proved or derived, and nothing on how arrays are modelled: not covered. Stated, _The Emperor's
  Old Clothes_ p.2: his first compiler bounds-checked subscripts on each access while the program ran.
- Rosenblum. Nothing proved. Stated: a sort's result specified as ordered and a permutation of its input, with
  nested quantifiers (§II-A); quantifiers range over finite domains and are compiled to loops (§II-A, §II-C);
  assertions that bound subscripts are recommended (§III-A.6).

### Measures, and falling short (Q3)

- _A Discipline of Programming_. Stated, Ch.27: that elegance nearly always coincides with a short proof is a
  hypothesis the book adopts as a criterion, and the length of a formal proof is an objective yardstick. Stated,
  Preface: no program in the book was tested on a machine. A measure of how much of a body of programs was proved:
  not covered in the parts read. Stated, Preface and Ch.27: the language is restricted on purpose, as a design
  choice; reading that, or Ch.11's remodelling of arrays, as an answer to a method that "does not reach" is an
  inference (the oracle's for Ch.11, Claude's for the restriction). Giving a class up: not covered in the parts
  read.
- EWD manuscripts. Stated, EWD563, of the recognizer of EWD550: four procedures, 19 typed pages, about 14 times the
  code, several weeks. Stated, EWD550: it was very hard to write and only the recognizer was finished. Each of these
  states a point of its own: restrictions (EWD303, c. 1971; EWD340, 1972; EWD524, 1975), new concepts (EWD372, 1973;
  EWD563, where they belong to the theory of the subject, strings) and an approach judged unattainable (EWD636,
  1977, of naive transformation systems, an approach and not a class of programs). Sorting them as answers to a
  method falling short is the oracle's reading.
- _Notes on Structured Programming_. Stated, §4.2: the linear-search proof came out too long, which it takes as
  advice to keep to simple structures; the same section, as a separate point, favours named theorems that can be
  reused. Stated, §7: the aim is that the effort to
  understand a program grows in proportion to its length. How much was proved and proof time: not covered.
- _Predicate Calculus and Program Semantics_. A quantitative measure: not covered. Stated, Ch.7: it limits
  itself to total programs and keeps partial or multi-valued expressions out of assignment. Stated, Ch.9: it adds
  well-founded sets to prove that a loop terminates. Grouping these as restricting the class and extending the
  method, in answer to a method falling short, is the oracle's.
- _The Science of Programming_. Measures stated, all informal: by his experience the method tends to give correct,
  shorter, more readable programs at no extra time (preface); program lengths (Ch.13). Counts of programs proved and
  proof effort: not covered. Falling short, stated: Ch.23 found proving existing programs very hard and so develops
  proof and program together; §20.1 changes the specification, so that lines of zero or one word are left as they are, after the derivation
  showed those cases cannot be justified;
  Ch.13, Ch.16 and Ch.18 admit that some programs need a fresh idea. Abandoning a class: not covered in the parts
  read. The grouping of these is the oracle's.
- _Programming from Specifications_. A measure of proof effort: not covered. Stated, Ch.19: one report of two errors,
  one made in transcribing the code by hand and one in a refinement step, which a step-by-step recheck caught, and
  that rigour lowers errors a great deal without removing them. Stated, Ch.17 §17.1: it adds data refinement where
  the laws so far cannot show a module refinement that holds. Stated, Ch.12 §12.3 (a footnote) and Ch.21 §21.3: a
  development that sticks is reworked with a stronger invariant. Grouping these as
  extending the method and reworking, in answer to a method falling short, is the oracle's. Giving a class up: not
  covered in the parts read.
- _Notes on Data Structuring_. Stated, §1.2: three conditions for a program's success (the axioms match the
  world, the program behaves as the axioms say, it is affordable to run); and, separately, the designer goes back a
  stage when early guesses that a solution or an efficient representation exists prove wrong. Linking either to a
  method falling short is Claude's inference. A measure for a proof
  effort: not covered.
- _Hierarchical Program Structures_. A measure of success: not covered. Stated, §7: a platform's usefulness is
  closely tied to its ruggedness, how well it tolerates or heads off misuse. Stated, §6.2, of the two-way list class
  alone: misuse is either illegal in the text or fails at run time at once. Joining the two into one measure is
  Claude's inference. Stated, §5.2: the parser has as a precondition that the grammar has no left recursion; reading
  that as an answer to a method falling short is the oracle's.
- _Hints on Programming Language Design_. Proof measures: not covered. Stated, §3.4: a loss of a few tens of percent
  in object-code efficiency is acceptable, factors of two to ten are not.
- _The Emperor's Old Clothes_. A measure for a proof effort: not covered. Stated, of a software project whose failure
  pp.5-6 tell: the recovery (p.7) took the smallest requests, those easiest to fulfil, and let nothing go ahead that
  the person in charge did not understand. Stated, pp.9-10: a feature
  left out can be added later, and one added before it is understood cannot be removed. That this favours
  restricting the problem over extending the tool is the oracle's reading; the lecture never applies it to a proof
  method.
- Meyer. Measures: not covered. Stated, p.45: quantified properties are written as functions, and the assertion
  language is not extended. Reading that as an answer to a method falling short is the oracle's.
- Rosenblum. Stated, §IV: of 19 faults found after release, 8 were caught by assertions, 6 more would have been
  caught by assertions nobody wrote, 2 were caught by a storage checker and 3 needed features the tool lacks; the
  executable grew 3.7% with no noticeable slowdown. Proof length and how much was proved: not covered. Stated,
  §V: it plans extensions to the tool and accepts incomplete specifications as enough; reading that as an answer to
  a method falling short is the oracle's.
- De Millo, Lipton and Perlis. Stated: verifications of small programs run to dozens of pages (p.276); the measure
  it prefers is reliability, judged by output and a widening range of cases handled (p.279). Stated, p.276: the authors
  grant the case of a few critical applications only for the sake of argument, say verification would then have to
  give up every other area, and still hold that a system of real-world size cannot be verified. Stated, p.277:
  shaping programs only so that they can be verified invites failure. The paper considers stronger languages and
  fully automatic verifiers and dismisses them (p.276 onward, stated). That it gives the class up is the oracle's
  inference.
- Pollack. A quantitative measure of a proof effort: not covered. Stated, §4.1: the size of a derivation and the cost
  of checking its side conditions decide feasibility. Stated, of logics and proofs of mathematics: a logic can be
  presented differently (§4.1) and a representation changed (§4.2) to make checking feasible. Reading these as
  answers to a method falling short, and carrying them to programs, is the oracle's inference.

### What the round changes

All of this paragraph is Claude's inference. No entry supplies the number the question asks for, so the bar is this
project's own and the docs must say so. Several entries share a form: named programs, each carried through
(Gries, Morgan, _A Discipline of Programming_), and two report a measure: Dijkstra a cost (proof length), Rosenblum how
well a tool worked (faults caught and missed, with reasons) and a cost (the executable's growth, §IV); the others
report none. Two entries warn against
reading a pass as a claim about practice (_Notes on Structured Programming_ §2; De Millo, Lipton and Perlis
pp.277-278), so the verdict is worded as "the subset proves these programs", never "the subset is useful for array
code in general". The list in row 2 is taken from programs the entries work or set, which is the nearest the store
comes to saying what a method of this kind is expected to reach.

## Answer

Confirmed by Lars, 2026-11-28, one row at a time: "T37R1: A fixed list of small programs over read-only arrays first,
then attempt a share of ticket 35's real functions proved, setting the threshold, if any, after the fact to the share
that is proven", "T37R2: OK", "T37R3: OK", "T37R4: OK". Resolving now, during a peer session's eval run: "1: OK".

Ticket 35, "Real-world programs for the verifier", is still `proposed`. This answer depends on that ticket's run
taking place, not on how its rows are answered, since the run follows the verdict and does not decide it (Claude's
reading of row 1).

1. **The verdict's meaning.** Step 5's verdict is yes when the subset states and proves a fixed list of programs over
   read-only arrays and refutes a faulty variant of each. It is a statement about that list. The docs word it so and
   label the bar as this project's own.
2. **The list.** Ten programs, each written fresh in the subset from its specification: a linear search for the first
   occurrence, the maximum, a count of occurrences, a test for order, a binary search, the sum, a test that every
   element equals a given value, equality of two arrays, the longest run of equal values in an ordered array, and
   the first value common to three ordered arrays. Each has at least one faulty variant and is proved in both array
   forms.
3. **The bar.** Every program proved with no `unknown`; every faulty variant refuted with a counterexample; no
   obligation at the 10 s solver timeout. The report gives, per program, the invariant reworks, the lines of contract
   against the lines of code, and the median solver time.
4. **After the verdict.** The run on ticket 35's real functions follows the list and does not decide the verdict. The
   share it proves is reported; a threshold, if any, is set afterwards to that share (Lars, 2026-11-28, row 1).
5. **If the verdict is no.** The packages ship for integer programs and say so; the array steps after step 5 wait; the
   report names each failing program and its cause, and a ticket decides between a stronger encoding and a smaller
   class.
