---
id: T034
title: Stop StrykerJS from rewriting tooling's TypeScript files in its sandbox
wave: 1
deps: []
status: done
agent: build_T034
base: 03dba1611ee7f44c8e294c37756e1501bedd2938
worktree: null
task_branch: null
files:
  - stryker.config.json
  - docs/records/mutation/tooling.md
---

# T034 — Stop StrykerJS from rewriting tooling's TypeScript files in its sandbox

## Context

`tooling`'s mutation run is broken. The orchestrator measured it with `mutate.yml` run 46540149277 and reproduced it
with `--dryRunOnly`: StrykerJS 10.1.1's `disableTypeChecks` defaults to true, so its sandbox puts `// @ts-nocheck`
atop every TypeScript file, `.claude/mods/types-snapshot/claude-code/index.d.ts` among them. `node tools/mod-types-hash.ts
--version` reads the CLI version from that file's first line, which is now the inserted comment, so a test in
`tools/mod-types-hash.test.ts` fails in StrykerJS's initial test run and the run stops before testing a mutant. Node.js
runs `tooling`'s TypeScript by type stripping and the config has no TypeScript checker, so the inserted comments do
nothing useful. T024's last-checkpoint `tooling` run (wave 8) needs this fixed.

## Approach

- Set `"disableTypeChecks": false` in the root `stryker.config.json`, which `tooling:mutate` runs; change nothing else
  in it. `packages/calculus` has its own configs and is out of scope.
- Create `docs/records/mutation/tooling.md`: a one-line opening that says it holds `tooling`'s `mutate.yml` runs, then
  the block `## tools/mod-types-hash.ts after T034` per the mutation record and CI record contracts, every field
  reading `pending`, with the extra line `- initial test run: pending`. T024 (wave 8) appends its last-checkpoint block
  to the same file; this block is the setup proof, not a checkpoint, so it lists its survivors and says their
  dispositions come in T024's block, which mutates the same file again.
- Never run StrykerJS locally (AGENTS.md, Nx workspace). After landing, the orchestrator dispatches `mutate.yml` for
  `tools/mod-types-hash.ts` (configuration `node`) and fills the block (PLAN.md, CI evidence). `- initial test run:`
  then reads `passed` when the run's log or report says StrykerJS's initial test run succeeded; it is concluded from
  that statement, not quoted.
- Run `npm exec -- prettier --check stryker.config.json docs/records/mutation/tooling.md`. Everything committed is
  public (AGENTS.md). Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the
  folder you mean.

## Interface contract

- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).

## Intent coverage

- None

## Acceptance criteria

1. The root `stryker.config.json` sets `"disableTypeChecks": false` and is otherwise unchanged; the file is valid JSON
   and passes Prettier.
2. `docs/records/mutation/tooling.md` holds the block `## tools/mod-types-hash.ts after T034` with every field reading
   `pending` and the line `- initial test run: pending`.
3. Once the orchestrator fills it from the `mutate.yml` run of `tools/mod-types-hash.ts` at this task's landed commit,
   the block reads `- result: success` and `- initial test run: passed`, and its survivors are listed with their
   dispositions deferred to T024's last-checkpoint block.

## Verify

```bash
rg -q '"disableTypeChecks": false' stryker.config.json && node -p "JSON.parse(require('node:fs').readFileSync('stryker.config.json', 'utf8')).disableTypeChecks" | rg -qx false && rg -q '^## tools/mod-types-hash\.ts after T034$' docs/records/mutation/tooling.md && rg -q '^- initial test run: ' docs/records/mutation/tooling.md
```

Heavy: no

## Log

- 2026-12-01 — created by planner (build repair: tooling mutation run 46540149277)
- 2026-12-01 -- revised by planner for plan panel F4 (Lars, 2026-12-01: "1: OK")
- 2026-12-01 -- coder: added `"disableTypeChecks": false` after `coverageAnalysis` in `stryker.config.json`, nothing
  else changed; created `docs/records/mutation/tooling.md` with a one-line opening and the block
  `## tools/mod-types-hash.ts after T034` (date, dispatch, config, versions, run, commit, result, longest job, shards,
  score, counts, `initial test run`, survivors all `pending`; survivors' dispositions deferred to T024's block).
  `npm exec -- prettier --check stryker.config.json docs/records/mutation/tooling.md`: all files use Prettier code
  style. Verify: exit 0. StrykerJS not run locally (left for the orchestrator's `mutate.yml` dispatch).
- 2026-12-01 — orchestrator Verify (isolate gsd-path-task/T034): pass, exit 0
- 2026-12-01 -- orchestrator: `mutate.yml` run 46550355145 on d4598d9 (`tools/mod-types-hash.ts`, configuration
  `node`) succeeded; StrykerJS's initial test run passed ("Initial test run succeeded. Ran 339 tests in 1 second"),
  score 82.18 over 101 mutants (83 killed, 12 survived, 6 no coverage). `docs/records/mutation/tooling.md`'s block
  filled from it; survivors' dispositions stay with T024.
