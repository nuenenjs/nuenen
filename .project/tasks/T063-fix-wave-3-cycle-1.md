---
id: T063
title: Fix wave 3 cycle 1 review findings in T008
wave: 21
deps: [T008, T039]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/conditional.test.ts
  - packages/calculus/src/constants.test.ts
  - packages/calculus/src/division.test.ts
  - packages/calculus/src/evaluate.test.ts
  - packages/calculus/src/quantifiers.test.ts
  - packages/calculus/src/subrange.test.ts
---

# T063 — Fix wave 3 cycle 1 review findings in T008

## Context

Repair task created from the wave 3 cycle 1 review of T008.
The failed criteria and every reviewer observation are recorded verbatim under Review findings.
The source task contracts are unchanged; read them and .project/intent/INTENT.md before editing.

## Approach

- Fix only what the Review findings name, inside the listed files; do not change the source
  tasks' acceptance criteria or interface contracts.
- Re-run the source tasks' Verify commands after the fix and record the result in the Log.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
2. `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5).
3. `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007).

## Verify

```bash
set -e
(
ls packages/calculus/src/quantifiers.test.ts packages/calculus/src/division.test.ts packages/calculus/src/subrange.test.ts packages/calculus/src/constants.test.ts packages/calculus/src/evaluate.test.ts packages/calculus/src/conditional.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
)
```

Heavy: no

## Review findings

### sc4
Criterion: At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
- At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`. — found: this wave's division share (T008/AC2) passes, with held-out E4 recorded passing (`division.test.ts`, run 47471616160) and held-out E5 passing (`quantifiers.test.ts`, same run); but the `wlp` and `wp` this wave reads back for a quantifier capture a logical constant, giving a precondition that holds where the postcondition fails after the assignment (measured, T008's first finding, `packages/calculus/src/index.ts:268-286` at fb6e952). The statement forms, the refusal of a constant in values and guards (C7), and E18 to E20 belong to T010, T040 and later tasks. N9 is dismissed. fix: as T008's first finding: repaired by T038 and T039; supply their repair-evidence receipts.

### t008_ac1
Criterion: `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5).
- `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5). — found: the file builds both quantifiers, reads back `wlp` and `wp` with renaming, and shows E5 (21 tests, node and chromium, run 47471616160), but the renaming it reads back is unsound when a logical constant is present. In `substitute` (`packages/calculus/src/index.ts:268-286` at fb6e952) both the decision to rename and the names a fresh dummy avoids come from `freeNames`, which returns nothing for a constant (`index.ts:390-394`), while `evaluate` reads a constant and a bound dummy from the same `State` by name (`index.ts:435-437`). Measured by importing fb6e952's `index.ts` in Node.js 26.13.1: (a) Q = `forall('i', 0 <= i and i < n, i <= y + constant('i1'))`, `wlp(assign(['y'], [variable('i')]), Q)` renames the dummy to `i1`, capturing the constant; in `{ n: 2n, i: 0n, i1: -1n }` the precondition evaluates `true` while Q after the assignment (`y: 0n`) evaluates `false`; (b) Q = `forall('i', 0 <= i and i < n, i <= y)`, `wlp(assign(['y'], [constant('i')]), Q)` keeps dummy `i` and puts `constant('i')` under it; in `{ n: 2n, i: -1n }` the precondition evaluates `true` while Q after the assignment (`y: -1n`) evaluates `false`. `packages/calculus/src/constants.test.ts:112-133` pins output (a). fix: already carried by the landed repairs T038 (6042f82, adds the constants of the range, term and values to the names a fresh dummy avoids) and T039 (a8277c7, lets a constant in a mapped value force the rename); at review base 2853cbb case (a) gives dummy `i2` with both evaluations `false` (measured), and case (b) is refused by `assign` under INTENT C7 (T040). Supply `review_findings.py repair-evidence` receipts for T038 and T039 and re-review against them; no new product fix is needed.

### t008_interface_contract
Criterion: `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007).
- `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007). — found: the builders, `skip`, `assign`, `compose`, `wlp`, `wp` and `substitute` keep their signatures and freeze every node, but `substitute` under a quantifier captures a logical constant, as measured in the finding above (`index.ts:268-286` at fb6e952); the contract's `State` holds constants and dummies in one namespace, so the capture changes the predicate's value. fix: the same defect as the finding above, already repaired by T038 and T039; supply their repair-evidence receipts.

## Log

- 2026-12-20 — created by dispatch_driver.py fix-tasks from wave 3 cycle 1
