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
  - docs/records/check-replay.md
  - docs/records/workflow-reviews.md
  - docs/records/mutation/tooling.md
  - docs/records/mutation/check.md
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
- At milestone close, run a `/lars-maintain-verification` pass on `control-calculus-browser` under the rule in Lars's user-scope verification-skills reference (`$HOME/.claude/references/verification-skills.md`): it runs when `node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check` reports a stale feature or exits 2, when the skill's `features/.proven.json` is missing, or when a `lars-verify` verdict other than `verified` has come in for `calculus` since the last pass. Record the outcome in `docs/records/reviews.md` under `## Verification skills` as the line `- control-calculus-browser: <ran or not due, with the trigger and the pass's result>`. Any commit the pass makes lands under GSD Path's rules for this task, not as a separate commit outside them.
- Before handing back, read every CI record in PLAN.md's CI evidence table and confirm each reads `- result: success` with no `pending` line; a record that does not is a blocker for the orchestrator, not something this task fills.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).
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
3. (SC9, SC10, SC12) Every CI record in PLAN.md's CI evidence table exists and reads `- result: success`, no record holds a line ending in `: pending` or reading `- result: failure`, `docs/records/ci/first-run.md` quotes Vitest's Chromium line as `- browser launch: "<line>"`, both store-dependent targets with their reasons on one line `- left out: "tooling:test left out under the ci configuration: <reason>"; "tooling:overlap left out under the ci configuration: <reason>"`, and four sub-items `  - "claude plugin <validate|test> .claude/mods/<mod>: exit 0"` under a bare `- test-mods:` line (the shapes T033 gives), `docs/records/check-replay.md` carries the same `- left out:` line (T023 acceptance 4), and `docs/records/mutation/calculus.md` reads `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run` (INTENT C6), and every `  - survivor:` line in it reads `  - survivor: <mutant>: <disposition>` with the disposition starting with `killed by`, `equivalent` or `runner defect`.
4. (SC6, N2) The record holds the line `- N2: ` stating that the code review found no code path that turns a sampled, bounded, unknown or refused result into proved and that every proved result carries its premises, or naming the fix commit for each path it found.
5. `docs/records/reviews.md` holds the line `- control-calculus-browser: ` stating whether the `/lars-maintain-verification` pass was due, which trigger made it due, and its result.

## Verify

```bash
rg -q '^Reviewed range: ' docs/records/reviews.md && rg -q '^Open non-cosmetic findings: 0$' docs/records/reviews.md && rg -q '^- lars-review: ' docs/records/reviews.md && rg -q '^- thermos: ' docs/records/reviews.md && rg -q '^- open-code-review: ' docs/records/reviews.md && rg -q '^- security-review: ' docs/records/reviews.md && rg -q '^- security-audit: ' docs/records/reviews.md && rg -q '^- N2: ' docs/records/reviews.md && rg -q '^- control-calculus-browser: ' docs/records/reviews.md && test "$(rg -l '^- result: success$' docs/records/ci/first-run.md docs/records/ci/walking-skeleton.md docs/records/check-replay.md docs/records/mutation/calculus.md docs/records/mutation/check.md docs/records/mutation/smt.md docs/records/mutation/interpreter.md docs/records/mutation/tooling.md | wc -l)" -eq 8 && ls docs/records/workflow-reviews.md && ! rg -n ': pending$' docs/records && ! rg -n '^- result: failure$' docs/records && rg -q '^- browser launch: ".+"$' docs/records/ci/first-run.md && rg -q '^- left out: "tooling:test left out under the ci configuration: [^"]+"; "tooling:overlap left out under the ci configuration: [^"]+"$' docs/records/ci/first-run.md && rg -q '^- left out: "tooling:test left out under the ci configuration: [^"]+"; "tooling:overlap left out under the ci configuration: [^"]+"$' docs/records/check-replay.md && rg -q '^- test-mods:$' docs/records/ci/first-run.md && test "$(rg -c '^  - "claude plugin (validate|test) \.claude/mods/oracle-(scrub|guard): exit 0"$' docs/records/ci/first-run.md)" -eq 4 && rg -q '^- chromium-only test: packages/calculus/src/chromium-only\.test\.ts passed in the initial test run$' docs/records/mutation/calculus.md && test "$(rg -c '^  - survivor: ' docs/records/mutation/calculus.md)" -eq "$(rg -c '^  - survivor: [^:]+: (killed by|equivalent|runner defect)' docs/records/mutation/calculus.md)"
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the four review runs named in order with their record lines (plan panel F2); the Verify checks every CI record
- 2026-11-30 — revised by orchestrator for plan panel F5 (second run): the N2 check gets acceptance item 4 and a Verify line
- 2026-12-01 — revised by planner (build repair): under INTENT C6 the calculus mutation record is checked for the Chromium-only test line in place of a launch line (acceptance 3, Verify, mutation record contract); the two record checks of the Verify read `docs/records`, where the records moved, since `rg` on the old missing path exits 2 and the negated checks passed whatever the records held
- 2026-12-01 -- revised by planner for plan panel F1, F3 (Lars, 2026-12-01: "1: OK")
- 2026-12-01 -- revised by planner for the verification skills (Lars, 2026-12-01: "1-2: OK")
- 2026-12-19 -- plan defect repaired by orchestrator (`files` only; Lars, 2026-12-19: "1: OK" to adding the CI records T025 checks to its `files`): after the owner-authorized rebase adoption, GSD Path admits a change to a product path only through a proven task landing, so PLAN.md CI evidence steps 2 and 4 (the orchestrator fills a record after a landing) can no longer commit. T025 now fills, from the finished runs, the records its Verify reads that still hold `: pending` or `- result: failure`: `docs/records/check-replay.md` (T023's CI record, check run 50473610930), `docs/records/workflow-reviews.md` (T023's code and security review entry), `docs/records/mutation/tooling.md` (T024's last-checkpoint block, mutate run 50474474576), and `docs/records/mutation/check.md` (the T020 block's `- result: failure`, which the later "after T048" block supersedes; record that, never rewrite the run's outcome). Acceptance criteria and Verify are unchanged.
- 2026-12-19 -- coder (build_T025): filled the CI records from the finished runs: `docs/records/check-replay.md` (check run 50473610930 at 7ab1409, success, seven jobs; replay, format, left-out and `claude --version` lines quoted from its log), `docs/records/mutation/tooling.md` (mutate run 50474474576 at 3b999ab, success, score 81.00, 2403/303/18/265 with 8 runtime errors; the 568 survivors counted per file, their dispositions waiting for a fix task), `docs/records/mutation/check.md` (the T020 block's failure kept and marked superseded by run 50437349798), `docs/records/workflow-reviews.md` (T023's code and security review, its open findings carried into the milestone record). Ran the milestone review over e564abb...4b7a80c in four code groups: thermos bug and quality reviewers (Opus; medium for calculus and smt/interpreter, high for check and tooling), one at a time, then open-code-review delegate-review on each group, then `/security-review` headless in a shared clone (no HIGH or MEDIUM finding). Wrote `docs/records/reviews.md` with 47 deduplicated findings: 4 blockers (three calculus obligation gaps that let a wrong program come back proved, the Command Code mod's scrub off in every subagent), 25 major, 17 minor, 1 cosmetic batch; `Open non-cosmetic findings: 46`. N6: nothing found. security-audit not run (the own-commits proof fails: 344 of 355 SHAs are in no `commit`/`rebase` reflog entry after the history rewrite), waiting for Lars. control-calculus-browser pass due (no `features/.proven.json`) and not run, since it writes outside `files`. `node tools/source-overlap.ts` [OK] on all five records; prettier clean. Verify: exit 1, only on `^Open non-cosmetic findings: 0$`; every other clause passes.
- 2026-12-19 -- orchestrator: attempt rejected (Verify exit 1: the milestone review left 46 open non-cosmetic findings, 4 blocker, 25 major, 17 minor). No product commit. Rejected diff paths: `docs/records/reviews.md` (new), `docs/records/check-replay.md`, `docs/records/workflow-reviews.md`, `docs/records/mutation/tooling.md`, `docs/records/mutation/check.md`; `git diff --binary` sha256 12efdc7b39f8d56f407ebcc36e00a05daf39430e226b3241d00080dc4c1bf9d0, kept with the records in the git-ignored `.scratch/afk-2026-12-05/t025-attempt1/`. The findings need new tasks, so the build goes to a plan-only recovery (Lars, 2026-12-19: "1-3: OK" to: fix tasks before T025 for every correctness and security finding, T023's three check-replay findings, tooling's survivors and the control-calculus-browser pass; refactor findings 14-23, 25, 26 deferred with their price; finding 13 by tightening the one-point rule's guard; security-audit on the range resting on the identity check and the adoption receipt). T025 reruns after the fix tasks.
- 2026-12-19 — orchestrator Verify (sidecar gsd-path-verify/task-t025-verify): fail, exit 2; output tail:
  ```
  rg: docs/records/reviews.md: IO error for operation on docs/records/reviews.md: Den angivne fil blev ikke fundet. (os error 2)
  ```
