---
id: T052
title: Give check's results and Worker replies one typed shape each
wave: 18
deps: [T051]
status: done
agent: build_T052
base: 7a8438a953332efa3d3badc04c1af13decab128c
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
- 2026-12-20 — build_T052 (coder). Measured at HEAD 7a8438a before editing: every finding named was still open
  (`workers.ts` repeated `field` in its own reply reader; `Proved` had no domain; `Refuted` had `variant` and
  `variantBefore`; the README said Worker results equal the sequential run's with no exception; `State` was declared
  in `results.ts`, `domain.ts` and calculus).
  - Reading of "two fields for one value": the variant's value in the counterexample was `variantBefore` on a
    refuted `step lowers the variant` and `variant` on a refuted `variant positive while a guard holds`. SYNTHESIS
    `## Settled` (T044, T045 rulings) names `variantBefore` for the step, so the bound moved to `variantBefore` and
    `variant` is gone; `after` and `variantAfter` are unchanged.
  - tddux cycle 1: `result-shapes.test.ts` "carries the domain it was proved over": RED (AssertionError, no
    `domain`); GREEN: `Proved` split so `proved over a domain` carries `domain`, and `enumerate` gives the enumerated
    entries (`decide.ts`); REFACTOR none.
  - tddux cycle 2: "carries the domain it was proved over when decided in Workers" (`workers: 2`): RED
    (AssertionError, the transferred result had no `domain`); GREEN: `resultFrom` reads `domain` with `domainFrom`.
    `transfer.test.ts` "reads proved over a domain" changed to expect the domain (acceptance criterion 1 supersedes
    it); REFACTOR none.
  - tddux cycle 3: the expected values in `loops.test.ts` (bound -1 test, two-loops test), `readme.test.ts` (variant
    that goes negative) and `transfer.test.ts` (every-field refutation, no-bigint case) changed from `variant` to
    `variantBefore` (acceptance criterion 3 supersedes them): RED (AssertionError in three tests); GREEN: rename in
    `decide.ts`, `results.ts`, `transfer.ts`. REFACTOR: `WorkerReply` type in `transfer.ts`, `answer()` returns it,
    and `resultsFrom` in `transfer.ts` parses a reply with the one `field` reader; `workers.ts` sorts the answers by
    position and no longer reads fields itself. `State` now comes from calculus in `results.ts` and `domain.ts`.
    The reply tests in `workers.test.ts` (wrong count, failure, no reply) still pass unchanged.
  - PINs: `readme.test.ts` domain proofs now expect the `domain` the README shows; `result-shapes.test.ts` "carries a
    subrange name with the part of its entry inside the subrange" (the docs' claim).
  - Docs: README results table, domain sentence, the two domain example comments, the bound example (`variantBefore`)
    and the Workers sentence (`samples` without `seed`); `docs/results.md` domain and refuted fields.
    `node tools/source-overlap.ts` on README.md, docs/results.md and docs/records/mutation/check.md: `[OK]` each.
    Prettier check of the touched files: clean.
  - `docs/records/mutation/check.md`: `## After the milestone review fixes` block with pending lines, 19 files and
    shards (`ls packages/check/src/*.ts` minus tests, measured), StrykerJS and runner 10.1.1 (measured from the install).
  - Not done, left open as cosmetic: `transfer.ts`'s binary kinds still repeat calculus's `BinaryOperator` (calculus
    exports no runtime list, and adding one is outside `files`); obligations are still computed n + 1 times with n
    Workers; the step obligation's handling is still split between `withVariantPinned` and `withLoopValues` (not in
    Approach or the criteria).
  - Mutants: none claimed killed by T052. `workers.ts`'s sort comparator is new; the ordering tests in
    `workers.test.ts` (E10, results in obligation order) should kill an operator change on it (inferred, not run).
  - Verify (without `npm ci`): exit 0; `check` typecheck, lint, test passed, 14 files, 192 tests.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/check/src/result-shapes.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      44ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T016 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      35ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T018 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T020 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             9/9 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  ```
- 2026-12-20 — orchestrator regression Verify of T044, T045 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T046 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  
  [7m[1m[32m NX [39m[22m[27m  [32m1 task: 1 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      1.2s
    Cache:             0/1 hit (0%)
    Critical path:     1.1s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run npx
  npm notice run nx run check:test -- loops.test --testTimeout=1000
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t052-verify): pass, exit 0; output tail:
  ```
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
