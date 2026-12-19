---
id: T052
title: Give check's results and Worker replies one typed shape each
wave: 18
deps: [T051]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/result-shapes.test.ts
  - packages/check/README.md
  - packages/check/docs
  - docs/records/mutation/check.md
---

# T052 — Give check's results and Worker replies one typed shape each

## Context

Finding 35 of T025's first milestone review (2026-12-19) names four `@nuenen/check` defects: the Worker reply has no type and `workers.ts:38-64` repeats `transfer.ts`'s `field`;
one obligation's special handling is split over two places; `Refuted` has two fields for one value; and a `proved over a
domain` result does not carry its domain, though ADR 0001 (`docs/adr/0001-check-results-are-seven-kinds-and-only-three-are-proofs.md`)
says every report of such a proof has to say it holds for the declared domain only. The cosmetic batch, finding 47,
adds check items: `transfer.ts:135` repeats calculus's binary operators, the README says Worker results equal the
sequential run's (not so for `samples` without `seed`), `State` is declared three times, and the obligations are
computed n + 1 times with n Workers. Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for every correctness
finding; findings 14 to 16 (shared name functions, the obligation layout, the Worker transfer rewrite) are deferred.

## Approach

- Type the Worker reply and parse it at the Worker boundary with one field reader; keep `workers > 0` giving exactly
  the sequential results (E10, held-out in `workers.test.ts`).
- Give a `proved over a domain` result the domain it was proved over, carried through the Worker transfer, and state
  it in `packages/check/docs/results.md` and the README's results table. Give `Refuted` one field per value, and keep the README's
  refuted-variant description true.
- Correct the README's Worker sentence for `samples` without `seed`.
- The cosmetic items above may be fixed here; any left stays open as cosmetic.
- Append `## After the milestone review fixes` to `docs/records/mutation/check.md` per the mutation record contract, for
  the Node.js config, covering the code T051 and this task leave, with the lines the record's last block has:
  `- date: pending`, the dispatch command for the files `packages/check/stryker.config.json` selects, the config and Nx
  configuration, the versions, `- run: pending`, `- commit: pending`, `- result: pending`, `- longest job: pending`, the
  shard count, `- score: pending`, `- killed, survived, timed out, no coverage: pending` and `- survivors: pending`.
  Once wave 18 lands, the orchestrator dispatches `mutate.yml` for the four packages (Lars, 2026-12-19: "3: OK"), and
  T025 writes the block from the run; a survivor without a disposition there becomes a fix task (PLAN.md, CI evidence,
  step 3). Never run StrykerJS locally.
- Test-first (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Run Nx as `npm exec -- nx`; never
  `--skip-nx-cache` or `NX_DAEMON=false`. Run `node tools/source-overlap.ts` on every edited document. Everything
  committed is public (AGENTS.md). Oracle firewall: never read, list, glob or search the git-ignored store.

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

1. `packages/check/src/result-shapes.test.ts` shows a `proved over a domain` result carrying the domain it was proved
   over, both in the calling thread and with `workers: 2`.
2. The Worker reply has a declared type that the calling side parses at one place, and `workers.ts` no longer repeats
   `transfer.ts`'s field reader.
3. A refuted variant obligation reports each value in one field; the README and `packages/check/docs/results.md` name the fields as
   the code has them.
4. The README no longer says Worker results equal the sequential run's for `samples` without `seed`.
5. `check` passes `typecheck`, `lint` and `test`, `workers.test.ts` included.
6. `docs/records/mutation/check.md` ends with the `## After the milestone review fixes` block and its pending lines.

## Verify

```bash
npm ci && ls packages/check/src/result-shapes.test.ts && rg -q '^## After the milestone review fixes$' docs/records/mutation/check.md && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; finding 35 and the check items of
  finding 47)
- 2026-12-19 — revised by planner: the pending mutation record block for `check`, on Lars's ruling of 2026-12-19
  ("3: OK")
