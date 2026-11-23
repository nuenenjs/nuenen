# The variant call for a lexicographic variant

Type: grilling
Status: open
Blocked by:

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
