---
id: T014
title: Report loop obligations, refinement steps and logical constants from check
wave: 5
deps: [T010, T012]
status: done
agent: build_T014
base: 68843583da5f46967034a5b15d43e978bf0776a4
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
- 2026-12-05 — build_T014: lz-tdd cycle log (lz-red, lz-tpp, lz-refactor each called once before the first cycle):
  - 1 | required test 10: a step adding one to i lowers n - i, proved over a domain | red: `Tests  1 failed | 20 passed (21)` / AssertionError: expected { kind: 'refused', …(2) } to match object { kind: 'proved over a domain', …(1) } | green: (unconditional -> if): the step obligation's fresh constant is replaced by the variant it is pinned to (`withVariantPinned`, `loops.ts`) | refactor: none
  - test-after | required test 10: a step taking one from i is refuted | pins the other direction of the comparison
  - 2 | an off-by-one step (adds zero) refuted with both states and both variant values | red: `Tests  1 failed | 22 passed (23)` / AssertionError: expected { kind: 'refuted', …(2) } to strictly equal { kind: 'refuted', …(5) } | green: (nil -> constant) then (unconditional -> if): `loopsIn` finds the obligation's loop, `run` runs an assignment, `failedStep` reports after, variantBefore, variantAfter | refactor: Extract type `Repetition` in place of `Parameters<typeof failedStep>[0]`
  - test-after | E9: a variant of 0 while the invariant and a guard hold meets the bound | landed in the edit of cycle 3, passed on its first run
  - 3 | E9: a variant of -1 refutes the bound with that value reported | red: `Tests  1 failed | 24 passed (25)` / AssertionError: expected { kind: 'refuted', …(2) } to strictly equal { kind: 'refuted', …(3) } | green: (unconditional -> if): the bound's refutation carries `variant` | refactor: Replace Nested Conditional with a switch on the obligation (`withLoopValues`)
  - test-after | the five loop obligations named in the results; required test 11 (partial correctness: three loop obligations, no variant obligation); required test 6 (x := 2 proves the entry obligation, x := 3 refutes it); required test 16 (goal refuted at i = 1, n = 0); E21 (unpinned logical constant refuted with X = 1) | behaviour calculus and the existing deciders already give
  - 4 | an increment specified with entry, proved by rule | red: `Tests  1 failed | 31 passed (32)` / AssertionError: expected [ { kind: 'refused', …(2) } ] to match object [ { kind: 'proved by rule', …(2) } ] | green: (unconditional -> if): a one-point case for `forall` in the rule reducer | refactor: Extract Function `withPartsRewritten` (`parts.ts`) from `withConstantAsVariable`
  - 5 | a swap specified with entry, proved over a domain | red: `Tests  1 failed | 32 passed (33)` / AssertionError: expected [ { kind: 'refused', …(2) } ] to match object [ { …(3) } ] | green: (statement -> statements): the one-point rule moved out of the reducer into a normalization every decider reads (`one-point.ts`), over nested quantifiers and conjunctive antecedents; `rule.ts` back to its committed form | refactor: Substitute Algorithm in `withoutQuantifier` (one map of point values)
  - test-after | a partly refined program checked step by step (specification statement, then the code replacing it, both proved by rule) and refuted when its specification statement does not give the postcondition | behaviour cycles 4 and 5 built
  - test-after | the one-point rule left unapplied for a value that is not defined everywhere (refused, never proved); the values of a refuted bound taken from the obligation's own loop (second of two loops); a step that cannot be run reported without after-state | pin the definedness guard, the loop index and the run's unrunnable path
- 2026-12-05 — build_T014: Verify (`ls packages/check/src/loops.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p check`, with `NX_ISOLATE_PLUGINS=false`) exit 0: 3 tasks succeeded, 38 tests pass. `node tools/public-paths.ts` exit 0. Known limits: `run` runs only an assignment, so a step whose body holds anything else is refuted without `after`, `variantBefore` and `variantAfter`; the one-point rule matches only `d = e` with the dummy on the left, so other shapes stay quantified and are refused, never proved.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t014-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      35ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t014-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      44ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t014-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      27ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
