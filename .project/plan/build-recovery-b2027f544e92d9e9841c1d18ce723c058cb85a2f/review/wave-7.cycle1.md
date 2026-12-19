# Review — wave 7, cycle 1

Wave verdict: blocked
Cycle: 1
Depth: full
Lens:
Tasks reviewed: 7

Inspection mode: immutable patch. The review sidecar is one combined checkout at
04c30db776ec5fef8810652d4efcd75f95218888. Identity (a): for every task, `git rev-parse <landing>^` equals the task
file's `base` (T046 b4c8f00, T047 c33690e, T019 ae1ef0e, T020 cb3ca7e, T021 c12a229, T022 44a3ee7, T006 2054897).
Identity (b): `git diff --stat <landing> HEAD` over each task's declared product files is empty, so every product file
judged from the checkout has the landing commit's blob. The mutation records under `docs/records/mutation/` are judged
at HEAD on purpose: the orchestrator filled their last-checkpoint blocks after landing (c12a229, 44a3ee7, 2054897,
04c30db), as PLAN.md, CI evidence, item 2 says. Each landing has one `verify-ledger.jsonl` row with `"exit_code": 0`
and `"result": "pass"`. In every task commit, the task file changes only `status`, `agent` and `base` (hunk
`@@ -3,9 +3,9 @@`) plus Log lines appended after `Heavy: no`; every other changed path is in the task's `files`.

## T006 — Add the package glossaries, the glossary map and the first ADR: pass

- ✅ T006/AC1 — `packages/calculus/GLOSSARY.md`, `packages/check/GLOSSARY.md`, `packages/smt/GLOSSARY.md` and
  `packages/interpreter/GLOSSARY.md` exist (commit 11cfc1c), each with `**Term**:` entries under headings and `_Avoid_:`
  lines as `references/glossary-and-adrs.md` asks; Log names every package and states none was left without one; the
  avoided-word search is in the Log, with the `verdict` hit handled by dropping it from **Result**'s `_Avoid_`.
- ✅ T006/AC2 — `GLOSSARY-MAP.md` lists the root `GLOSSARY.md` and the four package glossaries with paths and a
  Relationships section (calculus -> check, calculus -> smt, smt -> check, calculus -> interpreter, workspace -> every
  package), in the same commit as the glossaries; AGENTS.md's Domain docs line and `references/domain.md` now name
  `GLOSSARY-MAP.md` (diff of 11cfc1c).
- ✅ T006/AC3 — `docs/adr/0001-check-results-are-seven-kinds-and-only-three-are-proofs.md`: the decision as title, an
  opening paragraph citing `tracker/first-slice/spec.md` and `tracker/composition/spec.md`, one considered option tied
  to `tracker/composition/issues/15-compare-with-the-command-code-branch.md`, no task ids; AGENTS.md's line now reads
  "`docs/adr/` holds the ADRs, starting with ADR 0001" (docs-audit row 2).
- ✅ T006/AC4 — Log: `node tools/source-overlap.ts` in the primary checkout printed `[OK] no run of 8+ words shared with
  the store` on the four glossaries, `GLOSSARY-MAP.md` and the ADR; root `project.json`'s `overlap` command now lists
  `GLOSSARY-MAP.md docs` (diff of 11cfc1c); orchestrator Verify pass, exit 0, ledger row for 11cfc1c.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T019 — Document calculus and record its last-checkpoint mutation run: fail

- ✅ T019/AC1 — `packages/calculus/src/readme.test.ts` runs a test per README example: skip and abort, assignment and
  concurrent swap, composition, alternative (wp and wlp), empty alternative aborting, repetition and empty repetition
  skipping, local declaration, assertion, specification statement with `entry(x)`, an `it.each` over the four places a
  logical constant is refused (assigned value, local declaration's value, guard, assignment target), the five division
  operators, a division's nonzero-divisor condition, both quantifiers; orchestrator Verify ran `nx run-many -t
  typecheck lint test -p calculus` fresh (`Cache: 0/3 hit`), 3 tasks succeeded.
- ✅ T019/AC2 — README sections Subranges, Residue, Simplifier and Evaluator, with tests "shows a subrange narrowing
  yielding its obligation", "shows the residue of a candidate step", "lists the simplifier’s laws each with its tag",
  "simplifies with the published laws" and "evaluates a predicate in a state, and gives undefined where it is
  undefined"; `docs/derivation.md` is backed by `src/derivation.test.ts` (6 tests); same Verify run.
- ✅ T019/AC3 — README line 1 names Edsger W. Dijkstra; `ATTRIBUTION.md` credits EWD340, EWD361, Gries and Morgan once
  each in the oracles' citation form; Log lists four `NEEDS-ORCHESTRATOR: oracle-reviewer gate` claims; `package.json`
  keywords are `dijkstra,weakest-precondition,predicate-transformer`.
- ✅ T019/AC4 — Log: source-overlap in the primary checkout printed `[OK]` on the README, ATTRIBUTION.md,
  `docs/derivation.md` and both test files, and again on ATTRIBUTION.md after the gate fix.
- ❌ (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: block "Node.js config, last checkpoint (T019)" (run 50409765527, `- result: success`, score 88.64, `1006, 110, 1, 19`) ends with "their dispositions are pending, to come from the fix task the orchestrator plans for them"; none of the 110 survivors or 19 no-coverage mutants listed in the run's report (all in `packages/calculus/src/index.ts`) has a disposition.
  fix: plan the fix task PLAN.md, CI evidence, item 3 calls for; give each of the 129 mutants a disposition in the block (killed by a named test in that task through the test-first cycle, equivalent with its reason, or a runner defect with its upstream issue number), then rerun `mutate.yml` for `packages/calculus/src/index.ts` and append the rerun's block.
- ✅ T019/AC6 — the record still names runs 46517044842 and 46517052032 and the score 14.29 (lines 28-60), and
  `docs/records/ci/first-run.md` names 731e23d and b382d50 (T019's Verify `rg` checks passed, orchestrator Verify exit 0).
- ✅ T019/IF1 — `packages/calculus/stryker.config.json` unchanged: Vitest runner, `vitest.node.config.ts`, globs
  `src/**/*.ts` and `!src/**/*.test.ts` (the one source file `src/index.ts`; the two new files are tests), reports
  under `../../reports/mutation/calculus`; `calculus:mutate` uncached with the `browser` configuration; the calculus
  shard of run 50409765527 succeeded.
- ✅ T019/IF2 — the block's `- run:`, `- commit:`, `- result: success` and `- longest job: ... 2.5 minutes` lines
  replace the pending lines.
- ❌ Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the T019 block in `docs/records/mutation/calculus.md` gives every field but lists no survivor and no disposition, only the counts and "dispositions are pending".
  fix: same change as the AC5 fix: one `- survivor:` line per mutant with its disposition, as the T004 block of the same file does.

Warnings (non-blocking):
- The EWD gate returned `revise` on `packages/calculus/ATTRIBUTION.md`; the Log records the fix and a clean overlap
  run, but no later gate verdict on the fixed row.

Contract violations (blocking):
- none

## T020 — Document check and record its last-checkpoint mutation run: fail

- ✅ T020/AC1 — `packages/check/src/readme.test.ts` runs each README example: walking skeleton proved by rule with
  premises 1 and 2, the off-by-one step refuted with both states and both variant values, the variant going to -1 with
  its value, an increment with `entry` proved by rule, a swap with `entry` proved over a domain, an unpinned logical
  constant refuted with `{ X: 1n }`; orchestrator Verify ran `nx run-many -t typecheck lint test -p check` fresh
  (`Cache: 0/3 hit`), 3 tasks succeeded.
- ✅ T020/AC2 — "required test" titles in `domain-and-sampling.test.ts`, `loops.test.ts`, `solver.test.ts` and
  `workers.test.ts` (Log lists 1-12 and 16 by file); they pass in the same Verify run; `docs/results.md` has a section
  "The required tests" listing them.
- ✅ T020/AC3 — README line 1 names Edsger W. Dijkstra; ATTRIBUTION.md credits _A Discipline of Programming_ and _The
  Science of Programming_ once each; the 2 GB reservation is stated at `packages/check/README.md:240` and
  `packages/check/docs/results.md:75`; Log lists two `NEEDS-ORCHESTRATOR: oracle-reviewer gate` claims; keywords
  present.
- ✅ T020/AC4 — Log: source-overlap in the primary checkout printed `[OK]` on the README, ATTRIBUTION.md,
  `docs/results.md`, the test file and the record, and again on both edited files after each of the three gate fixes.
- ❌ (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: block "Node.js config, last checkpoint (T020)" reads `- result: failure` (run 50411767056, shard `packages/check/src/worker.ts` failed), and "143 survived and 259 with no coverage ... their dispositions, and the failed `worker.ts` shard, are pending"; no mutant has a disposition. PLAN.md, CI evidence, item 3: "A criterion counts only from a record that reads `- result: success`."
  fix: after the IF1 fix below, rerun `mutate.yml` for all 16 `check` files so the record reads `- result: success`, and give each survivor and no-coverage mutant of that run a disposition (227 of the 259 no-coverage mutants are in `packages/check/src/transfer.ts`, so a test that reaches it is the first target).
- ❌ Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally. — found: `packages/check/stryker.config.json` selects `src/worker.ts`, and `nx run check:mutate --mutate=packages/check/src/worker.ts` cannot mutate it: run 50411767056's shard logged "Vitest failed to find test files related to mutated files" and "No tests were executed", because the package starts `worker.ts` only as a Worker by URL, so no test file imports it and the Vitest runner's default `related: true` finds none (record, T020 block, `- shards:` line).
  fix: in `packages/check/stryker.config.json` set `"vitest": { "configFile": "vitest.node.config.ts", "related": false }`, as the calculus browser config did for the same cause (calculus record, "Browser Mode config, rerun after T036"), so the initial test run runs every included test file; confirm with the rerun that the `worker.ts` shard's initial test run passes.
- ✅ T020/IF2 — the block replaces the pending lines with `- run:`, `- commit: c12a229111f44d1bb8ca303dc1f12af6cd64f04a`,
  `- result: failure` and `- longest job: ... 1.2 minutes`, values the contract allows.
- ❌ Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the T020 block in `docs/records/mutation/check.md` lists no survivor and no disposition; its counts (`710, 143, 3, 259`) cover 15 of 16 shards.
  fix: fill the rerun's block with one `- survivor:` line per mutant and its disposition, counts summed over all 16 shards.
- ✅ N2 (judgment, SC6) — T020 changes no file under `packages/check/src` except `readme.test.ts`, so no code path
  changed; `docs/results.md` states only the three `proved` kinds are proofs, each with premises 1 and 2, and the
  README test "proves the walking skeleton by rule, with premises 1 and 2" asserts the premises.

Warnings (non-blocking):
- The third oracle-reviewer gate on `docs/results.md` and ATTRIBUTION.md's _A Discipline of Programming_ row returned
  `blocked`; the Log records the fix and a clean overlap run, but no later gate verdict on the fixed text.

Contract violations (blocking):
- none

## T021 — Document smt and record its last-checkpoint mutation run: fail

- ✅ T021/AC1 — README line 1 names Edsger W. Dijkstra; ATTRIBUTION.md says no work is drawn on and why; the README
  states the optional peer (line 11), the 2 GB reservation (line 133) and the need to call `dispose` (section at line
  136); Log: source-overlap `[OK]` on the README, ATTRIBUTION.md, `docs/deciding-a-derivation.md`, both test files and
  the record, and again on the guide and `z3-adapter.test.ts` after the gate fix.
- ❌ (SC10) `docs/records/mutation/smt.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: block "Node.js config, last checkpoint (T021)" (run 50415591556, `- result: success`, score 88.35, `234, 30, 1, 1`) reads "their dispositions are pending"; none of the 30 survivors (23 in `index.ts`, 7 in `z3-adapter.ts`) or the 1 no-coverage mutant has a disposition.
  fix: give each of the 31 mutants a disposition in the block through the planned fix task, then rerun `mutate.yml` for both `smt` files and append the rerun's block.
- ✅ T021/AC3 — Log lists one `NEEDS-ORCHESTRATOR: oracle-reviewer gate` claim (Dijkstra credit in ATTRIBUTION.md and
  the README's first line), and the relayed gate passed the README and ATTRIBUTION.md; keywords present.
- ✅ T021/IF1 — `packages/smt/stryker.config.json`: Vitest runner, `vitest.node.config.ts`, globs `src/**/*.ts` minus
  tests, reports under `../../reports/mutation/smt`, `timeoutMS` 15000; `smt:mutate` uncached; both shards of run
  50415591556 succeeded.
- ✅ T021/IF2 — the block replaces the pending lines with run, commit, `- result: success` and `- longest job: ...
  2.7 minutes`.
- ❌ Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the T021 block in `docs/records/mutation/smt.md` lists no survivor and no disposition.
  fix: one `- survivor:` line per mutant with its disposition, in the same change as the AC2 fix.

Warnings (non-blocking):
- The gate returned `revise` on `docs/deciding-a-derivation.md`; the Log records the replaced example, its tests and a
  clean overlap run, but no later gate verdict on the new guide.

Contract violations (blocking):
- none

## T022 — Document interpreter and record its last-checkpoint mutation run: fail

- ✅ T022/AC1 — `packages/interpreter/src/readme.test.ts` runs the README's examples: `uniform` with seeds 42 and 7,
  `many seeds` with each seed, `adversarial`, `exhaustive` over two true guards, and the cycle, abort and longest path
  of `backOrBreak`; every README report reads `bounded: true` (lines 49-133); orchestrator Verify ran `nx run-many -t
  typecheck lint test -p interpreter` fresh (`Cache: 0/3 hit`), 3 tasks succeeded.
- ✅ T022/AC2 — README line 1 names Edsger W. Dijkstra; ATTRIBUTION.md credits Dijkstra for guarded commands and
  points to calculus's Morgan row, listing no work it does not draw on; Log lists one `NEEDS-ORCHESTRATOR:
  oracle-reviewer gate` claim; keywords present.
- ✅ T022/AC3 — Log: source-overlap in the primary checkout printed `[OK]` (exit 0) on the README, ATTRIBUTION.md,
  `docs/exploring-a-derivation.md`, both test files and the record, and on ATTRIBUTION.md after the gate fix.
- ❌ (SC10) `docs/records/mutation/interpreter.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: block "Node.js config, last checkpoint (T022)" (run 50417117078, `- result: success`, score 88.99, `452, 46, 17, 12`) reads "their dispositions are pending"; none of the 46 survivors or 12 no-coverage mutants in `packages/interpreter/src/index.ts` has a disposition.
  fix: give each of the 58 mutants a disposition in the block through the planned fix task, then rerun `mutate.yml` for `packages/interpreter/src/index.ts` and append the rerun's block.
- ✅ T022/IF1 — the task changes no source file; the README's report literals carry `bounded: true`, `strategy`,
  `seeds` and `runs`, and the exhaustive examples an `exhaustive` summary, matching the `RunReport` contract.
- ✅ T022/IF2 — `packages/interpreter/stryker.config.json`: Vitest runner, `vitest.node.config.ts`, globs `src/**/*.ts`
  minus tests, reports under `../../reports/mutation/interpreter`; `interpreter:mutate` uncached; the one shard of run
  50417117078 succeeded.
- ✅ T022/IF3 — the block replaces the pending lines with run, commit, `- result: success` and `- longest job: ...
  1.5 minutes`.
- ❌ Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the T022 block in `docs/records/mutation/interpreter.md` lists no survivor and no disposition.
  fix: one `- survivor:` line per mutant with its disposition, in the same change as the AC4 fix.

Warnings (non-blocking):
- The gate returned `blocked` on `packages/interpreter/ATTRIBUTION.md`; the Log records the fix and a clean overlap
  run, but no later gate verdict on the fixed file.

Contract violations (blocking):
- none

## T046 — Make check's nested-loop test cheap and give check's cached targets their z3-solver input: pass

- ✅ T046/AC1 — `packages/check/src/loops.test.ts:347-386` at c477c00: a body with `j` counting down from 900 and, nested
  in it, `k` counting down from 3 at each entry, so the outer nested level runs hundreds of steps from one entry; the
  expectation is unchanged: `refuted`, `'step lowers the variant'`, `counterexample`, `after`, `variantBefore: 1n`,
  `variantAfter: 1n`; the title was renamed to say what it runs.
- ✅ T046/AC2 — Log: 2209 ms before, 14 ms after (fresh run) from `nx run check:test -- src/loops.test.ts
  --reporter=verbose`; the task's Verify ran `nx run check:test -- loops.test --testTimeout=1000`, 34 of 34 passed, and
  the orchestrator Verify passed (exit 0); no per-test timeout was added.
- ✅ T046/AC3 — `packages/check/project.json` at c477c00 lists `z3-solver` in the `externalDependencies` of `typecheck`,
  `test` and `test-browser`, and nothing else in the file changed; the Verify's `node -e` check passed.
- ✅ T046/AC4 — `nx run-many -t typecheck lint test -p check` passed in the task Verify and the orchestrator Verify; the
  orchestrator regression Verifies of T007, T012, T014, T016 and T018 passed in the same sidecar; `run.ts` is
  unchanged.

Warnings (non-blocking):
- The "before" duration is an Nx cache replay of the planner's run at base, as the Log says.

Contract violations (blocking):
- none

## T047 — Clear the fixable npm audit findings and migrate Nx to latest: pass

- ✅ T047/AC1 — `package.json` at f626c0f pins `nx`, `@nx/eslint` and `@nx/eslint-plugin` at exactly `24.1.1` and
  `eslint` at `10.17.0`; `package-lock.json` resolves `node_modules/nx`, `@nx/eslint`, `@nx/eslint-plugin` at 24.1.1 and
  `eslint` at 10.17.0; the Verify's `node -e` exact-pin check passed.
- ✅ T047/AC2 — the Verify's lockfile walk over every dependent of `cross-spawn`, `qs`, `semver` and `minimatch`, with
  only the three `minimatch` exceptions, reported nothing; orchestrator Verify exit 0.
- ✅ T047/AC3 — `git ls-tree f626c0f migrations.json` is empty; Log lists `nx:24-1-0-replace-powerpack-conformance`,
  `@nx/eslint:update-24-1-0-add-directive-checks-rule` and `@nx/eslint:update-24-1-0-migrate-to-eslint-v10`, each "no
  change", plus the `24.1.0-eslint-js` package update and why `@eslint/js` was removed.
- ✅ T047/AC4 — Log: before 15 (14 moderate, 1 critical), after 10 (6 low, 4 moderate), each remaining `minimatch`
  finding with its reason; `package.json` holds no `overrides` key, and the Log states no `--force` and no changed
  audit level.
- ✅ T047/AC5 — orchestrator Verify ran `nx run calculus:lint` with the new packages: pass, exit 0; regression
  Verifies of T001, T004, T005, T007, T009, T012, T015, T016, T030 and T037 passed.

Warnings (non-blocking):
- The interrupted agentic `nx migrate` run created commit b583ee2 on the working branch; the orchestrator reset it
  before landing (Log), and the landed commit's parent is the recorded base.

Contract violations (blocking):
- none

## Intent coverage

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: pass
- ✅ T019/AC1 (above): `packages/calculus/src/readme.test.ts` covers every statement form, both quantifiers, the five
  division operators, the empty alternative and repetition, the four refusal places and `entry(x)`. Held-out E4
  (`division.test.ts`), E5 (`quantifiers.test.ts`), E18, E19 and E20 (`entry.test.ts`) passed in T019's orchestrator
  Verify, a fresh `nx run-many -t typecheck lint test -p calculus` (`Cache: 0/3 hit`, 3 tasks succeeded; the coder's run
  of the same command: 17 test files, 252 tests).

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ T019/AC2 (above). Held-out E7 (`subrange.test.ts`) and E8 (`simplify.test.ts`) passed in the same fresh calculus
  Verify run.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ T020/AC1 (above) shows the README examples run by `src/readme.test.ts`; the earlier tests behind the other
  subclaims pass in T020's fresh `nx run-many -t typecheck lint test -p check` (`Cache: 0/3 hit`; coder: 7 test files,
  81 tests). Held-out E9 and E21 (`loops.test.ts`) and E10 (`workers.test.ts`) passed in that run. Judgment N2: see
  the N2 line under T020; no code path changed in this wave and the docs keep the four non-proofs apart from proofs.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ T020/AC2 (above): titles present under `packages/check/src` and passing in T020's fresh check test run.

### SC8 — At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.: pass
- ✅ T022/AC1 (above). Held-out E12 (`strategies.test.ts`), E22 and E23 (`constants.test.ts`) passed in T022's fresh
  `nx run-many -t typecheck lint test -p interpreter` (`Cache: 0/3 hit`, 3 tasks succeeded).

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: fail
- ❌ Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium. — found: the owned last-checkpoint records are not complete: `docs/records/mutation/check.md`'s T020 block reads `- result: failure` (the `worker.ts` shard ran no test), and the T019, T020, T021 and T022 blocks leave every survivor's disposition pending (calculus 129, check 402, smt 31, interpreter 58 mutants), which their acceptance criteria and the mutation record contract require. The browser-config clause stays met by run 47442857239 (calculus record, "Browser Mode config, rerun after T036"); `tooling`'s run belongs to T024 in wave 8.
  fix: the T019/AC5, T020/AC5, T020 Mutation setup, T021/AC2 and T022/AC4 fixes above.

### SC11 — The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.: pass
- ✅ T019/AC4, T020/AC4, T021/AC1, T022/AC3 and T006/AC4 (above): source-overlap `[OK]` in the primary checkout on
  every new package doc, glossary, `GLOSSARY-MAP.md` and the ADR, and again after each gate fix; the fix-doc rows'
  Errata lines landed with T003 in wave 1, and row 2 lands here with AGENTS.md's ADR line. N5 is a criterion
  prohibition of SC11 and is met by the same overlap results.

## Fixed since last cycle

- none (cycle 1)

## Summary for orchestrator

- blocked findings:
  - calculus (`docs/records/mutation/calculus.md`, tests under `packages/calculus/src`): T019/AC5 and its Mutation
    record contract; 129 mutants without disposition (survivor list in
    `.scratch/afk-2026-12-05/survivors-calculus-50409765527.txt`).
  - check (`packages/check/stryker.config.json`, `docs/records/mutation/check.md`, tests under `packages/check/src`):
    T020 Mutation setup (`worker.ts` shard runs no test, `related: false` needed), T020/AC5 (`- result: failure`) and
    its Mutation record contract; 402 mutants without disposition.
  - smt (`docs/records/mutation/smt.md`, tests under `packages/smt/src`): T021/AC2 and its Mutation record contract;
    31 mutants.
  - interpreter (`docs/records/mutation/interpreter.md`, tests under `packages/interpreter/src`): T022/AC4 and its
    Mutation record contract; 58 mutants.
  - SC10 fails through these four; PLAN.md, CI evidence, item 3 already routes undispositioned survivors and a failed
    record to fix tasks.
- repeat offenders: none (cycle 1)
- warnings worth a human eye: four oracle-reviewer gates (T019 ATTRIBUTION.md, T020 `docs/results.md` and
  ATTRIBUTION.md, T021 guide, T022 ATTRIBUTION.md) end in the Log on a fix after `revise` or `blocked` with no later
  gate verdict recorded; the acceptance criteria ask only that claims be listed for the gate, so this does not block.
