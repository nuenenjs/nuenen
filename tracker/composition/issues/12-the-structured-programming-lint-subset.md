# The structured-programming lint subset

Type: grilling
Status: resolved
Resolved: Lars, 2026-11-23: "I don't know much about the domain so use the oracle's recommendations for the interview
round." The answer as revised after the oracle review stands, with his earlier "2: OK" on the default.
Blocked by: 02, 03

## Question

Which subset of JavaScript and TypeScript do the lint rules enforce, and why each rule: the control structures
allowed, early exits, labels, mutation, `this`, coercion, `number` arithmetic? Which rules exist already in ESLint,
typescript-eslint or SonarJS, and which does this repository write?

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor. A shareable ESLint config, strict by default, with each relaxation an
explicit, named opt-in (the lesson the research draws from JSLint). Upstream rule names were re-checked on 2026-11-30
by loading the installed packages (measured): every ESLint and typescript-eslint rule named on this page (`no-labels`,
`no-continue`, `no-fallthrough`, `eqeqeq`, `no-implicit-coercion`, `guard-for-in`, `no-cond-assign`, `no-sequences`,
`switch-exhaustiveness-check`, `strict-boolean-expressions`) exists in the installed ESLint 10.13.0 and
typescript-eslint 8.73.0. SonarJS 4.2.2's README lists no rule against assigning a `for` loop's counter in its body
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
| A `loop` spec with an invariant has a bound; a contract value is referenced | none: write them (prototype in ticket 06, "Spike: one contract, three surfaces")        | The semantic rules, resolved through type information                                            |
| The tag's text parses (``gcl`...` ``)                                       | none: write it                                                                          | Static check of the notation, as in ticket 08, "How programs and predicates are written"         |

**Split into two packages** (Claude's design, which the Command Code arena's synthesis also reached): structure rules
that need no calculus, and semantic rules that read contract and program values. **Out of the first version**: rules on
`this`, bitwise operators and `number` arithmetic in general code; they are style, not structure, and `number` is
handled by the number model at the boundary.

What changes for a consumer: an opt-in ESLint config; existing code with early returns or loop breaks fails it until
the named relaxation is turned on.

Lars, 2026-11-22, on "structured rules on by default with named opt-outs, as JSLint does": "2: OK". The rest of the
proposal waits for his interview.

## Revised after the oracle review (2026-11-23)

Lars asked that each proposal be put to the oracle. Its review on Notes on Structured Programming (confidence 85/100;
condensed in `.scratch/research/oracle-review-12-lint-subset.md`) changes the proposal as follows; these supersede the
table above where they differ.

- **The grounding changes.** The source does not ask for single exit as a goal. Its reasons for one entry and one exit
  per construct (§7, stated) are that understanding should cost effort in proportion to the text, that each form has
  a known way of reasoning (case analysis, induction), and that positions in the text should map plainly onto
  progress through the computation. Rule messages and docs cite that, not "single exit".
- **Loop exits: kept, now stated.** A loop ends exactly when its guard is false, and an early stop strengthens the
  guard (§4.2, §8, stated). The rule's message suggests folding the exit condition into the guard.
- **Returns: narrowed.** Nothing in the source asks for one return per function. A `return` inside a loop breaks the
  loop's single exit (the oracle's inference) and is banned by default; a guard clause at the top of a body reads as
  an if-else (the oracle's inference) and is allowed by default. The "one return, at the end" rule becomes an opt-in.
- **Kept, with corrected grounds:** no labels and no `continue` (the oracle's inference from §7); no fall-through
  (unordered alternatives, the oracle's inference from §7); no loose equality, now stated: §6 tells of a
  non-transitive equality that was nearly useless, and an operation may be relied on only through stated properties.
- **Re-cited or demoted:** exhaustive switches and the `for` counter rule are not in this monograph; their grounds
  move to the entries that cover them (Hoare's notes), or the rules stand as Claude's design. `for...in` is Claude's
  design.
- **Added: guards free of side effects.** No assignment, `++` or `--`, comma sequences or `await` in an `if`, `while`
  or `do` condition (§8 assumes side-effect-free conditions, §13, the oracle's reading). Upstream rules
  `no-cond-assign` and `no-sequences` cover part of it; the rest is ours to write.
- **Added: locality.** No `var`, and no mutable module-level state or closure state shared across calls (§12's
  objection to state hidden between calls, mapped to JavaScript by the oracle). Which upstream rules cover this is
  checked when the package is designed.
- **Explicitly allowed:** `do...while` and recursion, both admitted forms (§9, §16, §17, stated). No nesting-depth
  limit: the source prefers a loop nested in a loop to a flat loop with a selection (§15, §16).
