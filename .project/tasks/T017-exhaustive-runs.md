---
id: T017
title: Explore small state spaces exhaustively in the interpreter
wave: 6
deps: [T015]
status: done
agent: build_T017
base: 61de309122d8a42d826c37ed8d56b3bb208d12d7
worktree: null
task_branch: null
files:
  - packages/interpreter/src
  - packages/interpreter/src/exhaustive.test.ts
---

# T017 — Explore small state spaces exhaustively in the interpreter

## Context

The exhaustive strategy explores every choice of true guards from a start state, checks the invariant in every reached state and the variant on every step, and reports cycles, aborts and the longest path, so that small state spaces are explored completely (`tracker/first-slice/spec.md`, The interpreter). Its report still reads as bounded: exploring a finite space from given start states is a run, never a proof (INTENT N4). It stops at `maxSteps` like every strategy.

## Approach

- Fill `ExhaustiveSummary` and return it on the report for the `exhaustive` strategy only.
- Detect a cycle by a repeated state on the current path, and report it as the list of states in it.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.
- `@nuenen/interpreter` API (T015 sets it): `run(program: Program, options: RunOptions): RunReport`. `RunOptions` is `{ strategy: 'uniform' | 'many seeds' | 'adversarial' | 'exhaustive'; seed?: number; seeds?: number; maxSteps: number; start?: State; constants?: State }`. `RunReport` is `{ readonly bounded: true; readonly strategy: RunOptions['strategy']; readonly seeds: readonly number[]; readonly runs: readonly Run[]; readonly exhaustive?: ExhaustiveSummary }`, where `Run` is `{ readonly seed?: number; readonly outcome: 'terminated' | 'aborted' | 'failed' | 'step limit'; readonly final?: State; readonly steps: number; readonly failure?: Failure }`, `Failure` is `{ readonly kind: string; readonly position: string; readonly loopDepth: number; readonly callDepth: number; readonly message: string }`, and T017 fills `ExhaustiveSummary` as `{ readonly reachedStates: number; readonly cycles: readonly (readonly State[])[]; readonly aborts: readonly (readonly State[])[]; readonly longestPath: number }`.

## Intent coverage

- SC8

## Acceptance criteria

1. (SC8) `packages/interpreter/src/exhaustive.test.ts` runs the exhaustive mode on a small program with a cycle and an abort and reads back the cycle, the abort and the longest path; a broken invariant in a reached state and a variant that fails to drop on a step come back as failed runs with their position; and every report reads `bounded: true`.
2. A program with one true guard per state gives the same final state under the exhaustive and uniform strategies.

## Verify

```bash
ls packages/interpreter/src/exhaustive.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-12-05 — build_T017: `run` with `strategy: 'exhaustive'` replaces T015's throw. It runs once for every
  sequence of choices among true guards (depth first, the same choice scripts the adversarial search uses), each run
  bounded by `maxSteps` and checked as every strategy checks (precondition, invariant at each loop top, variant bound
  and step, assertions, postcondition). The report reads `bounded: true`, `seeds: []`, one `Run` per path (no `seed`),
  and `exhaustive` filled as the contract gives it. Files: `packages/interpreter/src/index.ts`,
  `packages/interpreter/src/exhaustive.test.ts` (new, 14 tests), `packages/interpreter/src/strategies.test.ts` (T015's
  "not available yet" test removed); 49 tests in the package.
- 2026-12-05 — build_T017 semantic choices the spec does not settle:
  - `reachedStates`: the number of distinct states (keyed by sorted `name=value` pairs, constants included) over every
    path; a path's states are the start state, the state before each statement it runs and its final state.
  - `aborts`: for each run with outcome `aborted`, the states on its path from the start to the abort, consecutive
    repeats dropped; equal paths reported once.
  - `cycles`: a loop keeps the states at its top for one entry into the loop. A step that fails to lower the variant
    and lands on one of those states closes a cycle, reported as the top states from that state on; equal cycles are
    reported once. The run itself stays a failed run of kind `variant`: with a variant that drops on every step, a
    state can only recur at a loop top on the step that fails to lower it, so a cycle is always also a variant
    failure, and the path ends there.
  - `longestPath`: the largest `steps` of any run.
  - Step limit: the exhaustive mode keeps T015's check before each loop iteration, so a path's `steps` can pass
    `maxSteps` by one loop body, like the other strategies. No T017 criterion asks for an exact stop; the other
    strategies are unchanged.
  - Shortcut in the code: every choice path is run, so a state reached by many paths is run many times.
- 2026-12-05 — build_T017 left for the orchestrator: `packages/interpreter/README.md` line 38 still says `exhaustive`
  is not available yet and throws; the README is outside this task's `files`.
- 2026-12-05 — build_T017 lz-tdd cycle log (test | red summary / first failure line | green | refactor):
  - 1 | runs a program with no choice once, in a bounded report that draws no seed | red: Tests  1 failed | 34 passed (35) / Error: run: the exhaustive strategy is not available yet | green: (unconditional -> if) exhaustive report from one run taking the first open command, replacing the throw (T015's throw test removed in the same cycle) | refactor: none
  - 2 | runs once for every choice of true guards | red: Tests  1 failed | 35 passed (36) / AssertionError: expected [ { x: 1n } ] to deeply equal [ { x: 1n }, { x: 2n } ] | green: (if -> while) everyRun() loops over choice scripts depth first until every choice is spent | refactor: Extract Function nextScript(), shared with adversarialRun()
  - 3 | reports the number of steps on the longest path | red: Tests  1 failed | 36 passed (37) / AssertionError: expected undefined to be 2 // Object.is equality | green: (nil -> constant) summary with constant fields, longestPath as the largest run's steps | refactor: none
  - 4 | reports the states on each path that ends in an abort | red: Tests  1 failed | 37 passed (38) / AssertionError: expected [] to deeply equal [ [ { x: 0n }, { x: 2n } ] ] | green: refactoring first with the test skipped (Introduce Parameter Object: a Driver holding the pick), then (nil -> constant -> scalar) an optional reach hook collecting each run's path, aborts as the aborted runs' paths | refactor: none
  - 5 | counts each distinct state reached once, whichever path reached it | red: Tests  1 failed | 38 passed (39) / AssertionError: expected +0 to be 2 // Object.is equality | green: (constant -> scalar) size of the set of state keys over every path | refactor: none
  - 6 | reads back the cycle, the abort and the longest path of a loop that can return to a state | red: Tests  1 failed | 39 passed (40) / AssertionError: expected { reachedStates: 3, cycles: [], …(2) } to match object { …(3) } | green: (unconditional -> if) a loop keeps its top states; a step that fails to lower the variant and lands on one of them tells an optional cycle hook | refactor: none (cycle 7 moved this test's program to module scope to reuse it)
  - 7 | reports a cycle once when several paths reach it | red: Tests  1 failed | 40 passed (41) / AssertionError: expected [ [ { x: 0n }, { x: 1n } ], …(1) ] to deeply equal [ [ { x: 0n }, { x: 1n } ] ] | green: (expression -> function) distinctPaths() keyed by the joined state keys | refactor: none
  - 8 | reports an abort once when several paths reach it through the same states | red: Tests  1 failed | 41 passed (42) / AssertionError: expected [ Array(2) ] to deeply equal [ [ { x: 0n }, { x: 1n }, { x: 2n } ] ] | green: (expression -> function) aborts through distinctPaths() | refactor: none
  - test-after | a broken invariant in a reached state is a failed run with its position | AC1, invariant checked on every path
  - test-after | a step that fails to lower the variant is a failed run with its position, and no cycle for a new state | AC1, variant checked on every step
  - test-after | one true guard per state gives the uniform strategy's final state | AC2
  - test-after | each path stops at the step limit and says so | Context, stops at `maxSteps`
  - test-after | reads as bounded for three programs (it.each) | AC1, every report `bounded: true`
  - Loop audit: `everyRun()`'s `while` builds runs from a script that depends on the previous run (no pipeline); the
    loop's `tops` buffer is read at each step (no pipeline).
- 2026-12-05 — build_T017 Verify (Git Bash, worktree root, `NX_ISOLATE_PLUGINS=false`): exit 0; `npm ci` then
  typecheck, lint and test for `interpreter` (3 tasks succeeded, 49 tests passed). `node tools/source-overlap.ts` is
  clean on `index.ts` and `exhaustive.test.ts`; `node tools/public-paths.ts` exits 0; Prettier check passes on the
  changed sources. `test-browser` not run locally (CI).
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t017-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-05 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t017-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  npm notice run npx
  npm notice run nx show project interpreter --json
  ```
