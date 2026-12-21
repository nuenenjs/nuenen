# Plan — Nuenen, M001 core-calculus-and-check

<!-- Written by the planner role. Executed wave-by-wave by /gsd-path-build. -->

Project verify: `npm ci && npm exec -- nx run-many -t typecheck lint test -c ci && npm exec -- nx format:check --all`
<!-- The light form. A verify sidecar is a fresh checkout without the git-ignored store, like a CI runner, so the
     `ci` configuration T005 adds prints `tooling:test` and `tooling:overlap` instead of running them. `test-browser`
     and `mutate` are heavy runs and go to CI (AGENTS.md, Nx workspace: "Delegate heavy runs to CI"); their evidence is
     the CI records under "CI evidence", which T025's Verify checks. -->

## Config

- max_review_cycles: 3
- wave_budget: none
- review_panel: detected
- finding_skeptics: off

## How waves run

Within a wave, a task whose `deps` name a task of the same wave starts only after that task lands: the build runs
same-wave chains in layers. A wave number names a review batch, not a set of tasks that start together. Waves 1, 6, 7,
8 and 12 hold such chains: T001 → T002 → {T003, T005 → T004}; T016 → T018; {T019, T020, T021, T022} → T006; T023 → T024
→ T025; T040 → T041.

## CI evidence

Heavy runs go to CI (AGENTS.md, Nx workspace; Lars, 2026-11-30: "Delegate heavy runs to CI"): Vitest Browser Mode
(`test-browser`), StrykerJS (`mutate`), many test suites at once, and Docker. Every task's Verify runs locally and stays
light: a package's `typecheck`, `lint` and `test`, `node --test` on a tool, `rg` over a file. Evidence that only a CI
run can give has one shape everywhere:

1. The task writes the workflow, target or config the run uses, and creates the CI record that acceptance item names,
   holding the facts the task knows locally and the lines `- run: pending` and `- result: pending`.
2. After the task lands, the orchestrator pushes the working branch, which runs `.github/workflows/check.yml` once T005
   has landed, or dispatches `.github/workflows/mutate.yml` at the landed commit (`gh workflow run mutate.yml --repo
   nuenenjs/nuenen --ref gsd-path/M001 -f ref=<sha>`), waits for the run, and fills the record per the CI record
   contract the producing tasks carry. Lars, 2026-11-28, on pushing: "You don't have to block on me before pushing."
3. A red check run, a failed record, or a mutation survivor without a disposition becomes a fix task the orchestrator
   plans, as a review finding does. A criterion counts only from a record that reads `- result: success`.
4. A landing that changes a file under `.github/workflows/` is pushed only after the orchestrator has run a code review
   and a security review of that change and filled its entry in `docs/records/workflow-reviews.md` (Lars,
   2026-11-30: "GitHub Actions workflows must be code reviewed and security reviewed").
5. Every CI job sets `timeout-minutes` of at most 15, and a run that would take longer is split into shards (Lars,
   2026-11-30: "CI jobs that run for more than 15 minutes should be sharded/binned/chunked"): the check workflow runs
   one job per Nx project, and the mutation workflow runs one job per project and file.
6. T025's Verify fails while any record below reads `pending` or lacks `- result: success`.

| Record | Producing task | Run |
| ------ | -------------- | --- |
| `docs/records/ci/first-run.md` | T005, T033 | first push after T005 lands, then the first push after T033 lands |
| `docs/records/workflow-reviews.md` | T004, T005, T033, T023 | reviews before the push (T004's `mutate.yml` change, T005's `check.yml`, T033's and T023's `check.yml` changes) |
| `docs/records/mutation/calculus.md` | T004, T032, T019 | `mutate.yml`, both configs after T004 and again after T032 (the browser rerun counts for SC10 under INTENT C6 when its block reads `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, a line concluded from the run's report or log saying the initial test run passed and the browser config including that file, not quoted), then the Node.js config |
| `docs/records/ci/walking-skeleton.md` | T007 | push after T007 lands |
| `docs/records/mutation/check.md` | T020 | `mutate.yml` |
| `docs/records/mutation/smt.md` | T021 | `mutate.yml` |
| `docs/records/mutation/interpreter.md` | T022 | `mutate.yml` |
| `docs/records/check-replay.md` | T023 | push after T023 lands, plus a local run of the store targets |
| `docs/records/mutation/tooling.md` | T034, T024 | `mutate.yml` of `tools/mod-types-hash.ts` after T034 (its block reads `- initial test run: passed`), then `tooling` files |

## Wave 1 — risk burn-down

Goal: Measure every assumption that could change the plan before package work starts: z3's high-level SMT-LIB text route from the repository's own install (T001), the Nx generator route for `calculus` (T002), the `ci` configuration, the Linux install path for the `claude` CLI and Vitest Browser Mode on the x64 Linux runner through the first pushed check run (T005), and StrykerJS on both Vitest configs of `calculus` through the on-demand mutation workflow (T004); the docs-audit queue is cleared alongside (T003), except row 2, which T006 lands in wave 7 with the first ADR. If the z3 text route fails, T009's adapter takes the low-level call alone and only "proved by the solver" waits; if the generator output cannot be trimmed, packages are hand-written; if `test-mods` fails on the runner for a reason the workflow cannot fix, it gets a printing `ci` configuration like `test` and `overlap`. Build repair after the first review of this wave: StrykerJS cannot print the Chromium launch at the default log level, so under INTENT C6 the browser-config run counts when its initial test run passes with a test that passes only in Chromium; T032 adds that test and tests for the 12 survivors of the first calculus runs and repairs the mutation record, whose reruns the orchestrator dispatches after it lands; T033 makes the check workflow print each task's output and each `test-mods` command's exit code and repairs the first-run record; T034 stops StrykerJS from rewriting `tooling`'s TypeScript files, which broke the `tooling` mutation run; T035 creates the `control-calculus-browser` control skill with `/lars-create-verification`, whose `lars-verify` verdict T032 uses for the Chromium-only claim, and records in AGENTS.md that local Browser Mode runs of single test files are allowed for it (Lars, 2026-12-01: "1-2: OK").
Review depth: full

## Wave 2 — walking skeleton

Goal: One single assignment with its specification, built through the `@nuenen/calculus` builder, comes back from `@nuenen/check` as proved by rule with its premises, in one test file that passes in the Node.js project locally and in the Browser Mode project on the runner, with `calculus` and `check` tagged and the boundary rule shown refusing a forbidden import.
Review depth: full

## Wave 3 — expressions and the solver adapter

Goal: `calculus` gains quantifiers, `cand` and `cor`, the five division operators with definedness, logical constants, `entry`, subrange types and the evaluator (T008), while `smt` stands up with its core emitter and the z3 adapter's lifecycle (T009) in parallel.
Review depth: full

## Wave 4 — statements, emitter and finite deciders

Goal: `calculus` covers every statement form with both transformers and the five loop obligations (T010); `smt` emits every expression form with its definedness conditions (T011); `check` decides over declared domains and by sampling, with required tests 1 to 5, 7 and 9 (T012).
Review depth: full

## Wave 5 — derivation aids, loops in check, interpreter

Goal: `calculus` gains the residue and the tagged simplifier (T013); `check` reports the five loop obligations, partly refined programs and logical constants (T014); `interpreter` runs program values under the seeded, many-seed and adversarial strategies (T015).
Review depth: full

## Wave 6 — solver decider, exhaustive runs, Workers

Goal: `check` decides through z3 with `smt` loaded only when needed and every one of the seven results reachable (T016), then over Workers with exactly the sequential results (T018); `interpreter` explores small state spaces exhaustively (T017).
Review depth: full

## Wave 7 — docs, glossaries and last-checkpoint mutation

Goal: First a build repair from the wave 6 cycle 1 review (plan-only recovery at base 4269427; Lars, 2026-12-05: "1-2: OK"), owning no success criterion: T046 makes `check`'s nested-loop test cheap enough for the CI runner and gives `check`'s cached targets their `z3-solver` input, and T047 clears the npm audit findings that have a fix and moves Nx to `latest` through `nx migrate`; both start in the wave's first layer, and T020 waits for T046. Each package gets its README, docs, attribution, `mutate` target and a last-checkpoint StrykerJS run through the mutation workflow (T019 to T022); then the package glossaries, `GLOSSARY-MAP.md` and the first ADR land in one change (T006).
Review depth: full

## Wave 8 — close-out

Goal: The check workflow proves the replay rule on every push and the run with all four packages is recorded (T023); `tooling` gets its last-checkpoint StrykerJS run and the panel wrappers' evidence (T024). Since the rebase adoption only a task landing may fill a record, so the wave carries its own record fills: T061 fills T023's pushed-run block from check run 50473610930 and T023's workflow review entry from the orchestrator's review facts, and T059 and T062 dispose of the 568 survivors of `tooling`'s run 50474474576 and fill T024's block (second build repair at recovery base 701db91, after wave 8's cycle 1 review blocked on those pending records; Lars typed `/gsd-path-plan` on the orchestrator's recommendation). The milestone's closing review, T025, moved to wave 20 in the build repair of 2026-12-19.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T023 | Prove the check replay rule on the runner and record the run with all four packages | T005, T019, T020, T021, T022 | tools/check-replay.ts, tools/check-replay.test.ts, .github/workflows/check.yml, docs/records/check-replay.md, docs/records/workflow-reviews.md, AGENTS.md, packages/calculus/vitest.config.ts, packages/calculus/vitest.browser.config.ts, packages/check/vitest.config.ts, packages/check/vitest.browser.config.ts, packages/smt/vitest.config.ts, packages/smt/vitest.browser.config.ts, packages/interpreter/vitest.config.ts, packages/interpreter/vitest.browser.config.ts |
| T024 | Record tooling's last-checkpoint mutation run and the panel wrappers' evidence | T023 | tools/cmdc-panel-child.ts, tools/cmdc-panel-child.test.ts, tools/opencode-panel-child.ts, tools/opencode-panel-child.test.ts, docs/records/mutation/tooling.md, docs/records/precondition-evidence.md, references/review-panel.md |
| T059 | Dispose of the mutation survivors in tooling's check, shard, cache and path scripts | T024 | tools/check-replay.ts, tools/check-replay.test.ts, tools/mutate-shards.ts, tools/mutate-shards.test.ts, tools/nx-native-cache.ts, tools/nx-native-cache.test.ts, tools/local-paths.ts, tools/local-paths.test.ts, docs/records/mutation/tooling.md |
| T061 | Fill T023's pushed-run record and workflow review entry from the finished run and reviews | T023 | docs/records/check-replay.md, docs/records/workflow-reviews.md |
| T062 | Dispose of the mutation survivors in tooling's guards, panel children and remaining tools | T024, T059 | .claude/hooks/hook-input.ts, .claude/hooks/hook-input.test.ts, .claude/hooks/oracle-guard.ts, .claude/hooks/oracle-guard.test.ts, .claude/hooks/oracle-hand-back.ts, .claude/hooks/oracle-hand-back.test.ts, .claude/mods/oracle-guard/hooks/decide.ts, .claude/mods/oracle-guard/hooks/paths.ts, .claude/mods/oracle-guard/.node-test/decide.test.ts, .claude/mods/oracle-guard/.node-test/paths.test.ts, .claude/mods/oracle-scrub/hooks/scrub.ts, .claude/mods/oracle-scrub/.node-test/scrub.test.ts, .commandcode/mods/oracle, tools/cmdc-panel-child.ts, tools/cmdc-panel-child.test.ts, tools/opencode-panel-child.ts, tools/opencode-panel-child.test.ts, tools/mod-types-hash.ts, tools/mod-types-hash.test.ts, tools/panel-file.ts, tools/panel-file.test.ts, tools/public-paths.ts, tools/public-paths.test.ts, tools/source-overlap.ts, tools/source-overlap.test.ts, tools/store-check.ts, tools/store-check.test.ts, tools/temp-dir.ts, tools/temp-dir.test.ts, docs/records/mutation/tooling.md |

## Surface contract

### `@nuenen/calculus` builder API — T019

Criteria: SC4, SC5
Entry: `import { program, assign, wp, wlp, obligations } from '@nuenen/calculus'` in a Vitest test, as the package README's examples do
States: empty: a program whose body is `skip()` gives back its postcondition as the weakest precondition; loading: none, every builder call and transformer is synchronous; error: the builder throws an error naming the place for a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), `entry(x)` outside a specification statement's postcondition, and a constant and a variable sharing a name; success: `wlp`, `wp`, `obligations`, the residue, the simplifier and `evaluate` return immutable values
Walkthrough:
1. Run `npm exec -- nx run calculus:test` and see every test file pass, including `statements.test.ts`, `entry.test.ts`, `division.test.ts`, `subrange.test.ts`, `simplify.test.ts` and `evaluate.test.ts`.
2. Follow the README: build each statement form, read back its weakest liberal precondition and weakest precondition, and see an empty alternative abort and an empty repetition skip.
3. Build a specification statement whose postcondition uses `entry(x)` and read back its weakest precondition; then try a logical constant as an assignment target, inside an assigned value, inside a local declaration's value and in a guard and see each refused.
4. Narrow a variable into a subrange and read its obligation, ask for the residue of a candidate step against an invariant, list the simplifier's tagged laws, and evaluate a predicate in a state.

### `@nuenen/check` API — T020

Criteria: SC6, SC7
Entry: `await check(program, options)` from `@nuenen/check`, as the package README's examples do
States: empty: a program with no obligation gives an empty result list, never reported as all proved; loading: the returned promise is pending while a decider runs, and the solver is loaded only for an obligation that needs it; error: an obligation no decider supports comes back `refused` with a declared reason, and one the solver gives up on comes back `unknown` with its budget; success: one result per obligation, each proved result listing premises 1 and 2
Walkthrough:
1. Run `npm exec -- nx run check:test` and see it pass; find the tests titled "required test 1" to "required test 12" and "required test 16"; read the `check` job of the latest pushed check run and see `check:test-browser` pass on the runner.
2. Check the walking skeleton's single assignment and see `proved by rule` with its premises.
3. Check a loop with an off-by-one variant and read the refuted step with both states and both variant values; check one whose variant goes negative and read the value.
4. Check a swap and an increment specified with `entry` and see them proved; check a postcondition naming an unpinned logical constant and see the constant's value in the counterexample.

### `@nuenen/interpreter` API — T022

Criteria: SC8
Entry: `run(program, options)` from `@nuenen/interpreter`, as the package README's examples do
States: empty: a program whose body is `skip()` terminates in its start state after zero steps; loading: none, `run` is synchronous and stops at `maxSteps`; error: an abort or a failed assertion, invariant or variant comes back as a failed run with its position, loop depth and call depth, and a logical constant with no value refuses the run by name; success: every report reads `bounded: true` with the seeds it used
Walkthrough:
1. Run `npm exec -- nx run interpreter:test` and see it pass.
2. Run a program with two true guards under each strategy and see the seed in every seeded result.
3. Run the exhaustive mode on a small program with a cycle and an abort and read the cycle, the abort and the longest path.

### npm run check — T023

Criteria: SC9
Entry: `npm run check`, shown in parts rather than as one local run (Lars, 2026-11-30: "Delegate heavy runs to CI"): its target list on the runner as `npm run check:targets -- -c ci --projects=<project>`, one job per project; its `nx format:check --all` as the workflow's format job; and the two store targets locally in the primary checkout
States: empty: not applicable, the target list is fixed in package.json; loading: Nx prints each task as it runs or replays it; error: a failing target makes the command exit non-zero with that target named; success: exit 0 with the four packages' `typecheck`, `lint`, `test` and `test-browser` in the task list
Walkthrough:
1. Read `docs/records/check-replay.md`: in the pushed run of the commit that landed T023, each project's job ran the target list twice, both passes exited 0, and the second replayed every cached target and ran `tooling:test` and `tooling:overlap` again; the same run's format job exited 0; and the record quotes package.json's `check` script as that target list followed by `nx format:check --all`.
2. In the primary checkout run `node tools/check-replay.ts store` and see `tooling:test` and `tooling:overlap` run with the store in both passes, never replayed.
3. Open each package's Vitest config and see every Node.js-only test file named with its reason.

### the GitHub Actions `npm run check` workflow — T005

Criteria: SC12
Entry: the `.github/workflows/check.yml` run for a pushed commit of the working branch, on the repository's Actions page
States: empty: not applicable, every push starts a run; loading: the run shows its jobs in progress, and a later push to the same branch cancels it; error: a failing step, the CLI version check included, fails its job and the run; success: every job completes green, the package jobs list `typecheck`, `lint`, `test` and `test-browser`, and the `tooling` job names `tooling:test` and `tooling:overlap` as left out with their reason
Walkthrough:
1. Open the run of the commit that landed T023 and see each job on an x64 Linux runner within its 15-minute limit.
2. Read the logs: the pinned `claude --version` line in the `tooling` job, Chromium installed in each package job, the Nx task lists with the four packages' targets, and the two left-out targets named with their reason.
3. See the run complete green.

## Wave 9 — fix wave 1 cycle 1 review findings

Goal: Repair the blocking findings of the wave 1 cycle 1 review without changing source task contracts. Build repair at recovery base 98247d4 (Lars, 2026-12-01: "1: OK"): T037 supersedes T002, whose Verify has been stale since T005 moved the target list to `check:targets`, and lands first, because T002 declares the `packages/calculus` folder and its Verify would otherwise run at T036; T036 declares only the two files its findings need and supersedes T031, whose Verify forbids the `pending` block the mutation record contract requires.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T036 | Fix wave 1 cycle 1 review findings in T004, T032 | T004, T032, T037 | docs/records/mutation/calculus.md, packages/calculus/stryker.browser.config.json |
| T037 | Carry the workspace Verify of T002 onto the check:targets script | T005 | package.json |

## Wave 10 — fix wave 3 cycle 1 review findings

Goal: Repair the blocking findings of the wave 3 cycle 1 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T038 | Fix wave 3 cycle 1 review findings in T008 | T008 | packages/calculus/src, packages/calculus/src/conditional.test.ts, packages/calculus/src/constants.test.ts, packages/calculus/src/division.test.ts, packages/calculus/src/evaluate.test.ts, packages/calculus/src/quantifiers.test.ts, packages/calculus/src/subrange.test.ts |

## Wave 11 — fix wave 3 cycle 2 review findings

Goal: Repair the blocking findings of the wave 3 cycle 2 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T039 | Fix wave 3 cycle 2 review findings in T008 | T008, T038 | packages/calculus/src, packages/calculus/src/conditional.test.ts, packages/calculus/src/constants.test.ts, packages/calculus/src/division.test.ts, packages/calculus/src/evaluate.test.ts, packages/calculus/src/quantifiers.test.ts, packages/calculus/src/subrange.test.ts |

## Wave 12 — fix wave 4 cycle 1 review findings

Goal: Repair the blocking findings of the wave 4 cycle 1 review without changing source task contracts. Build repair at recovery base 8b2e8e8 (INTENT C7): T040 makes `calculus` `wp` join definedness with `cand` and refuses a logical constant anywhere in a statement or a guard, and restates in the same landing every test of `calculus`, `check` and `smt` those changes break (T008's and T012's constant-assigning tests, the panel's F1 `division.test.ts` expectations, one `smt` expectation); T041 then drops the `smt` emitter's special implication rule, carrying the panel's F2 and F3.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T040 | Fix wave 4 cycle 1 review findings in T010 | T008, T010, T011, T012 | packages/calculus/src, packages/calculus/src/entry.test.ts, packages/calculus/src/loops.test.ts, packages/calculus/src/statements.test.ts, packages/calculus/src/constants.test.ts, packages/calculus/src/division.test.ts, packages/check/src/domain-and-sampling.test.ts, packages/smt/src/definedness.test.ts |
| T041 | Fix wave 4 cycle 1 review findings in T011 | T011, T040 | packages/smt/src, packages/smt/src/definedness.test.ts, packages/smt/src/z3-adapter.test.ts |

## Wave 13 — fix wave 4 cycle 1 review findings

Goal: Repair the blocking findings of the wave 4 cycle 1 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T042 | Fix wave 4 cycle 1 review findings in T010 | T010 | packages/calculus/src, packages/calculus/src/entry.test.ts, packages/calculus/src/loops.test.ts, packages/calculus/src/statements.test.ts |
| T043 | Fix wave 4 cycle 1 review findings in T011 | T011 | packages/smt/src, packages/smt/src/definedness.test.ts, packages/smt/src/z3-adapter.test.ts |

## Wave 14 — fix wave 5 cycle 1 review findings

Goal: Repair the blocking findings of the wave 5 cycle 1 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T044 | Fix wave 5 cycle 1 review findings in T014 | T014 | packages/check/src, packages/check/src/loops.test.ts |

## Wave 15 — fix wave 5 cycle 2 review findings

Goal: Repair the blocking findings of the wave 5 cycle 2 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T045 | Fix wave 5 cycle 2 review findings in T014 | T014, T044 | packages/check/src, packages/check/src/loops.test.ts |

## Wave 16 — fix wave 7 cycle 1 review findings

Goal: Repair the blocking findings of the wave 7 cycle 1 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T048 | Fix wave 7 cycle 1 review findings in T019, T020, T021, T022 | T019, T020, T021, T022 | docs/records/mutation/calculus.md, docs/records/mutation/check.md, docs/records/mutation/interpreter.md, docs/records/mutation/smt.md, packages/calculus/ATTRIBUTION.md, packages/calculus/README.md, packages/calculus/docs, packages/calculus/package.json, packages/calculus/src, packages/calculus/stryker.config.json, packages/check/ATTRIBUTION.md, packages/check/README.md, packages/check/docs, packages/check/package.json, packages/check/project.json, packages/check/src, packages/check/stryker.config.json, packages/interpreter/ATTRIBUTION.md, packages/interpreter/README.md, packages/interpreter/docs, packages/interpreter/package.json, packages/interpreter/project.json, packages/interpreter/src, packages/interpreter/stryker.config.json, packages/smt/ATTRIBUTION.md, packages/smt/README.md, packages/smt/docs, packages/smt/package.json, packages/smt/project.json, packages/smt/src, packages/smt/stryker.config.json |

## Wave 17 — fix wave 7 cycle 2 review findings

Goal: Repair the blocking findings of the wave 7 cycle 2 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T049 | Fix wave 7 cycle 2 review findings in T019, T020, T021, T022 | T019, T020, T021, T022, T048 | docs/records/mutation/calculus.md, docs/records/mutation/check.md, docs/records/mutation/interpreter.md, docs/records/mutation/smt.md, packages/calculus/ATTRIBUTION.md, packages/calculus/README.md, packages/calculus/docs, packages/calculus/package.json, packages/calculus/src, packages/calculus/stryker.config.json, packages/check/ATTRIBUTION.md, packages/check/README.md, packages/check/docs, packages/check/package.json, packages/check/project.json, packages/check/src, packages/check/stryker.config.json, packages/interpreter/ATTRIBUTION.md, packages/interpreter/README.md, packages/interpreter/docs, packages/interpreter/package.json, packages/interpreter/project.json, packages/interpreter/src, packages/interpreter/stryker.config.json, packages/smt/ATTRIBUTION.md, packages/smt/README.md, packages/smt/docs, packages/smt/package.json, packages/smt/project.json, packages/smt/src, packages/smt/stryker.config.json |

## Wave 18 — package fixes from the first milestone review

Goal: Build repair at recovery base b2027f5 (Lars, 2026-12-19: "1-3: OK"), owning no success criterion: close the package findings of T025's first milestone review before T025 reruns. `calculus` stops leaving out the obligations that let a wrong program come back proved and fixes its evaluator (T050, which also keeps `check` reading the obligations); `smt` refuses names that break SMT-LIB quoting, the security audit's gating finding, and bounds the adapter's budget (T053); `interpreter` keeps its step bound and failure types exact (T054); then `check` honours subranges, validated options and a tightened one-point guard and refuses a name `smt` cannot emit without failing the whole call (T051), and gives its results and Worker replies one typed shape (T052). T050, T052, T053 and T054 each append a pending `## After the milestone review fixes` block to their package's mutation record; once the wave lands, the orchestrator dispatches `mutate.yml` for the four packages and T025 writes the blocks (Lars, 2026-12-19: "3: OK"). This wave holds the N2 risk, so it is reviewed apart from the tooling wave.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T050 | Close calculus's obligation gaps and evaluator defects from the milestone review | T049 | packages/calculus/src, packages/calculus/src/obligation-coverage.test.ts, packages/calculus/README.md, packages/calculus/docs, packages/check/src, packages/check/src/obligation-coverage.test.ts, packages/check/README.md, packages/check/docs, docs/records/mutation/calculus.md |
| T051 | Make check's deciders honour subranges, validated options and the one-point guard | T050, T053 | packages/check/src, packages/check/src/options.test.ts, packages/check/src/one-point.test.ts, packages/check/src/subrange-domains.test.ts, packages/check/README.md, packages/check/docs |
| T052 | Give check's results and Worker replies one typed shape each | T051 | packages/check/src, packages/check/src/result-shapes.test.ts, packages/check/README.md, packages/check/docs, docs/records/mutation/check.md |
| T053 | Refuse SMT-LIB names that break quoting and bound the z3 adapter's budget | T049 | packages/smt/src, packages/smt/src/names.test.ts, packages/smt/src/z3-adapter.test.ts, packages/smt/README.md, packages/smt/docs, docs/records/mutation/smt.md |
| T054 | Keep the interpreter's run limits honest and its failure types exact | T049 | packages/interpreter/src, packages/interpreter/src/limits.test.ts, packages/interpreter/README.md, packages/interpreter/docs, docs/records/mutation/interpreter.md |

## Wave 19 — tooling fixes and tooling's mutation survivors

Goal: Build repair at recovery base b2027f5 (Lars, 2026-12-19: "1-3: OK"), owning no success criterion: the Command Code oracle mod gates every session but the oracle agents' and scrubs search results (T055); `tools/check-replay.ts` streams its passes and owns its target list and output style, `check.yml` installs the CLI without piping a script into a shell, and AGENTS.md gains the adoption rule's row (T056, a workflow change the orchestrator reviews before it runs); `tooling:test` runs the tooling suite under `-c ci`, with the store's tests skipping themselves (Lars, 2026-12-19: "2: Add tooling tests to CI in this milestone when/if possible."), `tooling`'s cached targets get their real inputs, and the panel children close their flag and store-read gaps (T057); the calculus browser control skill's scripts get Nx targets and the skill is re-proved (T058); then, with the 568 survivors of `tooling`'s last mutation run already disposed of in wave 8 (T059, T062), T060 pins the fixes' new code against mutants and opens the record block of the rerun the orchestrator dispatches after it lands. Third build repair at recovery base a284c64 (Lars, 2026-12-20: "1: OK"): T068 gives T054's 131072-run limits test an explicit timeout, so the `interpreter` mutation shard's initial test run passes and the orchestrator can rerun `mutate.yml` for `packages/interpreter/src/index.ts` before T025. Fourth build repair at recovery base 7888700 (Lars, 2026-12-20: "1: OK"): T069 lowers StrykerJS's timeout for the `interpreter` shard, whose run 50638103783 scored but outran its 15-minute job on 93 timed-out mutants, so the orchestrator's rerun of `mutate.yml` for `packages/interpreter/src/index.ts` finishes with room to spare before T025.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T055 | Gate every non-oracle session in the Command Code oracle mod | T024 | .commandcode/mods/oracle, .commandcode/mods/oracle/sessions.test.ts, .commandcode/mods/oracle/search-scrub.test.ts, .claude/mods/oracle-guard/hooks/decide.ts, .claude/mods/oracle-guard/hooks/paths.ts, .claude/mods/oracle-guard/.node-test/decide.test.ts, .claude/mods/oracle-guard/.node-test/paths.test.ts, .claude/mods/oracle-scrub/hooks/scrub.ts, .claude/mods/oracle-scrub/.node-test/scrub.test.ts, stryker.config.json, AGENTS.md, references/review-panel.md |
| T056 | Stream check-replay's passes and pin the check workflow's CLI install | T023, T055 | tools/check-replay.ts, tools/check-replay.test.ts, .github/workflows/check.yml, docs/records/workflow-reviews.md, docs/records/check-replay.md, AGENTS.md |
| T057 | Run tooling's tests in CI, give its cached targets their real inputs and close the panel children's gaps | T024, T056 | project.json, tools/nx-inputs.test.ts, tools/mod-types-hash.ts, tools/mod-types-hash.test.ts, tools/public-paths.ts, tools/public-paths.test.ts, tools/cmdc-panel-child.ts, tools/cmdc-panel-child.test.ts, tools/opencode-panel-child.ts, tools/opencode-panel-child.test.ts, tools/source-overlap.test.ts, tools/store-check.test.ts, .claude/hooks/oracle-guard.test.ts, .claude/hooks/oracle-hand-back.test.ts, .claude/mods/oracle-guard/.node-test/decide.test.ts, .claude/mods/oracle-guard/.node-test/paths.test.ts, .claude/mods/oracle-scrub/.node-test/scrub.test.ts, .commandcode/mods/oracle/firewall.test.ts, docs/records/check-replay.md, AGENTS.md, references/review-panel.md |
| T058 | Put the calculus browser control skill's scripts under Nx targets and re-prove it | T035 | .claude/skills/control-calculus-browser, .claude/skills/control-calculus-browser/features/.proven.json, .nxignore, eslint.config.ts |
| T060 | Pin the tooling fixes' new code against mutants and open the rerun's record block | T055, T056, T057, T059, T062 | .claude/hooks/hook-input.test.ts, .claude/hooks/oracle-guard.test.ts, .claude/hooks/oracle-hand-back.test.ts, .claude/mods/oracle-guard/.node-test/decide.test.ts, .claude/mods/oracle-guard/.node-test/paths.test.ts, .claude/mods/oracle-scrub/.node-test/scrub.test.ts, .commandcode/mods/oracle, tools/check-replay.test.ts, tools/mutate-shards.test.ts, tools/nx-native-cache.test.ts, tools/local-paths.test.ts, tools/cmdc-panel-child.test.ts, tools/opencode-panel-child.test.ts, tools/mod-types-hash.test.ts, tools/nx-inputs.test.ts, tools/panel-file.test.ts, tools/public-paths.test.ts, tools/source-overlap.test.ts, tools/store-check.test.ts, tools/temp-dir.test.ts, docs/records/mutation/tooling.md |
| T068 | Give the interpreter's 131072-run limits test room for StrykerJS's initial test run | T054 | packages/interpreter/src/limits.test.ts |
| T069 | Bring the interpreter's mutation shard inside its 15-minute job | T022, T068 | packages/interpreter/stryker.config.json, packages/interpreter/src/limits.test.ts |

## Wave 20 — close-out review

Goal: The milestone's code and security reviews rerun over the range as it then is and close with only cosmetic findings open, findings 14 to 23, 25, 26 and part of 44 deferred to the next milestone with their price, and every CI record reads success, the four packages' post-fix mutation blocks and T057's check run included (T025). Fifth build repair at recovery base 1c2a070 (Lars, 2026-12-20: "1: OK"): T025's second attempt left 44 open findings, so T070 to T077 first fix its 2 blockers, 8 majors and the minors that are correctness or security (`smt` T070, `calculus` T071, `check` T072 then T073, `interpreter` T074, the Command Code mod T075, `tooling` T076, the control skill T077), the code-quality minors go to the next milestone with their price, and T025 then reviews only the fixes with its parked records re-applied. Sixth build repair at recovery base ecc579d (Lars, 2026-12-21: "1-2: OK" on finishing the review first and then repairing once, and on fixing finding 96 in this milestone): the closing review of fa9edc8..e341dc4 found four N2 blockers and the majors and correctness minors around them, so T078 (`calculus`), T080 (`smt`) and T081 (`tooling`, the control skill and the Command Code records) fix them first, T079 (`check`) after T078 and T080 with the `check`-level tests of every blocker, the code-quality minors go to the next milestone with their price, and T025 then reviews only these fixes with its parked records re-applied.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T025 | Close the milestone's code and security reviews and check every CI record | T024, T006, T050, T051, T052, T053, T054, T055, T056, T057, T058, T059, T060, T061, T062, T070, T071, T072, T073, T074, T075, T076, T077, T078, T079, T080, T081 | docs/records/reviews.md, docs/records/check-replay.md, docs/records/workflow-reviews.md, docs/records/mutation/tooling.md, docs/records/mutation/check.md, docs/records/mutation/calculus.md, docs/records/mutation/smt.md, docs/records/mutation/interpreter.md |
| T070 | Let smt take declared sorts, pin its sort inference and settle the adapter's dispose and load failure | T053 | packages/smt/src, packages/smt/src/declared-sorts.test.ts, packages/smt/README.md, packages/smt/docs |
| T071 | Pin calculus's exit readings, make the loop reading explicit and read only a program's own names | T050 | packages/calculus/src, packages/calculus/src/exit-readings.test.ts, packages/calculus/src/prototype-names.test.ts, packages/calculus/README.md, packages/calculus/docs |
| T072 | Stop check proving over a misread scope, a malformed or wrong-kind domain entry, and unnamed premises | T052, T070, T071 | packages/check/src, packages/check/src/local-scope.test.ts, packages/check/src/domain-entries.test.ts, packages/check/src/premises.test.ts, packages/check/README.md, packages/check/docs |
| T073 | Validate check's options in one place, answer a failing solver seam, and pin check's survivors | T072 | packages/check/src, packages/check/src/seam-failures.test.ts, packages/check/README.md, packages/check/docs |
| T074 | Make the interpreter read only own names, refuse an unknown strategy, fail loudly on a bad pick and pin its survivors | T069 | packages/interpreter/src, packages/interpreter/src/prototype-names.test.ts, packages/interpreter/README.md, packages/interpreter/docs |
| T075 | Give the Command Code guard the Claude Code guard's rules and check every path, directory and output field | T060 | .commandcode/mods/oracle, .commandcode/mods/oracle/tool-fields.test.ts, .claude/mods/oracle-guard/hooks/decide.ts, .claude/mods/oracle-guard/hooks/paths.ts, .claude/mods/oracle-guard/hooks/register.ts, .claude/mods/oracle-guard/hooks/register.test.ts, .claude/mods/oracle-guard/.node-test/decide.test.ts, .claude/mods/oracle-guard/.node-test/paths.test.ts, .claude/hooks/oracle-guard.ts, .claude/hooks/oracle-guard.test.ts, stryker.config.json, AGENTS.md |
| T076 | Close tooling's input, path, panel-child and mutate-target gaps and pin its four survivors | T060 | tools/check-replay.ts, tools/check-replay.test.ts, tools/mod-types-hash.ts, tools/mod-types-hash.test.ts, tools/public-paths.ts, tools/public-paths.test.ts, tools/opencode-panel-child.ts, tools/opencode-panel-child.test.ts, tools/panel-file.ts, tools/panel-file.test.ts, tools/nx-inputs.test.ts, project.json, packages/calculus/project.json, packages/check/project.json, packages/smt/project.json, packages/interpreter/project.json, references/review-panel.md |
| T077 | Stop the control skill's recorded processes when its launcher has died, and re-prove the skill | T058 | .claude/skills/control-calculus-browser, .claude/skills/control-calculus-browser/features/.proven.json |
| T078 | Keep calculus's saved names apart from every name in use, prune facts by one rule, and pin its survivors | T071, T073 | packages/calculus/src, packages/calculus/src/shadowed-names.test.ts, packages/calculus/src/exit-readings.test.ts, packages/calculus/README.md, packages/calculus/docs, packages/check/src |
| T079 | Give check's obligations their own scope from one walk, answer a seam that throws, and pin check's survivors | T073, T078, T080 | packages/check/src, packages/check/src/shadowed-scopes.test.ts, packages/check/src/solver.test.ts, packages/check/src/seam-failures.test.ts, packages/check/vitest.browser.config.ts, packages/check/README.md, packages/check/docs |
| T080 | Refuse every sort conflict and the names true and false in smt, map declared types exhaustively, and pin its survivor | T070 | packages/smt/src, packages/smt/src/sort-conflicts.test.ts, packages/smt/README.md, packages/smt/docs |
| T081 | Let tooling's tests run in StrykerJS's sandbox, close the Command Code guard's field and UNC gaps, fix the control skill's down and public-paths' drive pattern, and record the Command Code probes | T075, T076, T077 | tools/nx-inputs.test.ts, tools/public-paths.ts, tools/public-paths.test.ts, .commandcode/mods/oracle, .commandcode/mods/oracle/unlisted-fields.test.ts, .claude/mods/oracle-guard/hooks/paths.ts, .claude/mods/oracle-guard/hooks/decide.ts, .claude/mods/oracle-guard/.node-test/paths.test.ts, .claude/mods/oracle-guard/.node-test/decide.test.ts, .claude/hooks/oracle-guard.ts, .claude/hooks/oracle-guard.test.ts, .claude/skills/control-calculus-browser, .claude/skills/control-calculus-browser/features/.proven.json, docs/records/precondition-evidence.md |

## Wave 21 — fix wave 3 cycle 1 review findings

Goal: Repair the blocking findings of the wave 3 cycle 1 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T063 | Fix wave 3 cycle 1 review findings in T008 | T008, T039 | packages/calculus/src, packages/calculus/src/conditional.test.ts, packages/calculus/src/constants.test.ts, packages/calculus/src/division.test.ts, packages/calculus/src/evaluate.test.ts, packages/calculus/src/quantifiers.test.ts, packages/calculus/src/subrange.test.ts |

## Wave 22 — fix wave 4 cycle 1 review findings

Goal: Repair the blocking findings of the wave 4 cycle 1 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T064 | Fix wave 4 cycle 1 review findings in T010 | T010 | packages/calculus/src, packages/calculus/src/entry.test.ts, packages/calculus/src/loops.test.ts, packages/calculus/src/statements.test.ts |
| T065 | Fix wave 4 cycle 1 review findings in T011 | T011 | packages/smt/src, packages/smt/src/definedness.test.ts, packages/smt/src/z3-adapter.test.ts |

## Wave 23 — fix wave 5 cycle 1 review findings

Goal: Repair the blocking findings of the wave 5 cycle 1 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T066 | Fix wave 5 cycle 1 review findings in T014 | T014, T045 | packages/check/src, packages/check/src/loops.test.ts |

## Wave 24 — fix wave 7 cycle 1 review findings

Goal: Repair the blocking findings of the wave 7 cycle 1 review without changing source task contracts.
Review depth: full

| Task | Title | Deps | Files |
|------|-------|------|-------|
| T067 | Fix wave 7 cycle 1 review findings in T019, T020, T021, T022 | T019, T020, T021, T022, T049 | docs/records/mutation/calculus.md, docs/records/mutation/check.md, docs/records/mutation/interpreter.md, docs/records/mutation/smt.md, packages/calculus/ATTRIBUTION.md, packages/calculus/README.md, packages/calculus/docs, packages/calculus/package.json, packages/calculus/src, packages/calculus/stryker.config.json, packages/check/ATTRIBUTION.md, packages/check/README.md, packages/check/docs, packages/check/package.json, packages/check/project.json, packages/check/src, packages/check/stryker.config.json, packages/interpreter/ATTRIBUTION.md, packages/interpreter/README.md, packages/interpreter/docs, packages/interpreter/package.json, packages/interpreter/project.json, packages/interpreter/src, packages/interpreter/stryker.config.json, packages/smt/ATTRIBUTION.md, packages/smt/README.md, packages/smt/docs, packages/smt/package.json, packages/smt/project.json, packages/smt/src, packages/smt/stryker.config.json |

## Intent coverage

| Criterion | Task | Acceptance |
|-----------|------|------------|
| SC1 | T001 | AC2 |
| SC1 | T009 | AC4 |
| SC2 | T024 | AC1 |
| SC3 | T002 | AC1 |
| SC3 | T007 | AC1 |
| SC3 | T007 | AC4 |
| SC3 | T009 | AC1 |
| SC3 | T015 | AC1 |
| SC4 | T008 | AC2 |
| SC4 | T010 | AC1 |
| SC4 | T040 | AC1 |
| SC4 | T040 | AC2 |
| SC4 | T019 | AC1 |
| SC5 | T008 | AC3 |
| SC5 | T013 | AC2 |
| SC5 | T019 | AC2 |
| SC6 | T007 | AC3 |
| SC6 | T014 | AC1 |
| SC6 | T016 | AC3 |
| SC6 | T018 | AC1 |
| SC6 | T020 | AC1 |
| SC6 | T025 | AC4 |
| SC7 | T012 | AC1 |
| SC7 | T014 | AC2 |
| SC7 | T016 | AC4 |
| SC7 | T018 | AC2 |
| SC7 | T020 | AC2 |
| SC8 | T015 | AC2 |
| SC8 | T017 | AC1 |
| SC8 | T022 | AC1 |
| SC9 | T023 | AC1 |
| SC9 | T025 | AC3 |
| SC10 | T004 | AC3 |
| SC10 | T032 | AC4 |
| SC10 | T019 | AC5 |
| SC10 | T020 | AC5 |
| SC10 | T021 | AC2 |
| SC10 | T022 | AC4 |
| SC10 | T024 | AC3 |
| SC10 | T025 | AC3 |
| SC11 | T003 | AC4 |
| SC11 | T019 | AC4 |
| SC11 | T020 | AC4 |
| SC11 | T021 | AC1 |
| SC11 | T022 | AC3 |
| SC11 | T006 | AC4 |
| SC12 | T005 | AC2 |
| SC12 | T033 | AC4 |
| SC12 | T023 | AC4 |
| SC12 | T025 | AC3 |
| SC13 | T025 | AC1 |

## Held-out checks

| Edge | Task | Test |
|------|------|------|
| E1 | T009 | packages/smt/src/z3-adapter.test.ts |
| E2 | T024 | tools/cmdc-panel-child.test.ts |
| E4 | T008 | packages/calculus/src/division.test.ts |
| E5 | T008 | packages/calculus/src/quantifiers.test.ts |
| E7 | T008 | packages/calculus/src/subrange.test.ts |
| E8 | T013 | packages/calculus/src/simplify.test.ts |
| E9 | T014 | packages/check/src/loops.test.ts |
| E10 | T018 | packages/check/src/workers.test.ts |
| E12 | T015 | packages/interpreter/src/strategies.test.ts |
| E13 | T023 | tools/check-replay.test.ts |
| E18 | T010 | packages/calculus/src/entry.test.ts |
| E19 | T010 | packages/calculus/src/entry.test.ts |
| E20 | T010 | packages/calculus/src/entry.test.ts |
| E21 | T014 | packages/check/src/loops.test.ts |
| E22 | T015 | packages/interpreter/src/constants.test.ts |
| E23 | T015 | packages/interpreter/src/constants.test.ts |

## Docs-audit queue

Rows of `.project/research/DOCS-AUDIT.md` (Remediation queue) accepted into this plan, for the coordinator's Planned column. Rows 1, 3, 5, 8, 9, 10 and 17 are accept-drift and get no task. Row 2 moved from T003 to T006, which creates `docs/adr/` with the first ADR, so AGENTS.md's line can describe the folder as it then is.

| Queue # | Ruling | Task |
|---------|--------|------|
| 2 | fix-doc | T006 |
| 4 | fix-code | T002 |
| 6 | fix-doc | T003 |
| 7 | fix-doc | T003 |
| 11 | fix-doc | T003 |
| 12 | fix-doc | T003 |
| 13 | fix-doc | T003 |
| 14 | fix-doc | T003 |
| 15 | fix-doc | T003 |
| 16 | fix-doc | T003 |

## Dependency notes

Landed before this plan runs (the roadmap's precondition of planning, not tasks here): `.commandcode/mods/oracle/` restored and joined to `tooling` (commit 50dad3b); the read-only `cmdc -p` panel wrapper `tools/cmdc-panel-child.ts` with its test (b44d7d8); the read-only OpenCode wrapper `tools/opencode-panel-child.ts` and the shared `tools/panel-file.ts` (4b6d388), through which the plan panel's family file `.project/review/PLAN-PANEL-deepseek.md` was produced and then parsed under `review_panel.py merge`; the vendored `@layzee/stryker-node-test-runner` tarball, `stryker.config.json` and the uncached `tooling:mutate` target (5e17c3a); the panel fallback chain (f224a22); and `.github/workflows/mutate.yml` (a2c4622).

Landed before Wave 1 dispatch, by Claude and outside the tasks: the reviewed change to `mutate.yml` that lists one shard per (project, file) from `nx show projects --with-target mutate` and each project's own `stryker.config.json`, through the tested `tools/mutate-shards.ts`, and runs `nx run "$PROJECT:mutate" "--mutate=$FILE"` (ca5ffac and 479f259; the workflow file also on `main` at e564abb, since GitHub dispatches only a workflow the default branch holds). The packages' `mutate` targets and configs (T004, T020, T021, T022) are planned to fit it. The landed workflow neither reaches the `browser` configuration of `calculus:mutate` nor installs Playwright's Chromium, so T004 adds both under the workflow review rule.

- T035 → T032: a landed-effect edge: T032's `/lars-verify` run needs the control skill to exist and to drive calculus's browser project; a reviewer sees `.claude/skills/control-calculus-browser` at T032's base and its proof run in T035's Log.
- T005 → T037: T037's Verify reads the `check:targets` and `check` scripts of T005's check scripts contract.
- T037 → T036: a landed-effect edge: T036 shares the `packages/calculus` folder with T002, whose stale Verify is retired only once T037, which supersedes T002, is `done`; a reviewer sees T037 landed at T036's base.
- T001 → T002: both edit the root package.json and package-lock.json (z3-solver, then the workspace, Vitest and Playwright pins).
- T002 → T003: docs-audit row 6's claim check runs `rg` over the `packages` folder T002 creates; before T002 lands, that command exits 2.
- T002 → T005: T005 reshapes the `check` script T002 extended with `test-browser`, edits project.json, eslint.config.ts, .gitignore, .prettierignore and AGENTS.md after T002, and its first pushed run reads `calculus:test-browser` and `packages/calculus/src/skip.test.ts`.
- T005 → T004: both edit package.json, package-lock.json, .gitignore and `docs/records/workflow-reviews.md`; ordering T005 first makes the check workflow's plain Vitest run the first Browser Mode run on the runner, ahead of StrykerJS's browser-config run.
- T002, T005 → T007: T007 adds `check` by T002's package recipe and extends T002's calculus core (shared files under `packages/calculus/src`); its CI record comes from a run of T005's `check.yml`, a landed effect a reviewer sees as the workflow file at T007's base.
- T007 → T008, T009: T008 extends the core in the same files; T009's `toSmtLib` consumes `Obligation` and the core expressions, and both T007 and T009 edit package-lock.json. T009 also reads T001's z3 record (through T007 → T002 → T001).
- T008 → T010, T011, T012: T010 builds statements over T008's expression forms in the same files; T011 emits those forms; T012 enumerates and samples with `evaluate` and decides quantified obligations.
- T009 → T011: same `smt` package files and the adapter T011's solver-backed cases call.
- T010 → T013, T014, T015: T013's simplifier laws are per statement kind (same files); T014 decides the loop obligations T010 generates and edits `check` files after T012; T015 runs T010's statement forms.
- T011, T014 → T016: T016 calls the complete emitter and edits `check` files after T014. T016 → T018: same `check` files. T015 → T017: same `interpreter` files.
- T004 → T019, T020, T021, T022: T019 edits T004's `packages/calculus/stryker.config.json` and appends to T004's `docs/records/mutation/calculus.md`; T020, T021 and T022 follow T004's mutation setup and record contract (the contract text is in each task) and their dispatched runs use the `@stryker-mutator/vitest-runner` pin T004 adds.
- T013 → T019, T018 → T020, T011 → T021, T017 → T022: each package's last code task precedes its last checkpoint (same package files).
- T019, T020, T021, T022 → T006: a landed-effect edge: the glossaries define the words the package docs introduce, so the docs must be in the tree; a reviewer sees each glossary term used in its package's README or docs.
- T005, T019, T020, T021, T022 → T023: T023 changes the job step of T005's `check.yml` and the workflow review record; its pushed run must cover each package's final targets, and T023 may edit the packages' Vitest configs to name Node.js-only files.
- T023 → T024: a landed-effect edge: `tooling`'s last-checkpoint mutation run must cover `tools/check-replay.ts`; a reviewer sees the file in the run's shard list in `docs/records/mutation/tooling.md`.
- T008, T010, T011, T012 → T040: T040 changes `calculus` behaviour T010 set (the `wp` join, the statement builders) and restates tests those changes break in the files of T008 (`constants.test.ts`, `division.test.ts`), T012 (`packages/check/src/domain-and-sampling.test.ts`) and T011 (`packages/smt/src/definedness.test.ts`). Its landing reruns T007's Verify (`calculus` and `check`), T009's and T011's (`smt`) and T012's, so the refusal of constants in assigned values and the `cand` join cannot land with any package red.
- T040 → T041: T041 consumes the definedness join of T040's interface contract (without the `cand` `wp`, a strict implication definedness refutes `pre => wp` at divisor 0), both edit `packages/smt/src/definedness.test.ts`, and SYNTHESIS Settled orders the `calculus` change before the `smt` one.
- Wave 12 before wave 5: T040 shares `packages/calculus/src` with T013 and `packages/check/src` with T014, and those wave 5 tasks must build on the repaired `calculus`. No dependency edge can say so across waves; the build's review gate does: after this recovery the active review folder is empty, so `ready` lists wave 4 among `unreviewed_waves` and the build reviews it before dispatching; the defects T040 and T041 repair are still in the code, so that review blocks, `ready` selects wave 12 as wave 4's repair wave, and waves 5 and later wait for a passing wave 4 review.
- T046 → T020: both declare `packages/check/project.json` and files under `packages/check/src` (T046: `run.ts` and `loops.test.ts`); T020 adds the `mutate` target to the project.json whose cached inputs T046 changes, and its last-checkpoint mutation run must cover the `run.ts` T046 may change.
- T047 has no edge: its files (the root `package.json`, `package-lock.json`, `nx.json`, `eslint.config.ts`) overlap no wave 7 task, and no wave 7 task consumes anything it defines. T019, T021 and T022 share no file with T046 or T047 either and keep their recovery-base task files, so all five start in wave 7's first layer; at T047's landing the build reruns the Verify of every earlier task declaring its files, which runs `typecheck`, `lint` and `test` for every package on the new dependencies.
- T024, T006 → T025: a landed-effect edge: the milestone reviews read the complete milestone diff, and T025's Verify reads every CI record, the last of which is filled after T024 lands; a reviewer sees it in T025's record naming the reviewed range.

Build repair of 2026-12-19 at recovery base b2027f5 (Lars, 2026-12-19: "1-3: OK"). T025 failed its Verify with 46 open non-cosmetic findings; the fix tasks T050 to T060 come before its rerun, and T025 moved from wave 8 to wave 20. `## How waves run` still lists the chain T023 → T024 → T025 from before the move; the wave sections and these notes hold the chains as they now are: wave 18 runs T050 → T051 → T052 with T053 → T051, and wave 19 runs T055 → T056 → T057 → T060 (T060 also after wave 8's T059 and T062, see the second repair below). T042 and T043 (wave 13, pending) share `packages/calculus/src` and `packages/smt/src` with T050 and T053, and the waves order them. T056's `## Pushed run after T056` block of `docs/records/check-replay.md` is a CI record that `## CI evidence`'s table does not list (a non-wave section this repair leaves as it is); T025's Verify reads it with the others.

- T049 → T050, T053, T054: each changes the package files T049 last changed (`packages/<name>/src`, README, docs) and must build on its landing.
- T050 → T051: both declare `packages/check/src`, the check README and docs; T050 may change check's reading of calculus's obligations, and T051 consumes the `Correctness` export of their shared interface contract.
- T053 → T051: T051's security test at the `check` seam needs `toSmtLib` to throw on a name holding `|`, per the interface contract both carry; a reviewer sees `packages/smt/src/names.test.ts` at T051's base.
- T051 → T052: same `check` files; T052 reshapes the results T051's tests read.
- T024 → T055: both edit `references/review-panel.md`. T055 → T056: both edit AGENTS.md. T056 → T057: both edit AGENTS.md and `docs/records/check-replay.md` (T057 also `references/review-panel.md` and the Command Code mod's `firewall.test.ts`, after T055).
- T057 → T060: besides the panel children, `public-paths.ts` and `mod-types-hash.ts`, both may edit the store-dependent tests T057 makes skip without the store (`tools/source-overlap.test.ts`, `tools/store-check.test.ts`, the oracle hooks' and mods' tests); T060's survivor tests build on them.
- T049 → T050, T052, T053, T054 (mutation records): each appends a block to the package mutation record T049 last changed. The four records' new blocks are CI records that `## CI evidence`'s table does not list; T025's Verify reads them, as it reads T057's `## Pushed run after T057` block.
- T023 → T056: T056 changes T023's `tools/check-replay.ts`, its test and `check.yml` step, and appends to T023's `docs/records/check-replay.md`.
- T055, T056, T057, T059, T062 → T060: T060 shares test files with each (the Command Code mod and the Claude Code mods' tests with T055 and T062, `tools/check-replay.test.ts` with T056 and T059, the panel children's, `public-paths`'s, `mod-types-hash`'s, `nx-inputs` and store-dependent tests with T057 and T062) and `docs/records/mutation/tooling.md` with T059 and T062; it pins the code those fixes leave, and its block names the files `stryker.config.json` selects after T055.

Second build repair of 2026-12-19 at recovery base 701db91 (Lars typed `/gsd-path-plan` on the orchestrator's recommendation). Wave 8's cycle 1 review blocked T023's acceptance 1, 4 and 5 and T024's acceptance 3 on records that still read `pending`; the fills sat with T025, T059 and T060 in later waves, which `ready` holds while wave 8 is blocked. The fills now run in wave 8, whose review restarts at cycle 1: its chain is T023 → T061 and T024 → T059 → T062.

- T023 → T061: T061 fills the `## Pushed run` block of T023's `docs/records/check-replay.md` and T023's entry in `docs/records/workflow-reviews.md`, both T023's files.
- T024 → T059: T059 fills T024's `## Last checkpoint after T024` block in `docs/records/mutation/tooling.md` and disposes of its survivors on the code as T024 left it.
- T059 → T062: both edit `docs/records/mutation/tooling.md`; T062 adds the other sixteen files' survivor lines to the block T059 filled.
- T059, T062 (wave 8) before T055, T056 and T057 (wave 19): those fixes change files T059 and T062 pin with tests; the waves order the overlap, and each fix task restates the pinning tests it changes on purpose (their Approach says so). T061 (wave 8) before T056 and T057, which append their own blocks and entry to the same two records.
- T035 → T058: T058 changes the control skill T035 created.
- T050 to T062 → T025: T025 writes the run lines of T056's and T060's record blocks and the T056 workflow review entry, and its closing review must read every fix landed; a reviewer sees the fix commits in T025's record.

Third build repair of 2026-12-20 at recovery base a284c64. Lars typed `/gsd-path-plan` on 2026-12-20 after the recommendation "add `supersedes: [T033]` to T056", and Lars, 2026-12-20: "1: OK" on adding one task before T025 for the interpreter mutation shard (run 50624361324 failed its initial test run on T054's 131072-run test, "Test timed out in 5000ms").

- T056 supersedes T033: both declare `.github/workflows/check.yml`, AGENTS.md and `docs/records/workflow-reviews.md`; T056 drops `--output-style=static` from `check.yml` on purpose (finding 28), which T033's Verify greps for, so T033's Verify is retired and T056's Verify carries the rest of it (the `tooling` share of `check:targets` under `-c ci`, the first-run record's run 46516031867 and T033's workflow review entry). It runs in T033's place at the landings of T057 and T025, which share T033's files.
- T054 → T068: both declare `packages/interpreter/src/limits.test.ts`; T068 gives T054's 131072-run test an explicit timeout.
- T068 (wave 19) before T025 (wave 20): a landed-effect order the waves keep without a T025 edge, since T025's task file stays as it is: the orchestrator dispatches `mutate.yml` for `packages/interpreter/src/index.ts` after T068 lands, and T025 fills `docs/records/mutation/interpreter.md` from that run; a reviewer sees T068's commit before the run's commit in that record.

Fourth build repair of 2026-12-20 at recovery base 7888700. Lars, 2026-12-20: "1: OK" on adding one more task before T025 that lowers StrykerJS's timeout in `packages/interpreter/stryker.config.json` (run 50638103783 scored the `interpreter` shard but its job was cancelled at `timeout-minutes: 15` after "Done in 14 minutes and 22 seconds").

- T022 → T069: T069 edits `packages/interpreter/stryker.config.json`, which T022 created, and reverses T022's "no `timeoutMS`" note on purpose; T022's Verify (`ls` of the config and records) still passes.
- T068 → T069: both declare `packages/interpreter/src/limits.test.ts`; T069 may make the large-search test cheaper under mutation only within T068's and T054's contracts.
- T069 (wave 19) before T025 (wave 20): a landed-effect order the waves keep without a T025 edge, as for T068: the orchestrator dispatches `mutate.yml` for `packages/interpreter/src/index.ts` after T069 lands, and T025 fills `docs/records/mutation/interpreter.md` from that run; a reviewer sees T069's commit before the run's commit in that record.

Fifth build repair of 2026-12-20 at recovery base 1c2a070. Lars, 2026-12-20: "1: OK" on a plan repair with fix tasks before T025 for the second attempt's 2 blockers, 8 majors and the minors that are correctness or security, the code-quality minors deferred to the next milestone with their price and owner, and T025 rerunning over only the fixes with its parked records re-applied; and "2: We have no `cmdc` credits right now.", so T075 proves findings 58 and 59 with the mod's fake host. Wave 20 now runs in layers: T070, T071, T074, T075, T076 and T077 first, T072 after T070 and T071, T073 after T072, and T025 last. No new task changes `.github/workflows/*`, so finding 82 is deferred with the rest. Each new task's files are disjoint from every other wave 20 task it does not depend on; T076 holds the four packages' `project.json` files, which no package task declares.

- T053 → T070: T070 changes the `smt` files T053 last changed (`packages/smt/src`, README, docs).
- T050 → T071: T071 changes the `calculus` code T050 added (`atExit`, `changedNames`, `frameNarrowing`) and its files.
- T052 → T072: T072 changes the `check` files T052 last changed (`results.ts`, the README and docs).
- T070 → T072: T072 passes the declared types to `toSmtLib` through the second argument of the interface contract both carry.
- T071 → T072: a landed-effect edge besides the data: check reads the obligations T071 changes, and T072 restates any check test that change breaks; a reviewer sees T071's commit at T072's base.
- T072 → T073: both declare `packages/check/src`, the check README and docs; T073 pins the code T072 leaves.
- T069 → T074: T074 changes `packages/interpreter/src`, which holds `limits.test.ts` that T068 and T069 last changed.
- T060 → T075: T075 changes the Command Code mod and the Claude Code guard and their tests, which T060 last pinned.
- T060 → T076: T076 changes `tools/check-replay.ts`, `mod-types-hash.ts`, `public-paths.ts` and the OpenCode child and their tests, which T060 (after T057) last pinned.
- T058 → T077: T077 changes the control skill T058 last changed and re-proves it.
- T070 to T077 → T025: T025's third attempt reviews the range these tasks land and records the mutation runs the orchestrator dispatches after them, for `calculus`, `check`, `smt`, `interpreter` and `tooling`; a reviewer sees the fix commits inside T025's reviewed range.

Sixth build repair of 2026-12-21 at recovery base ecc579d. Lars, 2026-12-21: "1-2: OK" on "(a) finish the review first, then repair once" (fix the blockers, the majors and the minors that are correctness or security; defer the code-quality minors with price and owner) and "Finding 96: fix it in this milestone"; Lars, 2026-12-20: "Command Code credits are now available", so finding 111 may be settled by one `cmdc` probe the orchestrator runs before T081 is dispatched and puts in T081's brief (no task's Verify spends credits). Wave 20 now runs T078, T080 and T081 first, T079 after T078 and T080, and T025 last. Each new task's files are disjoint from every wave 20 task it does not depend on; T078 and T079 share `packages/check/src` and are ordered. No new task changes `.github/workflows/*`. No new task supersedes a landed one: each landed Verify this repair's tasks rerun (`ls` of a test file, then the package's targets; T075's `rg` for removed names; T076's inputs check; T077's `fingerprint.ts check`, which T081 keeps passing by re-proving the skill; T024's `- cmdc shell probe: ` prefix, which T081 keeps) still passes once the changed tests are restated in their own files.

- T071, T073 → T078: T078 changes the `calculus` code T071 last changed (`localScope`, the facts rule, `changedNames`, the exit readings) in `packages/calculus/src`, and may restate `check` tests in `packages/check/src`, which T072 and T073 (after T072) last changed.
- T073 → T079: T079 changes `scopedTypes`, `decide.ts`, `solver.ts`, `options.ts` and the seam tests T072 and T073 last changed in `packages/check/src`.
- T078 → T079: both declare `packages/check/src`; T079's `check`-level test of finding 101 needs T078's fixed obligations, a landed effect a reviewer sees as T078's commit at T079's base.
- T080 → T079: T079's `check`-level tests of findings 103 and 113 consume `toSmtLib`'s refusals per the interface contract both carry.
- T070 → T080: T080 changes `sortsOf` and `symbol` in `packages/smt/src`, which T070 last changed.
- T075 → T081: T081 changes the Command Code guard, the shared `paths.ts`, the Claude Code guard and their tests, which T075 last changed.
- T076 → T081: T081 changes `tools/public-paths.ts`, its test and `tools/nx-inputs.test.ts`, which T076 last changed.
- T077 → T081: T081 changes the control skill's `control.mjs` and its test, which T077 last changed, and re-proves the skill.
- T024 → T081 (earlier wave): T081 edits T024's `docs/records/precondition-evidence.md`; T024's Verify reads the `- cmdc shell probe: ` line T081 rewrites.
- T078 to T081 → T025: T025's fourth attempt reviews the range these tasks land and records the mutation runs the orchestrator dispatches after them, for `calculus`, `check`, `smt`, `interpreter` and `tooling`; a reviewer sees the fix commits inside T025's reviewed range.
