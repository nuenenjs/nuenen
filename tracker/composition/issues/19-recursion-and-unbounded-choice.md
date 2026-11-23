# Recursion and unbounded choice

Type: research
Status: resolved
Resolved: Claude, 2026-11-23. Research ticket. Provisional: it places recursion in the spec's order of work, which
ticket 16, "How far proof reaches ordinary TypeScript" set and Lars has yet to confirm.
Blocked by: 17

## Question

The spec defers recursive procedures and unbounded nondeterminacy. What do the sources now in the store give for
each: a rule for recursive procedures and their termination, and a treatment of unbounded choice? What would the
calculus need to add, and what stays out of the first slice?

## Answer

From the three book consults of 2026-11-23, condensed in `.scratch/research/oracle-books-2026-11-23.md`
(git-ignored).

**Recursion: none of the three books gives a rule. The store gives a partial-correctness rule (EWD372) and a
termination method for loops, but no rule for recursive calls with termination or parameters.** Later consults of
2026-11-23 found EWD372 (1973) proving a recursive procedure's pair by assuming it at the inner calls, limited to
parameterless, deterministic procedures without locals, which keeps termination as a separate hypothesis and gives no
method to establish it; and _Predicate Calculus and Program
Semantics_ Ch.9 proving loop termination by well-founded induction over a variant in a proof free of program concepts
(per the oracle). Ticket 34, "The recursion rule's unsourced half", records them.

- _A Discipline of Programming_ leaves procedures and recursion out on purpose. Its preface says a loop needs a
  recurrence over predicates, while general recursion needs one over predicate transformers, which it judges much
  harder (per the oracle).
- _The Science of Programming_ Ch.12 assumes procedures are not recursive. Ch.18 builds loops directly for
  problems often solved by recursion, and shows the recursive versions without proving them (per the oracle).
- _Predicate Calculus and Program Semantics_ has no semantics for recursive procedures. Its index points to one
  remark (per the oracle).
- What the store does give is a rule for non-recursive calls. _The Science of Programming_ Ch.12 proves the callee's
  precondition with the arguments substituted. The caller then assumes the postcondition for every value the call
  could return (per the oracle).

What the calculus would add, as Claude's inference from outside the store:

1. Contract calls first. A call to a contracted function is checked through its contract by the rule above. This is
   step 4 of the spec's order of work.
2. A recursive call is then checked the same way, assuming the function's own contract. A variant must decrease at
   each recursive call, so the assumption is well founded.

The second step has a partial source in the store: EWD372 for assuming the function's own contract, and
_Predicate Calculus and Program Semantics_ Ch.9 for the variant's method, given there for loops. Applying the variant
to recursive calls, and extending the rule to parameters and locals, has none, so the docs label those parts as this
project's own, as ticket 34 proposes. The spec keeps recursion at step 6.

**Unbounded choice: _A Discipline of Programming_ and _Predicate Calculus and Program Semantics_ disagree.**

- _A Discipline of Programming_ Ch.9 shows that every construct is continuous, because every guard set is finite. It
  follows that no program in the book's language can always terminate while choosing from an infinite set of values,
  and the book argues that admitting one would stand in the way of implementing the language (per the oracle).
- _Predicate Calculus and Program Semantics_ admits unbounded choice and calls the old ban a defect it removes. Its
  loop theorem uses any well-founded order and no continuity. The iterated form of a loop's weakest precondition
  is proved for continuous bodies, and Ch.10 shows it can fail without continuity (per the oracle).

What the calculus would add: a statement that picks a value from an unbounded set, laws tagged by whether they need
continuity, and variants over well-founded orders beyond the natural numbers. Ticket 17, "Check the spec against the
three books" put the law tags and the variant orders in the spec. So only the statement itself stays out.

**What stays out of the first slice:**

- Recursive procedures stay at step 6.
- A statement with unbounded choice stays out of every planned step. A `bigint` program has no such statement. Every
  guard set the subset lowers is finite, so continuity holds for everything `lang-typescript` produces.
- Lexicographic variants are cheap once the variant is a tuple, and they come right after the first slice. The spec
  now says so.
