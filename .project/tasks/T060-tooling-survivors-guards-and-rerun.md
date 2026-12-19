---
id: T060
title: Pin the tooling fixes' new code against mutants and open the rerun's record block
wave: 19
deps: [T055, T056, T057, T059, T062]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - .claude/hooks/hook-input.test.ts
  - .claude/hooks/oracle-guard.test.ts
  - .claude/hooks/oracle-hand-back.test.ts
  - .claude/mods/oracle-guard/.node-test/decide.test.ts
  - .claude/mods/oracle-guard/.node-test/paths.test.ts
  - .claude/mods/oracle-scrub/.node-test/scrub.test.ts
  - .commandcode/mods/oracle
  - tools/check-replay.test.ts
  - tools/mutate-shards.test.ts
  - tools/nx-native-cache.test.ts
  - tools/local-paths.test.ts
  - tools/cmdc-panel-child.test.ts
  - tools/opencode-panel-child.test.ts
  - tools/mod-types-hash.test.ts
  - tools/nx-inputs.test.ts
  - tools/panel-file.test.ts
  - tools/public-paths.test.ts
  - tools/source-overlap.test.ts
  - tools/store-check.test.ts
  - tools/temp-dir.test.ts
  - docs/records/mutation/tooling.md
---

# T060 — Pin the tooling fixes' new code against mutants and open the rerun's record block

## Context

T059 and T062 (wave 8) dispose of all 568 survivors of T024's last-checkpoint `mutate.yml` run of `tooling` (run
50474474576) on the code as T024 left it, with tests that pin that code. The tooling fixes of wave 19 then change
several of the mutated files: T055 the Command Code oracle mod and the Claude Code guard and scrub, T056
`tools/check-replay.ts`, T057 the panel children, `tools/public-paths.ts`, `tools/mod-types-hash.ts` and the
store-dependent tests. A test T059 or T062 wrote may then no longer reach the mutant it killed, and the new code has no
mutation data yet. This task closes that gap before the rerun, then opens the rerun's record block; the orchestrator
dispatches `mutate.yml` after it lands and T025 writes the block from the run. Survivors of that run without a
disposition become fix tasks (PLAN.md, CI evidence, step 3). Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for
tooling's mutation survivors.

## Approach

- For each survivor line in the `## Last checkpoint after T024` block that reads `killed by T059` or `killed by T062`
  and lies in a file T055, T056 or T057 changed: check that its test still exists and still pins the same behaviour in
  the changed code; where it does not, add or restate a test in this task's diff and name it in the Log beside the
  mutant. Do not rewrite the T024 block's dispositions; they record that run.
- For the code T055, T056 and T057 added or rewrote, add tests for each condition, boundary, literal and removed-call
  case that no test pins yet (test-first, `tddux:tddux-red`), so the rerun's survivors are few. Change no source file.
- Never run StrykerJS locally (AGENTS.md: heavy runs go to CI).
- Append `## Last checkpoint after T060` to `docs/records/mutation/tooling.md`: the dispatch command for every file
  `stryker.config.json` selects at this task's landing, the config and versions, the shard list, and `- date: pending`,
  `- run: pending`, `- commit: pending`, `- result: pending`, `- longest job: pending`, `- score: pending`,
  `- killed, survived, timed out, no coverage: pending`, `- survivors: pending`.
- Tests of the guard, scrub, hand-back, `source-overlap.ts` and `store-check.ts` use path strings and temporary fixture
  folders only: never read, list, glob or search the git-ignored store, and never pass the store folder's name in a
  shell command. Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is
  public (AGENTS.md).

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

1. The Log lists each `killed by T059` or `killed by T062` survivor in a file T055, T056 or T057 changed, with the test
   that pins it in the code as it now is (kept, restated or new).
2. The Log names each test this task adds for code T055, T056 or T057 added or rewrote, with the file and the case it
   pins; this task's diff changes test files and the record only.
3. `docs/records/mutation/tooling.md` ends with the `## Last checkpoint after T060` block, its shard list naming every
   file `stryker.config.json` selects at this task's landing, and its run lines pending.
4. `tooling`'s tests pass under `node --test` without the store, and `tooling` passes `typecheck` and `lint`.

## Verify

```bash
npm ci && rg -q '^## Last checkpoint after T060$' docs/records/mutation/tooling.md && node --test ".claude/hooks/*.test.ts" ".claude/mods/oracle-guard/.node-test/*.test.ts" ".claude/mods/oracle-scrub/.node-test/*.test.ts" ".commandcode/mods/oracle/*.test.ts" "tools/*.test.ts" && npm exec -- nx run-many -t typecheck lint -p tooling
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; tooling mutation survivors, part 2,
  and the block for the rerun)
- 2026-12-19 — revised by planner (second build repair at recovery base 701db91): the sixteen files' survivor work moved
  to T062 in wave 8; this task now pins the tooling fixes' new code before the rerun and opens the rerun's block
