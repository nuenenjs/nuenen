---
id: T005
title: Add the ci configuration, the mod-types snapshot and the GitHub Actions check workflow
wave: 1
deps: [T002]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - project.json
  - package.json
  - AGENTS.md
  - eslint.config.ts
  - .prettierignore
  - .gitignore
  - .github/workflows/check.yml
  - .claude/mods
  - tools/mod-types-hash.ts
  - tools/mod-types-hash.test.ts
  - docs/records/ci/first-run.md
  - docs/records/workflow-reviews.md
---

# T005 — Add the ci configuration, the mod-types snapshot and the GitHub Actions check workflow

## Context

M001 adds a GitHub Actions workflow that runs the check on x64 Linux runners for every push. Lars ruled on 2026-11-30 ("1-2: OK") that a `ci` configuration leaves out the targets that read the git-ignored store, `tooling`'s `test` and `overlap`, prints each left-out target in the run log with no stand-in, and that `typecheck` runs against a committed mod-types snapshot; and that the `claude` CLI may be installed on the runner ("You may install the `claude` CLI globally in CI ..."). `test-mods` reads nothing from the store and runs unchanged on the runner (`.project/research/SYNTHESIS.md`, The `test-mods` target on the runner). The CLI comes from the official install script with one exact version, the version that wrote the committed snapshot, and a step fails the job unless `claude --version` prints it; the Nx cache is not carried between runs. Lars's CI rulings of the same day apply (AGENTS.md, Nx workspace): heavy runs go to CI, a job running past 15 minutes is split, a later push cancels the earlier run of the same branch, and every workflow change gets a code review and a security review before it runs. The CLI decisions were measured on Windows only, so the first pushed run is their Linux measurement and also the first Vitest Browser Mode run anywhere in this workspace; it replaces the container rehearsal the plan had before.

## Approach

- Write the target list once, as the check scripts contract gives it; extra arguments to a script with two commands reach only the last one, which is why `check:targets` holds the `nx run-many` call alone.
- Give `tooling:test` and `tooling:overlap` a `ci` entry under `configurations` that replaces the command with one printing the target's name and its reason and exiting 0, under `sh` and under `cmd`; `run-many --exclude` drops whole projects, so it is not used. Give `test-mods` no `ci` configuration.
- Commit the mod-types snapshot in a tracked place of this task's choosing under `.claude/mods`, make `typecheck` and `tools/mod-types-hash.ts` read it, and add a test to `tools/mod-types-hash.test.ts` showing that a local check fails when the snapshot and the engine-written types differ. Read the snapshot for private tool names before committing it (N6) and record that in Log.
- Write `.github/workflows/check.yml` per the check workflow contract: every push, x64 Linux runners, a per-branch concurrency group with `cancel-in-progress: true` (E16), `permissions: contents: read`, no secret, Node.js from `.node-version`, `npm ci` in each job. The jobs come from the workspace's Nx projects at run time, so a new package gets its job with no workflow edit. Package jobs install Playwright's Chromium; the `tooling` job runs the install script with the exact CLI version, appends its `bin` folder to `GITHUB_PATH`, and fails unless `claude --version` prints the pin. Every job sets `timeout-minutes` of at most 15; when a package job's measured time nears that limit, split its `test-browser` with Vitest's `--shard` into jobs of their own.
- Follow `.github/workflows/mutate.yml`'s reviewed patterns: actions pinned by full commit SHA with the version in a comment, `persist-credentials: false`, no package cache. No `actions/cache` for the CLI or for the Nx cache, no artifact upload, no step that copies files in (N1), and neither `--skip-nx-cache` nor `NX_DAEMON=false`.
- Update AGENTS.md's Nx section in the same change: the check scripts, the `ci` configuration and its two left-out targets with the reason, the check workflow's per-project jobs, and that the CLI pin and the snapshot move together in one commit of their own.
- Locally, run only the light `tooling` share: `npm run check:targets -- -c ci --projects=tooling`, and record its log's left-out lines and `test-mods` commands in Log. Never run `test-browser` locally.
- Create `docs/records/workflow-reviews.md` with this task's entry and `docs/records/ci/first-run.md` with the lines its acceptance item names reading `pending`. The orchestrator runs both reviews before pushing and fills the record from the first pushed run (PLAN.md, CI evidence). If that run shows one of the four `test-mods` commands failing for a reason the workflow cannot fix, the runner-up from SYNTHESIS applies in a fix task: `test-mods` gets a printing `ci` configuration and AGENTS.md names it with the reason; no credential is added to make a command pass.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Check scripts and the check workflow (T005 sets them, T023 changes the job step): package.json's `check:targets` script is the one written target list, `nx run-many -t typecheck lint test test-browser test-mods overlap`, and passes extra arguments to `nx run-many`; `check` runs `npm run check:targets` and then `nx format:check --all`; `check:ci` runs `npm run check:targets -- -c ci` and then `nx format:check --all`. Under `-c ci`, `tooling:test` and `tooling:overlap` print the target's name and the reason it is left out and exit 0; every other target, `tooling:test-mods` included, runs its default command. `.github/workflows/check.yml` runs one job per Nx project, read from the workspace at run time, whose Nx step runs `npm run check:targets -- -c ci --projects=<project>` (T005) or `node tools/check-replay.ts ci --projects=<project>` (T023), and one job that runs `nx format:check --all`; every job sets `timeout-minutes` of at most 15.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Workflow review entry: `docs/records/workflow-reviews.md` holds one `### <workflow file> — <task id>` section per task that changes a workflow, which the task creates with `- code review: pending` and `- security review: pending`; before pushing the landing, the orchestrator runs a code review and a security review of the task's workflow diff and replaces each line with its verdict and the findings with their dispositions, leaving no open non-cosmetic finding.

## Intent coverage

- SC12

## Acceptance criteria

1. `npm run check:targets -- -c ci --projects=tooling` exits 0 locally; its log names `tooling:test` and `tooling:overlap` each with its reason and shows `tooling:test-mods` running its four `claude plugin` commands; `check` and `check:ci` share the one target list in `check:targets`.
2. (SC12) `.github/workflows/check.yml` runs on every push on x64 Linux runners, one job per Nx project plus the format job, each with `timeout-minutes` of at most 15; it cancels an earlier run of the same branch (E16), holds `contents: read` and no secret, installs the CLI at one exact version and fails unless `claude --version` prints it, installs Chromium in the package jobs, runs the check scripts contract's step, and uploads nothing and copies no file in (N1).
3. The mod-types snapshot is committed, `typecheck` passes from a checkout with no engine-written types, `tools/mod-types-hash.test.ts` shows the snapshot check failing on a difference, and Log records that the snapshot holds no private tool name.
4. AGENTS.md's Nx section states the check scripts, the `ci` configuration with its two left-out targets and their reason, the per-project jobs, and that the CLI pin and the snapshot move together in one commit.
5. `docs/records/workflow-reviews.md` holds this task's entry per the workflow review entry contract, and the orchestrator fills both verdicts before the first push that runs `check.yml`.
6. `docs/records/ci/first-run.md` is a CI record for the first pushed run, with the lines `- claude --version: `, `- test-mods: ` (each command's exit code), `- chromium install: ` (the command and any system library it needed), `- cli install seconds: `, `- left out: ` (the two targets with their reason, as the log prints them), and `- browser launch: "<the log line from calculus:test-browser that shows the Chromium launch>"`, together with `packages/calculus/src/skip.test.ts` passing in `calculus:test-browser`; SC12's workflow part counts only from that green run.

## Verify

```bash
ls .github/workflows/check.yml tools/mod-types-hash.test.ts docs/records/ci/first-run.md docs/records/workflow-reviews.md && rg -q 'cancel-in-progress: true' .github/workflows/check.yml && rg -q 'timeout-minutes' .github/workflows/check.yml && rg -q '"check:targets": "nx run-many -t ' package.json && npm ci && node --test tools/mod-types-hash.test.ts && npm run check:targets -- -c ci --projects=tooling
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: per-project jobs within 15 minutes, a local run of the `tooling` share only, the first pushed run recorded in place of the container rehearsal (T006 merged here), workflow reviews before the first push
