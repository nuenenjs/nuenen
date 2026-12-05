---
id: T040
title: Fix wave 4 cycle 1 review findings in T010
wave: 12
deps: [T008, T010, T011, T012]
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
  - packages/calculus/src/constants.test.ts
  - packages/calculus/src/division.test.ts
  - packages/check/src/domain-and-sampling.test.ts
  - packages/smt/src/definedness.test.ts
---

# T040 — Fix wave 4 cycle 1 review findings in T010

## Context

Repair task created from the wave 4 cycle 1 review of T010, widened in build repair at recovery base 8b2e8e8 by INTENT
C7. The failed criteria and every reviewer observation are recorded verbatim under Review findings; the source task
contracts are unchanged, so read them and `.project/intent/INTENT.md` before editing. Two changes land here together in
`packages/calculus/src/index.ts`: `wp` joins each definedness condition to the rest with `cand` (Lars, 2026-12-05: "2:
OK"; SYNTHESIS Settled, "Definedness in `wp`"), and the builder refuses a logical constant anywhere in a statement or a
guard, which SC4 now names as an assignment target, an assigned value, a local declaration's value and a guard (INTENT
C7; SYNTHESIS Settled, "Where the builder refuses a logical constant"). Both changes break tests of landed tasks in
`calculus`, `check` and `smt`, and every one of those tests is restated here, so the landing leaves no package red.

## Approach

- `wp` (`weakest` in `packages/calculus/src/index.ts`, cases `assign`, `alternative` and `local`, which today use
  `conjoin`): join the definedness of the assigned values, of the guards and of the declared values to the rest with
  `cand`, the definedness first. The assignment is what Lars's ruling names; the alternative and the local block follow
  the same Settled line. Leave `wlp`'s join as it is: no ruling covers it.
- Where every definedness condition is `true`, `wp` gives the rest unchanged, as `conjoin` drops `true` today. Obligations
  without a partial term keep their present shape, which `check`'s skeleton and required tests and `smt`'s `emit.test.ts`
  compare exactly.
- Refuse a logical constant anywhere in each assigned value (`assign`) and each declared value (`local`), found with
  `constantNames` as `guard` already does, with a `TypeError` in the pattern of the existing messages (the builder, the
  place, the constant's name). Constants stay allowed in conditions: preconditions, postconditions, invariants, variants,
  assertions and specification statements.
- Panel finding F1 of the wave 4 cycle 1 review: `division.test.ts` asserts `wp` with the `and` join at two places (the
  four-operator table and `exactDivide`); rewrite those two `wp` expectations to the `cand` join and leave the `wlp`
  expectations as they are.
- `statements.test.ts` (the identity block, `wp of every statement form`) compares `wp(S, Q)` with `and(wp(S, true),
  wlp(S, Q))`; restate it with `cand` and add a form with a partial term, so the identity is checked in states where a
  term is undefined.
- INTENT C7 says a test that assigned a constant names it in a condition instead. In `constants.test.ts`, two tests reach
  the renaming of a quantifier dummy through `wlp(assign(['y'], [constant('i')]), ...)`; keep what they show, a dummy
  renamed off the name of a constant the substitution brings in, through `substitute` directly or with the constant in a
  condition. The test of a constant as an assignment target stays.
- T012's acceptance 4 tests (`packages/check/src/domain-and-sampling.test.ts`, the `logical constants` block) assign
  `constant('X')`; build the program with `skip()` as its body and a postcondition naming `X` instead, so the domain run
  still finds the counterexample `{ X: 1n }` and the sampled run still reports a bigint `X` other than 0.
- `packages/smt/src/definedness.test.ts`: the implication test (`asks for the consequent of an implication to be defined
  only where its antecedent holds`) expects the text emitted for the `and`-joined `wp`; change only its expected text to
  what the present emitter gives for the `cand`-joined `wp`. Leave `packages/smt/src/index.ts` alone: T041 drops the
  implication rule after this lands (SYNTHESIS Settled: "the `calculus` change lands before the `smt` one").
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per
  cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Run `test`, `typecheck` and `lint`
  locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace). The landing reruns the
  Verify of T007, T008, T010, T011, T012 and the other earlier tasks that share these files; record their results in
  the Log.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses. Oracle firewall:
  never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Definedness join (T040 sets it, T041 consumes it): `wp(S, Q)` joins the definedness of an assignment's values, of a
  local block's declared values and of an alternative's guards to the rest of the weakest precondition with `cand`, the
  definedness first, and gives the rest unchanged where that definedness is `true`; `wlp` keeps its present join.
  `definedness(implies(a, b))` in `@nuenen/calculus` is `definedness(a)` conjoined with `definedness(b)`, and once
  T041 lands, `toSmtLib(obligation)` asserts beside the negated predicate a condition equivalent to
  `definedness(obligation.predicate)`, with no rule of its own for an implication.

## Intent coverage

- SC4

## Acceptance criteria

1. (SC4) The builder refuses a logical constant anywhere in a statement or a guard, each with a `TypeError` naming the
   place: `packages/calculus/src/statements.test.ts` holds a test whose title contains "logical constant as an
   assignment target" (the existing `assign: target 1 is the logical constant X, and a logical constant cannot be
   assigned` message), one whose title contains "logical constant in an assigned value" (a constant nested inside an
   assigned value, not only the whole value), one whose title contains "logical constant in the value of a local
   declaration", and the guard refusal test.
2. (SC4) `statements.test.ts` holds a test whose title contains "joins definedness with cand" that reads back
   `wp(assign(['x'], [div(x, y)]), x = 1)` as `cand(y != 0, (x div y) = 1)` and shows `evaluate` of it `false` at a state
   with `y = 0`, and shows the same `cand` join for an alternative's guards and a local block's declared value.
3. T010 acceptance 3, restated for the `cand` join: for every statement form, and for a form with a partial term,
   `wp(S, Q)` agrees with `cand(wp(S, true), wlp(S, Q))` under `evaluate` in every state of the test's grid.
4. `packages/calculus/src/division.test.ts` expects the `cand` join in `wp` for `div`, `mod`, `quot`, `rem` and
   `exactDivide`, keeps its `wlp` expectations, and its held-out E4 tests pass unchanged.
5. No test assigns a logical constant: the two renaming tests in `packages/calculus/src/constants.test.ts` still show a
   dummy renamed off a constant's name, and T012's acceptance 4 holds in `packages/check/src/domain-and-sampling.test.ts`
   with a program whose body assigns no constant: a refuted obligation naming `X`, decided over a domain and by sampling,
   reports a counterexample holding `X`'s value.
6. `packages/smt/src/definedness.test.ts` expects the present emitter's text for the `cand`-joined `wp` in its
   implication test, no other `smt` file changes, and `typecheck`, `lint` and `test` pass for `calculus`, `check` and
   `smt`.
7. The criteria under Review findings hold: T010 acceptance 1 (the `t010_ac1` block) and T010's statement-forms
   interface contract (the `t010_interface_contract` block), with `wp` joined by `cand` per Lars's ruling, and SC4 (the
   `sc4` block) as INTENT C7 now words it.

## Verify

```bash
set -e
(
ls packages/calculus/src/statements.test.ts packages/calculus/src/constants.test.ts packages/calculus/src/division.test.ts packages/check/src/domain-and-sampling.test.ts packages/smt/src/definedness.test.ts && rg -q -F 'logical constant as an assignment target' packages/calculus/src/statements.test.ts && rg -q -F 'logical constant in an assigned value' packages/calculus/src/statements.test.ts && rg -q -F 'logical constant in the value of a local declaration' packages/calculus/src/statements.test.ts && rg -q -F 'joins definedness with cand' packages/calculus/src/statements.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus check smt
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
- 2026-12-05 — revised by planner (build repair at recovery base 8b2e8e8, INTENT C7): adds the refusal of logical constants in assigned and declared values, the panel's F1 (`division.test.ts`), the restated tests of T008, T012 and T011 that the two changes break, deps on those tasks, the definedness-join interface shared with T041, and SC4 ownership
