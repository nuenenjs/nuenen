# The conditional expression

Type: grilling
Status: claimed
Blocked by: 35

## Question

No step of the roadmap admits the conditional expression `c ? a : b`. Should the subset take it, and at which step?
If so: what is its weakest-precondition rule in this repository's notation, what must hold of the condition and of
each branch for the expression to be defined, and may it nest?

Opened by Claude on 2026-11-28 while resolving
[ticket 35, "Real-world programs for the verifier"](35-real-world-programs-for-the-verifier.md). Lars, 2026-11-28,
answered "T35R4: OK" to the recommendation: a ticket now for `?:` only, and the other two gaps of that row (bitwise
operators with `**`, and `number | bigint` parameters) recorded as findings of the M006 run.

## What is known

- Ticket 35 counts `?:` among the refusal reasons of its 20 real functions (its refusal code R5), in 4 of them by
  Claude's reading of each function; no verifier has run on them yet.
- A port removes the refusal by rewriting the expression as `if`/`else` with an assignment, so `?:` blocks no
  function for good. It decides how many functions pass unmodified and how many edits a port lists.
- Ticket 35's run sets a baseline: the share of the set that is proved, which later runs are held to (ticket 35,
  row 3). Whether `?:` is admitted before that run changes where the baseline starts (Claude's inference).
- The store has a source for an expression that chooses a value: Hoare's _Notes on Data Structuring_ (1972) has a
  case discrimination that yields a value, and Hoare's _Hints on Programming Language Design_ (1973) and _The
  Emperor's Old Clothes_ (1981) name the conditional expression (per the oracle, ticket 35, The oracle round; each
  gate passed). _A Discipline of Programming_ has a conditional conjunction (same round). No rule for `?:` has been
  asked for yet.
- The array form does not bear on this ticket: the expression involves no array (Claude's inference).

## Candidate answer

Claude's, not decided, and not checked against any source: admit `?:` at step 4 with `bigint` or `boolean` branches
of one type, defined when the condition is defined and the chosen branch is defined, with the rule that the
postcondition holds of the first branch under the condition and of the second under its negation. An oracle round on
the entries above comes before any row goes to Lars.
