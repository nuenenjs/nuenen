---
id: T024
title: Record tooling's last-checkpoint mutation run and the panel wrappers' evidence
wave: 8
deps: [T023]
status: done
agent: build_T024
base: 7ab14092b97f658129a732417d33b47c809427f9
worktree: null
task_branch: null
files:
  - tools/cmdc-panel-child.ts
  - tools/cmdc-panel-child.test.ts
  - tools/opencode-panel-child.ts
  - tools/opencode-panel-child.test.ts
  - docs/records/mutation/tooling.md
  - docs/records/precondition-evidence.md
  - references/review-panel.md
---

# T024 — Record tooling's last-checkpoint mutation run and the panel wrappers' evidence

## Context

Before planning, the roadmap's precondition landed the restored oracle mod in its own commit (50dad3b), the read-only `cmdc -p` panel wrapper `tools/cmdc-panel-child.ts` with its tests (b44d7d8), the read-only OpenCode wrapper `tools/opencode-panel-child.ts` with the shared `tools/panel-file.ts` (4b6d388), and the vendored `@layzee/stryker-node-test-runner` tarball with `stryker.config.json` and an uncached `tooling:mutate` target (5e17c3a). While Command Code has no credits, the panel runs through OpenCode (`references/review-panel.md`); the plan panel's family file, now kept at `.project/plan/build-recovery-1096150ddaeea07d773240ac8831fd6b89bae09c/review/PLAN-PANEL-deepseek.md` (build recovery moved the first review folder there), was produced through the OpenCode wrapper and parsed under `review_panel.py merge` into `PLAN-PANEL.md` beside it. SC2 asks for the evidence of each in one place: the restore commit, `npm run check` exiting 0 after it, the wrapper's tests passing including one that shows the child's shell tool stays blocked, the panel file parsing under `review_panel.py`, and the lockfile entry for the tarball with its integrity hash. A wrapper must exit non-zero and leave no partial panel file when its child exits non-zero or is stopped (E2). `tooling` mutates with the pinned lz-node-test runner through `.github/workflows/mutate.yml`, one job per file, and its last checkpoint comes after T023's `tools/check-replay.ts` lands.

## Approach

- Add a test to `tools/cmdc-panel-child.test.ts`, and the same to `tools/opencode-panel-child.test.ts`, for a child that exits non-zero and for a stopped child if none covers it, and change a wrapper only if its test fails; neither wrapper grants its child a write or a shell (N3).
- Write `docs/records/precondition-evidence.md` with the commands and outputs for each SC2 item; name which wrapper produced the panel file, and parse it with the skill's `review_panel.py` and quote its result.
- Show the shell block in two layers. The unit layer: name the test that pins each wrapper's restriction (for OpenCode, the test that its config denies every action but read, glob and grep; for `cmdc`, the test that it starts in plan mode with no write-granting argument). The child layer: one probe per wrapper, run in a GSD Path verify sidecar, whose brief asks the child to run a shell command and to create a file; the probe passes when the child's reply says it has no shell or write tool and the sidecar's `git status --short` is the same before and after. Run the OpenCode probe now and record it as `- opencode shell probe: ` with the reply's relevant line and both `git status` outputs. The `cmdc` probe needs Command Code credits (SYNTHESIS records a probe child that wrote through the shell while `write_file` was refused); while it has none, record `- cmdc shell probe: waits for Command Code credits`, and add to `references/review-panel.md` that the chain's step 1 counts only after that probe passes.
- Never run StrykerJS locally. Append one last-checkpoint block reading `pending` to `docs/records/mutation/tooling.md`, which T034 created with its block for `tools/mod-types-hash.ts`, and leave that block as it is; after landing, the orchestrator dispatches `mutate.yml` with `-f files=` set to the files `stryker.config.json` selects for `tooling` and fills the block (PLAN.md, CI evidence). Each survivor gets a disposition: a fix task that kills it through the lz-tdd cycle, equivalent with its reason, or a runner defect with its upstream issue number.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. The Verify runs `node --test` on the wrapper tests, which is light.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).

## Intent coverage

- SC2
- SC10

## Acceptance criteria

1. (SC2) `docs/records/precondition-evidence.md` shows the restored oracle mod as a tracked folder added in its own commit, `npm run check` exiting 0 after it, the wrappers' tests passing with the test that pins each wrapper's restriction named, the line `- opencode shell probe: ` showing the child refused both the shell command and the file and an unchanged `git status --short`, the line `- cmdc shell probe: ` with that probe's result or the credit wait, the panel file parsing under `review_panel.py` with the wrapper that produced it named, and the package-lock.json entry for the runner tarball with its integrity hash.
2. (E2) `tools/cmdc-panel-child.test.ts` and `tools/opencode-panel-child.test.ts` show the wrapper exiting non-zero and leaving no partial panel file when its child exits non-zero and when it is stopped.
3. (SC10) `docs/records/mutation/tooling.md` records the last-checkpoint `mutate.yml` run with the pinned runner, dispatched after this task lands, per the mutation record contract, its shard list including `tools/check-replay.ts`, with every survivor dispositioned.

## Verify

```bash
ls docs/records/mutation/tooling.md docs/records/precondition-evidence.md && rg -q '^- opencode shell probe: ' docs/records/precondition-evidence.md && rg -q '^- cmdc shell probe: ' docs/records/precondition-evidence.md && rg -q 'shell probe' references/review-panel.md && npm ci && node --test tools/cmdc-panel-child.test.ts tools/opencode-panel-child.test.ts
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the mutation run goes through the mutation workflow after landing; the OpenCode wrapper, which produced the plan panel's file, is covered beside the `cmdc` wrapper
- 2026-11-30 — revised by orchestrator for plan panel F1: SC2's shell block shown by a unit test per wrapper and a child probe per wrapper, the `cmdc` probe waiting for Command Code credits
- 2026-12-01 — revised by planner (build repair, INTENT C6): the mutation record contract asks for the Chromium-only test line in place of the launch line; Context names the plan panel files where build recovery moved them
- 2026-12-01 -- revised by planner for plan panel F3, F4 (Lars, 2026-12-01: "1: OK")
- 2026-12-19 -- coder: tddux cycle log. The non-zero-exit case was already covered in both files ("a failed cmdc run
  fails and leaves no output file", "a failed opencode run fails and leaves no output file, even with a text reply");
  the stopped case was not. PIN: run as a command, a stopped cmdc child makes the wrapper exit non-zero and leave no
  output file -- passes: pins existing behavior. PIN: run as a command, a stopped opencode child makes the wrapper
  exit non-zero and leave no output file -- passes: pins existing behavior. Each puts a fake harness first on the PATH
  that reads the brief and kills itself with SIGKILL, and asserts the fake started, so a missing harness cannot pass
  it. No wrapper changed.
- 2026-12-19 -- coder: probes. `isolation.py isolate-verify` refused a sidecar ("verify isolation refuses non-.project
  primary changes") because of the uncommitted test edits, so each probe ran once in a fresh local clone at base
  7ab1409 in the scratchpad (no store), with the output file under the git-ignored `.scratch/`. OpenCode probe
  passed: exit 0, the reply said it has no shell or write tool (tools: read, glob, grep), `git status --short` empty
  before and after, no file made. cmdc probe: exit 1, cmdc refused with "You've reached your weekly usage limit." (exit
  5), recorded as the credit wait. The clone was removed.
- 2026-12-19 -- coder: wrote `docs/records/precondition-evidence.md`. The precondition commits are cited by their
  current branch SHAs (ff4eb76, a20e179, 091f8b1, 21fd226): the SHAs in Context are not ancestors of HEAD after the
  branch's history rewrite. `npm run check` is cited from check run 50473610930 at 7ab1409 (success, `ci`
  configuration). `review_panel.py merge` on the plan panel's family file exited 0 and reproduced the committed
  `PLAN-PANEL.md` byte for byte. Added the step 1 shell-probe rule to `references/review-panel.md` and the pending
  last-checkpoint block (20 shards, `tools/check-replay.ts` included) to `docs/records/mutation/tooling.md`.
- 2026-12-19 -- coder: Verify (without `npm ci`) pass: files present, the three `rg` checks matched, `node --test` 50
  tests, 50 pass, 0 fail. Also `nx run-many -t lint typecheck public-paths --projects=tooling` passed and Prettier
  check passed on every changed file. Acceptance 3 waits for the orchestrator's `mutate.yml` run; the cmdc probe waits
  for Command Code credits.
- 2026-12-19 — orchestrator Verify (sidecar gsd-path-verify/task-t024-verify): pass, exit 0; output tail:
  ```
  ✔ opencode runs under a config that denies everything but reads, globs and greps inside the working directory (0.4322ms)
  ✔ the text of a successful run is written to the output file (1.6266ms)
  ✔ a reply that is one fenced block is written without its fence lines (1.1669ms)
  ✔ stdout lines that are not JSON are ignored (1.2926ms)
  ✔ an event of another type is not the reply, even with a text part (1.2849ms)
  ✔ the reply is the text of the last text event (1.1381ms)
  ✔ a run without a text event fails and leaves no output file (0.4993ms)
  ✔ a failed opencode run fails and leaves no output file, even with a text reply (0.4711ms)
  ✔ a run whose last text event is empty fails and leaves no output file (0.3528ms)
  ✔ run as a command, a stopped opencode child makes the wrapper exit non-zero and leave no output file (323.9861ms)
  ℹ tests 50
  ℹ suites 0
  ℹ pass 50
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 697.6042
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-19 — orchestrator regression Verify of T034 (sidecar gsd-path-verify/task-t024-verify): pass, exit 0
