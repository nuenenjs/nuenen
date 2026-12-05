---
id: T018
title: Check over Workers with exactly the sequential results
wave: 6
deps: [T016]
status: done
agent: build_T018
base: 41c769ce29eb978a9128e861ab47d4d469379402
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/workers.test.ts
  - packages/check/vitest.config.ts
  - packages/check/vitest.browser.config.ts
---

# T018 — Check over Workers with exactly the sequential results

## Context

Parallel checking over Workers must give the same results as a sequential run, so that speed never changes a verdict (`tracker/first-slice/spec.md`, Programs as values). Parallel checking is off by default: zero Workers means sequential, and when a caller turns it on each Worker loads its own z3 instance, which reserves 2 GB of address space (`.project/SYNTHESIS.md`, The z3 lifecycle in the smt package). Required test 12 asks that zero Workers run sequentially and that an empty result list is never reported as all proved. The same program value and options give the same results in the same order on every run.

## Approach

- `workers` defaults to 0; results come back in the order `obligations` returns them whatever order the Workers finish in.
- Choose the Worker kind per runtime behind one seam; a test file that needs a runtime the Browser Mode project lacks is named Node.js-only with its reason in `packages/check/vitest.config.ts` and `packages/check/vitest.browser.config.ts`.
- Title the harvested test "required test 12".
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or skipped. The reviewer checks that no code path turns a sampled, bounded, unknown or refused result into proved, and that every proved result carries its premises.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec.

## Intent coverage

- SC6
- SC7

## Acceptance criteria

1. (SC6) `packages/check/src/workers.test.ts` shows the same program value and options giving the same results in the same order on repeated runs, and checking with Workers giving exactly the sequential results (E10).
2. (SC7) `packages/check/src/workers.test.ts` holds a test titled "required test 12" showing zero Workers running sequentially and a program with no obligation giving an empty result list that is not reported as all proved, and it passes.
3. `workers` defaults to 0.

## Verify

```bash
ls packages/check/src/workers.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-12-05 — build_T018 implementation. `check` honours `workers` (default 0). Zero Workers, or a caller-given
  `loadSolver`, decide in the calling thread; otherwise the obligations' positions are dealt round robin to
  `min(workers, obligations)` Workers, each Worker decides its share with its own solver session (loading `smt`
  itself when an obligation needs z3), and the results are put back in the order `obligations` gives. A `workers`
  value that is not a safe integer of 0 or more throws a RangeError naming it. Files: `src/index.ts` (routing and
  the `workers` check; types re-exported unchanged), `src/results.ts` (the result types, moved out of index.ts;
  `RefusalReason` now derives from a runtime list), `src/decide.ts` (the deciders, moved out of index.ts, with a
  position filter), `src/workers.ts` (dealing and reassembly), `src/worker-channel.ts` (the one seam that picks the
  Worker kind: a Web Worker in browsers, `node:worker_threads` in Node.js), `src/worker.ts` (the Worker entry),
  `src/transfer.ts` (rebuilds the program, the options and each result from the structured clone with no casts,
  re-freezing the program and throwing on any shape it cannot hold), tests `src/workers.test.ts` and the Node.js-only
  `src/workers-solver.test.ts`, and both Vitest configs naming the Node.js-only file with its reason.
- Choices the spec left open: (1) `workers > 0` with `loadSolver` keeps the check in the calling thread, because a
  function cannot cross to a Worker; the results are the sequential results by construction, and required test 12
  shows the caller's `loadSolver` running in this thread. (2) What crosses is the program's four fields, rebuilt as
  frozen plain data on the Worker side (not through the builders, so a hand-made `Program` the builders would refuse
  checks the same in a Worker as sequentially). (3) Proved results coming back from a Worker get the calling thread's
  premise constant; no other kind can turn into a proved one in `resultFrom` (N2). (4) A malformed or short Worker
  reply rejects the check rather than returning fewer results than obligations. (5) Acceptance 2's "a program with no
  obligation" cannot be built: `obligations` always yields the postcondition obligation. Required test 12 therefore
  shows the list is never empty (the smallest program gives exactly its one result) and that a refused result is
  reported as refused, not proved. Reviewer to confirm this reading.
- Measured: loading z3-solver in Node.js puts a global `Worker` (not a Web Worker) on `globalThis`, so the seam
  checks `'addEventListener' in Worker.prototype` as well; the z3 Worker test failed with
  `worker.addEventListener is not a function` until it did. A temporary change making the Worker decide one position
  fewer turned the two-Worker test red ("a Worker answered with the wrong number of results"), and dropping
  `exactDivide` from the transfer's operator list turned the every-form test red; both reverted. So the tests run
  real Workers and the every-form test reaches every operator. Not run locally: `test-browser` (the Web Worker
  path, which also leaves a `node:worker_threads` dynamic import that Vite must externalize) goes to CI.
- lz-tdd cycle log:
  1 | required test 12 | test-after: passed on first run (zero Workers was already the only path) | pins wanted behaviour
  2 | refuses a Worker count that is not a whole number of zero or more | red: `Tests  1 failed | 1 passed (2)` / `AssertionError: promise resolved "[ { …(3) } ]" instead of rejecting` | green: (nil -> constant) guard clause throwing the RangeError | refactor: none (triangulation with 1.5 already covered by the same guard)
  3 | two Workers give exactly the sequential results, in obligation order | test-after: passes sequentially by construction | refactor under it: Move Function (deciders to decide.ts, types to results.ts), then the Worker path added as a behaviour-preserving restructuring, checked by this pin and the probe above
  4 | same results in the same order on every run, sequential or over Workers (partial correctness, sampling with a seed) | test-after | pins E10's first half and the transfer of correctness, samples, seed and budgetMs
  5 | every expression and statement form gives the sequential results over two Workers | test-after | pins `transfer.ts`'s completeness (probe above)
  6 | z3 inside a Worker proves what the calling thread proves | red: `Tests  1 failed (1)` / `TypeError: worker.addEventListener is not a function` | green: (unconditional -> if) narrowed the Web Worker test with `'addEventListener' in Worker.prototype` | refactor: Inline the redundant missing-position check in workers.ts (resultFrom already throws on it)
- Verify (Git Bash, from the worktree root, `NX_ISOLATE_PLUGINS=false`): `ls packages/check/src/workers.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p check` exit 0 (6 test files, 72 tests passed); `node tools/public-paths.ts` exit 0.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t018-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t018-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      42ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t018-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      28ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t018-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      29ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
