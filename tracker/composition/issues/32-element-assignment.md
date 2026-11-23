# Element assignment

Type: prototype
Status: open
Blocked by:

## Question

Step 5 of [the spec](../spec.md) admits read-only arrays (`readonly bigint[]` and `BigInt64Array`). Ticket 18, "Arrays
in the calculus and the verifiable subset", planned element assignment after step 5 and left open whether a store is
checked against a proved range at run time or proved as an obligation. What does element assignment cost the solver
when loop invariants quantify over an array that changes, and which of the two choices does a spike support? Which
array parameters become mutable, and how is aliasing between two parameters refused or handled? After that, which
operations that move or resize an array's domain (push, pop, slicing) are worth admitting?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (items 5e and 5f), after Lars's ruling "Opening the
wayfinder tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- Ticket 18: read-only arrays proved in a spike (`indexOf`, 10 of 10 obligations); element assignment is planned after
  step 5; the checked-store or proved-range choice is open; resizing operations come after element assignment
  (Claude's choice).
- The spec lists the solver cost of quantified invariants over changed arrays as an unmeasured risk.
- Parameters are unassignable in the subset (ticket 20, "The shape of contract calls"), so a mutable array parameter is
  a change to that rule.
- The spike runs under lars-mode's prototype playbook in `.scratch/spikes/32-element-assignment/`.
