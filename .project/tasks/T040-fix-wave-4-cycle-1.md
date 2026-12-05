---
id: T040
title: Fix wave 4 cycle 1 review findings in T010
wave: 12
deps: [T010]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/entry.test.ts
  - packages/calculus/src/loops.test.ts
  - packages/calculus/src/statements.test.ts
---

# T040 — Fix wave 4 cycle 1 review findings in T010

## Context

Repair task created from the wave 4 cycle 1 review of T010.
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

1. At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant as an assignment target and in a guard, and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
2. (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20).
3. Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.

## Verify

```bash
set -e
(
ls packages/calculus/src/statements.test.ts packages/calculus/src/loops.test.ts packages/calculus/src/entry.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
)
```

Heavy: no

## Review findings

### sc4
Criterion: At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant as an assignment target and in a guard, and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
- At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant as an assignment target and in a guard, and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`. — found: the weakest precondition read back for an assignment with a partial term is not the one Lars's ruling of 2026-12-05 fixes ("2: OK": `wp` joined with `cand`, Gries §9.1): `wp(x := x div y, x = 1)` is `and(y != 0, (x div y) = 1)` and evaluates to `undefined`, not `false`, at y = 0 (probe; `packages/calculus/src/index.ts:1356-1361`). The rest of the criterion holds: every statement form built with `wlp` and `wp` (`statements.test.ts`), quantifiers and division operators with held-out E4 (`division.test.ts`, 23 tests) and E5 (`quantifiers.test.ts`, 21 tests) passing in CI 47505051706, E6 (`statements.test.ts:66-74`, `:282`), the assignment-target refusal (`constants.test.ts:81`) and guard refusal (`statements.test.ts:222-230`), the specification statement with `entry(x)` (`entry.test.ts:172`, `:193`), held-out E18 (`entry.test.ts:80-157`), E19 (`:28-77`) and E20 (`:226`) all passing in node and chromium in CI 47505051706. N9 dismissed. fix: the same `cand` change in `packages/calculus/src/index.ts` as T010's IF3 finding, with a test reading back the assignment's `wp` as `cand(y != 0, ...)` and `evaluate` giving `false` at y = 0.

### t010_ac1
Criterion: (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20).
- (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20). — found: `statements.test.ts` has the guard refusal (`statements.test.ts:222-230`) but no test of a logical constant as an assignment target; the only such test is T008's `constants.test.ts:81`, outside the file the criterion names. Everything else in the criterion holds: each form is built and its `wp` and `wlp` taken (`statements.test.ts:143-220`, plus the per-form blocks for abort, repetition, local, assertion, specification statement and alternative), E6 at `statements.test.ts:66-74` and `:282`, and `entry.test.ts` covers the specification statement read back (`:172`, `:193`), E18 (`:80-157`, nine places), E19 (`:28`, `:42`, `:54`) and E20 (`:226`); CI 47505051706: `statements.test.ts` 25 and `entry.test.ts` 15 tests passed in node and chromium. fix: add to `packages/calculus/src/statements.test.ts` a test that `assign([constant('X')], [integer(1n)])` (or a concurrent assignment with a constant target) throws the existing `assign: target 1 is the logical constant X, and a logical constant cannot be assigned` message.

### t010_interface_contract
Criterion: Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.
- Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition. — found: the shared transformer joins a definedness condition to the rest of a weakest precondition with plain `and` (`conjoin`, `index.ts:490-497`): assignment at `index.ts:1356-1361`, alternative at `:1373-1379`, local at `:1388-1396`. Lars's ruling of 2026-12-05, verbatim "2: OK" on the recommendation "Align `calculus` `wp` with Gries §9.1 (`cand`), and drop T011's special implication rule after that.", requires the assignment's `wp` to be the domain condition joined to the substituted postcondition with `cand`. Measured with the probe: `wp(x := x div y, x = 1)` is `and(y != 0, (x div y) = 1)`, and `evaluate` of it at `{ x: 4, y: 0 }` is `undefined`, where `cand(y != 0, (x div y) = 1)` gives `false`; `definedness(implies(y != 0, wp))` is `y != 0`, so the obligation `pre => wp` is itself undefined at y = 0 even though `pre` excludes it, which is what forced T011's departure. The signatures, `entry` placement and coverage of every form otherwise hold (`index.ts:215-302`, `refuseEntry` at every place listed in E18). fix: in `packages/calculus/src/index.ts`, make `wp(x := e, Q)` the definedness of every assigned value joined with `cand` to `substitute(Q, assignments)`; Claude's inference, not ruled: apply the same `cand` join to the guards' definedness of an alternative and the declared values' definedness of a local block, since the same evaluation-to-`undefined` occurs there. Update `statements.test.ts:203-220` (T010/AC3), which builds `wp(S, true)` and `wlp(S, Q)` with `and` and compares under `evaluate`: with a `cand` wp an undefined state makes that `and` evaluate to `undefined` while `wp` gives `false`, so the identity must be stated with `cand` (or over defined states only). Add a test that `evaluate(wp(assign(['x'], [div(x, y)]), Q), { y: 0n, ... })` is `false`. `wlp` is not covered by the ruling; leave its join as it is unless Lars rules on it.

## Log

- 2026-12-05 — created by dispatch_driver.py fix-tasks from wave 4 cycle 1
