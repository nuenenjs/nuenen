# How programs and predicates are written

Type: grilling
Status: proposed
Blocked by: 01, 02, 03, 06

## Question

How does a user write a program and its specification: as data built with a TypeScript API (programs as values), as
ordinary TypeScript functions with contract calls, as a guarded-command notation in template literals, or a mix? Which
of these can the calculator, the lint rules and the test API all read, and what does each cost a user who only wants
run-time checks?

Lars, 2026-11-22, adds an option: "Another potential idea that could be part of a proposal/API design is a DSL via
tagged template literals with runtime validation (Zod, for example)".

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor. Evidence: the two spikes, the prior-art research ("Verification and
testing prior art"), and the oracle consults (`.scratch/research/oracle-*.md`).

1. **The meaning lives in data.** A program (skip, abort, assignment, composition, alternative and repetition over
   guarded commands) and its predicates are immutable values built by a fully typed builder API. The calculator, the
   interpreter, the checker and any exporter all read the same value. Evidence: measured in "Spike: a
   weakest-precondition calculator and a solver" (one value served the solver and the run-time evaluator) and "Spike:
   one contract, three surfaces" (function predicates cannot be proved). The oracle's inference from the manuscripts
   (EWD418, EWD472) is that a library computing weakest preconditions over programs as data fits the method, with the
   user supplying the invariant and variant of every loop.
2. **A loop carries its invariant and variant as fields, and nothing computes them.** The variant is a `bigint`
   expression. Evidence: stated in EWD418 and EWD472 that inventing the invariant and variant is the creative part.
   EWD592's summed variants become a function that combines per-command measures (Claude's design).
3. **A guarded-command notation is a tagged template that desugars to the data.** ``gcl`...` `` is parsed once per
   call site; its holes carry values (`bigint`s, predicates, program fragments), never spliced text, and are validated
   with any Standard Schema validator, Zod included, as Lars proposed. Evidence: measured in the research (parse once,
   Zod holes) and in the contract spike (a tag's text is invisible to the type system). The notation keeps the
   calculus's own rules: guard sets are unordered, mixing conjunction and disjunction needs brackets, there is no
   truthiness and no `number` arithmetic. Evidence: EWD1300's conventions (stated); applying them to an embedded
   notation is the oracle's inference.
4. **The text of the notation is checked statically by an ESLint rule**, not by the type system; a plain call
   `gcl('...')` with a type-level parser stays possible for short snippets (measured: a string literal can be parsed,
   within about 1,000 recursion steps).
5. **Ordinary TypeScript functions get call-shaped contracts** that are real functions: `requires`, `ensures`,
   `invariant`, `decreases`, `old`, with predicates passed as thunks so a bundler can erase them (measured in the
   research). These are checked at run time and by sampled tests, and reported as checked, never proved, unless the
   function is linked to a program value whose obligations were discharged.
6. **No annotation comments.** Lars dislikes them, and the research shows comments are strings no checker sees.
   Emitting LemmaScript's comments from a program value, to reach its provers, stays in the fog as an optional exporter.
7. **The interpreter chooses among true guards with a seeded choice**, not the first listed, so a program that relies
   on hidden order fails a test. Evidence: the oracle's inference from EWD418; the seed makes the choice reproducible.

What changes for a consumer: two entry points, the builder or the tag, both producing the same program value; and
contracts for ordinary functions. How to undo: each layer is a separate entry point, so the tag or the contracts can be
dropped without touching the core.
