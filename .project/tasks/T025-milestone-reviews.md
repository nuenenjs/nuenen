---
id: T025
title: Close the milestone's code and security reviews and check every CI record
wave: 8
deps: [T024, T006]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - docs/records/reviews.md
---

# T025 — Close the milestone's code and security reviews and check every CI record

## Context

M001 closes when its code and security reviews close with only cosmetic findings open (SC13). INTENT's Scope: in names four review runs: `/lars-review` with `/thermos` and `/open-code-review:delegate-review` as its reviewers, then `/security-review` and `/security-audit:security-audit` (CHARTER and ROADMAP say the same). Each non-cosmetic finding becomes a fix task the orchestrator plans, and this record tracks every finding to its disposition. Everything committed is public, so the review checks committed files, commit messages and author identity against AGENTS.md's public-repository rule (INTENT N6). The heavy evidence of SC9, SC10 and SC12 lives in the CI records the orchestrator filled from pushed and dispatched runs (PLAN.md, CI evidence); this task's Verify is the check that fails while any of them is missing, pending or failed.

## Approach

- Review the range from the milestone's base on `main` to the branch head; name it in the record.
- Run the reviews in this order and record each in its own section of `docs/records/reviews.md`: first `/lars-review` over the range, round after round until the findings turn cosmetic, with `/thermos` and `/open-code-review:delegate-review` as its reviewers in each round (section `## Code review`, one line per round giving each reviewer's finding count); then `/security-review` over the range (section `## Security review`); then `/security-audit:security-audit` over the repository (section `## Security audit`). A fix task between runs restarts nothing: the next run reviews the range as it then is.
- Judgment prohibition N6: must not commit private names, local user paths or a work email address to the public repository. The reviewer checks committed files, commit messages and author identity against AGENTS.md's public-repository rule by allowlist: list every email-shaped token and every author and committer identity in the range and compare them with the one public address the repository's existing commits use, rather than searching for a private value.
- Judgment prohibition N2: the code review checks that no code path turns a sampled, bounded, unknown or refused result into proved, and that every proved result carries its premises.
- Record each finding with its severity and disposition (fixed in a named commit, or cosmetic and left open with the reason).
- Before handing back, read every CI record in PLAN.md's CI evidence table and confirm each reads `- result: success` with no `pending` line; a record that does not is a blocker for the orchestrator, not something this task fills.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number), and for a Browser Mode config the line `- browser launch: "<the default-level log line that shows the Chromium launch>"`, which reads `- browser launch: pending` until the run is read.
- Workflow review entry: `docs/records/workflow-reviews.md` holds one `### <workflow file> — <task id>` section per task that changes a workflow, which the task creates with `- code review: pending` and `- security review: pending`; before pushing the landing, the orchestrator runs a code review and a security review of the task's workflow diff and replaces each line with its verdict and the findings with their dispositions, leaving no open non-cosmetic finding.

## Intent coverage

- SC6
- SC9
- SC10
- SC12
- SC13

## Acceptance criteria

1. (SC13) `docs/records/reviews.md` names the reviewed range, holds the lines `- lars-review: `, `- thermos: `, `- open-code-review: `, `- security-review: ` and `- security-audit: `, each giving that run's rounds or finding count, lists every finding with its severity and disposition, and ends with the line `Open non-cosmetic findings: 0`.
2. The record states that the N6 check over files, commit messages and author identity found nothing, or names the fix commit for what it found.
3. (SC9, SC10, SC12) Every CI record in PLAN.md's CI evidence table exists and reads `- result: success`, no record holds a line ending in `: pending` or reading `- result: failure`, and both `docs/records/ci/first-run.md` and `docs/records/mutation/calculus.md` quote a Chromium launch line as `- browser launch: "<line>"`.
4. (SC6, N2) The record holds the line `- N2: ` stating that the code review found no code path that turns a sampled, bounded, unknown or refused result into proved and that every proved result carries its premises, or naming the fix commit for each path it found.

## Verify

```bash
rg -q '^Reviewed range: ' docs/records/reviews.md && rg -q '^Open non-cosmetic findings: 0$' docs/records/reviews.md && rg -q '^- lars-review: ' docs/records/reviews.md && rg -q '^- thermos: ' docs/records/reviews.md && rg -q '^- open-code-review: ' docs/records/reviews.md && rg -q '^- security-review: ' docs/records/reviews.md && rg -q '^- security-audit: ' docs/records/reviews.md && rg -q '^- N2: ' docs/records/reviews.md && test "$(rg -l '^- result: success$' docs/records/ci/first-run.md docs/records/ci/walking-skeleton.md docs/records/check-replay.md docs/records/mutation/calculus.md docs/records/mutation/check.md docs/records/mutation/smt.md docs/records/mutation/interpreter.md docs/records/mutation/tooling.md | wc -l)" -eq 8 && ls docs/records/workflow-reviews.md && ! rg -n ': pending$' .project/records && ! rg -n '^- result: failure$' .project/records && rg -q '^- browser launch: ".+"$' docs/records/ci/first-run.md && rg -q '^- browser launch: ".+"$' docs/records/mutation/calculus.md
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the four review runs named in order with their record lines (plan panel F2); the Verify checks every CI record
- 2026-11-30 — revised by orchestrator for plan panel F5 (second run): the N2 check gets acceptance item 4 and a Verify line
