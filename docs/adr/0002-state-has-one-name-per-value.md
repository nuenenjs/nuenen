# A program's state has one name per value: the passive-form convention

Assignment in the statement language replaces a variable's value, and every consumer of the calculus — the solver
emitter, the generated test, the `derive` ledger — has to know which value of `x` a formula means at a given point.
There are two ways to arrange that: carry the substitution through every consumer, or rewrite the program once into a
form where each assigned value has its own name. The calculus does the second, and the rewritten form is `toPassive`.

Under the passive form a statement that assigns `x` twice becomes two assignments to `x#1` and `x#2`, with each later
use reading the name that was current at that point. The postcondition is then a formula about the final names, and no
consumer has to re-derive the substitution order. The law that pins this is that the rewrite preserves meaning: the same postcondition, unchanged, has an equivalent
weakest precondition before and after.

```text
wp(toPassive(S), Q)  ≡  wp(S, Q)     for the SAME Q
```

The postcondition is not rewritten — the rename happens inside the program, and a `Q` written about `x` still means
the final `x`. That equivalence, not the shape of the output, is what makes the rewrite safe, and it is the test that
guards it.

## Consequences

**Every consumer reads one convention.** The solver emitter, the generated test and the ledger all quantify over the
passive form's names, so a disagreement about which `x` is meant cannot arise between them. Getting this wrong is
invisible in a passing test suite: the formulas are still well formed and still evaluate, they just mean a different
value.

**A conditional cannot be put in passive form.** Two branches would each assign their own version of a name, and the
form has no merge construct to bring them back to one. The rewrite refuses rather than inventing a fresh name for a
join it cannot express. This is the same gap as a loop after a loop in `obligations`, and a merge-assignment form in the
statement language would close both.

## Considered options

**Carry the substitution in every consumer.** The alternative this decision rejects. It puts the same logic in four
places, and the four can drift: the emitted query, the test's evaluator and the ledger's replay would each have their
own opinion of which value of `x` a formula names, and a disagreement would show up as a refutation of a correct
program rather than as an error.

**Rename only where a name is reassigned inside a branch.** A partial form that renames less. It leaves the common case
— a straight-line sequence of assignments — reading the original names, which is exactly the case a reader is most
likely to reason about incorrectly.

**Give the merge construct to the statement language first.** Possible, and larger. It changes what a statement is,
rather than what a consumer reads, so it belongs in its own change with its own law.
