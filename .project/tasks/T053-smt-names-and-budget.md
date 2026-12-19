---
id: T053
title: Refuse SMT-LIB names that break quoting and bound the z3 adapter's budget
wave: 18
deps: [T049]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/smt/src
  - packages/smt/src/names.test.ts
  - packages/smt/src/z3-adapter.test.ts
  - packages/smt/README.md
  - packages/smt/docs
  - docs/records/mutation/smt.md
---

# T053 — Refuse SMT-LIB names that break quoting and bound the z3 adapter's budget

## Context

T025's first milestone review (2026-12-19) and the
security audit of the milestone range (2026-12-19, gate FAIL at medium on this finding) found that `symbol` in
`packages/smt/src/index.ts:162-164` wraps a name in `|...|` without checking it, so a name holding `|` injects SMT-LIB
commands and a false obligation comes back `unsat` (finding 6, CWE-74; used at `index.ts:67`, `:203`, `:269`, `:270`).
Finding 8: a `budgetMs` of 0, which the README says sets no timeout, or one above about 24.8 days makes the watchdog
fire and stop the adapter for every later obligation (`z3-adapter.ts:59-61`, `:103-115`). Finding 36: `readModel`
reads z3's internal `div0` and `mod0` as model values, which would overwrite variables of those names
(`z3-adapter.ts:30-41`). Finding 37: `term()` prints and records sorts in one pass, and `settle` reprints until no sort
changes. Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for every correctness and security finding.

## Approach

- Validate every name where it becomes an SMT-LIB symbol, quantifier dummies included; no escaping scheme that a later
  name could break.
- Budget: follow the interface contract; the watchdog never fires for a budget of 0, and a rejected call leaves the
  adapter usable. `setTimeout` caps its delay at 2147483647 ms; the contract's upper bound leaves the 1000 ms watchdog
  margin under it.
- `readModel` keeps only the declarations the obligation declared.
- Finding 37: work out the sorts before printing, in one pass; the emitted text for every existing test stays the same.
- Test-first (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Update the README's budget paragraph and
  name rule in the same change; run `node tools/source-overlap.ts` on every edited document. Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle
  firewall: never read, list, glob or search the git-ignored store.
- Append `## After the milestone review fixes` to `docs/records/mutation/smt.md` per the mutation record contract, for
  the Node.js config, with the lines the record's last block has: `- date: pending`, the dispatch command for the files
  `packages/smt/stryker.config.json` selects, the config and Nx configuration, the versions, `- run: pending`,
  `- commit: pending`, `- result: pending`, `- longest job: pending`, the shard count, `- score: pending`,
  `- killed, survived, timed out, no coverage: pending` and `- survivors: pending`. Once wave 18 lands, the orchestrator
  dispatches `mutate.yml` for the four packages (Lars, 2026-12-19: "3: OK"), and T025 writes the block from the run; a
  survivor without a disposition there becomes a fix task (PLAN.md, CI evidence, step 3). Never run StrykerJS locally.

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
- `@nuenen/smt` `toSmtLib(obligation)` throws a `TypeError` naming the name when a variable, constant, `entry` or
  quantifier dummy name in the obligation contains `|` or `\`, and emits every other name as before.
- `createZ3Adapter().decide(smtLib, budgetMs)`: `budgetMs` 0 means no time limit and no watchdog; a whole number from 1
  to 2147482647 sets z3's timeout and a watchdog at the budget plus 1000 ms; any other value (negative, fractional,
  NaN, above 2147482647) rejects the returned promise with a `RangeError` naming `budgetMs` and leaves the adapter
  usable for later calls. `@nuenen/check` accepts the same `budgetMs` values and rejects `check()` with a `RangeError`
  naming `budgetMs` for any other, before loading the solver.

## Intent coverage

- None

## Acceptance criteria

1. (Finding 6) `packages/smt/src/names.test.ts` shows `toSmtLib` throwing a `TypeError` naming the name for a variable,
   a constant and a quantifier dummy containing `|`, and one containing `\`, and the security audit's injection probe (a
   name that closes the quoted symbol and asserts `false`) never reaching z3.
2. (Finding 8) `packages/smt/src/z3-adapter.test.ts` shows a budget of 0 deciding an easy obligation with no watchdog
   stop, each invalid budget the contract lists rejecting with a `RangeError` naming `budgetMs`, and a valid call after
   a rejected one still answered.
3. (Finding 36) A test shows a program variable named `div0` or `mod0` keeping its own model value.
4. (Finding 37) Sorts are worked out before printing, with no reprint loop; every existing emitter test passes
   unchanged.
5. `smt` passes `typecheck`, `lint` and `test`; the README states the name rule and the budget range.
6. `docs/records/mutation/smt.md` ends with the `## After the milestone review fixes` block and its pending lines.

## Verify

```bash
npm ci && ls packages/smt/src/names.test.ts && rg -q '^## After the milestone review fixes$' docs/records/mutation/smt.md && npm exec -- nx run-many -t typecheck lint test -p smt
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review and the security audit; findings
  6, 8 (adapter side), 36, 37)
- 2026-12-19 — revised by planner: the pending mutation record block, on Lars's ruling of 2026-12-19 ("3: OK")
