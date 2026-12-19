---
id: T062
title: Dispose of the mutation survivors in tooling's guards, panel children and remaining tools
wave: 8
deps: [T024, T059]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - .claude/hooks/hook-input.ts
  - .claude/hooks/hook-input.test.ts
  - .claude/hooks/oracle-guard.ts
  - .claude/hooks/oracle-guard.test.ts
  - .claude/hooks/oracle-hand-back.ts
  - .claude/hooks/oracle-hand-back.test.ts
  - .claude/mods/oracle-guard/hooks/decide.ts
  - .claude/mods/oracle-guard/hooks/paths.ts
  - .claude/mods/oracle-guard/.node-test/decide.test.ts
  - .claude/mods/oracle-guard/.node-test/paths.test.ts
  - .claude/mods/oracle-scrub/hooks/scrub.ts
  - .claude/mods/oracle-scrub/.node-test/scrub.test.ts
  - .commandcode/mods/oracle
  - tools/cmdc-panel-child.ts
  - tools/cmdc-panel-child.test.ts
  - tools/opencode-panel-child.ts
  - tools/opencode-panel-child.test.ts
  - tools/mod-types-hash.ts
  - tools/mod-types-hash.test.ts
  - tools/panel-file.ts
  - tools/panel-file.test.ts
  - tools/public-paths.ts
  - tools/public-paths.test.ts
  - tools/source-overlap.ts
  - tools/source-overlap.test.ts
  - tools/store-check.ts
  - tools/store-check.test.ts
  - tools/temp-dir.ts
  - tools/temp-dir.test.ts
  - docs/records/mutation/tooling.md
---

# T062 — Dispose of the mutation survivors in tooling's guards, panel children and remaining tools

## Context

T024's last-checkpoint `mutate.yml` run of `tooling` (run 50474474576) left 568 survivors. T059 disposes of those in
`tools/check-replay.ts`, `tools/mutate-shards.ts`, `tools/nx-native-cache.ts` and `tools/local-paths.ts` and fills the
run's lines of the `## Last checkpoint after T024` block. This task takes the other sixteen files, with survived and
no-coverage counts from that run: `.claude/hooks/hook-input.ts` 2, 0; `.claude/hooks/oracle-guard.ts` 3, 0;
`.claude/hooks/oracle-hand-back.ts` 3, 0; `.claude/mods/oracle-guard/hooks/decide.ts` 10, 1;
`.claude/mods/oracle-guard/hooks/paths.ts` 4, 1; `.claude/mods/oracle-scrub/hooks/scrub.ts` 2, 0;
`.commandcode/mods/oracle/decide.ts` 53, 6; `.commandcode/mods/oracle/scrub.ts` 13, 0; `tools/cmdc-panel-child.ts`
16, 5; `tools/mod-types-hash.ts` 12, 6; `tools/opencode-panel-child.ts` 19, 5; `tools/panel-file.ts` 7, 0;
`tools/public-paths.ts` 45, 8; `tools/source-overlap.ts` 3, 0; `tools/store-check.ts` 4, 2; `tools/temp-dir.ts` 2, 0.
The `tools/mod-types-hash.ts` block of T034 deferred its 12 survivors and 6 no-coverage mutants to this block. Wave 8's
cycle 1 review (2026-12-19) blocked T024's acceptance 3 (SC10) until every survivor has a disposition, and no later wave
runs while wave 8 is blocked, so this work runs in wave 8 on the code as T024 left it; the tooling fixes T055 and T057
come later, keep these tests passing, and T060 opens the block of the rerun that measures the final code. Lars,
2026-12-19, "1-3: OK" on fix tasks before T025 for tooling's mutation survivors, and on the second repair he typed
`/gsd-path-plan` on the orchestrator's recommendation to put this work in wave 8.

## Approach

- Download the sixteen shards' report artifacts with `gh run download 50474474576 --repo nuenenjs/nuenen` (read
  `$HOME/.claude/references/gh-cli-gotchas.md` first; never `gh run watch`), and read each survivor's mutator, position
  and replacement.
- For each survivor: write a test that fails on the mutant (test-first, `tddux:tddux-red`), or record it as equivalent
  with the reason, or as a runner defect with the upstream issue number. A no-coverage mutant in code nothing reaches
  may be removed here with its code (`removed by T062`), with no behaviour change. Leave the behaviour the review's
  findings 4, 9, 10, 11, 40, 41 and 43 name to T055 and T057; pin today's behaviour where a survivor needs it.
- Tests of the guard, scrub, hand-back, `source-overlap.ts` and `store-check.ts` use path strings and temporary fixture
  folders only: never read, list, glob or search the git-ignored store, and never pass the store folder's name in a
  shell command. Tests that need the real store skip themselves without it, as they do in StrykerJS's sandbox.
- Never run StrykerJS locally (AGENTS.md: heavy runs go to CI).
- Add the sixteen files' survivor lines to the `## Last checkpoint after T024` block in the contract's shape, so the
  block disposes of all 568 survivors.
- Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public
  (AGENTS.md).

## Interface contract

- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts
  it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes
  the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed
  commit, and the record's lines become `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success`
  or `- result: failure`, and `- longest job: <minutes>`, with each other line the task's acceptance criteria name
  quoted from the run's log or report artifact; since the rebase adoption of 2026-12-19, T025 writes those lines into
  the record. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with
  the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the
  date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions,
  the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards,
  and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, a
  runner defect with the upstream issue number, or removed with its code by a named task). A no-coverage mutant counts
  as a survivor. In `docs/records/mutation/tooling.md` each survivor line of a block after T034's reads
  `  - survivor: <file> <mutator> at <line>:<column>: <disposition>`, or with ` (<n> mutants)` after the column for a
  group at one position, and its disposition starts with `killed by T<id>`, `equivalent`, `runner defect` or
  `removed by T<id>`. A Browser Mode config's block carries the line
  `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until
  the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its
  initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6:
  the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).

## Intent coverage

- None

## Acceptance criteria

1. The `## Last checkpoint after T024` block holds a survivor line with a disposition for every survivor of the
   sixteen files named in Context, so every one of the run's 20 shard files has survivor lines and every survivor line
   in the shape of the contract carries a disposition.
2. Every `killed by T062` survivor has a test in this task's diff that fails on that mutant, named in the Log beside
   the mutant.
3. `tooling`'s tests pass under `node --test` without the store, and `tooling` passes `typecheck` and `lint`.

## Verify

```bash
npm ci && test "$(rg -c '^  - survivor: [^ ]+\.ts ' docs/records/mutation/tooling.md)" -eq "$(rg -c '^  - survivor: [^ ]+\.ts .+: (killed by T0[0-9]+|equivalent|runner defect|removed by T0[0-9]+)' docs/records/mutation/tooling.md)" && test "$(rg -o '^  - survivor: [^ ]+\.ts ' docs/records/mutation/tooling.md | sort -u | wc -l)" -ge 20 && node --test ".claude/hooks/*.test.ts" ".claude/mods/oracle-guard/.node-test/*.test.ts" ".claude/mods/oracle-scrub/.node-test/*.test.ts" ".commandcode/mods/oracle/*.test.ts" "tools/*.test.ts" && npm exec -- nx run-many -t typecheck lint -p tooling
```

Heavy: no

## Log

- 2026-12-19 — created by planner (second build repair at recovery base 701db91: the sixteen files' survivor work moves
  from T060 to wave 8, so T024's block is complete before wave 8's review reruns)
