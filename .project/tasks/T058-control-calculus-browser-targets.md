---
id: T058
title: Put the calculus browser control skill's scripts under Nx targets and re-prove it
wave: 19
deps: [T035]
status: done
agent: build_T058
base: cfafa2778992b5629822155d012445cb3d492882
worktree: null
task_branch: null
files:
  - .claude/skills/control-calculus-browser
  - .claude/skills/control-calculus-browser/features/.proven.json
  - .nxignore
  - eslint.config.ts
---

# T058 — Put the calculus browser control skill's scripts under Nx targets and re-prove it

## Context

T035 created the `control-calculus-browser` control skill with `/lars-create-verification`. T025's first milestone
review (2026-12-19) found its scripts run in no target:
`control.test.mjs` passes by hand (8 of 8) and `tsc -p` exits 0, but no `test`, `typecheck` or ESLint block covers them
(finding 24), and `.nxignore` hides the scripts' tracked `package.json` (the `.nxignore` part of finding 41). Part of
finding 44 concerns `control.mjs`: it parses JSON unchecked (`doctor` exits 2 on a half-written report), imports itself
to wait, and has three hand-made "gone" shapes. The review's verification-skills check found the
`/lars-maintain-verification` pass due: `features/.proven.json` is missing, so
`node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check` exits 1 with `run-test-file` and
`runner-page` unproven. Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for the `control-calculus-browser`
maintain pass with its scripts' missing test target. Finding 25 (port selection that belongs in the generator's shared
copies) is deferred to the next milestone.

## Approach

- Give the scripts their own Nx project named `control-calculus-browser`, with its `project.json` inside the skill
  folder (the root `project.json` belongs to T057 in this wave), exposing `typecheck`, `lint` and `test` with explicit
  inputs; the check workflow lists projects at run time, so CI then runs them. Remove the `.nxignore` line, and add an
  ESLint block for the scripts to `eslint.config.ts`, keeping `enforce-module-boundaries` passing for the new project.
- `fingerprint.ts` and `proctree.ts` are byte copies of `lars-create-verification`'s scripts: change them only if a
  target cannot run them as they are, and say so in the Log.
- `control.mjs`: parse each JSON input with a check so `doctor` reports a half-written report instead of exiting 2; wait
  without importing itself; one "gone" shape.
- Run the `/lars-maintain-verification` pass on `control-calculus-browser`; it writes `features/.proven.json`. The pass
  may run Browser Mode locally, one test file of `calculus`'s browser project per run (AGENTS.md; Lars, 2026-12-01:
  "1-2: OK").
- Test-first for the `control.mjs` changes (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md): skills
  may name the fixed Windows system folders, nothing under a home folder. Oracle firewall: never read, list, glob or
  search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 24) `npm exec -- nx show project control-calculus-browser` lists `typecheck`, `lint` and `test`, and each
   passes; `test` runs `control.test.mjs`.
2. (Finding 41, part) `.nxignore` no longer hides `.claude/skills/control-calculus-browser/scripts/package.json`.
3. (Finding 44, part) A test shows `doctor` reporting a half-written report with a message and a non-crash exit code the
   skill documents.
4. `.claude/skills/control-calculus-browser/features/.proven.json` exists and
   `node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check` exits 0; the Log records the maintain
   pass's result.

## Verify

```bash
npm ci && ls .claude/skills/control-calculus-browser/features/.proven.json && node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check && npm exec -- nx run-many -t typecheck lint test -p control-calculus-browser
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 24, 41 (`.nxignore`
  part), 44 (`control.mjs` part) and the verification-skills pass)
- 2026-12-20 — build_T058 coder. Measured at base cfafa27: all four findings still open (no `control-calculus-browser`
  project, `.nxignore` line present, `JSON.parse` unchecked in `runCheck` and `readState`, `await import(import.meta.url)`
  in `main`, three gone shapes; `fingerprint.ts check` exit 1, both features unproven).
- Nx project: `project.json` sits in `scripts/`, not the skill root. Measured: with it at the skill root and the
  `.nxignore` line gone, Nx failed the graph ("no name provided" for `scripts/`, from the byte-copy `package.json`);
  beside `package.json` the two merge into one project. `.nxignore` is now empty (a tracked file is not deleted before
  T057 lands). Targets: `typecheck` (tsc on `scripts/tsconfig.strict.json`), `lint` (inferred by `@nx/eslint`, inputs
  default + eslintConfig), `test` (`node --test` on `control.test.mjs`, cached, inputs default plus
  `packages/calculus/src/skip.test.ts` and `index.ts`, which the test reads). Inferred extras from the byte-copy
  `package.json` (no `private`): an `npm:public` tag and an `nx-release-publish` target; left as they are, since the
  copy is never edited.
- Lint: the scripts joined the shared strict block in `eslint.config.ts`, plus a block pointing their parser at
  `scripts/tsconfig.strict.json` (the byte-copy `tsconfig.json` plus `noUncheckedIndexedAccess`). Measured: against
  the byte-copy tsconfig, `fingerprint.ts` and `proctree.ts` gave 7 `no-unnecessary-condition` errors; against the strict
  one, 0. The byte copies are unchanged (cmp equal to `lars-create-verification`'s). `tooling:lint`, whose `eslint .`
  also reaches these files, passes (its inputs do not list `.claude/skills`, an existing gap in T057's file).
- tddux cycle 1 (doctor, half-written report): RED: doctor reports a half-written JSON report as a failing run line,
  exit 1 -- fails: SyntaxError from `JSON.parse` in `runCheck`. GREEN: `parseJson` returns a message instead of
  throwing; `runCheck` narrows the report with `asRecord`. REFACTOR: test uses `t.mock.method`, shared `doctorArgs`.
- tddux cycle 2 (doctor, half-written state file): RED: refuses a half-written state file with a message, exit 2 --
  fails: SyntaxError from `JSON.parse` in `readState`. GREEN: `readState` parses with a check and `isState`; `up`,
  `doctor`, `info` and `down` refuse with the message. REFACTOR: shared `fakeCheckout` fixture.
- tddux cycle 3: PIN: the command line prints the usage with --help and exits 0 -- passes: pins existing behavior
  (guards the dispatch move). REFACTOR: `main` no longer imports its own module; the `__serve` block stays first
  (the generator's `up-launcher` contract check requires it; moving it last failed that check, measured) and its
  `else` defers `main()` with `setImmediate`. One gone shape: `rootStatus` takes `ProcRecord | undefined`. The other
  `JSON.parse` sites (`listeners`, `runSessions`, `pageCheck`, `closeBrowser`) go through `parseJson` with narrowing;
  six void-arrow lint fixes by `eslint --fix`.
- SKILL.md: doctor's exit codes for a half-written report (1) and an unusable state file (2), the Nx targets, the
  strict tsconfig. `source-overlap` on SKILL.md and `features/run-test-file.md`: no run of 8+ words.
- Maintain pass (`/lars-maintain-verification`, evidence in the git-ignored `tmp/control-calculus-browser/maintain/`):
  outcome changed. Contract check exit 0 after the fix. Live: `up` on `src/skip.test.ts` (2 passed, chromium; ports
  63315 on ::1 and 63316 owned by the tree), runner page attach, snapshot, screenshot, eval ("Vitest Browser
  Runner"), tab-list, console debug, detach then doctor exit 0; second drive on a throwaway failing test file
  (written, run once, deleted, with the failure-screenshot folder `packages/calculus/.vitest/` it left) proved the
  failing run, the console line and the repository-relative path; four refused `--file` forms exit 2.
  `check-teardown` exit 0 twice, `prove-refusal` exit 0. Map drift fixed in `run-test-file.md` Gotchas. Both features
  recorded (typescript, 7 files each, including root `tsconfig.json`: a T057 change to it makes them stale).
- Verify (without `npm ci`): `.proven.json` present, `fingerprint.ts check` exit 0 (both fresh), `nx run-many -t
  typecheck lint test -p control-calculus-browser` passed (11 tests). `public-paths` exit 0 with new files
  intent-added; `nx format:check` clean on the changed files. Nothing left running (state dir empty, no
  playwright-cli sessions).
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t058-verify): pass, exit 0; output tail:
  ```
  a different dependency.
  
  Run `npm audit` for details.
  .claude/skills/control-calculus-browser/features/.proven.json
  [OK] run-test-file: fresh since cfafa2778992
  [OK] runner-page: fresh since cfafa2778992
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      29ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p control-calculus-browser
  ```
- 2026-12-20 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t058-verify): pass, exit 0; output tail:
  ```
  ℹ pass 17
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1347.8016
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 1 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      14.8s
    Cache:             1/6 hit (17%)
    Critical path:     14.4s (1 task)
    Recoverable time:  368ms (2% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-20 — orchestrator regression Verify of T035 (sidecar gsd-path-verify/task-t058-verify): pass, exit 0; output tail:
  ```
  [OK] required-commands
  [OK] doctor-map-fresh
  [OK] doctor-ports
  [OK] ports-os-assigned
  [OK] proctree-import
  [OK] up-launcher
  [OK] fingerprint-copy
  [OK] proctree-copy
  [OK] scripts-package
  [OK] scripts-tsconfig
  [OK] script-paths
  [OK] readme-sections
  [OK] feature-index
  [OK] full-sweep
  [OK] feature:run-test-file.md
  [OK] feature:runner-page.md
  [OK] links
  [OK] proven-manifest
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-20 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t058-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      8.6s
    Cache:             0/3 hit (0%)
    Critical path:     8.5s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-20 — orchestrator regression Verify of T047 (sidecar gsd-path-verify/task-t058-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m1 task: 1 succeeded, 1 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      27ms
    Cache:             1/1 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run calculus:lint
  ```
- 2026-12-20 — orchestrator regression Verify of T002 retired: superseded by T037
