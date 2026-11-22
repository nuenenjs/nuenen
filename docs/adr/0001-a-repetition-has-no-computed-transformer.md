# A repetition has no computed transformer; it contributes obligations

The calculus refuses to compute a weakest precondition through a repetition and reports the loop's obligations
instead. The obvious alternative is tempting enough that a maintainer will try to "fix" the refusal: the invariant is
what the loop guarantees on entry, so it looks like the weakest precondition. It is not. The invariant is a
sufficient precondition given the obligations, and equating the two certifies a non-terminating loop as correct.

## Consequences

**Every tool that consumes this calculus reports obligations rather than a formula for any program containing a
loop.** A caller who wants a single precondition for such a program has to check the obligation set, not read a term.
That is a real inconvenience and the reason the refusal is easy to undo by accident.

**A partial and a total claim about the same loop differ in which obligations exist**, not in the formula reported.
The bound obligations are present for a total claim and absent, as _not required_, for a partial one. A report that
marked them as proved in the partial case would be a lie about termination.

## Considered options

**Equate the transformer with the invariant.** What the refusal replaces. It is wrong in exactly the case a user
cares about: a body that never changes its bound leaves the guard true forever, the invariant still holds, and total
correctness is false. A tool built on the equation reports that loop as safe.

**Compute the least fixpoint.** Correct in principle and unimplementable here. The transformer is the least fixpoint
of the body's equation, and that fixpoint is generally not expressible in an expression language closed under
arithmetic and comparison. A design that offered one would have to widen the language until the fixpoint is
representable, which is a different calculus with different laws.

**Iterate the transformer over the body a bounded number of times and call the result the precondition.** A bounded
unrolling answers a different question from the one asked, and the answer changes when the bound changes, so the
verdict would depend on a number the caller did not choose.
