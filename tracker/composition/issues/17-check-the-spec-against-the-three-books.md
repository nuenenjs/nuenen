# Check the spec against the three books

Type: research
Status: resolved
Resolved: Claude, 2026-11-23. Research ticket; the spec edits it names are applied. Provisional: it checks the spec
as revised by "How far proof reaches ordinary TypeScript", which is proposed until Lars confirms it.
Blocked by: 16

## Question

_A Discipline of Programming_ and _The Science of Programming_ were admitted on 2026-11-23, after every oracle review
the spec rests on. Do the spec's calculus, contracts, interpreter and testing sections agree with these two books, and
with _Predicate Calculus and Program Semantics_, admitted later the same day:
terms, laws, the loop rule, empty guard sets, definedness, and what the books leave out? Which terms should change?

Widened on 2026-11-23 to _Predicate Calculus and Program Semantics_, admitted the same day.

## Answer

Three oracle consults, one for each book admitted on 2026-11-23. Before them, two `oracle-reviewer` gates passed the
spec, one against _A Discipline of Programming_ and one against _The Science of Programming_. The consults are
condensed in `.scratch/research/oracle-books-2026-11-23.md` (git-ignored).

**Where the spec agrees** (per the oracle):

- Empty guard sets. An empty alternative aborts and an empty repetition skips (_A Discipline of Programming_ Ch.4).
  The alternative's weakest precondition in _Predicate Calculus and Program Semantics_ Ch.7 starts with the
  disjunction of the guards, so it gives the same result for an empty set (Claude's inference).
- Definedness. A read outside an array's bounds and a division by zero make an expression undefined. Both books with
  a definedness condition join it to the rest of the precondition with a conditional and (_A Discipline of
  Programming_ Ch.4; _The Science of Programming_ Ch.9). _Predicate Calculus and Program Semantics_ Ch.3 and Ch.7
  avoid the question by admitting total functions only. The spec's "is defined" condition on every partial
  operation matches the first two.
- The loop rule: an invariant, a variant, and termination as its own obligation. All three books give an invariant,
  a variant and a bound premise. _Predicate Calculus and Program Semantics_ Ch.9 folds keeping the invariant and
  decreasing the variant into one premise on the body's total transformer (per the oracle).
- Testing as no proof, and proof before code (_The Science of Programming_ Ch.13 agrees with the manuscripts).
- What the books leave out. None of them gives a rule for recursive procedures. _A Discipline of Programming_
  excludes unbounded choice, and _Predicate Calculus and Program Semantics_ admits it. The spec defers both, which
  the ticket "Recursion and unbounded choice" takes up.

**Spec changes made by this ticket** (each source claim per the oracle):

- The weakest liberal precondition is primary. The weakest precondition is that of `true` conjoined with it, and a
  loop's two transformers are extreme solutions of two equations that share one form, the liberal one weakest and the
  total one strongest (_Predicate Calculus and Program Semantics_ Ch.7 and
  Ch.9).
- Each simplifier law is tagged general, deterministic only, or continuity only. The iterated form of a loop's weakest
  precondition applies only to bodies with finite choice (_Predicate Calculus and Program Semantics_ Ch.6 and Ch.9).
- The variant ranges over natural numbers in the first slice, and lexicographic tuples come next. The loop theorem
  of _Predicate Calculus and Program Semantics_ Ch.9 holds for any well-founded order. _The Science of Programming_
  Ch.17 turns a decreasing tuple into one integer bound.
- `check` names a loop's failures by its five obligations (_The Science of Programming_ Ch.11).
- Premise 2 of "proved" now says what a real run shows. The proof is about a machine without limits. A run that
  ends without a capacity error meets the postcondition, and termination comes from the proof, never from a run
  (_A Discipline of Programming_ Ch.26).

**Terms.** The books name the loop's decreasing function differently (per the oracle):

| Book                                       | Name                                                    |
| ------------------------------------------ | ------------------------------------------------------- |
| _A Discipline of Programming_              | no single name; a bounding function written _t_         |
| _The Science of Programming_               | bound function, preferred there over "variant function" |
| _Predicate Calculus and Program Semantics_ | variant function                                        |

The spec keeps "variant". The _A Discipline of Programming_ oracle advised against "bound", which that book also uses
for array bounds and for bounded nondeterminacy. "Invariant" is common to all three books, per the oracle. The call names go to the
ticket "The shape of contract calls".

**What the consults did not cover.** No oracle opened every chapter:

| Book                                       | Chapters left unread                      |
| ------------------------------------------ | ----------------------------------------- |
| _A Discipline of Programming_              | Ch.7 and Ch.12 to Ch.25 (the problems)    |
| _The Science of Programming_               | Ch.1 to 4, 7, 8, 10, 19 to 21, appendices |
| _Predicate Calculus and Program Semantics_ | Ch.1, 2, 11 and 12                        |

The scans are OCR, so the oracles read some inequalities through the prose around them.
