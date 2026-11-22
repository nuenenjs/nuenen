# The structured-programming lint subset

Type: grilling
Status: proposed
Blocked by: 02, 03

## Question

Which subset of JavaScript and TypeScript do the lint rules enforce, and why each rule: the control structures
allowed, early exits, labels, mutation, `this`, coercion, `number` arithmetic? Which rules exist already in ESLint,
typescript-eslint or SonarJS, and which does this repository write?

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor. A shareable ESLint config, strict by default, with each relaxation an
explicit, named opt-in (the lesson the research draws from JSLint). Upstream rule names were checked on 2026-11-22
(measured): every ESLint and typescript-eslint rule named below exists in the installed ESLint 10.13.0 and
typescript-eslint 8.72.1. SonarJS 4.2.2's README lists no rule against assigning a `for` loop's counter in its body
(it has `misplaced-loop-counter`, for the update clause only), so that rule is ours to write.

**The sourced core: one entry and one exit per construct.** Stated in Notes on Structured Programming §7: programs
are composed from concatenation, selection and repetition, each read as one action. EWD340 (stated) names rules a
language can enforce, the ban on jumps among them, and rules it cannot (an invariant and halting argument for every
loop). The oracle's inference: labelled `break` and `continue`, early returns inside loops and exceptions used for
control flow break the single-exit property.

| Rule                                                                        | Exists upstream (checked)                                                               | Reason                                                                                           |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| No labels, no `continue`                                                    | ESLint `no-labels`, `no-continue`                                                       | Jumps; §7                                                                                        |
| No `break` out of a loop; `break` only ends a `switch` case                 | none known: write it                                                                    | A loop exits only when its guard is false (EWD418, EWD472, stated)                               |
| No switch fall-through; exhaustive switches                                 | ESLint `no-fallthrough`; typescript-eslint `switch-exhaustiveness-check`                | Selection as one action; a case on a tag made safe (Hoare §5, stated)                            |
| A function returns once, at its end (opt-in to allow guard clauses)         | none known: write it                                                                    | Single exit; §7                                                                                  |
| No assignment to a `for` loop's counter inside its body                     | none in SonarJS 4.2.2: write it                                                         | Hoare §3.1 (stated)                                                                              |
| Guards and conditions are booleans: no truthiness, no loose equality        | typescript-eslint `strict-boolean-expressions`; ESLint `eqeqeq`, `no-implicit-coercion` | A guard is a boolean expression (EWD418, stated); truthiness leaks JavaScript semantics (oracle) |
| No `for...in`                                                               | ESLint `guard-for-in` (or a ban)                                                        | Order and inherited keys are hidden behaviour                                                    |
| A `loop` spec with an invariant has a bound; a contract value is referenced | none: write them (prototype in "Spike: one contract, three surfaces")                   | The semantic rules, resolved through type information                                            |
| The tag's text parses (``gcl`...` ``)                                       | none: write it                                                                          | Static check of the notation, as in "How programs and predicates are written"                    |

**Split into two packages** (Claude's design, which the Command Code arena's synthesis also reached): structure rules
that need no calculus, and semantic rules that read contract and program values. **Out of the first version**: rules on
`this`, bitwise operators and `number` arithmetic in general code; they are style, not structure, and `number` is
handled by the number model at the boundary.

What changes for a consumer: an opt-in ESLint config; existing code with early returns or loop breaks fails it until
the named relaxation is turned on.

Lars, 2026-11-22, on "structured rules on by default with named opt-outs, as JSLint does": "2: OK". The rest of the
proposal waits for his interview.
