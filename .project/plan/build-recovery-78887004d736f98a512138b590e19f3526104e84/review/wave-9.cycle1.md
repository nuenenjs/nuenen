# Review — wave 9, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 2

Re-review after INTENT correction C8 (2026-12-20); C8 applies to wave 8 only, so every criterion here is judged
against its own text. Review base: ca40434. Inspection mode: immutable patch. The sidecar is the review base, not
each task's `base`, so each landing was judged from its commit objects. Identity: `.project/build/rebase-adoption.json`
binds rebased landing 5cfb1b8 (T036) to original f16ce42, whose parent is the recorded base 3fd3827, and rebased
landing 741f063 (T037) to original d4810fc, whose parent is the recorded base 399e874. `git diff f16ce42 5cfb1b8 --
docs packages` is empty. `packages/calculus/stryker.browser.config.json` has blob fd838b4 at f16ce42, at 5cfb1b8 and at
ca40434. `package.json` has blob 403835f at 399e874, at d4810fc, at 741f063 and at ca40434.
`docs/records/mutation/calculus.md` changed after T036 landed only through the CI fill (be8fcb7, "record the
browser-config mutation rerun after T036") and later tasks' appended blocks (edb757b T019, c68b828).

## T036 — Fix wave 1 cycle 1 review findings in T004, T032: pass

- ✅ T036/AC1 — each of the four packages and `tooling` has a recorded run with `- result: success` at the review
  base: `docs/records/mutation/calculus.md`, `check.md`, `interpreter.md` and `smt.md` each have a block "Node.js
  config, last checkpoint after T048" (run 50437349798), and `docs/records/mutation/tooling.md` has "Last checkpoint
  after T024" (run 50474474576). `gh run view` gives `success` for both. The browser-config run's initial test run
  passed with the Chromium-only test: run 47442857239's log reads "Initial test run succeeded. Ran 11 tests" and lists
  `chromium-only.test.ts` under "All tests". Those last-checkpoint runs belong to T019 to T024 and their repairs. The
  pending fixes T050 to T060 will move the checkpoint, and T025's Verify checks the records again at close-out.
- ✅ T036/AC2 — block `## Browser Mode config, rerun after T036` (`docs/records/mutation/calculus.md:127`) reads
  `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial
  test run`, with `- survivors: none`. The Node.js block it pairs with under AC4, "Node.js config, rerun after T032"
  (`calculus.md:90`), reads `survivors: none` (14 killed, 0 survived). `gh run view 47442857239 --repo
  nuenenjs/nuenen`: conclusion `success`, `workflow_dispatch` on `gsd-path/M001`. Its job log checks out ref f16ce42
  (the original T036 landing; same product trees as 5cfb1b8), runs `nx run calculus:mutate:browser
  --mutate=packages/calculus/src/index.ts`, and reports 14 killed, 0 survived, 0 timeout, 0 no coverage, score
  100.00. These match the record. The Chromium-only test shows as covering no mutant (`covered 0`), which the record
  states.
- ✅ T036/AC3 — the T036 block gives the date, the dispatch command as run (with `ref=f16ce42…`,
  `configuration=browser`, `files=packages/calculus/src/index.ts`), the config file and Nx configuration (`browser`,
  `calculus:mutate:browser`), StrykerJS and runner versions 10.1.1, one shard, the score with killed, survived,
  timed-out and no-coverage counts, the survivors (none), and the `- chromium-only test:` line. The line was
  concluded from the log (11 tests, one more than the Node.js config's 10, with `chromium-only.test.ts` listed) and
  names the file. At landing the line read `pending` (`git show 5cfb1b8`), as the contract requires before the run is
  read.
- ✅ T036/AC4 — `git show 5cfb1b8`: `packages/calculus/stryker.browser.config.json` adds `"related": false` inside the
  `vitest` object, beside `configFile`; at ca40434 the parsed `vitest` value is `{ configFile:
  'vitest.browser.config.ts', related: false }`. The record gains a third Browser Mode block, headed exactly `##
  Browser Mode config, rerun after T036`. It landed with `- chromium-only test: pending` and now reads the passed line
  of AC2. Only `configuration=browser` was dispatched at the landed commit, and no Node.js rerun block was appended.
  The T036 Log reads that `vitest.related` is declared in the runner's options schema at tag v10.1.1. The run's
  11-test initial run shows the option took effect.
- ✅ T036/AC6 — at ca40434, `rg -c '^  - survivor: '` on `docs/records/mutation/calculus.md` gives 149, and the count
  of lines matching `^  - survivor: [^:]+: (killed by|equivalent|runner defect)` is also 149. No survivor line lacks
  a contracted disposition. The T036 rerun adds none.
- ✅ T036/AC5 — at ca40434, `docs/records/mutation/calculus.md` still names runs 46517044842 (`calculus.md:35`) and
  46517052032 (`calculus.md:74`) and the score 14.29 (`calculus.md:41`). `docs/records/ci/first-run.md` names 731e23d
  and b382d50 (`first-run.md:23`, `:26`). T036's Log records `orchestrator regression Verify of T031 retired:
  superseded by T036`. The record carried `pending` at landing, as stated.
- ✅ T036 interface contract: None, as declared.
- ✅ Verify evidence: the orchestrator's isolated Verify passed with exit 0 (T036 Log; `verify-ledger.jsonl` entry for
  f16ce42, sidecar `task-t036-verify`, `result: pass`). The regression Verifies of T004, T028, T032 and T037 (in place
  of the retired T002) passed with exit 0.
- ✅ Changed paths: 5cfb1b8 touches only `docs/records/mutation/calculus.md` and
  `packages/calculus/stryker.browser.config.json` (both declared) and the task file. In the task file only `status`,
  `agent` and `base` change, plus appended Log entries; the contract body is unchanged.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T037 — Carry the workspace Verify of T002 onto the check:targets script: pass

- ✅ T037/AC1 — at the landing's base and at ca40434, `package.json` has `"check:targets": "nx run-many -t typecheck
  lint test test-browser test-mods overlap public-paths"` and `"check": "npm run check:targets && nx format:check
  --all"`. `AGENTS.md:209` names `npm run check:targets` as the place of the one target list. T037's Log records
  `orchestrator regression Verify of T002 retired: superseded by T037`.
- ✅ T037/AC2 — the orchestrator's isolated Verify passed with exit 0 (T037 Log; `verify-ledger.jsonl` entry for
  d4810fc, sidecar `task-t037-verify`). That Verify runs `npm ci`; `nx run-many -t typecheck lint test -p calculus`
  (3 of 3 succeeded); `nx show project calculus --json` listing `test-browser`; the eleven distinct `sourceTag` rows
  with `pkg:lint-calculus` and `pkg:notation`; the exact pins of `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1
  and `playwright` 1.65.1; and no `@nx/` range. Every step is joined with `&&`, so exit 0 means each one held.
- ✅ T037/AC3 — `git show --stat` of 741f063 and of the original d4810fc lists only
  `.project/tasks/T037-check-targets-replaces-t002-verify.md`. The `package.json` blob is 403835f at base 399e874 and
  at both landings. The builder's Log also records an identical SHA-256 before and after the run.
- ✅ T037/IF1 — T037 consumes this contract; T005 and T023 produce it. What T037's Verify reads holds: `check:targets`
  lists the targets, including `test-browser`, and passes extra arguments to `nx run-many` (the regression Verify of
  T005 in T037's Log runs `nx run-many -t … -c ci --projects=tooling` through it). `check` runs `npm run
  check:targets` and then `nx format:check --all`, and `check:ci` runs `npm run check:targets -- -c ci` and then the
  format check. `.github/workflows/check.yml` runs one job per project from `nx show projects --json`, a format job,
  and `timeout-minutes` of 10, 15 and 10.
- ✅ Changed paths: the task file only. Only `status`, `agent` and `base` change, plus appended Log entries; the
  contract body is unchanged.

Warnings (non-blocking):
- T037/IF1 spells the target list `nx run-many -t typecheck lint test test-browser test-mods overlap`. The script
  also has `public-paths`, which build commit 6a3da8b (2026-12-01, before T037 landed) added under Lars's ruling
  recorded in AGENTS.md ("Windows-username paths leaked: This must be resolved and prevented in the future.").
  AGENTS.md states the longer list. T037 did not change the script, and the producing task is T005, so this does not
  block T037. The contract text is stale against the ruling.

Contract violations (blocking):
- none

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none. The wave 1 cycle 1 findings that T036 carried (Chromium-only test missing from the
  browser-config initial test run) are repaired: run 47442857239 ran 11 tests, `chromium-only.test.ts` among them.
- warnings worth a human eye: the T005 check-scripts contract text, copied into T037/IF1, leaves out `public-paths`,
  which Lars's 2026-12-01 ruling added to `check:targets`.
