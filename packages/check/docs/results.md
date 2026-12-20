# Reading the results of @nuenen/check

`check(program, options)` returns one result per obligation, in the order `obligations` from `@nuenen/calculus` lists
them. This guide says what each of the seven results claims, what it does not, and which tests hold the package to
that. It is written for developers new to proof obligations and for AI coding agents that report on them.

## What an obligation is

An obligation is a predicate that must hold for the program to be correct. `postcondition` says the precondition
implies the body's weakest precondition of the postcondition. A repetition adds five more, one for each way a loop can
go wrong (see the README, Loops), and a variable typed as a subrange adds a `subrange narrowing` obligation wherever an
assignment may leave its range. A result decides one obligation; a program is correct only when every one of its
obligations is proved.

## The three proofs

Each proof carries the same first two premises:

1. The transformers of `calculus`, the SMT-LIB emitter of `smt` and the solver are right. Each is tested, not proved.
2. Integers are `bigint`, so the arithmetic of the proof is the arithmetic that runs. The proof is about a machine
   without limits.

After them, numbered on from 3 in the order `check` applied them, come the steps it took between the obligation as
`calculus` states it and the verdict, each a further premise: the variant pinned in a step obligation, the one-point
rule on a specification statement's frame, the rules of a `proved by rule`, and, for a `proved by the solver` whose
obligation reads a subrange name, the assumption that each such name lies in its subrange. The README lists them.

Premise 2 lets you conclude the postcondition for a real run only when three things hold together: the program is
proved totally correct for its precondition and postcondition, every obligation proved, the variant ones included; the
run starts in a state shown to satisfy the precondition, for example by checking its initial values against it; and
the run ends without a capacity error, a `bigint` `RangeError` or running out of memory. That the run ends at all comes
from the proof of the variant obligations, never from watching a run. Under `{ correctness: 'partial' }`, where those
obligations are left out, or from a start state not shown to satisfy the precondition, a run that ends licenses no
such conclusion. This reading follows _A Discipline of Programming_ Ch.26.

- `proved by rule`: the package's rewriting rules reduced the obligation to `true`. They substitute a value fixed by an
  equation in the antecedent and compute with integer literals; anything they cannot reduce goes on to a decider. No
  solver is loaded for this result.
- `proved by the solver`: the obligation's negation, written as SMT-LIB by `@nuenen/smt`, is unsatisfiable according to
  z3. Every partial term carries its definedness condition, so the proof never rests on a value for a division by
  zero. Each name is given z3 with the sort its declaration says, so booleans compared only with each other stay
  booleans. A name declared with a subrange where the obligation speaks is read only inside its subrange, here and by
  the other deciders, so no counterexample or sample lies outside it; a local block's declaration counts only for the
  four obligations of a loop inside the block that speak at the loop (README, Declared types).
- `proved over a domain`: the obligation is true in every state of the finite domain you declared, enumerated one by
  one. It is a proof for those states only. A name the obligation reads must have a domain entry, a logical constant
  included. That counts the fresh names `@nuenen/calculus` gives the values a loop or a specification statement may
  leave, such as `i1` for `i` in a step obligation whose body runs an inner loop that changes `i`: give them an entry,
  and a counterexample then shows their values too. The result's `domain` names the states the proof covers: each
  name the obligation reads, with the range it was enumerated over, cut down to the name's subrange where it has one.
  A report of the proof should give that domain with it.

## The four results that are not proofs

- `refuted`: a state where the obligation is false. It is a definite answer, the opposite of a proof. Its
  `counterexample` holds the names the obligation reads. A refuted variant obligation adds `variantBefore`, the
  variant's value in the counterexample: for `variant positive while a guard holds` it is the value that is not
  positive. A refuted `step lowers the variant` also adds, when the step reaches a state from the counterexample,
  `after` and `variantAfter`, the state after the step and the variant's value there. A counterexample inside a loop
  need not be reachable from any start state: it shows that the invariant, the variant or the guard as written does
  not support the step.
- `checked by sampling`: fast-check drew `samples` states and none made the obligation false. States it did not draw
  were never looked at, so this is evidence, not proof. `seed` is the one used, given or chosen, and the same seed gives
  the same states again.
- `unknown`: z3 gave up within `budgetMs` milliseconds. `reason` is z3's own (`timeout` when the budget ran out) or
  `watchdog` when the adapter had to stop z3. Nothing was decided; a larger budget, a simpler obligation or a domain
  may settle it.
- `refused`: the obligation needs something the chosen decider does not support, so it was not decided. The `reason`
  says what, and is one of nine:
  - `solver not available`: the solver route was needed, but `@nuenen/smt` or `z3-solver` could not be loaded, as in a
    browser, or the loaded seam failed to create its adapter. A failure while disposing of the adapter after the last
    obligation changes no result.
  - `solver failed`: the solver loaded, but z3 failed to decide this obligation; the other obligations of the check
    are still decided.
  - `obligation not expressible in SMT-LIB`: `@nuenen/smt` cannot write the obligation as SMT-LIB, as for a name that
    holds `|` or `\`; it is never sent to z3, and the other obligations of the check are still decided.
  - `empty or inverted domain`: a domain entry has `min` above `max`, so there would be no state to check.
  - `name without a finite domain`: the obligation reads a name the domain leaves out.
  - `domain entry of another kind than its name`: a name the obligation reads is declared boolean and its entry is a
    range, or declared an integer and its entry is `'boolean'`, so the enumerated states would not be the program's.
  - `domain entry outside its subrange`: a name the obligation reads is declared with a subrange and its entry shares
    no value with it, so cutting the entry down to the subrange would leave no state to check.
  - `quantifier range not declared`: a quantifier's range is not of the form `lower <= dummy and dummy < upper`. This is
    checked before any decider, so no decider invents a range.
  - `undefined in a checked state`: in some enumerated or sampled state the obligation has no value, as at a division
    by zero, and no state made it false.

No code path turns one of these four into a proof, and an empty result list is never a verdict: every program has at
least its `postcondition` obligation. A bounded run, such as the interpreter's exhaustive mode over a few start states,
is not something `check` reports at all, and it is never proof either.

## Workers and memory

`{ workers: n }` spreads the obligations over up to `n` Workers and gives exactly the sequential results, in the same
order. Each Worker that reaches the solver route loads `@nuenen/smt` and its own z3 instance, and each z3 instance
reserves about 2 GB of address space. That is why Workers are off by default (`workers: 0`). Turn them on for long
solver runs on a machine with room for one such reservation per Worker.

## The required tests

These tests pin mistakes that a checker like this one can make. Each is titled "required test <number>" in
`src/` and runs in the package's `test` target:

| Test | What it holds the package to                                                                                     | File                          |
| ---- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| 1    | substituting under a quantifier renames a dummy the substituted expression would capture, so the case is refuted | `domain-and-sampling.test.ts` |
| 2    | substituting leaves a quantifier over the assigned name unchanged, so the case is proved                         | `domain-and-sampling.test.ts` |
| 3    | an inverted domain is refused, never proved over                                                                 | `domain-and-sampling.test.ts` |
| 4    | a quantifier whose range is not declared is refused, never decided over an invented range                        | `domain-and-sampling.test.ts` |
| 5    | a boolean is enumerated and sampled as a boolean: `not b` is refuted at `b = true` both ways                     | `domain-and-sampling.test.ts` |
| 6    | a loop's entry obligation is about the state the loop is reached in, proved and refuted cases                    | `loops.test.ts`               |
| 7    | a sample budget of zero is refused, never reported as checked by sampling                                        | `domain-and-sampling.test.ts` |
| 8    | every declared refusal reason is produced by some program, and every produced reason is declared                 | `solver.test.ts`              |
| 9    | a nonlinear obligation over a declared domain is decided by enumeration, and only the solver applies the budget  | `domain-and-sampling.test.ts` |
| 10   | the variant step is tested in both directions, so a reversed comparison fails                                    | `loops.test.ts`               |
| 11   | partial correctness carries only the three loop obligations that apply to it                                     | `loops.test.ts`               |
| 12   | zero Workers decide in the calling thread, and the result list is never empty                                    | `workers.test.ts`             |
| 16   | a loop obligation does not assume a precondition fact about a name the loop body assigns                         | `loops.test.ts`               |

Tests 13 to 15 belong to other packages.
