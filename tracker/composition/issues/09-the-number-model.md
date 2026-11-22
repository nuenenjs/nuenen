# The number model

Type: grilling
Status: proposed
Blocked by: 07

## Question

Which numbers do predicates and programs range over: `bigint` as the integer, `number` refused or fenced behind
explicit machine-number predicates, reals only inside a solver? What happens at the boundary with `NaN`, the
infinities, `-0` and integers beyond 2^53, and how is each refusal reported?

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor. This is a public contract, so it stays a proposal until Lars confirms
it. Sources: the oracle consults in "What the 1972 monographs offer the design" and the measurements in "Spike: a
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
integer, named refusal codes, reals refused at run time); "Compare with the Command Code branch" compares the details.
