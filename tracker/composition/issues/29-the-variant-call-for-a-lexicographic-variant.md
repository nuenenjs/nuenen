# The variant call for a lexicographic variant

Type: grilling
Status: proposed
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. A lexicographic variant is one variant whose value is a tuple, compared component by component from the left.
   _Predicate Calculus and Program Semantics_ Ch.9 states its loop theorem for one variant of any type over a
   well-founded set, and builds lexicographic order on fixed-length tuples as one such set (per the oracle).
2. Each component needs only to be a natural number while the invariant and a guard hold; no upper limit is needed. That follows from
   the Ch.9 theorem (per the oracle). _The Science of Programming_ Ch.17 asks for constant upper and lower limits on
   each component (per the oracle); the oracle infers the limits are there so the tuple can be reduced to one
   integer. The packages follow the general theorem.
3. A component that grows can be ranked by its negation, as _The Science of Programming_ Ch.17 does in one example;
   another Ch.17 example writes growing quantities as distances to fixed limits (per the oracle). With
   natural-number components, the packages take the distance form and not the negation.
4. The first slice's form, `variant(() => n - r)`, stays valid under every option below.
5. Nested loops need no tuple: each loop keeps its own variant, as _A Discipline of Programming_ Ch.8 and Ch.25 do
   (per the oracle). A tuple is for one loop whose steps trade one quantity against another.
6. In the chapters the consults read, all three books use one decreasing quantity per loop; none writes one loop's
   variant as several quantities that must each fall (per the oracle). _A Discipline of Programming_ and _The Science of Programming_ also fold several
   quantities into one integer by a sum or a weighted sum. The nearest exception, _A Discipline of Programming_ Ch.24,
   argues informally that each of two guarded commands fires only finitely often, and never combines the claims.
7. Lars, 2026-11-23: "Generally, oracle takes priority over aligning with prior art, especially where they conflict.
   When the oracle doesn't hold an opinion, consider prior art as inspiration." Items 1 to 6 therefore decide the
   meaning; prior art informs only the spelling (body, Prior art).
8. In the parts read, no book gives a report form for a failed termination argument (second-round consults and
   gates; unread parts are listed there). The books do detect failures: _A Discipline of Programming_ Ch.6 defines a
   per-command check that a command lowers the bound, and Ch.7 uses it to reject a first bound and pick another (per
   the `oracle-reviewer` gate). _The Science of Programming_ shows failures by example: a first bound reweighted after
   looking at each command's effect (Ch.17), and a loop shown in words to stop too early (Ch.15).
   Row 2 is this project's own design; its blame rule follows the lexical order's definition in _Predicate Calculus
   and Program Semantics_ Ch.9 (the oracle's inference).

### What the decision turns on

| Form                                       | `lower` reads                                | Subset or lint change                  | Reads as                      |
| ------------------------------------------ | -------------------------------------------- | -------------------------------------- | ----------------------------- |
| A. `variant(() => a, () => b)`             | Each argument as one component, first leads  | `variant` takes one or more arrows     | One variant, a list of parts  |
| B. `variant(() => [a, b])`                 | The returned array literal as the tuple      | An array literal admitted in one place | One variant, one tuple        |
| C. `variant(() => a); variant(() => b);`   | Consecutive calls as components, first leads | Several `variant` calls per loop       | Two variants, each must fall  |
| D. One integer, `variant(() => a * K + b)` | As today                                     | None                                   | One number; `K` must be found |

### What each source gives

| Source                                     | Position                                                                                    | Gated |
| ------------------------------------------ | ------------------------------------------------------------------------------------------- | ----- |
| _Predicate Calculus and Program Semantics_ | One variant of any type over a well-founded set; lexicographic tuples are one such set      | Pass  |
| _The Science of Programming_               | A bounded tuple that falls lexicographically suffices, or fold it into one weighted integer | Pass  |
| _A Discipline of Programming_              | One integer per loop; sums quantities, or gives each nested loop its own measure; no tuple  | Pass  |
| Type probe (TypeScript 7.1.0-beta)         | A and B both type-check; each refuses zero parts or a part that is not a `bigint`           | No    |
| Prior art (twelve tools, body)             | A's list in one clause: Dafny, Verus, Why3, SPARK. B's tuple: Lean, ACSL. C: none           | No    |

"Pass" is the `oracle-reviewer` gate of 2026-11-23 against that book's entry, after revisions; the probe and the
prior-art rows are not gated. In the parts read, no book gives a report form for a failure (item 8). The store does not fall short on the meaning: it settles that a
lexicographic variant is one tuple-valued quantity. It is silent on how a TypeScript call should look, which is public
vocabulary.

### What only Lars can decide

1. **The form of a lexicographic variant.** Options A, B, C, D above. Recommendation: A, several arrow arguments to
   one `variant` call, most significant first. It keeps ticket 20's rule that each contract call takes arrow functions,
   needs no exception to the subset's ban on array literals, and keeps one call per variant, which is the sources'
   shape. B is the close second: it mirrors the single tuple most literally, at the cost of a special case in the
   allowlist and an array built on every step when the loop calls run. C is not recommended: two calls read as two
   variants that must each fall, which is a different and stronger claim, and a form the books never use in the chapters read (items 1
   and 6).
   D needs no new form but only fits components with constant limits. Prior art spells it as A in Dafny, Verus, Why3
   and SPARK, as B in Lean and ACSL, and never as C; it does not change the recommendation.
2. **What a refuted step reports.** Recommendation: the counterexample's state before and after the step, each
   component's value in both, and the component to blame, named by its position and source text: the first whose
   value changed, which rose, or, if none changed, that nothing fell. The decrease stays its own obligation, apart from
   keeping the invariant. No hint that a reordering would prove it. None of the prior-art failure messages read names a component.

Round table: row 2 hangs on row 1 only through the word "component" and can be answered with it in round 1.

### What belongs to other tickets

- [Ticket 18, "Arrays in the calculus and the verifiable subset"](18-arrays-in-the-calculus-and-the-subset.md): array literals
  as values, which option B would have to stay apart from.
- [Ticket 34, "The recursion rule's unsourced half"](34-the-recursion-rules-unsourced-half.md): a variant for
  recursive calls, which would reuse this form.

## Errata

- The blame rule (brief row 2; body, "What a refused or refuted variant reports" and Answer): was "the first component
  that did not fall while all earlier ones stayed equal"; now the first component whose value changed, which rose, or,
  if none changed, that nothing fell, after the second-round consult on the lexical order. Commit: the one that adds
  this line.
- No separately stated quantities (brief item 6): narrowed to "no variant as several quantities that must each fall",
  after the second-round consult found _A Discipline of Programming_ Ch.24's two side-by-side finiteness claims.
  Commit: the one that adds this line.
- The `oracle-reviewer` gates (brief items 2, 3, 6 and 8, the Answer; body, second-round consults and Options):
  the bound condition now names the invariant with the guard; the reason for _The Science of Programming_'s limits is
  marked as the oracle's inference; the negatives are limited to the chapters read; item 8 says "no method or report
  form" and credits the book's examples; the loop-guard principle moved from Ch.14 to Ch.15; the per-command claim is
  limited to one Ch.17 example; and the options' running example was replaced with Claude's own job-queue loop, whose
  first version resembled a Ch.17 example. Item 8 and its body lines no longer say the books give no method of
  diagnosis: _A Discipline of Programming_ Ch.6 and Ch.7 detect a bound that fails to fall; only a report form is
  missing. The oracle's inference that every loop moves one integer now names its exceptions. Commit: the one that
  adds this line.

## Question

Step 4 of [the spec](../spec.md) adds lexicographic variants: a loop whose termination is argued by a tuple of
natural numbers that falls in lexicographic order. In `calculus` a tuple is plain data, but in a TypeScript function
the loop's variant is written as a `variant` call (ticket 20, "The shape of contract calls"), and an array literal is
outside the verifiable subset. How does a developer write a lexicographic variant in TypeScript: several arguments to
one `variant` call, several `variant` calls in order, an arrow function returning a tuple admitted as a special form,
or something else? What does a refused or misordered tuple report?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (item 4i), after Lars's ruling "Opening the wayfinder
tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- Ticket 20, "The shape of contract calls", decided the name `variant` and that loop calls sit at the head of the loop
  body; it fixed no tuple form.
- Ticket 17, "Check the spec against the three books", and ticket 19, "Recursion and unbounded choice", place
  lexicographic variants in step 4 and call them cheap once the variant is a tuple.
- The verifiable subset excludes array literals (spec, Verifiable subset).
- The `calculus` builder already takes a natural-number variant; a tuple is its generalisation.
- This is public vocabulary, so it stays a proposal until Lars confirms it.

## Consults (2026-11-23)

One question each to _Predicate Calculus and Program Semantics_, _The Science of Programming_ and _A Discipline of
Programming_: how a termination argument that rests on more than one bounded quantity is
stated, and whether the decreasing quantity is written as one tuple, as separate quantities, or otherwise. In the
oracles' words, restated; "stated" is what the oracle found in the source, "inferred" its own or Claude's reading.

**_Predicate Calculus and Program Semantics_** (Ch.9 read in full; Ch.6 to 8 and 10 to 12 not read).

- Stated: the loop theorem takes one variant whose type is any ordered domain and asks that it lie in a well-founded
  subset while the invariant and the guard hold, and that each step take it strictly lower. The proof inducts over
  the well-founded set and does not need or-continuity of the body; with or-continuity, the naturals would suffice.
- Stated: well-foundedness is shown equivalent to valid induction over the set and to every falling chain being finite.
- Stated: lexicographic order is defined between tuples of one fixed length whose components come from a partial
  order, and well-founded components give a well-founded tuple order. The book calls it the usual way to build
  elaborate well-founded orders from plain ones.
- Stated: its one worked example is a game, not a loop; the tuple shrinks at every move, so play ends, although the
  start does not bound the number of moves.
- Inferred (oracle): the decreasing quantity is one tuple-valued object; the book has no form with separate
  quantities or a pair of functions, and shows no lexicographic variant on an actual loop.

**_The Science of Programming_** (Ch.11, 15, 17, 23 and Appendix 3 read in full).

- Stated, Ch.11: the loop theorem uses one integer bound function, positive while the loop can run and lowered by at
  least one per step. The book notes that "variant function" is the older name.
- Stated, Ch.17: lexicographic order on pairs is defined and extended to longer tuples. Its theorem 17.3, given
  without formal proof, says a pair that falls lexicographically at every step, with each component between constant
  limits, ends the loop, and gives one integer bound as a weighted sum: the leading component scaled by the range of
  the next. Triples and longer tuples are said to work the same way, without a general formula.
- Stated, Ch.17: once such a tuple is found, the integer bound need not be written out unless it helps.
- Stated, Ch.17: one application has a quantity that grows; the book ranks the pair with that component negated, so
  the pair still falls at every step.
- Stated, Ch.15: every bound there is a single integer expression, some of them sums or weighted forms.
- Inferred (oracle): the tuple is a convenience reduced to the integer theorem, which is why each component needs
  constant limits. No well-founded set appears in the parts read; no nested or separate bound functions either.

**_A Discipline of Programming_** (Ch.5 to 9, 14, 16, 23, 25 and 27 read in full; the other parts were left for the
second round).

- Stated, Ch.6: the termination theorem uses one integer function of the state, at least zero while the invariant and
  a guard hold, and lowered by at least one by each selected guarded command. No other ordered set is offered.
- Stated, Ch.7 and Ch.8: where termination rests on several quantities, they are folded into one integer, by a sum or a
  weighted sum. In one exercise one quantity rises while another falls, and the hint adds them.
- Stated, Ch.8: a small theorem lets an inner loop count as one step that lowers the outer loop's measure, while the
  inner loop has its own termination argument. Ch.25 gives each of three nested loops its own measure and never
  combines them.
- Stated, Ch.8: an order on permutations that compares at the first differing position appears as problem data, not
  as a termination order.
- Inferred (oracle): integer bounds suffice in this calculus because Ch.9 rules out unbounded choice; the book does not
  draw that link. No tuple bound, no named lexicographic termination order and no well-founded set in the parts read.

From these Claude infers: all three sources write one decreasing quantity per loop. A tuple is one value, and none
splits it into several separately stated variants. Nested loops need no tuple: _A Discipline of Programming_ Ch.8
gives each loop its own variant, which the packages already support, since each `while` has its own `variant` call.
The packages can follow the general theorem of _Predicate Calculus and Program Semantics_ Ch.9, which needs only
natural-number components, rather than _The Science of Programming_'s constant limits, which exist to reach one
integer.

## Consults, second round (2026-11-23)

Lars approved this round: "Extra consult and gate for ticket 29 before you decide: OK". One call per entry: the parts
of _A Discipline of Programming_ the first round left unread, and, for all three books, whether they say how a failed
termination argument is shown or diagnosed (row 2 of the brief).

**_A Discipline of Programming_** (Foreword, Preface, Ch.0 to 4, 10 to 13, 15, 17 to 22, 24 and 26 read in full;
the Foreword's and Preface's first pages are missing from the conversion).

- Stated, Ch.13: the order on permutations is the problem's specification; the loops there get no termination
  argument of their own beyond the linear search theorem (Ch.12, argued by contradiction with no explicit bound).
- Stated, Ch.24: one inner loop has two guarded commands, and each is argued on its own to fire only finitely often.
  The two claims sit side by side and are never combined into one expression, a pair or an order. Elsewhere in Ch.24
  termination rests on one count that rises toward a fixed limit.
- Stated, Ch.4: the loop's semantics counts selections with a natural number; no other order appears.
- Stated, Ch.26: a loop whose two branches share one guard is shown, by working the semantics, to have no termination
  guarantee when the guard starts true; a program with no proof of termination is made honest by capping its guard.
- Not found in the parts read: what to point to when a bound fails to fall or goes negative, or how a wrong first
  bound is noticed and replaced. The Preface calls attention to termination a valuable design heuristic.
- Inferred (oracle): most loops read move one integer toward a limit; the exceptions are Ch.12's argument by
  contradiction, Ch.24's two separate finiteness claims, and loops given no measure at all. No tuple or lexicographic
  measure anywhere in the parts read.
- Found by the `oracle-reviewer` gate in parts the first round read: Ch.6 defines, per guarded command, the condition
  under which it lowers the bound, and splits each command's obligation into keeping the invariant and making
  progress; Ch.7 uses that check to show a first candidate bound fails for some commands and replaces it. A method of
  detection, not a report form.

**_The Science of Programming_** (Ch.6, 11, 13 to 17 read in full; 19 parts unread).

- Stated, Ch.11: every point of the loop checklist is phrased as something to show; nothing says what to do when one
  fails or how to record the failure.
- Stated, Ch.16: a failed invariance proof is shown by naming the conjunct the implication cannot reach, then repaired
  by restoring a conjunct; no failing state is given.
- Stated, Ch.15: a first loop that stops too early is shown by a scenario told in words, the nearest thing to a
  counterexample in the parts read. A bound gains an extra term so that one guarded command also lowers it.
- Stated, Ch.17: one first bound, an unweighted sum, is seen to fail by looking at what each guarded command does to
  each term, and is replaced by a weighted one. One worked tuple example argues command by command which component
  drops; the others argue the drop for a whole step at once. No example shows a tuple failing.
- Stated, Ch.14: alternative guards should be strong, so that an error aborts. Stated, Ch.15, referring back: loop
  guards should be weak, so that an error loops rather than ends with a wrong answer.
- Inferred (oracle): the per-command reasoning would locate the failing command and component, but the book never
  says so.

**_Predicate Calculus and Program Semantics_** (Ch.9, 10, 12 and the subject index read in full).

- Stated, Ch.9: a set fails to be well-founded exactly when it holds an infinite falling chain. The loop theorem has
  two premises: the invariant and the guard put the variant in the well-founded set, and each step from such a state
  ends with the invariant restored and the variant strictly lower.
- Stated, Ch.10: a run that never ends either runs the body infinitely often or gets stuck in one run of the body; the
  states from which each can happen are characterised exactly by fixpoints.
- Not found: any method for exhibiting a failed variant, or for blaming one component of a tuple.
- Inferred (oracle): a refuted second premise is a state where the step can diverge, end without the invariant, or end
  without the variant falling, so a failure of that premise alone does not say which part broke. Under the lexical
  order, a step fails at the first position where the new value differs from the old and is not lower; if every
  position stays equal, nothing fell.

From this round Claude infers: in the parts read, no book gives a report form for a failed termination argument, so
row 2's report is this project's own design. The blame rule in it follows the lexical order's definition (_Predicate Calculus and Program
Semantics_ Ch.9) and the per-command, per-component reasoning of one example in _The Science of Programming_ Ch.17. Reporting the
two halves of the second premise as separate obligations matches the five loop obligations `check` already names,
and the split of each command's obligation into invariance and progress in _A Discipline of Programming_ Ch.6.

## Options

Each option below is written for the same single loop (not two nested ones), Claude's own example: a job queue with
`queued` jobs waiting, where one step either retries the current job, spending one of its `tries`, or drops it and
takes the next, which refills `tries` to `maxTries`. The components are `bigint` expressions in the subset.

### A. Several arrows to one call: `variant(() => queued, () => tries)`

- `lower`: reads each argument as one component, the first the most significant, and builds the `calculus` tuple
  variant. A single argument is today's natural-number variant. The arity check changes from exactly one argument to
  one or more; each argument must be an arrow function whose body is a `bigint` expression in the subset.
- Subset and lint: no new expression form. The acceptance function that `lower` and the `verifiable` rule share admits
  more arguments to `variant` and nothing else. The `lint-calculus` rule "a loop has its invariant and its variant" is
  unchanged.
- Type: `variant(...measures: [() => bigint, ...(() => bigint)[]])`. Measured with TypeScript 7.1.0-beta
  (`.scratch/spikes/29-variant-call/probe.ts`): two arrows type-check; no argument, and a part that returns a
  `number`, are refused by the compiler.
- Run time, at `'all'`: each arrow runs and its value is checked to be at least zero. A falling check needs the
  previous step's values, as the single variant does; that is the same open point for every option.
- Reads, to a developer new to the domain: "the loop ends because this list of counts falls, the first count first".
  Argument order carries the precedence, as in a sort by several keys; the docs must say so once.

### B. One arrow returning a tuple: `variant(() => [queued, tries])`

- `lower`: reads an array literal as the tuple, but only as the whole returned expression of the `variant` arrow,
  with two or more elements, no spread and no holes. Anywhere else an array literal is refused as now.
- Subset and lint: the allowlist gains a rule that depends on where the node sits. The shared acceptance function keeps
  `lower` and `verifiable` in step, but a developer meets an array literal that is allowed in one place and refused
  everywhere else. Once step 5 brings read-only arrays (ticket 18), the variant's literal must not be read as an array
  value.
- Type: `variant(measure: () => bigint | readonly [bigint, bigint, ...bigint[]])`. Measured with the same probe: the
  literal is typed as a tuple by context; a one-element literal, a part that is a `number`, and a tuple held in a
  variable first (which widens to `bigint[]`) are refused. The last one means a developer cannot name the tuple, which
  is in line with ticket 20's rule that the argument is an arrow written in place.
- Run time, at `'all'`: one array is built per step. Removed with the other loop calls at `'requires'` and `'none'`.
- Reads: closest to the sources' single tuple and to the `calculus` value. A JavaScript developer may expect the array
  to be compared some other way; JavaScript has no tuple comparison, so the docs must define it.

### C. Consecutive calls: `variant(() => queued); variant(() => tries);`

- `lower`: gathers the `variant` calls at the head of the body in order and builds the tuple.
- Subset and lint: several `variant` calls per loop become legal; a second `variant` call is today a mistake that a
  check would catch.
- Reads: two `invariant` calls naturally mean that both hold, so two `variant` calls read as two variants that must
  each fall. That is a stronger claim than the lexicographic one, and the loop above would then fail for a reason the
  developer did not write. In the chapters the consults read, no book writes one loop's variant as several
  quantities that must each fall (consults above), and JML and SPARK, which allow several variant clauses on one loop, check each clause on its own (Prior art).
- Run time: each call sees one component and cannot tell whether an earlier one fell, so no call can check the
  ordering on its own.

### D. No new form: fold the tuple into one integer

- The developer writes `variant(() => queued * (maxTries + 1n) + tries)`, as _The Science of Programming_ Ch.17 does with
  its weighted sum (per the oracle).
- Needs no change anywhere. It works only when each later component has a limit written in the state, and the weight
  must be found by hand; a wrong weight is reported as a falling step refuted, with no hint why.
- It stays available under every other option.

## Prior art

Lars, 2026-11-23, on the order of authority: "Generally, oracle takes priority over aligning with prior art,
especially where they conflict. When the oracle doesn't hold an opinion, consider prior art as inspiration." So the
consults decide what a lexicographic variant is: one tuple-valued quantity per loop, the only form the books use in
the chapters read.
Prior art informs only the TypeScript spelling, which the books leave open. Lars asked for it: "For the TypeScript
syntax, consult prior art."

Each row was read on 2026-11-23 in the source named; "read" is what the page or code shows, "inferred" is Claude's.

| Tool                     | Surface form                                               | Shape                                  | Order                      | Failure shown as                                                                                                                                                    |
| ------------------------ | ---------------------------------------------------------- | -------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dafny                    | `decreases m, n`                                           | One clause, a list                     | First leads (read)         | "decreases expression might not decrease" (read, in LemmaScript's tutorial)                                                                                         |
| Verus                    | `decreases m, n,`                                          | One clause, a list                     | First leads (read)         | Not read                                                                                                                                                            |
| Why3                     | `variant { t1, t2 }`, each term optionally `with` an order | One clause, a list                     | Not read (inferred: first) | Not read                                                                                                                                                            |
| SPARK                    | `pragma Loop_Variant (Decreases => R, Increases => I)`     | One pragma, a list                     | Textual, first leads       | At run time, compared with the previous iteration in textual order up to the first unequal pair, which must have moved the right way; else `Assertion_Error` (read) |
| Lean 4                   | `termination_by (j, j - i)`                                | One tuple value                        | First leads (read)         | "failed to prove termination" with the goal left open (read)                                                                                                        |
| Frama-C ACSL             | `loop variant (x, y) for lexico;`                          | One tuple value, a relation you write  | As the relation says       | Not read                                                                                                                                                            |
| Creusot                  | `#[variant(x)]`                                            | One term; no tuple shown in the guide  | -                          | Not read                                                                                                                                                            |
| JML                      | `decreasing E;`, one or more clauses per loop              | Separate clauses, each `int` or `long` | None                       | Each clause desugars to its own checks (read), so several clauses each must fall (inferred)                                                                         |
| Theorem (TypeScript)     | `decreases(() => n)` at the loop head                      | One call, one arrow; no tuple shown    | -                          | A counterexample per failed obligation (read, for other obligations)                                                                                                |
| LemmaScript (TypeScript) | `//@ decreases D`                                          | One expression handed to Dafny or Lean | Backend's                  | The backend's message                                                                                                                                               |
| esverify                 | None                                                       | -                                      | -                          | Termination checking is on its to-do list (read)                                                                                                                    |
| Thales                   | `/** @total */`                                            | No measure; Lean's checker decides     | -                          | Lean's message                                                                                                                                                      |

Sources: [Dafny's termination tutorial](https://dafny.org/latest/OnlineTutorial/Termination);
[Verus guide, lexicographic decreases](https://verus-lang.github.io/verus/guide/lex_mutual.html);
[Why3 syntax reference](https://www.why3.org/doc/syntaxref.html) (the `variant` grammar);
[SPARK reference manual, statements](https://docs.adacore.com/spark2014-docs/html/lrm/statements.html) (pragma
Loop_Variant: syntax, legality rule 7, dynamic semantics);
[Lean reference, recursive definitions](https://lean-lang.org/doc/reference/latest/Definitions/Recursive-Definitions/);
ACSL's `lexico.c` and `speclang_modern.tex` in `github.com/acsl-language/acsl` at `3bec000`; Creusot's
`guide/src/termination.md` in `github.com/creusot-rs/creusot` at `be0e515`;
[JML reference manual, ch.13](https://www.cs.ucf.edu/~leavens/JML/jmlrefman/jmlrefman_13.html);
[Theorem's README](https://github.com/theoremts/theorem); the local clone
`midspiral/LemmaScript` at `v0.6.11-10-g0716641` (`SPEC.md` §4, `SPEC_LEAN.md` §6.4,
`tools/src/extract.ts`); [esverify's README](https://github.com/levjj/esverify);
[Thales's README](https://github.com/jessealama/thales). Not reached: Prusti and Whiley (their documentation pages
returned 404), tolean (Lean output like Thales, not opened), KeY and OpenJML (OpenJML's termination tutorial page is a
placeholder).

What it shows:

- No tool spells a lexicographic variant as several clauses. The two that allow several variant clauses on one loop,
  JML and SPARK, check each clause on its own, which is the reading option C invites (inferred from their semantics).
  This agrees with the consults, in which no book uses C's form.
- Four tools write one clause holding an ordered list, the first part leading: Dafny, Verus, Why3 and SPARK. That is
  option A's spelling. SPARK's run-time check is the closest to this project's `'all'` level: it keeps the previous
  iteration's values and compares them in textual order.
- Two write one tuple value: Lean and ACSL. That is option B's spelling; ACSL also needs the order written by hand.
- The TypeScript tools give no multi-part form. Theorem's `decreases(() => n)` is the same call shape as this
  project's `variant(() => n - r)`; extending it with more arrows (A) keeps that shape, while a returned array (B)
  changes what the arrow returns.
- No tool reported here names the failing component in its message (for those whose message was read).

Verdict: prior art supports A first and B second, and none supports C. It does not change the recommendation.

## What a refused or refuted variant reports

- Refused by `lower` (form): no component (option A: no argument; option B: an empty or one-element literal), a
  component that is not an arrow written in place, a component outside the subset, a spread. Each refusal names the
  node and the reason, as every refusal does.
- Refuted, "the variant is positive while a guard holds": one obligation per component, each at least zero, so the
  counterexample names the component that went negative by its position and source text.
- Refuted, "each step lowers the variant": the obligation is the lexicographic comparison of the tuple after the step
  with the tuple before. The counterexample gives the state before and after, each component's value in both, and
  the component to blame: the first one whose value changed, which rose; or, when every component kept its value,
  the statement that nothing fell. This rule follows the lexical order's definition (second-round consults). A tuple
  written in the wrong order shows up here: its leading component rises while a later one falls.
- The decrease is its own obligation, apart from "each step keeps the invariant", so a report never mixes the two;
  the loop theorem's premise bundles them (second-round consults).
- Not recommended: a hint that a reordering of the components would prove the step. It costs one more solver call per
  permutation and teaches guessing over derivation.

## Answer (proposed)

Lars, 2026-11-23, on the decision brief's two rows (the form A, and the refuted-step report): "1-2: OK". The ticket
resolves once the _Predicate Calculus and Program Semantics_ gate passes again on the final wording.

Recommendation, open until Lars confirms it, because the form of a contract call is public vocabulary and no source
decides it:

- A lexicographic variant is one `variant` call with one or more arrow functions, the first the most significant:
  `variant(() => queued, () => tries)`. Each component must be a natural number while the invariant and a guard hold; no
  upper limit is needed. One arrow is today's variant.
- `lower` refuses a call with no argument, an argument that is not an arrow written in place, and more than one
  `variant` call in a loop. The verifiable subset gains no array literal.
- A refuted step reports the state before and after it, each component's value in both, and the component to blame:
  the first whose value changed, which rose, or, if none changed, that nothing fell. A refuted bound reports the
  component that went negative.

Cost: a new arity for `variant`, which ticket 20's arity check names "refuse extra arguments"; that rule then reads
"one or more arrow arguments" for `variant` only. Option B stays the alternative if Lars prefers the single tuple
literal. The books decide the meaning (one tuple-valued variant per loop); prior art chose only the spelling, and four
verifiers spell it this way (Prior art).
