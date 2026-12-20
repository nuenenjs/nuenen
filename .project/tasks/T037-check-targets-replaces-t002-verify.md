---
id: T037
title: Carry the workspace Verify of T002 onto the check:targets script
wave: 9
deps: [T005]
supersedes: [T002]
status: done
agent: build_T037
base: 399e874bf444aba34d11f5819d99b4e45fe0030d
worktree: null
task_branch: null
files:
  - package.json
---

# T037 — Carry the workspace Verify of T002 onto the check:targets script

## Context

T002's Verify asserts that package.json's `check` script itself lists `test-browser`. T005 then moved the target list
into the `check:targets` script, which `check` and `check:ci` run (T005's check scripts contract); `npm run check`
still runs `test-browser`, but T002's assertion has been false since T005 landed. GSD Path reruns T002's Verify for
every later task that declares one of T002's files, a set that includes the whole `packages/calculus` folder, so T036
and every later calculus or package.json task would be refused. Landed task files are immutable, so this task
supersedes T002: T002's Verify is retired, and this task's Verify runs in its place, checking what T002 checked with
the target list read from `check:targets`. Lars approved this plan repair ("1: OK") on 2026-12-01.

## Approach

- The behaviour already exists in the tree; expect no product change. Confirm it by running the Verify from a clean
  checkout. If the Verify fails, do not edit package.json or any other file to make it pass: record the failing step
  in Log and block (`NEEDS-ORCHESTRATOR`), because a failure means the workspace no longer holds what T002 and T005
  delivered.
- package.json is a file of T004 and T032, the source tasks of T036's repair evidence, which refuses any change to
  their files that a repair landing did not make. Leave package.json byte-identical.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Never run `test-browser` or
  `mutate` locally.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses. Oracle firewall:
  never read, list, glob or search the git-ignored store.

## Interface contract

- Check scripts and the check workflow (T005 sets them, T023 changes the job step): package.json's `check:targets` script is the one written target list, `nx run-many -t typecheck lint test test-browser test-mods overlap`, and passes extra arguments to `nx run-many`; `check` runs `npm run check:targets` and then `nx format:check --all`; `check:ci` runs `npm run check:targets -- -c ci` and then `nx format:check --all`. Under `-c ci`, `tooling:test` and `tooling:overlap` print the target's name and the reason it is left out and exit 0; every other target, `tooling:test-mods` included, runs its default command. `.github/workflows/check.yml` runs one job per Nx project, read from the workspace at run time, whose Nx step runs `npm run check:targets -- -c ci --projects=<project>` (T005) or `node tools/check-replay.ts ci --projects=<project>` (T023), and one job that runs `nx format:check --all`; every job sets `timeout-minutes` of at most 15.

## Intent coverage

- None
<!-- PLAN.md's Intent coverage keeps SC3 -> T002 AC1: editing that non-wave section would drop the preserved wave
     review evidence. T002's Verify is retired, and AC2 below carries its SC3 check, `nx show project calculus`
     listing `test-browser`, at T037's landing and at every later landing that runs T002's Verify in its place. -->


## Acceptance criteria

1. Supersedes T002. The replacement for T002's check-script assertion: package.json's `check:targets` script lists
   `test-browser`, the `check` script starts with `npm run check:targets`, and AGENTS.md names `npm run check:targets`
   as the place of the target list.
2. Every other check of T002's Verify still holds, so the SC3 check of T002 AC1 now lives here: `calculus` passes `typecheck`, `lint` and `test` after `npm ci`;
   `nx show project calculus` lists `test-browser`; eslint.config.ts turns on `enforce-module-boundaries` with eleven
   distinct `sourceTag` rows, including `pkg:lint-calculus` and a row naming `pkg:notation`; package.json pins
   `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1 and `playwright` 1.65.1 exactly and holds no `@nx/` package at
   a range.
3. This task leaves package.json unchanged. The Verify does not check this, because T012 also declares package.json
   and reruns this Verify at its landing, where package.json changes on purpose. `review_findings.py repair-evidence`
   enforces it: it refuses changes to T004's and T032's files, package.json among them, that no linked repair landing
   made, so a change here blocks T036's re-review.

## Verify

```bash
ls packages/calculus/src/skip.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus && npm exec -- nx show project calculus --json | rg -q '"test-browser"' && rg -q 'enforce-module-boundaries' eslint.config.ts && test "$(rg -o "sourceTag: '[^']+'" eslint.config.ts | sort -u | wc -l)" -eq 11 && rg -q "sourceTag: 'pkg:lint-calculus'" eslint.config.ts && rg -q "'pkg:notation'" eslint.config.ts && rg -q '"check:targets": "[^"]*test-browser' package.json && rg -q '"check": "npm run check:targets' package.json && rg -q 'npm run check:targets' AGENTS.md && rg -q '"vitest": "5\.1\.1"' package.json && rg -q '"@vitest/browser-playwright": "5\.1\.1"' package.json && rg -q '"playwright": "1\.65\.1"' package.json && ! rg -q '"@nx/[a-z-]+": "[~^]' package.json
```

Heavy: no

## Log

- 2026-12-01 — created by planner (build repair at recovery base 98247d4; Lars, 2026-12-01: "1: OK")
- 2026-12-04 — build_T037: preflight clean at base 399e874 (`packages/calculus/src/skip.test.ts`, `eslint.config.ts`,
  `AGENTS.md`, `package.json` present). No product change: the tree already meets AC1 and AC2. Verify run from the
  repository root in Git Bash with `NX_ISOLATE_PLUGINS=false`, on Node.js 26.13.1: `npm ci` completed,
  `nx run-many -t typecheck lint test -p calculus` 3/3 succeeded (cache hits), and every `rg` and `test` step passed.
  Verify exit 0. AC3: package.json SHA-256 identical before and after the run, and `git diff 399e874 -- package.json`
  is empty.
- 2026-12-04 — orchestrator Verify (sidecar gsd-path-verify/task-t037-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-04 — orchestrator regression Verify of T001 (sidecar gsd-path-verify/task-t037-verify): pass, exit 0; output tail:
  ```
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t037-verify
  `-- z3-solver@5.4.1
  
  31:- unsat: yes
  32:- sat with a model: yes (x = 7, y = 3)
  33:- unknown with reason timeout: yes
  34:- clean exit after killThreads: yes
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-04 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t037-verify): pass, exit 0; output tail:
  ```
  
  113 packages are looking for funding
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
- 2026-12-04 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t037-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 835.6853
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      745ms
    Cache:             3/6 hit (50%)
    Critical path:     536ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-04 — orchestrator regression Verify of T030 (sidecar gsd-path-verify/task-t037-verify): pass, exit 0; output tail:
  ```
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
  npm notice run nx show projects
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-04 — orchestrator regression Verify of T002 retired: superseded by T037
