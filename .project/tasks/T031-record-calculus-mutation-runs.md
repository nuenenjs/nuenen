---
id: T031
title: Record the first calculus mutation runs and the rewritten lineage in the CI records
wave: 1
deps: [T004, T026]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - docs/records/mutation/calculus.md
  - docs/records/ci/first-run.md
---

# T031 — Record the first calculus mutation runs and the rewritten lineage in the CI records

## Context

The records moved from the bookkeeping folder to `docs/records/` on 2026-11-30, through a history rewrite of
`gsd-path/M001` that Lars allowed ("You are free to rewrite Git history as long as you keep a backup"); GSD Path 1.7.1
keeps task files out of the bookkeeping folder. During build, product files change only through task landings, so the
two record updates below are this task's. The orchestrator dispatched `.github/workflows/mutate.yml` for `calculus`
on 2026-11-30 at commit 889a767 of the old lineage, whose product files are identical to 731e23d of the rewritten
lineage. Measured from the runs (job data and logs; the logs are saved in the orchestrator's scratchpad,
`<scratchpad>/mutate-46517044842.log`
and `mutate-46517052032.log` beside it; `gh run view <id> --repo nuenenjs/nuenen` shows the same):

- Node.js configuration, run 46517044842: success; one shard, `packages/calculus/src/index.ts`; longest job
  `Mutate calculus packages/calculus/src/index.ts`, 24 s (21:28:35Z to 21:28:59Z); 14 mutants, score 14.29 (killed 2,
  survived 12, timed out 0, no coverage 0, errors 0). The 12 survivors are 4 BlockStatement, 4 ObjectLiteral and 4
  StringLiteral mutants in the bodies of `variable`, `integer`, `equal` and `skip`, which no current test observes
  (`packages/calculus/src/skip.test.ts` checks only that `wp` and `wlp` of `skip()` return the postcondition).
- Browser Mode configuration, run 46517052032: success; the same shard, score and survivors; longest job 65 s
  (21:28:55Z to 21:30:00Z); Chrome Headless Shell 159.0.8154.6 installed; StrykerJS's initial test run took 3 s with
  3323 ms of overhead (the Node.js run: 182 ms). At the default log level the log shows no line naming the Chromium
  launch, so by the record's own rule this run does not count as the Browser Mode measurement.
- The check workflow runs in `docs/records/ci/first-run.md` name commits 2fdb98a and 889a767 of the old lineage; their
  rewritten counterparts are b382d50 and 731e23d. The old lineage stays on Lars's local backup branch, and each run's
  page names the commit it checked out.

## Approach

- Fill every `pending` field of both sections of `docs/records/mutation/calculus.md` from the facts above, keeping the
  record's existing field names and order; state the Browser Mode run's launch result as above, plainly.
- Add one line to `docs/records/ci/first-run.md` saying that the commits it names are of the lineage before the
  2026-11-30 rewrite, with their rewritten counterparts; change nothing else there.
- No tests apply (records only); the Verify is the check. Run Prettier on both files (`npm exec -- prettier --check
  <files>`) and `node tools/source-overlap.ts <file>` on each. Everything committed is public: no private names, local
  user paths or email addresses (do not copy the scratchpad path into the records). Oracle firewall: never read,
  list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. `docs/records/mutation/calculus.md` holds no `pending` field, and states the Node.js run's score, counts,
   survivors, shard and longest job, and the Browser Mode run's result and launch finding.
2. `docs/records/ci/first-run.md` names the rewritten counterparts of the commits it cites.

## Verify

```bash
! rg -q 'pending' docs/records/mutation/calculus.md && rg -q '46517044842' docs/records/mutation/calculus.md && rg -q '46517052032' docs/records/mutation/calculus.md && rg -q '14\.29' docs/records/mutation/calculus.md && rg -q '731e23d' docs/records/ci/first-run.md && rg -q 'b382d50' docs/records/ci/first-run.md
```

Heavy: no

## Log

- 2026-11-30 — created by the orchestrator after the records moved to `docs/records/` and the first calculus
  mutation runs finished.
