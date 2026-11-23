# The `gcl` grammar

Type: grilling
Status: open
Blocked by:

## Question

Step 4 of [the spec](../spec.md) adds `notation`: a `gcl` tagged template that desugars to the `calculus` builder,
with holes validated by Standard Schema and the text parsed once per call site, plus a `lint-calculus` rule that checks
the template's text in the editor. Ticket 8, "How programs and predicates are written", fixed that shape, that guard
sets are unordered and that mixing conjunction and disjunction needs brackets. It did not fix the grammar. What is the
syntax for statements (skip, abort, assignment and concurrent assignment, composition, alternative, repetition, local
declarations, assertions, specification statements), guards, quantifiers with dummy, range and term, `cand` and `cor`,
the division operators, and holes? Which symbols are ASCII and which, if any, have Unicode forms?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (items 4j and 4k), after Lars's ruling "Opening the
wayfinder tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- Ticket 8: programs and predicates are data with a typed builder; the `gcl` tag desugars to it; holes are
  schema-validated; an ESLint rule checks its text; no annotation comments.
- The builder's forms are settled in step 1 (spec, `calculus`), so the grammar has a fixed target.
- The names of notations are free to use; a source's wording, headings and example programs are not (AGENTS.md, What
  you write). The grammar is this project's own text, informed by oracle answers on the notation the sources use.
- This is public surface, so it stays a proposal until Lars confirms it.
