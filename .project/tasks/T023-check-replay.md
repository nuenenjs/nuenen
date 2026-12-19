---
id: T023
title: Prove the check replay rule on the runner and record the run with all four packages
wave: 8
deps: [T005, T019, T020, T021, T022]
status: done
agent: build_T023
base: ab753118f2647a579f43f30a7c51fdd3ad8e80a9
worktree: null
task_branch: null
files:
  - tools/check-replay.ts
  - tools/check-replay.test.ts
  - .github/workflows/check.yml
  - docs/records/check-replay.md
  - docs/records/workflow-reviews.md
  - AGENTS.md
  - packages/calculus/vitest.config.ts
  - packages/calculus/vitest.browser.config.ts
  - packages/check/vitest.config.ts
  - packages/check/vitest.browser.config.ts
  - packages/smt/vitest.config.ts
  - packages/smt/vitest.browser.config.ts
  - packages/interpreter/vitest.config.ts
  - packages/interpreter/vitest.browser.config.ts
---

# T023 — Prove the check replay rule on the runner and record the run with all four packages

## Context

SC9 asks that `npm run check` exits 0 with the four packages' `typecheck`, `lint`, `test` and `test-browser`, without `--skip-nx-cache` or `NX_DAEMON=false`, that every browser-capable test file passes in Chromium, and that each Node.js-only file is named with its reason in its Vitest config. E13 asks that a second `npm run check` with no change exits 0, replays the cached targets and reruns the uncached `tooling:test` and `tooling:overlap`; a cached package target with a missing input replays stale, so the replay is the check on the inputs. Two rulings meet here: heavy runs, the full check with `test-browser` among them, go to CI (Lars, 2026-11-30: "Delegate heavy runs to CI"), and no store file reaches a runner (INTENT N1), while `tooling:test` and `tooling:overlap` read the store. So the replay is split by where each part can run: every pushed check run replays the one target list under `-c ci` in each project's job, which covers every cached target, `test-browser` included, and shows the two uncached targets running again; and the two store targets run twice with the store in the primary checkout, which is light. SC12's run with all four packages is the push of this task's landing.

## Approach

- `tools/check-replay.ts ci --projects=<project>` runs `npm run check:targets -- -c ci --projects=<project>` twice, and `tools/check-replay.ts store` runs `npm exec -- nx run-many -t test overlap -p tooling` twice; each fails unless both passes exit 0, the second replays every cached target, and every uncached target runs again in the second pass. Keep the output reading in an exported pure function.
- `tools/check-replay.test.ts` tests that pure function on output captured from real runs (a check run's job log and a local `store` run), never on hand-written text, so the tooling test never runs Nx itself; the root `scripts-tested.test.ts` requires a test that imports the script.
- Change the Nx step of each project's job in `.github/workflows/check.yml` to `node tools/check-replay.ts ci --projects=<project>`, per the check scripts contract, and keep the check workflow output contract: the step keeps the token `--output-style=static`, which `tools/check-replay.ts ci` passes to both passes, so the log still prints each task's output that acceptance 4 quotes (T033's Verify checks the token in `check.yml` at this landing); keep every other property of the workflow and each job's `timeout-minutes` of at most 15. Create this task's entry in `docs/records/workflow-reviews.md`: the orchestrator runs a code review and a security review of the change before the landing is pushed (PLAN.md, CI evidence). In the same change, update the `.github/workflows/check.yml` bullet of AGENTS.md's Nx workspace section to name the new step with its `--output-style=static`, keep its other mentions (the bullets on `GLOSSARY-MAP.md` and the first ADR that T006's Verify reads stay as they are), and run `node tools/source-overlap.ts AGENTS.md` in the primary checkout.
- Open each package's `vitest.config.ts` and `vitest.browser.config.ts` and make sure every Node.js-only test file is named with its reason and every other test file runs in the Browser Mode project.
- Run `node tools/check-replay.ts store` in the primary checkout, where the store is, and write its result into `docs/records/check-replay.md`; add the CI part as a CI record whose lines read `pending` until the orchestrator fills them from the push of this task's landing.
- Erasable-syntax TypeScript, built test-first through the lz-tdd skills with a cycle log in Log. Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`; never run `test-browser`, `mutate` or the full check locally.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Check scripts and the check workflow (T005 sets them, T023 changes the job step): package.json's `check:targets` script is the one written target list, `nx run-many -t typecheck lint test test-browser test-mods overlap`, and passes extra arguments to `nx run-many`; `check` runs `npm run check:targets` and then `nx format:check --all`; `check:ci` runs `npm run check:targets -- -c ci` and then `nx format:check --all`. Under `-c ci`, `tooling:test` and `tooling:overlap` print the target's name and the reason it is left out and exit 0; every other target, `tooling:test-mods` included, runs its default command. `.github/workflows/check.yml` runs one job per Nx project, read from the workspace at run time, whose Nx step runs `npm run check:targets -- -c ci --projects=<project>` (T005) or `node tools/check-replay.ts ci --projects=<project>` (T023), and one job that runs `nx format:check --all`; every job sets `timeout-minutes` of at most 15.
- Check workflow output (T033 sets it, T023 keeps it): each project job of `.github/workflows/check.yml` passes `--output-style=static` to every `nx run-many` its Nx step runs, so each task's output appears in the log.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Workflow review entry: `docs/records/workflow-reviews.md` holds one `### <workflow file> — <task id>` section per task that changes a workflow, which the task creates with `- code review: pending` and `- security review: pending`; before pushing the landing, the orchestrator runs a code review and a security review of the task's workflow diff and replaces each line with its verdict and the findings with their dispositions, leaving no open non-cosmetic finding.

## Intent coverage

- SC9
- SC12

## Acceptance criteria

1. (SC9) `docs/records/check-replay.md` holds the line `- store targets: ` with the local `store` run in the primary checkout, both passes exiting 0 and `tooling:test` and `tooling:overlap` running in both, and, as a CI record for the push of this task's landing, the line `- replay: ` quoting each project's job: both passes exit 0 with the four packages' `typecheck`, `lint`, `test` and `test-browser` in their task lists, the second replaying every cached target and running `tooling:test` and `tooling:overlap` again, and the line `- format: ` quoting the same run's format job exiting 0. SC9's `npm run check` is shown in these parts, not as one local run (Lars, 2026-11-30: "Delegate heavy runs to CI"), so the record also quotes package.json's `check` script as the same target list followed by `nx format:check --all`.
2. Each package's `vitest.config.ts` names every Node.js-only test file with its reason, and every other test file runs in the Browser Mode project.
3. (E13) `tools/check-replay.test.ts` shows the reader accepting captured output in which a second run with no change exits 0, replays every cached target and reruns the uncached `tooling:test` and `tooling:overlap`, and rejecting output in which a cached target ran again, an uncached target replayed, or a pass exited non-zero; it passes under `node --test`.
4. (SC12) The same CI record carries the line `- left out: "tooling:test left out under the ci configuration: <reason>"; "tooling:overlap left out under the ci configuration: <reason>"`, quoting on one line the `tooling` job's two lines in full (the shape T033 gives for `docs/records/ci/first-run.md`, which T025's Verify checks in both records), and `- claude --version: ` quoting the pinned version line; SC12 counts only from this green run with all four packages.
5. `.github/workflows/check.yml`'s project jobs run `node tools/check-replay.ts ci --projects=<project>` with `--output-style=static`, AGENTS.md's check workflow bullet names that step and the flag, and this change has its workflow review entry, filled before the landing is pushed.

## Verify

```bash
ls docs/records/check-replay.md tools/check-replay.test.ts && rg -q '^- store targets: ' docs/records/check-replay.md && rg -q 'check-replay\.ts ci' .github/workflows/check.yml && rg -q 'check-replay\.ts ci' AGENTS.md && npm ci && node --test tools/check-replay.test.ts
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the replay moves to every pushed check run plus a light local run of the two store targets; the held-out test is the reader's test (plan panel F5, under the CI rulings)
- 2026-11-30 — revised by orchestrator for plan panel F2 (second run): SC9's evidence names the format job and quotes the `check` script, so every part of `npm run check` is shown
- 2026-12-01 — revised by planner (build repair after the wave 1 review): the replaced Nx step keeps T033's `--output-style=static`, without which Nx prints no passing task's output and acceptance 4's quotes cannot exist
- 2026-12-01 -- revised by planner for plan panel F1, F5 (Lars, 2026-12-01: "1: OK")
- 2026-12-19 -- coder (build_T023): tddux cycle log for `tools/check-replay.test.ts` (reader `replayProblems`), fixtures
  trimmed from the `Check tooling` job log of check run 50471036661 (first pass, escape bytes restored from `^[`) and
  from local passes of `npm run check:targets -- -c ci --projects=tooling` and of the store command:
  - RED accepted replay (not implemented) -> GREEN 2 (nil -> constant) -> REFACTOR none
  - RED pass exiting non-zero rejected -> GREEN 7 (scalar -> array) -> REFACTOR none
  - RED cached target ran again rejected -> GREEN 12 (expression -> function), the task-header parser -> REFACTOR none
  - RED uncached target replayed rejected -> GREEN 14 (case) -> REFACTOR none
  - RED task list differs, and RED no task printed (two tests in one step) -> GREEN 6 (unconditional -> if) ->
    REFACTOR none
  - PIN two store passes accepted; the no-task test's input replaced by a real store pass without
    `--output-style=static`, which Nx prints with no task header outside a terminal
- 2026-12-19 -- coder: `store` mode passes `--output-style=static` (the first local store run exited 1 with "Neither
  pass printed a task."); `ci` mode passes the step's arguments, so the step keeps `--output-style=static`. Uncached
  targets come from `nx show project <project> --json` (`cache` not `true`). Local `node tools/check-replay.ts ci
  --projects=tooling --output-style=static` caught this change's own typecheck and lint errors before they were fixed.
- 2026-12-19 -- coder: AGENTS.md check-workflow bullet names the new step and flag, reflowed and without the sentence
  that repeated the workflow comment (T033's deferred review finding); `node tools/source-overlap.ts AGENTS.md`: [OK].
  `packages/smt/vitest.config.ts` now names its Node.js-only file with its reason; calculus and interpreter have no
  Node.js-only file, check already named its two. Workflow review entry and CI record created with pending lines.
- 2026-12-19 -- coder: final `node tools/check-replay.ts store` in the primary checkout: exit 0, both passes ran
  `tooling:overlap` ([OK]) and `tooling:test` (396 tests, 395 pass, 0 fail), recorded in `docs/records/check-replay.md`.
  `nx run-many -t typecheck lint public-paths -p tooling smt`: success; `nx format:check` on the changed files: clean.
  Verify without `npm ci`: pass (7 of 7 tests). Nx daemon stopped.
- 2026-12-19 — orchestrator Verify (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  a different dependency.
  
  Run `npm audit` for details.
  ✔ a second pass that exits 0, replays every cached target and runs the uncached ones again is accepted (2.2088ms)
  ✔ a pass that exits non-zero is rejected (0.2214ms)
  ✔ a second pass in which a cached target ran again is rejected (0.1387ms)
  ✔ a second pass in which an uncached target replayed is rejected (0.1149ms)
  ✔ a second pass whose task list differs from the first is rejected (0.164ms)
  ✔ two store passes that run tooling:test and tooling:overlap both times are accepted (0.11ms)
  ✔ passes that print no task header are rejected (0.087ms)
  ℹ tests 7
  ℹ suites 0
  ℹ pass 7
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 211.8878
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-19 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  packages/calculus/stryker.config.json
  
  added 580 packages, and audited 585 packages in 7s
  
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-19 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 576.4603
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 1 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      16.2s
    Cache:             1/6 hit (17%)
    Critical path:     16.0s (1 task)
    Recoverable time:  189ms (1% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T006 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  GLOSSARY-MAP.md
  docs/adr/0001-check-results-are-seven-kinds-and-only-three-are-proofs.md
  ```
- 2026-12-19 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      3.0s
    Cache:             4/6 hit (67%)
    Critical path:     3.0s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-19 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 2 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      12.8s
    Cache:             2/3 hit (67%)
    Critical path:     12.7s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run npx
  npm notice run nx show project smt --json
  ```
- 2026-12-19 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  npm notice run npx
  npm notice run nx show project interpreter --json
  ```
- 2026-12-19 — orchestrator regression Verify of T016 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-19 — orchestrator regression Verify of T018 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      40ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-19 — orchestrator regression Verify of T026, T029 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 647.5715
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      284ms
    Cache:             4/6 hit (67%)
    Critical path:     48ms (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T027 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 644.6426
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      233ms
    Cache:             4/6 hit (67%)
    Critical path:     43ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T030 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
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
- 2026-12-19 — orchestrator regression Verify of T033 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  
  added 580 packages, and audited 585 packages in 7s
  
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling --output-style=static
  ```
- 2026-12-19 — orchestrator regression Verify of T035 (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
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
- 2026-12-19 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t023-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      41ms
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
- 2026-12-19 — orchestrator regression Verify of T002 retired: superseded by T037
