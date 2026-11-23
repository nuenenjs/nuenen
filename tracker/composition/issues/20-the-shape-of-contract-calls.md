# The shape of contract calls

Type: grilling
Status: proposed
Blocked by: 16, 17

## Question

Contracts are calls in a function body, read as syntax for proof and run as checks. Two points are open: the loop
contract's call name, since "invariant" belongs to loops in the calculus, and how `ensures` sees a function's result
at run time (a wrapper around the function, or a statement form that only tests and proof check). What are the call
names and the call shapes?

## Answer (proposed, 2026-11-23; Lars confirms)

Resolved through the oracle where it settles the question (Lars, 2026-11-23: "When grilling tickets can be resolved
via the oracle, do so"). The call names are public vocabulary, so the ticket stays proposed until Lars confirms. The
consults are condensed in `.scratch/research/oracle-books-2026-11-23.md` (git-ignored).

**Call names.** Recommendation: `requires`, `ensures`, `old`, `invariant`, `variant`, `forall` and `exists`.

- `invariant` is the word all three books use for the relation a loop keeps. The worry in the question was a clash,
  but the call means exactly what the calculus means, so it does not clash.
- `variant` names the decreasing function, as in _Predicate Calculus and Program Semantics_. _The Science of
  Programming_ says "bound function", and the _A Discipline of Programming_ oracle advised against `bound`. That book
  also uses "bound" for array bounds and for bounded choice (per the oracle).
- `old(x)` is the value of a parameter on entry. Neither book has such an operator. _The Science of Programming_ Ch.6
  names entry values with extra identifiers fixed in the precondition, per the oracle. The lowering does the same: a
  fresh name equal to the parameter on entry, so no user name is captured. This closes the interrogation's finding on
  reassigned parameters.

**Where the loop calls go.** At the head of the loop body. _The Science of Programming_ puts its annotations just
above the loop (per the oracle). A call at the head of the body runs at every iteration, and a call above the loop
runs once, so the body is the place that checks each step at run time. The lowering reads the calls as the loop's
annotations wherever they run.

**How `ensures` sees the result.** Recommendation: a statement form that only tests and proof check.

- The call is `ensures((result) => ...)` at the top of the body, beside `requires`. It does nothing at run time, and a
  bundler deletes it like the other contract calls.
- `check` reads it through `lower`, and `testing` evaluates it on the value the real function returns.
- A wrapper was rejected. It changes the exported function's identity, its name, and its `length`, and a bundler
  cannot strip it by deleting one call. It would also add a run-time check to code whose result is proved, or, outside
  the subset, a check that tests already make.
- Cost: code outside the subset gets no production check of its postcondition. Its `ensures` is checked by sampling in
  tests only. If production checks are wanted later, an opt-in wrapper can be added without changing the statement
  form.

**What changes in the spec once Lars confirms:** the two "Open for `pstack:architect`" lines under `contracts` become
these decisions. The names go into the `contracts` package's own glossary when it lands, not the workspace's
`GLOSSARY.md`, which defines the workspace's words only.
