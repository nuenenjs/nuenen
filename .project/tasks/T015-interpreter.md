---
id: T015
title: Run program values in the interpreter under seeded strategies
wave: 5
deps: [T010]
status: done
agent: build_T015
base: 12f5d6f985fe65558c381c0328896b094d97778b
worktree: null
task_branch: null
files:
  - packages/interpreter
  - packages/interpreter/src/strategies.test.ts
  - packages/interpreter/src/constants.test.ts
  - package-lock.json
---

# T015 — Run program values in the interpreter under seeded strategies

## Context

`@nuenen/interpreter` runs a program value with a chosen strategy for true guards: seeded uniform with the seed printed, many seeds, adversarial, and exhaustive, which T017 adds (`tracker/first-slice/spec.md`, The interpreter). Its results read as bounded, never as proof, and a failure reports its position, loop depth and call depth. A logical constant takes its value from the precondition's equations or from the caller; with neither, the interpreter refuses to start and names the constant, and a caller value that contradicts the equation fails the precondition at the start. It uses `evaluate` from `@nuenen/calculus`, so it agrees with the deciders on what a predicate means.

## Approach

- Add `packages/interpreter` by the package recipe, tagged `pkg:interpreter`, depending on `@nuenen/calculus` alone.
- The seeded strategy draws from a seeded generator of its own, so the same seed gives the same run on every platform; `Math.random` is not used.
- Until T017 lands, `run` with the `exhaustive` strategy throws an error saying it is not available, never a partial report.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Package layout (T002 sets it): each package is `packages/<name>/`, holding package.json (name `@nuenen/<name>`, version 0.0.0, `"type": "module"`, `"license": "MIT"`, `engines.node` set to `>=26.0.0`, keywords `dijkstra`, `weakest-precondition` and `predicate-transformer`, and `exports` mapping `.` to its entry point), project.json (one tag `pkg:<name>`, targets `typecheck`, `test` and `test-browser`, with `lint` inferred by `@nx/eslint`), tsconfig.json, vitest.config.ts holding the Node.js project and the Browser Mode project, vitest.node.config.ts and vitest.browser.config.ts with one project each, README.md whose first line names Edsger W. Dijkstra, and its sources and `*.test.ts` files under src, with src/index.ts as the only entry point.
- Expression forms (T008 sets them): `forall(dummy: string, range: Expression, term: Expression)` and `exists(dummy, range, term)`, `cand(left, right)` and `cor(left, right)`, the integer operators `div`, `mod`, `quot`, `rem` and `exactDivide(left, right)`, `constant(name: string)` for a logical constant, `entry(name: string)` for a variable's starting value, `subrange(min: bigint, max: bigint)` as a `VariableType`, `definedness(expression: Expression): Expression` for the condition under which an expression is defined, and `evaluate(expression: Expression, state: State): bigint | boolean | undefined`, which returns `undefined` where the expression is not defined. `State` is `Readonly<Record<string, bigint | boolean>>` and holds logical constants by name.
- Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.
- `@nuenen/interpreter` API (T015 sets it): `run(program: Program, options: RunOptions): RunReport`. `RunOptions` is `{ strategy: 'uniform' | 'many seeds' | 'adversarial' | 'exhaustive'; seed?: number; seeds?: number; maxSteps: number; start?: State; constants?: State }`. `RunReport` is `{ readonly bounded: true; readonly strategy: RunOptions['strategy']; readonly seeds: readonly number[]; readonly runs: readonly Run[]; readonly exhaustive?: ExhaustiveSummary }`, where `Run` is `{ readonly seed?: number; readonly outcome: 'terminated' | 'aborted' | 'failed' | 'step limit'; readonly final?: State; readonly steps: number; readonly failure?: Failure }`, `Failure` is `{ readonly kind: string; readonly position: string; readonly loopDepth: number; readonly callDepth: number; readonly message: string }`, and T017 fills `ExhaustiveSummary` as `{ readonly reachedStates: number; readonly cycles: readonly (readonly State[])[]; readonly aborts: readonly (readonly State[])[]; readonly longestPath: number }`.

## Intent coverage

- SC3
- SC8

## Acceptance criteria

1. (SC3) `npm exec -- nx show project interpreter` lists `typecheck`, `lint`, `test` and `test-browser`, the project carries the one tag `pkg:interpreter`, and its package.json depends on `@nuenen/calculus` alone.
2. (SC8) `packages/interpreter/src/strategies.test.ts` runs a program with two true guards under the uniform, many-seed and adversarial strategies, every report reads `bounded: true`, and the seeded uniform strategy with the same seed gives the same run and prints the seed in every result (E12); `packages/interpreter/src/constants.test.ts` shows the interpreter refusing to start and naming a constant that has neither an equation nor a caller value (E22), and a caller value replacing the equation, with a contradicting caller value failing the precondition at the start and reported as such (E23).
3. A failed assertion, invariant or variant and an abort each come back as a failed run whose `failure` gives its position, loop depth and call depth.

## Verify

```bash
ls packages/interpreter/src/strategies.test.ts packages/interpreter/src/constants.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter && npm exec -- nx show project interpreter --json | rg -q '"test-browser"'
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-12-05 — build_T015: added `packages/interpreter` (`@nuenen/interpreter`, tag `pkg:interpreter`, depends on
  `@nuenen/calculus` alone) by the package recipe, with `run(program, options): RunReport` as the contract gives it,
  README, and tests `strategies.test.ts`, `constants.test.ts`, `run.test.ts`, `failures.test.ts` (35 tests);
  `package-lock.json` written by `npm install`.
- 2026-12-05 — build_T015 semantic choices the spec does not settle:
  - A specification statement the run reaches fails the run with kind `specification statement`; it is never executed
    or skipped.
  - An `abort`, and an alternative with no true guard, give outcome `aborted` (the contract's own outcome) with a
    `failure` of kind `abort` carrying position, loop depth and call depth; other failures give outcome `failed`.
  - Failure kinds: `precondition`, `postcondition`, `assertion`, `invariant`, `variant` (false, or for the variant:
    negative while a guard holds, or not lowered by a step), each with an `undefined ` form when the condition is not
    defined; `undefined guard`; `undefined value` (assigned or declared value); `abort`; `specification statement`.
    `callDepth` is always 0: program values have no calls yet.
  - `position` is a path from the program: `precondition`, `body`, `body.statements[i]`, `.commands[i].body`,
    `.body` (local), `postcondition`.
  - `adversarial` searches the choices depth first for a run that fails, aborts or reaches the step limit, tries at
    most `maxSteps` runs, reports the first such run (else the first run), and draws no seed (`seeds: []`).
  - `uniform` defaults `seed` to 0 and `many seeds` defaults `seeds` to 1. The step limit is checked before each loop
    iteration, so `steps` may pass `maxSteps` by the length of one loop body. A run counts one step per executed
    statement.
  - Constants are resolved before the run: caller value first, else an equation `C = e` or `e = C` among the
    precondition's `and`/`cand` conjuncts, evaluated in the start state (chains resolve). They stay in the final state.
  - Not done: a subrange variable's bounds are not checked at run time.
- 2026-12-05 — build_T015 lz-tdd cycle log (test | red summary / first failure line | green | refactor):
  - 1 | uniform: two true guards terminate, bounded, seed in result | red: Tests  1 failed (1) / Error: run is not implemented (1 variables, uniform) | green: (nil -> constant) report built from options | refactor: drop unused test imports
  - 2 | assignment runs, final state and steps | red: Tests  1 failed | 1 passed (2) / AssertionError: expected [ { seed: +0, …(2) } ] to match object [ { outcome: 'terminated', …(2) } ] | green: (expression -> function) execute() for assign | refactor: none
  - 3 | uniform takes a true guard's command | red: Tests  1 failed | 2 passed (3) / AssertionError: expected [ 1n, 2n ] to include 0n | green: (unconditional -> if) alternative takes the first true guard | refactor: none
  - 4 | uniform takes each true guard under some seed | red: Tests  1 failed | 3 passed (4) / AssertionError: expected Set{ 1n } to deeply equal Set{ 1n, 2n } | green: (constant -> scalar) index from a seeded mulberry32 pick | refactor: none
  - 5 | many seeds: one run per seed counting up | red: Tests  1 failed | 4 passed (5) / AssertionError: expected { bounded: true, …(3) } to match object { bounded: true, …(3) } | green: (scalar -> array) seeds list mapped to runs | refactor: none
  - 6 | exhaustive throws not available | red: Tests  1 failed | 5 passed (6) / AssertionError: expected [Function] to throw an error | green: (unconditional -> if) throw for exhaustive | refactor: none
  - 7 | abort reports failure with position and depths | red: Tests  1 failed | 6 passed (7) / AssertionError: expected [ { seed: +0, …(3) } ] to match object [ { outcome: 'aborted', …(1) } ] | green: (unconditional -> if) abort branch | refactor: none
  - 8 | false assertion is a failed run | red: Tests  1 failed | 7 passed (8) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(1) } ] | green: (unconditional -> if) assertion branch | refactor: Extract Function stop()
  - 9 | composition runs in order, failure names its path | red: Tests  1 failed | 8 passed (9) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(3) } ] | green: (constant -> scalar) position parameter, reduce over statements | refactor: none
  - 10 | loop repeats while a guard holds | red: Tests  1 failed | 9 passed (10) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'terminated', …(1) } ] | green: (if -> while) repetition loop | refactor: Extract Function openCommands()
  - 11 | invariant stops holding: failed at loop depth 1 | red: Tests  1 failed | 10 passed (11) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(2) } ] | green: (unconditional -> if) invariant check at the loop top, position widened to a Place with loop depth | refactor: Extract Function commandPath()
  - 12 | variant step not lowered (first attempt) | red: none, the run hung (no step limit yet), stopped | green: backtrack, test skipped | refactor: n/a
  - 12a | step limit stops a loop and reports the state reached | red: Tests  1 failed | 11 passed | 1 skipped (13) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'step limit', …(2) } ] | green: (constant -> scalar) remaining-steps budget checked before each iteration | refactor: Extract Variable countToThree
  - 12b | variant step not lowered (second attempt) | red: none, hung again (skip took 0 steps), stopped | green: backtrack, test skipped again | refactor: n/a
  - 13 | skip counts as a step | red: Tests  1 failed | 12 passed | 1 skipped (14) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'terminated', …(2) } ] | green: (unconditional -> if) skip branch | refactor: none
  - 14 | a step that does not lower the variant is a failed run | red: Tests  1 failed | 13 passed (14) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(1) } ] | green: (unconditional -> if) variant compared before and after the body | refactor: Change Function Declaration, stop() takes the state and steps reached
  - 15 | a variant negative while a guard holds is a failed run | red: Tests  1 failed | 14 passed (15) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(2) } ] | green: (unconditional -> if) bound check before the body | refactor: none
  - 16 | an undefined guard is a failed run, never false | red: Tests  1 failed | 15 passed (16) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(1) } ] | green: (unconditional -> if) definedness of the alternative's guards | refactor: none
  - 17 | an undefined loop guard is a failed run at loop depth 1 | red: Tests  1 failed | 16 passed (17) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(1) } ] | green: (scalar -> array) openCommands() returns undefined for a non-boolean guard | refactor: Extract Function undefinedGuard(), Extract Type Reached
  - 18 | an alternative with no true guard aborts | red: Tests  1 failed | 17 passed (18) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'aborted', …(1) } ] | green: (unconditional -> if) abort when no command is open | refactor: none
  - 19 | an undefined assertion fails with its own kind | red: Tests  1 failed | 18 passed (19) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(1) } ] | green: (unconditional -> if) violation() splits false from undefined | refactor: none
  - 20 | an undefined invariant fails with its own kind | red: Tests  1 failed | 19 passed (20) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(1) } ] | green: (expression -> function) invariant through violation() | refactor: none
  - 21 | an undefined variant fails with its own kind | red: Tests  1 failed | 20 passed (21) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(2) } ] | green: (unconditional -> if) definedness of the variant | refactor: Extract Function undefinedVariant()
  - 22 | an undefined assigned value fails and leaves the state | red: Tests  1 failed | 21 passed (22) / AssertionError: expected [ { seed: +0, …(3) } ] to match object [ { outcome: 'failed', …(2) } ] | green: (unconditional -> if) stop on the first undefined value | refactor: typed tuples so the new state is not `any` (lint)
  - 23 | a false precondition fails at the start, running nothing | red: Tests  1 failed | 22 passed (23) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(3) } ] | green: (unconditional -> if) runOnce() checks the precondition | refactor: none
  - 24 | a false postcondition fails at the end | red: Tests  1 failed | 23 passed (24) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(3) } ] | green: (unconditional -> if) postcondition after a terminated body | refactor: none
  - 25 | a local block gives its values and drops them at its end | red: Tests  1 failed | 24 passed (25) / AssertionError: expected { x: 1n } to deeply equal { x: 4n } | green: (unconditional -> if) local branch restoring shadowed names | refactor: none
  - 26 | an undefined local value is a failed run | red: Tests  1 failed | 25 passed (26) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(2) } ] | green: (unconditional -> if) definedness of declared values | refactor: Extract Function evaluateEach() and undefinedValue()
  - 27 | a specification statement reached is a failed run | red: Tests  1 failed | 26 passed (27) / AssertionError: expected [ Array(1) ] to match object [ { outcome: 'failed', …(2) } ] | green: (constant -> scalar) the remaining statement kind stops with its own kind | refactor: declined Replace if-chain with switch (adds structure, removes no duplication)
  - 28 | adversarial takes the command that makes the run fail | red: Tests  1 failed | 27 passed (28) / AssertionError: expected { bounded: true, …(3) } to match object { bounded: true, …(2) } | green: (if -> while) depth-first search over recorded choice scripts | refactor: none
  - 29 | adversarial draws no seed and lists none | red: Tests  1 failed | 28 passed (29) / AssertionError: expected [ +0 ] to deeply equal [] | green: (unconditional -> if) adversarial report on its own path | refactor: none
  - test-after | uniform: the same seed gives the same run, final state pinned (E12) | determinism of the seeded generator
  - 30 | refuses to start, naming a constant with no equation and no caller value (E22) | red: Tests  1 failed | 30 passed (31) / AssertionError: expected [Function] to throw an error | green: (unconditional -> if) throw for an unvalued constant | refactor: none
  - 31 | a constant takes its value from the precondition's equation | red: Tests  1 failed | 31 passed (32) / Error: run: the logical constant C has no equation in the precondition and no value from the caller | green: (if -> while) startState() resolves equations among the conjuncts | refactor: none
  - test-after | a caller value is used when there is no equation | caller values reach the state
  - test-after | a caller value replaces the equation; a contradicting one fails the precondition at the start (E23) | precondition checked with the caller's value
  - 32 | refuses to start for a constant named only in a body condition | red: Tests  1 failed | 34 passed (35) / AssertionError: expected [Function] to throw an error | green: (expression -> function) expressionsIn() walks the body | refactor: Extract Function commandExpressions(); equations typed as name/expression pairs (typecheck)
  - The two E23 test-after tests landed in one edit.
- 2026-12-05 — build_T015 Verify (Git Bash, worktree root, `NX_ISOLATE_PLUGINS=false`): exit 0. The first attempt's
  `npm ci` failed with EPERM on the rolldown binding, held by two Vitest runs of this task's own hung red runs; after
  stopping those processes the Verify passed: typecheck, lint, test (35 passed) and `"test-browser"` in
  `nx show project interpreter`. `node tools/source-overlap.ts` is clean on the README and every source;
  `node tools/public-paths.ts` exits 0. `test-browser` not run locally (CI).
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t015-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      24ms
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
- 2026-12-05 — orchestrator regression Verify of T001 (sidecar gsd-path-verify/task-t015-verify): pass, exit 0; output tail:
  ```
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t015-verify
  +-- @nuenen/smt@0.0.0 -> .\packages\smt
  | `-- z3-solver@5.4.1 deduped
  `-- z3-solver@5.4.1
  
  31:- unsat: yes
  32:- sat with a model: yes (x = 7, y = 3)
  33:- unknown with reason timeout: yes
  34:- clean exit after killThreads: yes
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-05 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t015-verify): pass, exit 0; output tail:
  ```
  
  115 packages are looking for funding
    run `npm fund` for details
  
  14 vulnerabilities (13 moderate, 1 critical)
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t015-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             6/6 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t015-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 1 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      9.5s
    Cache:             1/3 hit (33%)
    Critical path:     9.5s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run npx
  npm notice run nx show project smt --json
  ```
- 2026-12-05 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t015-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t015-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      26ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-05 — orchestrator regression Verify of T002 retired: superseded by T037
