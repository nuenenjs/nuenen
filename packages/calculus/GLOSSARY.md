# dijkstra-calculus

What this package's values and operations are. The concepts the calculus takes from its sources (weakest precondition,
predicate transformer, guarded command) are defined by those sources, so this glossary holds only the package's own
words for how it represents them.

## Values

**Sort**:
The kind of a value the calculus reasons about. `Bool` and `Int` in the first slice; a later sort is a kind of value,
never a widening of `Int`.

**Expression**:
A tree of plain data denoting an integer or a boolean. `Expression` names the family; the two members are an integer
expression and a boolean expression.
_Avoid_: term (for the boolean member), node.

**Predicate**:
A boolean expression, used as a requirement on states. It is data, so it can be substituted into, compared, printed
and emitted.
_Avoid_: condition, assertion.

**State**:
An assignment of a value to each of a formula's free variables. A counterexample carries one; nothing else in this
package does.

## Programs

**Statement**:
One of the six forms a program may take: do nothing, abort, assign, sequence, alternative, repetition. A statement is
data for the same reason a predicate is.
_Avoid_: command (except when naming the guarded command itself), instruction.

**Guarded branch**:
One guard paired with the statement that runs when the guard holds. An alternative and a repetition are lists of
them.

**Invariant**:
The predicate a repetition's guard is expected to preserve across every iteration. It is an obligation about a loop,
not a computed property of one.
_Avoid_: loop condition.

**Bound**:
The integer expression a repetition decreases to establish termination. An invariant plus a bound is what a listener
needs to reason about a loop, and it is all this package accepts for one.

## Transformers and obligations

**Transformer**:
An operation that maps a postcondition to the weakest precondition of a statement. This package exposes the total and
the partial transformer, and their difference is the one place partial and total correctness become visible.
_Avoid_: precondition calculator, wp function (as a name for both).

**Total transformer**:
The transformer that demands termination as well as the postcondition. It is the one that carries the disjunction of
an alternative's guards.

**Partial transformer**:
The transformer that demands only that a terminating run ends in the postcondition. It carries no guard disjunction,
which is why the two differ on a non-exhaustive alternative.

**Obligation**:
A predicate a statement must satisfy for a claim about it to hold. An obligation has a stable identifier and an
origin naming where it came from, so a report can name one and a later session can re-check it.
_Avoid_: goal, requirement.

**Obligation origin**:
The place an obligation came from: a step of a repetition's rule, or a statement kind the transformer defined. Two
obligations with different origins are different obligations even when their formulas coincide.

**Loop refusal**:
The refusal to compute a transformer through a repetition. The refusal is the design, not a gap in it: the
transformer is the least fixpoint of the body's equation and is generally not expressible in this package's
expression language, so the repetition contributes its obligations and nothing else.
_Avoid_: unsupported loop, unimplemented.

**Correctness**:
Whether a claim demands termination. A total claim carries the bound obligations; a partial claim omits them, and
omits them as _not required_ rather than as _not proved_, because the difference is a lie about termination.
