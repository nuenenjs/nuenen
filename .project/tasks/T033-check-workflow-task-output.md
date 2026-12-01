---
id: T033
title: Make the check workflow print each task's output and repair the first-run record
wave: 1
deps: [T029, T030, T031]
status: done
agent: build_T033
base: 03dba1611ee7f44c8e294c37756e1501bedd2938
worktree: null
task_branch: null
files:
  - .github/workflows/check.yml
  - project.json
  - docs/records/ci/first-run.md
  - docs/records/workflow-reviews.md
  - AGENTS.md
---

# T033 — Make the check workflow print each task's output and repair the first-run record

## Context

SC12 asks that the check workflow's log names each store-dependent target and how it was handled, and T005's
acceptance 6 asks the first-run record to quote the left-out lines, a Vitest line showing `calculus:test-browser`
running in Chromium, and each `claude plugin` command's exit code. The green run 46516031867 shows none of them: Nx
24.0.6's default output style in CI (`static-failures-only`) collapses a passing or cached task to one line, so the log
holds only `nx run tooling:test:ci`, `nx run tooling:overlap:ci` and `nx run calculus:test-browser` (wave 1 review,
cycle 1, log lines 1144, 1146 and 857). `nx run-many --help` at the installed 24.0.6 lists `--outputStyle` with the
choices `dynamic-legacy`, `dynamic`, `tui`, `static`, `static-failures-only`, `summary`, `stream` and
`stream-without-prefixes`, and says `static` prints every task's full output whatever its status. The four
`test-mods` commands are joined with `&&` and print no exit code. The record also keeps the failed run 46505836884
beside its rerun, as ids, with no `- commit:` or `- longest job:` line.

## Approach

- In `.github/workflows/check.yml`, pass `--output-style=static` on the project jobs' Nx step
  (`npm run check:targets -- -c ci "--projects=$PROJECT" --output-style=static`; `check:targets` passes extra
  arguments to `nx run-many`). Keep every other property: the per-branch concurrency group, `contents: read`, no
  secret, SHA-pinned actions with `persist-credentials: false`, `defaults: run: shell: bash`, no cache, no upload, no
  copy step (N1), `timeout-minutes` of at most 15, and neither `--skip-nx-cache` nor `NX_DAEMON=false`.
- In the root `project.json`, make `tooling:test-mods` print `<command>: exit 0` after each of its four
  `claude plugin` commands that exits 0, under `sh` and under `cmd`, keeping the four commands, their order and the
  stop at the first failure (a failing command fails the target, and Nx names it). Give `test-mods` no `ci`
  configuration and change no other target.
- Create this task's entry in `docs/records/workflow-reviews.md` per the workflow review entry contract. The
  orchestrator runs the code review and the security review of the `check.yml` diff before the push (PLAN.md, CI
  evidence item 4).
- Repair `docs/records/ci/first-run.md` per the CI record contract (a rerun after a fix replaces a failed run's lines):
  - the run lines name only the green rerun: `- run: https://github.com/nuenenjs/nuenen/actions/runs/46516031867`,
    `- commit: 889a767710b3ff8b13545b343e228e3d301a2e09` with its rewritten counterpart
    731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, `- result: success`, and `- longest job:` in minutes, read from
    `gh run view 46516031867 --repo nuenenjs/nuenen --json jobs` (say so in Log); the failed run's account stays in
    T029's Log, not in the record;
  - the unquoted `- left out:`, `- test-mods:` and `- browser launch:` lines leave that block;
  - the `- lineage:` line naming b382d50 and 731e23d stays, since T019's Verify (which supersedes T031's) checks both;
  - append a block for the first push after this task lands, reading `pending` in `- run:`, `- commit:`, `- result:`,
    `- longest job:`, `- left out:`, `- test-mods:` and `- browser launch:`; the orchestrator fills it from that run
    in these shapes, which T025's Verify checks:
    - `- left out: "<tooling:test line>"; "<tooling:overlap line>"`, one line holding both echoed lines quoted in
      full, each starting `tooling:<target> left out under the ci configuration: ` and ending with its reason;
    - `- test-mods:` alone on its line, followed by four sub-items `  - "claude plugin <validate|test>
      .claude/mods/<oracle-scrub|oracle-guard>: exit 0"`, one per command, each on one line;
    - `- browser launch: "<line>"`, Vitest's line naming the `browser (chromium)` project for
      `packages/calculus/src/skip.test.ts`.
- Update the `.github/workflows/check.yml` bullet of AGENTS.md's Nx workspace section so the project jobs' command
  reads `npm run check:targets -- -c ci --projects=<project> --output-style=static`, with the reason (the CI log then
  prints each task's output, so the left-out reasons appear). Run `node tools/source-overlap.ts AGENTS.md`; in a
  worktree without the store it exits with ENOENT, so say so in Log and the orchestrator runs it in the primary
  checkout.
- Locally run only the light `tooling` share with the new flag
  (`npm run check:targets -- -c ci --projects=tooling --output-style=static`) and record in Log the two left-out lines
  and the four `exit 0` lines it prints. Never run `test-browser` locally.
- Run `npm exec -- prettier --check` on the two records and `check.yml`. Everything committed is public (AGENTS.md):
  no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read,
  list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Check workflow output (T033 sets it, T023 keeps it): each project job of `.github/workflows/check.yml` passes `--output-style=static` to every `nx run-many` its Nx step runs, so each task's output appears in the log.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Workflow review entry: `docs/records/workflow-reviews.md` holds one `### <workflow file> — <task id>` section per task that changes a workflow, which the task creates with `- code review: pending` and `- security review: pending`; before pushing the landing, the orchestrator runs a code review and a security review of the task's workflow diff and replaces each line with its verdict and the findings with their dispositions, leaving no open non-cosmetic finding.

## Intent coverage

- SC12

## Acceptance criteria

1. `.github/workflows/check.yml`'s project jobs run `npm run check:targets -- -c ci --projects=<project>
   --output-style=static`, with every other property listed in the Approach unchanged; its workflow review entry is
   filled before the landing is pushed.
2. `npm run check:targets -- -c ci --projects=tooling --output-style=static` exits 0 locally and prints
   `tooling:test` and `tooling:overlap` each with its reason and the four `claude plugin` commands each followed by
   `<command>: exit 0`; `test-mods` has no `ci` configuration.
3. `docs/records/ci/first-run.md` names the green run 46516031867 by its address, the full SHA with its counterpart,
   `- result: success` and the longest job in minutes, and no longer names run 46505836884.
4. (SC12) The record's block for the first push after this task lands, once the orchestrator fills it, reads
   `- result: success` and quotes, in the shapes the Approach gives, the two left-out lines on one `- left out:` line,
   the four `exit 0` lines under `- test-mods:`, and the Vitest line showing `packages/calculus/src/skip.test.ts`
   passing in `browser (chromium)` as `- browser launch: "<line>"`; T025's Verify checks each shape.
5. AGENTS.md's check workflow bullet names `--output-style=static` on the project jobs' command.

## Verify

```bash
rg -q -e '--output-style=static' .github/workflows/check.yml && rg -q -e '--output-style=static' AGENTS.md && rg -q 'https://github\.com/nuenenjs/nuenen/actions/runs/46516031867' docs/records/ci/first-run.md && rg -q '^### \.github/workflows/check\.yml .+ T033$' docs/records/workflow-reviews.md && npm ci && out="$(npm run check:targets -- -c ci --projects=tooling --output-style=static)" && printf '%s\n' "$out" | rg -q 'tooling:overlap left out under the ci configuration' && printf '%s\n' "$out" | rg -q 'claude plugin test \.claude/mods/oracle-guard: exit 0'
```

Heavy: no

## Log

- 2026-12-01 — created by planner (build repair after the wave 1 review, cycle 1: T005/AC6 and SC12)
- 2026-12-01 -- revised by planner for plan panel F1, F5 (Lars, 2026-12-01: "1: OK")
- 2026-12-01 -- coder: preflight clean (all `files` paths exist; the Check workflow output contract matches T023 verbatim). `check.yml`'s project-job Nx step now runs `npm run check:targets -- -c ci "--projects=$PROJECT" --output-style=static`, with a one-line comment giving the reason; nothing else in the workflow changed. `tooling:test-mods` echoes `<command>: exit 0` after each of its four `claude plugin` commands, still joined by `&&` (stops at the first failure), no `ci` configuration, no other target changed. Workflow review entry `### .github/workflows/check.yml — T033` added with both lines `pending`. AGENTS.md check workflow bullet names `--output-style=static` and the reason. `first-run.md`: the first block now names only run https://github.com/nuenenjs/nuenen/actions/runs/46516031867, commit 889a767710b3ff8b13545b343e228e3d301a2e09 (counterpart 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc), `- result: success`, `- longest job: 0.7` (read from `gh run view 46516031867 --repo nuenenjs/nuenen --json jobs`: Check calculus 21:22:50Z-21:23:31Z and Check tooling 21:22:51Z-21:23:32Z, 41 s each; headSha 889a767..., conclusion success); run 46505836884 and the unquoted left out, test-mods and browser launch lines removed; the lineage line keeps b382d50 and 731e23d; a new block for the first push after landing reads `pending` in run, commit, result, longest job, left out, test-mods and browser launch.
- 2026-12-01 -- coder Verify: `npm ci` exit 0 (Node.js v26.13.1); `npm run check:targets -- -c ci --projects=tooling --output-style=static` exit 0, printing `tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds`, `tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds`, and `claude plugin validate .claude/mods/oracle-scrub: exit 0`, `claude plugin test .claude/mods/oracle-scrub: exit 0`, `claude plugin validate .claude/mods/oracle-guard: exit 0`, `claude plugin test .claude/mods/oracle-guard: exit 0` (under Windows cmd each echo line carries one trailing space; sh prints none). Every other Verify clause passed, except that under Git Bash the run-address `rg` clause exits 1 because MSYS rewrites the `//` in the pattern; it exits 0 with `MSYS_NO_PATHCONV=1` and with `[/]` for each slash, so the record holds the address (no MSYS rewriting on Linux). `prettier --check` on both records, `check.yml`, AGENTS.md and project.json: clean. `node tools/source-overlap.ts AGENTS.md` exits with ENOENT in this worktree (no store); the orchestrator runs it in the primary checkout.
- 2026-12-01 — orchestrator Verify (isolate gsd-path-task/T033): pass, exit 0; output tail:
  ```
  
  113 packages are looking for funding
    run `npm fund` for details
  
  13 moderate severity vulnerabilities
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap -c ci --projects=tooling --output-style=static
  ```
- 2026-12-01 -- orchestrator: the first push after landing, check run 46550325809 on d4598d9, succeeded with every
  task's output printed; `docs/records/ci/first-run.md`'s last block filled from its log (the two left-out lines, the
  four `exit 0` lines, Vitest's `browser (chromium)` line for `src/skip.test.ts`, longest job 0.6 minutes).
