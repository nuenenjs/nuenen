# How programs and predicates are written

Type: grilling
Status: resolved
Resolved: Lars, 2026-11-23: "I don't know much about the domain so use the oracle's recommendations for the interview
round." The answer as revised after the oracle reviews stands.
Blocked by: 01, 02, 03, 06

## Question

How does a user write a program and its specification: as data built with a TypeScript API (programs as values), as
ordinary TypeScript functions with contract calls, as a guarded-command notation in template literals, or a mix? Which
of these can the calculator, the lint rules and the test API all read, and what does each cost a user who only wants
run-time checks?

Lars, 2026-11-22, adds an option: "Another potential idea that could be part of a proposal/API design is a DSL via
tagged template literals with runtime validation (Zod, for example)".

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor. Evidence: the two spikes, the prior-art research (ticket 03, "Verification and
testing prior art"), and the oracle consults (`.scratch/research/oracle-*.md`).

1. **The meaning lives in data.** A program (skip, abort, assignment, composition, alternative and repetition over
   guarded commands) and its predicates are immutable values built by a fully typed builder API. The calculator, the
   interpreter, the checker and any exporter all read the same value. Evidence: measured in ticket 07, "Spike: a
   weakest-precondition calculator and a solver" (one value served the solver and the run-time evaluator) and ticket 06, "Spike:
   one contract, three surfaces" (function predicates cannot be proved). The oracle's inference is that a library computing weakest preconditions over programs as data fits the method, with the
   user supplying the invariant and variant of every loop.
2. **A loop carries its invariant and variant as fields, and nothing computes them.** The variant is a `bigint`
   expression. Evidence: stated in EWD418 and EWD472 that inventing the invariant and variant is the creative part.
   EWD592's summed variants become a function that combines per-command measures (Claude's design).
3. **A guarded-command notation is a tagged template that desugars to the data.** ``gcl`...` `` is parsed once per
   call site; its holes carry values (`bigint`s, predicates, program fragments), never spliced text, and are validated
   with any Standard Schema validator, Zod included, as Lars proposed. Evidence: measured in the research (parse once,
   Zod holes) and in the contract spike (a tag's text is invisible to the type system). The notation keeps the
   calculus's own rules: guard sets are unordered (EWD418, EWD472, stated) and mixing conjunction and disjunction
   needs brackets (the notation manuscripts, EWD1300 among them, stated). No truthiness and no `number` arithmetic is
   the oracle's inference, as is applying these rules to an embedded notation.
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
   on hidden order fails a test. Evidence: the oracle's inference; the seed makes the choice reproducible.

What changes for a consumer: two entry points, the builder or the tag, both producing the same program value; and
contracts for ordinary functions. How to undo: each layer is a separate entry point, so the tag or the contracts can be
dropped without touching the core.

## Revised after the oracle review (2026-11-23)

The oracle's review on the EWD manuscripts (all 13 read, confidence 85/100; condensed in
`.scratch/research/oracle-review-08-notation.md`) supports points 1 and 2 strongly and changes the proposal as follows.

- **Loop results are sufficient, not weakest.** A loop's weakest precondition quantifies over iteration counts and is
  not computable in general (EWD418, EWD472, stated); with the user's invariant the calculator gives a sufficient
  precondition through the invariant theorem, with its obligations listed, and reports termination as an obligation
  of its own (a partial-correctness theorem exists, EWD418, EWD472). Both loop fields are required (EWD340 makes an
  invariant and a termination argument a rule of discipline, stated).
- **Summed variants emit cross-command obligations.** Each command's measure falls by at least 1 under that command
  and does not rise under any other; positive weights are allowed (EWD592, stated). The combining function emits
  these obligations; it does not just add measures.
- **No distribution over disjunction for nondeterministic statements.** It is an equality only for deterministic ones
  (EWD472, stated); a simplifier must not use it otherwise.
- **The language grows:** concurrent assignment (`x, y := e1, e2`, used throughout the papers); quantifiers with an
  explicit dummy, range, term and scope (EWD1300; EWD737's counting quantifier); a conditional and/or for partial
  terms (EWD413); assertion points held in the program data, which take the place of the papers' braced annotations
  without comments (EWD413, EWD550); an explicit decision on empty guard sets (empty `if` acts as abort, empty `do` as
  skip).
- **Derivation is a first-class operation:** "derive the guard" computes the weakest precondition of a candidate
  command against the invariant and keeps what the invariant does not already imply (EWD418, EWD472, EWD413; the
  oracle's recommendation).
- **The interpreter offers seeded, adversarial and exhaustive choice strategies.** Termination is judged over all
  choice sequences (EWD597, stated); a random scheduler is fair in effect and can let a loop finish that an
  adversarial choice would not. Point 7's claim is weakened: a hidden-order dependence may fail a test; the calculus
  catches it for certain, because each guarded command must reach the postcondition under its own guard.
- **Contracts on ordinary functions carry a warning:** proving a finished program is the backwards mode (EWD340,
  EWD361), so the docs present contracts as a safety net and programs as data as the route to proof. The contract
  keyword `invariant` is renamed (to be settled with the glossary), since "invariant relation" belongs to a
  repetition.
- **Two surface syntaxes need a reason** (EWD340, EWD473 favour small languages, the oracle's inference): the builder
  is the API, and the tag is a notation for the same values with no features of its own.
- **Citations corrected:** within this entry only EWD1300 states the bracket rule.

## Revised after the review against the 1982 manuscripts (2026-11-23)

An oracle review against EWD372, EWD813, EWD816 and EWD835 (unproofread vision transcriptions, confidence 85/100;
condensed in `.scratch/research/oracle-review-1982-calculus.md`) adds:

- **Weakest liberal preconditions beside weakest preconditions.** wlp reads "if it stops, the postcondition holds"
  (EWD835, stated). Its rules over the statement set: abort gives true; the alternative drops the "some guard holds"
  conjunct; a loop is the weakest solution of its unfolding, where wp is the strongest (EWD816, EWD835, stated). For
  every statement, wp equals wlp conjoined with wp at true (EWD835's theorem T2, stated).
- **Loop results in two parts:** the invariant implies the loop's wlp at "invariant and no guard", plus a separate
  termination obligation, joined by T2 (the oracle's inference from stated pieces). A wlp-only result is labelled
  partial correctness.
- **The simplifier's laws are published and tested per statement kind.** Allowed: wp at false is false, wlp at true is
  true, wp conjunctive over non-empty collections, wlp over all collections, monotonicity (EWD835, T0 to T4, stated).
  Forbidden: distribution over disjunction and the negation law, except on a fragment proved deterministic (EWD372
  ties them to determinism, stated). The basis cited is the 1982 theorems, not EWD372's "healthy", which includes
  disjunctivity. Results must not depend on how a predicate is written (EWD372, respect for equality, stated).
- **Loops are defined as extreme fixpoints of the unfolding** (EWD835, stated); that the iterate form agrees under
  bounded choice is the oracle's inference, and unbounded choice is out of scope (EWD830, not in the store).
- **Substitution uses fresh variables,** so it never captures a name (EWD835, stated).
- **Logical constants:** predicates may name free variables that relate initial and final values (EWD372, stated).
- **Recursive procedures** (EWD372 treats a loop as a recursive procedure, with its own invariance theorem) are not in
  the first statement set; recorded in the map's fog.
- Two readings rest on single lines of handwritten transcriptions (undefined evaluation as nontermination; the loop
  iterate formulas) and are confirmed against the scans before a public claim depends on them.
