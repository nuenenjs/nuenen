---
id: T029
title: Make the oracle-guard mod test's transcript fixtures absolute on every platform
wave: 1
deps: [T027]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - .claude/mods/oracle-guard/hooks/register.test.ts
  - .github/workflows/check.yml
---

# T029 — Make the oracle-guard mod test's transcript fixtures absolute on every platform

## Context

The first pushed run of `.github/workflows/check.yml` (run 46505836884, commit b382d50, x64 Linux) failed in the
`tooling` job: `tooling:test-mods` fails one test of `.claude/mods/oracle-guard/hooks/register.test.ts`, "a Read of
another agent's transcript passes". Every other job passed, the pinned `claude` CLI 2.1.327 installed, and the same
target passes on Windows. The test's `subagents` fixture folder is the Windows-absolute literal
`C:\Users\u\.claude\projects\D--repo\s1\subagents`, and its fake `fs.read` hook compares the path it receives with
that literal joined by `\\`. On Linux the engine's `$.fs.read` treats that string as a relative path and resolves it
against the mod folder before the hook sees it, so the hook throws ENOENT, the owner is unknown, and the guard denies
the Read. The guard is not at fault: its transcript patterns in `.claude/mods/oracle-guard/hooks/decide.ts` (`subagentsFolder`, `transcripts`)
accept either separator (orchestrator's reading of the source).

## Approach

- Build the fixture folder and the transcript and metadata paths so that they are absolute on the platform the test
  runs on, with the separator that platform uses, and compare in the fake `fs.read` hook with the same construction,
  so the test asserts the same behaviour on Windows and Linux. Use what the mod test runtime already offers (check
  whether `node:path` imports work under `claude plugin test`; if not, derive the root from what the engine reports).
  Keep the oracle-transcript test (`o1`, and the missing-metadata case) passing on both platforms with the same
  construction.
- Test-first: the failing case is the CI failure above; locally on Windows the test already passes, so state in the
  Log how the change was checked to work on Linux (for example by running the path construction under Node.js with
  `path.posix` and `path.win32`), and that the CI run after the push is the real check.
- Never run StrykerJS, `test-browser` or a full test suite locally. Never set `NX_DAEMON=false` or pass
  `--skip-nx-cache`. Run Nx as `npm exec -- nx`. Everything committed is public: no private names, local user paths
  or email addresses. Oracle firewall: never read, list, glob or search the git-ignored store; this test file quotes
  store paths as fixtures, so read it with the Read tool rather than printing it in a shell, whose output the scrub
  withholds.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. `.claude/mods/oracle-guard/hooks/register.test.ts` builds its transcript fixtures as absolute paths for the running
   platform; `claude plugin test .claude/mods/oracle-guard` passes on Windows (Verify), and the Log records how the
   Linux path was checked.
2. The check workflow's `Check tooling` job passes on the push that carries this task (the orchestrator records it in
   `docs/records/ci/first-run.md`).

## Verify

```bash
set -e
(
ls .github/workflows/check.yml tools/mod-types-hash.test.ts docs/records/ci/first-run.md docs/records/workflow-reviews.md && rg -q 'cancel-in-progress: true' .github/workflows/check.yml && rg -q 'timeout-minutes' .github/workflows/check.yml && rg -q '"check:targets": "nx run-many -t ' package.json && npm ci && node --test tools/mod-types-hash.test.ts && npm run check:targets -- -c ci --projects=tooling
)
```

Heavy: no

## Review findings

### t005_test_mods_linux

Criterion: `npm run check:targets -- -c ci --projects=tooling` passes in the check workflow's `tooling` job on x64 Linux runners, including `tooling:test-mods`, which runs `claude plugin test` on both mods under the pinned CLI.

- check workflow run 46505836884 (commit b382d50), job `Check tooling`, step `Run the check targets`: "(fail) a Read of another agent's transcript passes", "Expected: "ran"", "Received: undefined", "test's fs.read hook was skipped: test: ENOENT: /home/runner/work/nuenen/nuenen/.claude/mods/oracle-guard/C:\Users\u\.claude\projects\D--repo\s1\subagents\agent-g1.meta.json", "7 pass", "1 fail", "Failed tasks: tooling:test-mods".

## Log

- 2026-11-30 — created by the orchestrator from the first pushed run of the check workflow (run 46505836884). The
  other jobs (`List the projects`, `Check formatting`, `Check calculus`) passed; in `Check tooling` the CLI install
  and the version check passed, and the `claude plugin validate` README and icon messages in the same log are
  directory warnings that do not fail the command ("Validation passed with warnings").
