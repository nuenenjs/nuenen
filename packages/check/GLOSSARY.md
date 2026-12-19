# @nuenen/check

The words of the package that decides each obligation of a program value and says how far each answer goes.

## Results

**Result**:
What the package gives for one obligation: one of seven kinds, of which only the three whose names start with
"proved" are proofs.

**Premise**:
One of the numbered assumptions a proved **result** lists as what its proof rests on.

**Refusal reason**:
The code a refused **result** carries, naming what the obligation needs that the chosen **decider** does not support.

## Deciding

**Decider**:
One of the ways the package settles an obligation: its rewriting rules, the **solver route**, enumeration over a
**declared domain**, or sampling.

**Solver route**:
The **decider** that sends an obligation to z3 through `@nuenen/smt`, within a time budget.

**Declared domain**:
The finite range of values the caller gives each name an obligation reads; a proof by enumeration holds over those
values only.

## Tests

**Required test**:
One of the numbered tests that pin a mistake a checker of obligations can make, titled with its number; the numbering
runs across the packages.
