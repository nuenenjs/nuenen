---
id: T059
title: Dispose of the mutation survivors in tooling's check, shard, cache and path scripts
wave: 8
deps: [T024]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - tools/check-replay.ts
  - tools/check-replay.test.ts
  - tools/mutate-shards.ts
  - tools/mutate-shards.test.ts
  - tools/nx-native-cache.ts
  - tools/nx-native-cache.test.ts
  - tools/local-paths.ts
  - tools/local-paths.test.ts
  - docs/records/mutation/tooling.md
---

# T059 — Dispose of the mutation survivors in tooling's check, shard, cache and path scripts

## Context

T024's last-checkpoint `mutate.yml` run of `tooling` left 568 survivors. The run's facts, as T025's first attempt read
them on 2026-12-19: run https://github.com/nuenenjs/nuenen/actions/runs/50474474576 at commit
3b999ab568f663a603b8b8dff23d51165c094da9 (T024's landing; the workflow file ran from df81237), result success, all 21
jobs green, longest job 1.8 minutes (`Mutate tooling tools/source-overlap.ts`), 20 shards, initial test run passed in
each, score 81.00 (covered 88.88; 2997 mutants), killed, survived, timed out, no coverage 2403, 303, 18, 265 (runtime
errors 8). Each mutant is listed in its shard's report artifact `mutation-node-tooling-<file>` (kept until
2027-03-19); confirm the facts against the run before writing them. This task takes the four files with the most:
`tools/check-replay.ts` (28 survived, 112 no coverage), `tools/mutate-shards.ts` (43, 76), `tools/nx-native-cache.ts`
(7, 37) and `tools/local-paths.ts` (27, 6); T062 takes the other sixteen. Both run in wave 8, on the code as T024
left it, because wave 8's cycle 1 review (2026-12-19) blocked T024's acceptance 3 on this block's pending lines and no
later wave runs while wave 8 is blocked; the tooling fixes T056 and T057 come later, keep this task's tests passing,
and T060 then opens the block of the rerun that measures the final code. Lars, 2026-12-19, "1-3: OK" on fix tasks
before T025 for tooling's mutation survivors, and on the second repair he typed `/gsd-path-plan` on the orchestrator's
recommendation to put this work in wave 8.

## Approach

- Download the four shards' report artifacts with `gh run download 50474474576 --repo nuenenjs/nuenen` (read
  `$HOME/.claude/references/gh-cli-gotchas.md` first; never `gh run watch`), and read each survivor's mutator, position
  and replacement.
- For each survivor: write a test that fails on the mutant (test-first, `tddux:tddux-red`), or record it as equivalent
  with the reason, or as a runner defect with the upstream issue number. A no-coverage mutant in code nothing reaches
  may be removed here with its code (`removed by T059`), with no behaviour change. Leave the behaviour T056's findings
  name (27, 28, 29, 46) to T056; pin today's behaviour where a survivor needs it.
- Never run StrykerJS locally (AGENTS.md: heavy runs go to CI); T060's block records the run that measures the final
  code.
- Fill the `## Last checkpoint after T024` block of `docs/records/mutation/tooling.md` from run 50474474576: its
  pending lines (date, dispatch as it was run, run, commit, result, longest job, score, counts) and one survivor line
  per mutant or per group of mutants at one position, for this task's four files, in the shape the mutation record
  contract gives. Leave the block's other files to T062.
- Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public
  (AGENTS.md). Oracle firewall: never read, list, glob or search the git-ignored store.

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

1. The `## Last checkpoint after T024` block of `docs/records/mutation/tooling.md` names run 50474474576 with commit
   3b999ab568f663a603b8b8dff23d51165c094da9, `- result: success` and the run's score and counts, and holds a survivor
   line with a disposition for every survivor of `tools/check-replay.ts`, `tools/mutate-shards.ts`,
   `tools/nx-native-cache.ts` and `tools/local-paths.ts`.
2. Every `killed by T059` survivor has a test in this task's diff that fails on that mutant, named in the Log beside
   the mutant.
3. `node --test` passes on the four files' tests, and `tooling` passes `typecheck` and `lint`.

## Verify

```bash
npm ci && rg -q 'actions/runs/50474474576' docs/records/mutation/tooling.md && rg -q '^  - survivor: tools/check-replay\.ts .+: (killed by T0[0-9]+|equivalent|runner defect|removed by T0[0-9]+)' docs/records/mutation/tooling.md && rg -q '^  - survivor: tools/mutate-shards\.ts .+: (killed by T0[0-9]+|equivalent|runner defect|removed by T0[0-9]+)' docs/records/mutation/tooling.md && node --test tools/check-replay.test.ts tools/mutate-shards.test.ts tools/nx-native-cache.test.ts tools/local-paths.test.ts && npm exec -- nx run-many -t typecheck lint -p tooling
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; tooling mutation survivors, part 1)
- 2026-12-19 — revised by planner (second build repair at recovery base 701db91): moved to wave 8 with deps [T024],
  working on the code as T024 left it; T062 takes the other sixteen files
