# @nuenen/calculus

The words of the package that builds programs as values and computes their proof obligations. The concepts it takes
from the sources (weakest precondition, predicate transformer, guarded command, specification statement and the rest)
are defined in its README and docs, not here.

## Programs

**Program value**:
A whole program held as immutable data: its variables with their types, a precondition, a body and a postcondition.
_Avoid_: program object, AST

**Builder**:
The package's exported functions that make **program values** and their parts, and refuse a part that breaks a rule
of the package.

**Variant**:
The integer expression a repetition carries beside its invariant to show that the loop ends: it stays at or above zero
while a guard holds and falls with every step.

**Partial term**:
An expression that has no value in some states, such as a division whose divisor is zero.

## Obligations

**Obligation**:
A named predicate that must hold for a **program value** to be correct, one of the list the package computes for it.
_Avoid_: verification condition

**Loop obligation**:
One of the five **obligations** each repetition yields, two of which concern its **variant**.

**Subrange narrowing**:
The **obligation** an assignment yields when it may give a variable typed as a subrange a value outside that subrange.

**Residue**:
The conjuncts of a step's weakest precondition that the invariant does not already state, compared by form; it is
what a guard has to supply.

## Rewriting

**Law**:
A named rewrite of predicates in the package's published list, with a tag that says which statements it is sound for.
