---
id: T010
title: Cover every statement form and the loop obligations in calculus
wave: 4
deps: [T008]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/statements.test.ts
  - packages/calculus/src/loops.test.ts
  - packages/calculus/src/entry.test.ts
---

# T010 — Cover every statement form and the loop obligations in calculus

## Context

The builder covers the guarded command language: skip, abort, concurrent assignment, composition, alternative and repetition over guarded commands, local declarations, assertion points and specification statements, with an empty alternative aborting and an empty repetition skipping (`tracker/first-slice/spec.md`, Programs as values). A repetition has no computed transformer; it contributes five named obligations from its invariant and variant, with termination separate, and a loop obligation assumes only the precondition facts about names the loop body never assigns, while facts about logical constants may always be assumed. A specification statement's postcondition may name a changed variable's starting value as `entry(x)`; its weakest precondition is P conjoined with, for all values of the frame, Q implying A, with `entry(x)` then replaced by `x` (first-slice spec, Implementation Decisions). The builder refuses `entry` anywhere else, a logical constant in a statement or guard, and a constant and a variable sharing a name.

## Approach

- `wp` of every form equals `wp(S, true)` conjoined with `wlp(S, Q)`; test that identity per form.
- `obligations` returns the five loop obligations in a fixed order per loop, numbered by `loop`, and leaves out the two variant obligations under `'partial'`.
- Every builder refusal is an error naming the place: the statement or predicate where `entry` or a constant appeared, and both names for a clash, compared as exact case-sensitive strings.
- `entry(x)` for a variable outside the statement's frame is allowed and means `x`, since the statement leaves `x` unchanged.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Program values and obligations (T007 sets them): `program({ variables, precondition, body, postcondition })` returns an immutable `Program`, where `variables` is `Readonly<Record<string, VariableType>>` and `VariableType` is `'integer' | 'boolean'` until T008 adds subrange types. `obligations(program: Program, correctness?: 'total' | 'partial'): readonly Obligation[]` returns the obligations in a fixed order, total correctness by default, where `Obligation` is `{ readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }`. `ObligationName` starts as `'postcondition'`; T008 adds `'subrange narrowing'`, and T010 adds `'invariant on entry'`, `'step keeps the invariant'`, `'invariant and negated guards give the goal'`, `'variant positive while a guard holds'` and `'step lowers the variant'`, the last two left out under `'partial'`.
- Expression forms (T008 sets them): `forall(dummy: string, range: Expression, term: Expression)` and `exists(dummy, range, term)`, `cand(left, right)` and `cor(left, right)`, the integer operators `div`, `mod`, `quot`, `rem` and `exactDivide(left, right)`, `constant(name: string)` for a logical constant, `entry(name: string)` for a variable's starting value, `subrange(min: bigint, max: bigint)` as a `VariableType`, `definedness(expression: Expression): Expression` for the condition under which an expression is defined, and `evaluate(expression: Expression, state: State): bigint | boolean | undefined`, which returns `undefined` where the expression is not defined. `State` is `Readonly<Record<string, bigint | boolean>>` and holds logical constants by name.
- Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.

## Intent coverage

- SC4

## Acceptance criteria

1. (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20).
2. `packages/calculus/src/loops.test.ts` shows the five loop obligations by name in their fixed order, the two variant obligations left out under partial correctness, and a loop obligation that does not assume a precondition fact about a name the body assigns.
3. For every statement form a test shows `wp(S, Q)` equal to `wp(S, true)` conjoined with `wlp(S, Q)`.

## Verify

```bash
ls packages/calculus/src/statements.test.ts packages/calculus/src/loops.test.ts packages/calculus/src/entry.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
```

Heavy: no

## Log

- 2026-11-30 — created by planner
