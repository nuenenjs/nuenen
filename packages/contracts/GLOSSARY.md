# dijkstra-contracts

What this package's values and operations are. The concepts it draws on (precondition, postcondition) are defined by
the sources; this glossary holds only the package's own words.

**Contract**:
A value describing what a function requires and what it ensures. Plain data, so it is importable, comparable,
reusable by a runtime guard and by a proof at once, and visible to a linter. There is no annotation syntax: a malformed
contract is a type error rather than a comment nothing parses.

**Condition**:
One of the four things a contract can say: `requires`, `ensures`, `invariant`, `decreases`. Each is a predicate or an
integer expression, never a string.

**Snapshot**:
The value a variable had before the call, bound to the name the contract's `old` map gives it. Captured once, frozen,
and never recomputed, so a postcondition speaks about the state the call actually started from.

**Violation**:
A failed condition, carrying the contract's name, which condition failed, the observed values, and the formula. It is
data, so it can be collected instead of thrown and replayed as a report.

_Avoid_: error (a violation is a value; an error is one way to deliver it).

**Normal form**:
The one obligation set every consumer reads. The runtime guard, the generated test and the lint rule all read it, never
the raw contract, because a consumer reading the raw contract is how three surfaces drift apart.

**Boundary narrowing**:
Converting a JavaScript `number` into a mathematical integer, done once and by name. `Int53` names every reason a
`number` cannot be one — `notAnInteger`, `int53Overflow`, `negativeZero` — rather than silently converting.

_Avoid_: coercion (there is none: a refused value stays refused).
