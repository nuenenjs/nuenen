# The number model

Type: grilling
Status: resolved
Resolved: Lars, 2026-11-23: "I don't know much about the domain so use the oracle's recommendations for the interview
round." The answer as revised after the oracle reviews stands.
Blocked by: 07

## Question

Which numbers do predicates and programs range over: `bigint` as the integer, `number` refused or fenced behind
explicit machine-number predicates, reals only inside a solver? What happens at the boundary with `NaN`, the
infinities, `-0` and integers beyond 2^53, and how is each refusal reported?

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor. This is a public contract, so it stays a proposal until Lars confirms
it. Sources: the oracle consults in ticket 02, "What the 1972 monographs offer the design" and the measurements in ticket 07, "Spike: a
weakest-precondition calculator and a solver".

1. **The integer is `bigint`.** Predicates, expressions and states hold integers as `bigint` only. Support: Hoare's
   notes treat the integer as a primitive type given by axioms, of at most countably infinite cardinality (§2.1,
   stated); that `bigint` fits it is the oracle's inference. Dijkstra's notes require the operations' properties to
   be stated as axioms, for integers exact arithmetic over a bounded range (§6, stated), which also supports point 3. A `bigint`
   is exact and has no `NaN`, no infinities and no `-0`, so those cases arise only at the boundary.
2. **`number` enters only through a checked conversion.** A conversion from `number` accepts a safe integer
   (`Number.isSafeInteger`) and refuses everything else with a named reason: not a number, infinite, negative zero,
   not an integer, beyond the safe range. Support: Hoare's checked conversion into a subrange (§3, stated); applying
   it to IEEE 754 is the oracle's inference, since the source does not discuss IEEE 754. `-0` is refused rather than
   folded into `0n`, because a silent fold would give one value two meanings (oracle's inference).
3. **Bounded integers are ranges with obligations, not wrapping arithmetic.** A 32-bit or other bounded integer is
   `bigint` with a range predicate. An assignment that could leave the range adds an obligation, and a run-time check
   reports the violation; nothing wraps silently. Support: Hoare's subranges with successor and predecessor undefined
   at the ends (§3, stated); the obligation form is Claude's design.
4. **Division names its convention.** The spike measured that SMT-LIB's `div` and `mod` are Euclidean while
   `bigint`'s `/` and `%` truncate toward zero; they disagree for negative operands. The calculus offers both pairs
   under distinct names (Euclidean `div` and `mod`; truncating `quot` and `rem`, which match JavaScript) and no
   ambiguous operator. Division by zero is undefined: the weakest precondition of an expression that divides
   includes the condition that the divisor is not zero, so it becomes an obligation (Claude's design). The calculus consult reports that EWD413 allows division by a
   constant only when it is exact (`.scratch/research/oracle-ewd-calculus.md`, item 7); division by zero and undefined
   operations in general are open for the next oracle consult.
5. **Reals are symbols only.** A real-valued sort may appear in specifications handed to a solver, but no run-time
   evaluation of reals exists, and `number` is never read as a real. Support: Hoare's statement that arbitrary reals
   cannot be stored, only stood for (§2.1, stated); Dijkstra's account of the trouble with a tolerant equality on
   reals (§6, stated).
6. **Floating point is out of the first slice.** A machine-number sort with IEEE 754 semantics (rounding, `NaN`,
   signed zero) can come later as its own sort with its own laws; until then a `number` that is not a safe integer is
   refused at the boundary.

What changes for a consumer: a function written against the packages takes `bigint`, or converts its `number`
inputs explicitly and handles the refusal. The Command Code arena's synthesis reached a similar model (a `bigint`
integer, named refusal codes, reals refused at run time); ticket 15, "Compare with the Command Code branch" compares the details.

## Revised after the oracle reviews (2026-11-23)

Two oracle reviews, on the EWD manuscripts and on Hoare's notes (confidence 85/100 each; condensed in
`.scratch/research/oracle-review-09-number-model-ewd.md` and `oracle-review-09-number-model-hoare.md`), support
points 1 to 3, find the sources silent on IEEE 754, overflow, division by zero and negative division, and change the
proposal as follows.

- **Predicates stay total; every partial term carries a definedness conjunct.** The manuscripts' predicates are total
  over the state space and assignment is plain substitution (EWD418, EWD472, stated). The calculus emits "the term is
  defined" as a separate conjunct for every partial operation, in guards as well as assignments, so a solver result
  never rests on SMT-LIB's unspecified value for division by zero (that SMT-LIB behaviour is the oracle's outside
  knowledge, to be measured). The assignment rule with a definedness conjunct is labelled Claude's extension of
  substitution.
- **One partiality pattern for every partial operation:** division by zero, successor at a range's maximum,
  predecessor at its minimum, narrowing out of range; each declares its undefined points the same way (Hoare §12.1
  states the undefined ends; the uniform pattern is the oracle's inference).
- **Exact division joins the operators,** partial, with the obligation that the divisor is non-zero and divides the
  dividend (EWD413, stated: division by a constant only when exact, proved each time). Its divisor need not be a
  constant (Claude's design).
- **A conditional and/or** guards partial terms (EWD413's conditional conjunction, stated).
- **Bounded integers become distinct subrange types over the unbounded integer.** Widening is implicit and free;
  narrowing is a partial transfer function named after its result type, whose domain is the range predicate, and that
  predicate is the obligation; intermediate arithmetic runs unbounded, checked only at narrowing (Hoare §3.1, §3.2,
  §12.1, stated; EWD413's abstract and concrete variables, stated). This replaces point 3's "bigint with a range
  predicate".
- **Static first:** the types make mixing `bigint` and `number` impossible to write, and obligations are discharged by
  proof, so run-time checks are the fallback (Hoare §1.3, §5.1, stated: prevention by the language or compiler before
  run time).
- **Attributions corrected:** Hoare's undefined ends are §12.1 and the checked narrowing §3.2 with §12.1. The named
  refusal reasons, refusing `-0`, both division conventions and reals as solver symbols are Claude's design; Hoare's
  alternative for reals is representation by a procedure (§2.1). Making `bigint` the only representation fixes what
  Hoare leaves to a later choice (§2.3, §12); the abstract integer sort stays separate from its run-time form, so a
  bounded type within the safe range could later be held as a `number` without changing its laws (the oracle's
  inference).
- **Sign preconditions in specifications** make the truncating-versus-Euclidean difference a visible obligation (EWD413
  uses `div` only on positive operands, stated).

## Corrected after the review against the 1982 manuscripts (2026-11-23)

The oracle's review against EWD372, EWD813, EWD816 and EWD835 (`.scratch/research/oracle-review-1982-calculus.md`)
corrects the definedness point above:

- **The definedness rule is stated, not Claude's extension.** EWD835 introduces a total predicate "E is defined" and
  gives wp of an assignment as "defined, and conditionally the substituted postcondition", and wlp as "not defined,
  or conditionally the substituted postcondition", with the conditional and/or, crediting van de Snepscheut. Only its
  extension to guards and to concurrent assignment is Claude's; EWD835's alternative rule puts no definedness on
  guards.
- **Under wlp an undefined expression counts as success,** because undefined evaluation is treated as nontermination
  (EWD835, the oracle's reading of one handwritten line). So a partial-correctness result says nothing about division
  by zero, and the calculator never reports a wlp-only proof as ruling it out.
- **Overflow as abort is sourced:** EWD372 mentions an implementation that aborts outside a range, widening the range
  weakening the transformer; overflow is never wrap-around (stated).
- The 1982 basis allows an infinite state space (EWD813, EWD835), which fits the unbounded `bigint`; EWD372 assumes a
  finite machine.
