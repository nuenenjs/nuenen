---
id: T014
title: Report loop obligations, refinement steps and logical constants from check
wave: 5
deps: [T010, T012]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/loops.test.ts
---

# T014 — Report loop obligations, refinement steps and logical constants from check

## Context

`check` now meets loops: the five named loop obligations from T010, with a refuted variant step reported with both states and both variant values, and a refuted bound reported with the value that went negative (`.project/intent/INTENT.md`, SC6). A partly refined program, one whose body still holds specification statements, is checked against them one step at a time, and a swap and an increment specified with `entry` come back proved. A postcondition that names a logical constant the precondition does not pin with an equation is read for every value of it, so `check` refutes it with the constant's value in the counterexample. Four required tests land here (`tracker/first-slice/spec.md`, Required tests): 6 the loop's entry obligation stated about the state the loop is reached in, 10 the variant-decrease obligation tested in both directions, 11 a partial-correctness claim carrying only the obligations that apply, and 16 a loop obligation not assuming a precondition fact about a name the body assigns.

## Approach

- Title each harvested test "required test" with its number.
- A refuted `step lowers the variant` carries `counterexample`, `after`, `variantBefore` and `variantAfter`; a refuted `variant positive while a guard holds` carries `variant`.
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or skipped. The reviewer checks that no code path turns a sampled, bounded, unknown or refused result into proved, and that every proved result carries its premises.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Program values and obligations (T007 sets them): `program({ variables, precondition, body, postcondition })` returns an immutable `Program`, where `variables` is `Readonly<Record<string, VariableType>>` and `VariableType` is `'integer' | 'boolean'` until T008 adds subrange types. `obligations(program: Program, correctness?: 'total' | 'partial'): readonly Obligation[]` returns the obligations in a fixed order, total correctness by default, where `Obligation` is `{ readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }`. `ObligationName` starts as `'postcondition'`; T008 adds `'subrange narrowing'`, and T010 adds `'invariant on entry'`, `'step keeps the invariant'`, `'invariant and negated guards give the goal'`, `'variant positive while a guard holds'` and `'step lowers the variant'`, the last two left out under `'partial'`.
- Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.
- `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec.

## Intent coverage

- SC6
- SC7

## Acceptance criteria

1. (SC6) `packages/check/src/loops.test.ts` shows the five loop obligations named in the results; an off-by-one variant step refuted with both states and both variant values; a variant equal to 0 while the invariant and a guard hold meeting the bound and -1 refuted with that value reported (E9); a partly refined program checked against its specification statements; a swap and an increment specified with `entry` proved; and a postcondition naming an unpinned logical constant refuted with the constant's value in the counterexample (E21).
2. (SC7) `packages/check/src/loops.test.ts` holds tests titled "required test 6", "required test 10", "required test 11" and "required test 16", each asserting the first-slice spec's case, and all pass.
3. Under partial correctness the results hold no variant obligation.

## Verify

```bash
ls packages/check/src/loops.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-11-30 — created by planner
