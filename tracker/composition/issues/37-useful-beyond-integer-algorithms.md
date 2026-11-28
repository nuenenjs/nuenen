# Useful beyond integer algorithms

Type: grilling
Status: claimed
Blocked by: 35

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
