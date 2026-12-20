---
id: T046
title: Make check's nested-loop test cheap and give check's cached targets their z3-solver input
wave: 7
deps: []
status: done
agent: build_T046
base: b4c8f00fd51dcb5f80bc2ab8f2c6a0756220252f
worktree: null
task_branch: null
files:
  - packages/check/src/run.ts
  - packages/check/src/loops.test.ts
  - packages/check/project.json
---

# T046 — Make check's nested-loop test cheap and give check's cached targets their z3-solver input

## Context

Build repair before the wave 7 docs tasks, from the wave 6 cycle 1 review (plan-only recovery; Lars, 2026-12-05:
"1-2: OK", recorded in SYNTHESIS `## Settled`). Two small changes to `packages/check`. First, the test in
`packages/check/src/loops.test.ts` titled "come from running loops nested two levels deep in the body, each running
hundreds of steps" checks a body holding a 900-step count-down nested in another 900-step count-down, decided with
`{ domain: smallDomain }`. On the x64 Linux runner it timed out at Vitest's 5000 ms default twice (5645 ms, 6962 ms)
and passed once at 2604 ms; on this machine it takes 2209 ms in the Node.js project (measured 2026-12-18 with
`--reporter=verbose`; every other test in the file takes 5 ms or less). The cost comes from `repeated` in
`packages/check/src/run.ts` (T045): a breadth-first search over reached states with a `keyOf` string key per state and
`stepBound = 1000`. The test exists to show that deep nesting with many steps per level runs without a stack overflow.
Second, `packages/check/project.json` gives `check`'s cached targets no `z3-solver` input, although `check` reaches the
solver through `@nuenen/smt` (`packages/check/src/solver.ts`), so a z3 update replays a stale cache;
`packages/smt/project.json` already lists it.

## Approach

- Make the test or the exploration cheaper rather than raising the timeout. Two routes, both inferred from reading the
  code, not measured: (a) the per-step recursion the test guards against would grow the call stack with one loop's own
  step count (an inner loop finishes and returns before the outer loop takes its next step), while the cost grows with
  the product of the two counts, so the test can keep loops nested two levels deep with hundreds of steps on one level
  and few on the other, or fewer on both; (b) a cheaper state key or less work per reached state in `repeated`. Profile
  before choosing; either route, or both, is fine.
- Keep the test's purpose: loops nested two levels deep inside the checked loop's body, at least one nested level
  running hundreds of steps from a single entry, and every nested loop ending within `stepBound`, so the refuted result
  with `after` and `variantAfter` stays as it is. The case of a nested loop passing the step bound has its own test;
  leave it. If the counts change, rename the test so its title says what it runs.
- Any change to `run.ts` keeps T045's behaviour and its tests: every open guard followed, each state visited once,
  `stepBound` counted over all branches, iteration rather than recursion, the order of guards never changing a report,
  and the no-state and only-lowering shapes ruled in SYNTHESIS `## Settled`.
- A raised timeout is the last resort only: use it only when the Log shows why neither route keeps the test's purpose,
  set it on that one test, and state the measured CI times it must clear.
- `packages/check/project.json`: add `z3-solver` to the `externalDependencies` of `test` and `test-browser`, and of
  `typecheck`, whose `tsc` run reads `z3-solver`'s declarations through `@nuenen/smt` (measured 2026-12-18:
  `tsc -p packages/check/tsconfig.json --listFilesOnly` lists 8 files under `z3-solver`). AGENTS.md: give every cached
  target explicit inputs. Change nothing else in the file; T020 adds the `mutate` target after this task lands.
- Run Vitest only through Nx (`npm exec -- nx run check:test ...`); never pass `--skip-nx-cache` or set
  `NX_DAEMON=false`. `test-browser` and mutation runs are heavy and go to CI; do not run them locally.
- Build it test-first through the tddux skills (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`) where
  behaviour changes; a pure speed-up of `repeated` is a refactoring
  under the existing tests. Append the cycle log, and the test's duration before and after from
  `npm exec -- nx run check:test -- src/loops.test.ts --reporter=verbose`, to this file's Log.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses. Oracle firewall:
  never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. The nested-loop test in `packages/check/src/loops.test.ts` still checks a body holding loops nested two levels deep,
   at least one nested level running hundreds of steps from one entry and every nested loop ending within `stepBound`,
   and still expects the refuted `'step lowers the variant'` result with `counterexample`, `after`, `variantBefore` and
   `variantAfter`.
2. That test takes under 250 ms on this machine in `check:test` (the Log gives the durations before and after), and the
   whole `loops.test.ts` passes with `--testTimeout=1000`. Only as the last resort under Approach does the test carry a
   raised timeout of its own instead, with the reason in the Log.
3. `check`'s `typecheck`, `test` and `test-browser` targets list `z3-solver` in their `externalDependencies`.
4. `npm exec -- nx run-many -t typecheck lint test -p check` passes, T045's tests included.

## Verify

```bash
set -e
(
ls packages/check/src/loops.test.ts packages/check/src/run.ts && node -e 'const t=require("./packages/check/project.json").targets;for(const n of ["typecheck","test","test-browser"]){const d=t[n].inputs.flatMap((i)=>i.externalDependencies??[]);if(!d.includes("z3-solver")){console.error(n+" lacks z3-solver");process.exit(1)}}' && npm ci && npm exec -- nx run-many -t typecheck lint test -p check && npm exec -- nx run check:test -- loops.test --testTimeout=1000
)
```

Heavy: no

## Log

- 2026-12-18 — created by planner (build repair before wave 7, plan-only recovery at base 4269427)
- 2026-12-18 — coder (build_T046): route (a), test change only; `run.ts` unchanged. Cycle: no behaviour change, so no
  red step; the nested-loop test keeps its body shape and expected refuted result, with the inner count-down cut from
  900 to 3 steps per entry and the outer one kept at 900 steps from its single entry (every nested loop ends within
  `stepBound`). Renamed to "come from running loops nested two levels deep in the body, the outer one running hundreds
  of steps and the inner one a few at each". Route (b) not taken: (a) alone brings the test far under the 250 ms limit.
  `packages/check/project.json`: `z3-solver` added to the `externalDependencies` of `typecheck`, `test` and
  `test-browser`; nothing else changed.
- 2026-12-18 — durations from `npm exec -- nx run check:test -- src/loops.test.ts --reporter=verbose`: before 2209 ms
  (measured, an Nx cache replay of the planner's run at base); after 14 ms (measured, fresh run). That the cost tracks
  the product of the two counts is inferred, not profiled.
- 2026-12-18 — Verify (without its leading `npm ci`, per the brief): pass. The `z3-solver` input check passed;
  `nx run-many -t typecheck lint test -p check` passed (0/3 cache hits); `nx run check:test -- loops.test
  --testTimeout=1000` passed 34 of 34. `prettier --check` on both changed files passed.
- 2026-12-18 — orchestrator Verify (sidecar gsd-path-verify/task-t046-verify): pass, exit 0; output tail:
  ```
    Run duration:      24ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  
  [7m[1m[32m NX [39m[22m[27m  [32m1 task: 1 succeeded, 1 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      22ms
    Cache:             1/1 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run npx
  npm notice run nx run check:test -- loops.test --testTimeout=1000
  ```
- 2026-12-18 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t046-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      5.0s
    Cache:             3/6 hit (50%)
    Critical path:     4.9s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-18 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t046-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      40ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-18 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t046-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-18 — orchestrator regression Verify of T016 (sidecar gsd-path-verify/task-t046-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-18 — orchestrator regression Verify of T018 (sidecar gsd-path-verify/task-t046-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
