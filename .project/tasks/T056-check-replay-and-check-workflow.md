---
id: T056
title: Stream check-replay's passes and pin the check workflow's CLI install
wave: 19
deps: [T023, T055]
supersedes: [T033]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - tools/check-replay.ts
  - tools/check-replay.test.ts
  - .github/workflows/check.yml
  - docs/records/workflow-reviews.md
  - docs/records/check-replay.md
  - AGENTS.md
---

# T056 — Stream check-replay's passes and pin the check workflow's CLI install

## Context

T023's workflow review (`docs/records/workflow-reviews.md`) and T025's first milestone review (2026-12-19) left these
open in `tools/check-replay.ts`: its two modes repeat the
target list the `check:targets` script owns (finding 27); the `ci` mode leaves `--output-style=static`, which its parser
needs, to the caller (finding 28); each pass's output is held until the pass ends (`spawnSync` with piped stdio), so a
pass the 15-minute timeout kills leaves an empty step log (finding 29); the `Record<string, ...>` mode table lets
`toString` through, a target name with a colon counts an uncached task as cached, task keys are compared by string
splitting, and Nx is started two ways (finding 46). In `.github/workflows/check.yml`, four steps are guarded by
`matrix.project == 'tooling'`, and the `claude` CLI is installed by piping `install.sh` into bash with no checksum
(finding 45; the security audit of 2026-12-19 reported the pipe at low, CWE-494). Finding 47 adds `check-replay.ts`'s
unread `child.error`, the second pass after a failed first, a regex nit, a comment that repeats AGENTS.md, and workflows
without an npm cache. AGENTS.md also owes a row in "Rules and what enforces them" for the rule the orchestrator's
correction of 2026-12-19 added: after a rebase adoption (`.project/build/rebase-adoption.json`), no commit outside a GSD
Path task landing changes a product path, enforced by the adoption-commit hook of Lars's user-scope
`lars-gsd-path-guard` mod, outside this repository. Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for T023's
three `check-replay.ts` findings and every correctness and security finding.

## Approach

- `check-replay.ts` reads the target list from `package.json`'s `check:targets` script, sets `--output-style=static`
  itself, streams each pass's output to the step log as it runs while still parsing it, looks modes up so that inherited
  property names are not modes, and compares task identities without splitting on `:`. Keep E13 (held-out,
  `tools/check-replay.test.ts`): a second run with no change exits 0, replays the cached targets and reruns the uncached
  `test` and `overlap`.
- `check.yml`: no remote script piped into a shell; the CLI install is pinned to the version
  `node tools/mod-types-hash.ts --version` prints and verified by a checksum or a registry integrity hash, and the
  existing `claude --version` comparison stays. Group the `tooling`-only steps so the condition is written once.
  Drop `--output-style=static` from the workflow's call. Every job keeps `timeout-minutes` at 15 or less.
- This task supersedes T033 (`supersedes: [T033]`): T033's Verify greps `check.yml` for `--output-style=static`, which
  this task removes on purpose (finding 28), so that Verify is retired and this task's Verify carries the rest of what
  it proved, which stays true: the local `tooling` share of `check:targets` under `-c ci` with static output prints
  `tooling:overlap`'s left-out line and `claude plugin test .claude/mods/oracle-guard: exit 0`,
  `docs/records/ci/first-run.md` names run 46516031867, and `docs/records/workflow-reviews.md` keeps T033's entry.
  Change none of those (T057 later makes `tooling:test` run under `-c ci`, so its left-out line is not checked).
- Workflow change rule (AGENTS.md; Lars, 2026-11-30: "GitHub Actions workflows must be code reviewed and security
  reviewed"): the orchestrator runs a code review and a security review of this task's `check.yml` diff before the
  change runs or lands. Create the entry `### .github/workflows/check.yml — T056` in `docs/records/workflow-reviews.md`
  with `- code review: pending` and `- security review: pending`; T025 fills it from the reviews.
- Append a block `## Pushed run after T056` to `docs/records/check-replay.md` per the CI record contract, with the
  facts known locally and `- run: pending`, `- commit: pending`, `- result: pending`, `- longest job: pending`; T025
  fills it from the first pushed check run after this task lands.
- AGENTS.md: update the check workflow paragraph (the `check-replay.ts ci` call, the CLI install) and add the rule row
  named in Context.
- The cosmetic items above may be fixed here; any left stays open as cosmetic. Finding 44's unification of the
  process-spawning functions across `tools/` is deferred to the next milestone.
- T059 (wave 8) adds tests to `tools/check-replay.test.ts` that pin today's behaviour for its mutation survivors; where
  this task changes that behaviour on purpose, restate those tests in this diff and say so in the Log.
- Test-first (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Run Nx as `npm exec -- nx`; never
  `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle firewall: never read, list,
  glob or search the git-ignored store.

## Interface contract

- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts
  it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes
  the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed
  commit, and the record's lines become `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success`
  or `- result: failure`, and `- longest job: <minutes>`, with each other line the task's acceptance criteria name
  quoted from the run's log or report artifact; since the rebase adoption of 2026-12-19, T025 writes those lines into
  the record. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with
  the same lines.
- Workflow review entry: `docs/records/workflow-reviews.md` holds one `### <workflow file> — <task id>` section per task
  that changes a workflow, which the task creates with `- code review: pending` and `- security review: pending`; the
  orchestrator runs a code review and a security review of the task's workflow diff before the change runs or lands,
  and T025 replaces each line with its verdict and the findings with their dispositions, leaving no open non-cosmetic
  finding.

## Intent coverage

- None

## Acceptance criteria

1. (Findings 27, 28, 46) `tools/check-replay.test.ts` shows both modes taking their target list from `package.json`'s
   `check:targets` script, the `ci` mode passing `--output-style=static` without the caller, `toString` refused as a
   mode, and a target name holding a colon not counted as cached when its task ran.
2. (Finding 29) A test shows a pass's output reaching the parent's output stream before the pass ends.
3. (Finding 45) `check.yml` pipes no downloaded script into a shell, installs the CLI version the mod-types snapshot
   names with an integrity check, writes the `tooling` condition once, and no longer passes `--output-style=static`.
4. `docs/records/workflow-reviews.md` holds the T056 entry and `docs/records/check-replay.md` the `## Pushed run after
   T056` block, each with its pending lines.
5. AGENTS.md describes the check workflow as it now runs and lists the adoption rule with its enforcement in "Rules and
   what enforces them".
6. (Replaces T033's Verify, which this task retires) `check.yml` relies on `tools/check-replay.ts` for static output
   instead of passing `--output-style=static`; `npm run check:targets -- -c ci --projects=tooling --output-style=static`
   still exits 0 and prints the `tooling:overlap left out under the ci configuration` line and
   `claude plugin test .claude/mods/oracle-guard: exit 0`; `docs/records/ci/first-run.md` still names run 46516031867
   and `docs/records/workflow-reviews.md` still holds T033's entry.

## Verify

```bash
npm ci && node --test tools/check-replay.test.ts && rg -q '^### \.github/workflows/check\.yml — T056$' docs/records/workflow-reviews.md && rg -q '^## Pushed run after T056$' docs/records/check-replay.md && ! rg -q 'curl .*\| *(bash|sh)\b' .github/workflows/check.yml && ! rg -q -- '--output-style=static' .github/workflows/check.yml && rg -q 'rebase-adoption\.json' AGENTS.md && rg -q 'https:[/][/]github\.com[/]nuenenjs[/]nuenen[/]actions[/]runs[/]46516031867' docs/records/ci/first-run.md && rg -q '^### \.github[/]workflows[/]check\.yml .+ T033$' docs/records/workflow-reviews.md && out="$(npm run check:targets -- -c ci --projects=tooling --output-style=static)" && printf '%s\n' "$out" | rg -q 'tooling:overlap left out under the ci configuration' && printf '%s\n' "$out" | rg -q 'claude plugin test \.claude[/]mods[/]oracle-guard: exit 0'
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 27, 28, 29, 45, 46, the
  `check-replay.ts` and workflow items of finding 47, and the adoption rule row)
- 2026-12-19 — revised by planner (second build repair): T059's wave 8 tests named in Approach; T061 fills T023's
  records before this task appends its own block and entry
- 2026-12-20 — revised by planner (third build repair, recovery base a284c64): `supersedes: [T033]`, acceptance 6 and
  the Verify clauses that carry what T033's Verify proved, without its `check.yml` grep (Lars typed `/gsd-path-plan` on
  2026-12-20 after the recommendation "add `supersedes: [T033]` to T056")
