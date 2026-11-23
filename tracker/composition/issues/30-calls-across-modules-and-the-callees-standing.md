# Calls across modules and the callee's standing

Type: grilling
Status: open
Blocked by:

## Question

Step 4 of [the spec](../spec.md) proves calls to contracted functions in the same module: the caller proves the
callee's precondition with the arguments substituted and assumes its postcondition. `lower` takes one module tree, so a
call to a function in another file has no contract in view. How does `nuenen check` reach a callee's contract in
another module? Must that callee be proved in its own proof manifest first, and what premise does a call to an
unverified callee, or one outside the subset, add to the caller's results? What does the command report when the
callee's manifest is stale or missing?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (item 4g), after Lars's ruling "Opening the wayfinder
tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- `lower` works over one module tree and one function node (spec, `lang-typescript`).
- The proof manifest records digest, obligations, results, premises and package versions, and a stale digest fails the
  command (spec, `cli`).
- Ticket 19, "Recursion and unbounded choice": _The Science of Programming_ Ch.12 gives the call rule used for calls in
  one module (precondition proved with arguments substituted, postcondition assumed).
- Every result carries premises (spec, `check`), so "rests on an unproved callee" would be a premise.
- This sets a contract and public vocabulary, so it stays a proposal until Lars confirms it.
