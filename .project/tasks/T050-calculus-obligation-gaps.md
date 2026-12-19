---
id: T050
title: Close calculus's obligation gaps and evaluator defects from the milestone review
wave: 18
deps: [T049]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/obligation-coverage.test.ts
  - packages/calculus/README.md
  - packages/calculus/docs
  - packages/check/src
  - packages/check/src/obligation-coverage.test.ts
  - packages/check/README.md
  - packages/check/docs
  - docs/records/mutation/calculus.md
---

# T050 — Close calculus's obligation gaps and evaluator defects from the milestone review

## Context

T025's first milestone review (2026-12-19, findings by number as T025's record numbers them) found four places where `@nuenen/calculus` leaves an obligation out, so a wrong program comes back proved: a
repetition before a statement drops that statement's subrange narrowing obligation (finding 1, `index.ts:1073-1077`,
`:1553-1555`); an inner repetition hides whether the outer one lowers its variant, because `wp` of the inner loop gives
back its invariant (finding 2, `:1183-1192`); a local block's starting value is never checked against its subrange type
(finding 3, `:1102-1123`, `:1223-1231`); and a specification statement can leave a subrange variable of its frame out of
range (finding 5, `:1575-1601`, `:1127`). The same review found `evaluate` reading inherited object properties as
variable values (finding 30, `:708-711`), throwing `RangeError` on a quantifier range of billions (finding 31,
`:850-853`), and three quality defects (finding 32). Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for every
correctness and security finding. `@nuenen/check` reads calculus's obligations by position and shape
(`packages/check/src/loops.ts`, `withVariantPinned`, `loopsIn`), so this task keeps check working with whatever the
fixes change.

## Approach

- Reproduce each finding's probe (the examples in Context and in acceptance 1 to 3) as a failing test before the fix
  (test-first: `tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`).
- Fix the root cause in `obligations` / `weakest` / `loopObligations` / `localScope` rather than patching each probe.
  Each new obligation uses an existing `ObligationName`; the `Obligation` shape stays as it is.
- Change `packages/check/src` only where check's reading of calculus's obligations must follow the fix (for example an
  obligation that carries the fresh variant constant outside a `step lowers the variant` obligation, which check would
  otherwise read as an unpinned constant); check's own review findings belong to T051 and T052.
- Finding 31: an enumerable quantifier range must not allocate one array entry per value; a range too large to
  enumerate gets an outcome the README states, not an uncaught `RangeError`.
- Finding 32: one place reads an empty repetition as `skip`; export `Correctness` and the operator unions from
  `@nuenen/calculus`; compare expressions structurally instead of through `JSON.stringify`.
- Cosmetic items of finding 47 in these files (the nested ternary at `index.ts:958`, a type declared twice) may be fixed
  here; any left stays open as cosmetic.
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or
  skipped. The check-side test of this task shows each of the four programs not proved.
- Update the calculus README and docs, and check's where they describe the obligations, in the same change. Any
  sentence about how a source states a law gets an `oracle-reviewer` gate on the edited document (the coder asks the
  `oracle-reviewer` agent with the draft path and the relevant entry's index path); run `node tools/source-overlap.ts`
  on every edited document.
- Findings 18 and 19 (the file's size and the repeated four-way switch) are deferred to the next milestone; do not
  restructure the file beyond what the fixes need.
- Append `## After the milestone review fixes` to `docs/records/mutation/calculus.md` per the mutation record contract,
  for the Node.js config, with the lines the record's last block has: `- date: pending`, the dispatch command for the
  files `packages/calculus/stryker.config.json` selects, the config and Nx configuration, the versions,
  `- run: pending`, `- commit: pending`, `- result: pending`, `- longest job: pending`, the shard count,
  `- score: pending`, `- killed, survived, timed out, no coverage: pending` and `- survivors: pending`. Once wave 18
  lands, the orchestrator dispatches `mutate.yml` for the four packages (Lars, 2026-12-19: "3: OK"), and T025 writes the
  block from the run; a survivor without a disposition there becomes a fix task (PLAN.md, CI evidence, step 3). Never
  run StrykerJS locally.
- Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md).
  Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- `@nuenen/calculus` exports `type Correctness = 'total' | 'partial'`; `ObligationName` and
  `Obligation = { readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }` keep their
  current members and shape.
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

1. (Finding 1) `packages/calculus/src/obligation-coverage.test.ts` shows that for `x: 0..10`, a repetition with
   invariant `true` followed by `x := 100`, the obligations include one that `evaluate` makes false in some state.
2. (Finding 2) The same file shows a nested repetition whose outer loop never ends getting at least one obligation that
   is false in some state.
3. (Findings 3 and 5) The same file shows a local block whose starting value lies outside its declared subrange, and a
   specification statement whose postcondition puts a subrange variable of its frame outside its range, each getting a
   `subrange narrowing` obligation that is false in some state.
4. (N2) `packages/check/src/obligation-coverage.test.ts` checks the four programs of acceptance 1 to 3 through
   `check()` and none of them comes back with every obligation proved.
5. (Finding 30) `evaluate` gives `undefined` for a variable named after an inherited object property (`toString`,
   `constructor`) that the state does not hold; (finding 31) evaluating a quantifier over a range of three billion
   values does not throw `RangeError` and gives the outcome the README states.
6. (Finding 32) `Correctness` and the operator unions are importable from `@nuenen/calculus`; an empty repetition is read
   as `skip` in one place; no expression comparison goes through `JSON.stringify`.
7. `calculus` and `check` pass `typecheck`, `lint` and `test`, every test that passed before this task still passing or
   restated in this task's diff with the reason in the Log.
8. `docs/records/mutation/calculus.md` ends with the `## After the milestone review fixes` block and its pending lines.

## Verify

```bash
npm ci && ls packages/calculus/src/obligation-coverage.test.ts packages/check/src/obligation-coverage.test.ts && rg -q '^## After the milestone review fixes$' docs/records/mutation/calculus.md && npm exec -- nx run-many -t typecheck lint test -p calculus check
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 1, 2, 3, 5, 30, 31, 32)
- 2026-12-19 — revised by planner: the pending mutation record block, on Lars's ruling of 2026-12-19 ("3: OK")
