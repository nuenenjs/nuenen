# Review — wave 1, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 15

Inspection mode: immutable patch. The brief supplies one sidecar at the recorded review base 29577551f4b1920615b6c9d2359566ef00fcc0a5 (branch `gsd-path-verify/wave-1-cycle-1`), and every landing commit of T001 to T005, T026 to T035 and the wave 9 repairs T036 and T037 is an ancestor of it (`git merge-base --is-ancestor`). Identity (a): the landing's parent equals the recorded `base` for T001, T002, T003, T026, T027, T029, T031, T032, T033, T035, T036 and T037. For T004 (parent de6fb14), T005 (238093f), T028 (28a6df8), T030 (d7e39ea) and T034 (767005d) the parent is a later orchestrator commit, and `git diff --stat <base> <landing>^ -- <declared files>` is empty for each, so the patch applied to `base` gives the landing's blobs for the declared files. Identity (b): every file judged below was compared with its landing blob, or its later changes were read; outside `.project/`, the commits after the previous review base 0f8ca24 change only `docs/records/z3-spike.md` (a new section appended in 9f9116f), `package.json` (`fast-check` added by T012), `package-lock.json`, `tracker/first-slice/spec.md` (the loop-obligation bullet near line 277, not a T003 row), `docs/records/boundary-refusal.md`, `docs/records/ci/walking-skeleton.md` and `packages/calculus/src` (T007, T008, T010 and their repairs). `.github/`, `.claude/`, `tools/`, AGENTS.md, `project.json`, `eslint.config.ts`, `stryker.config.json`, `docs/records/mutation/`, `docs/records/ci/first-run.md` and `docs/records/workflow-reviews.md` are unchanged since 0f8ca24. Scope: every landing changes only paths in its task's `files` plus its own task file, and each task-file hunk is the `status`, `agent` and `base` fields plus Log lines appended after `## Log` (hunk starts checked against each file's `## Log` line). Every landing has `larsbrinknielsen@gmail.com` as author and committer, and every commit in `0f8ca24..2957755` has the same pair. Verify evidence: each task's `orchestrator Verify` Log entry reads pass, exit 0, and the ledger holds `result: pass` for the twelve landings recorded under their own SHA (T004, T005, T028, T030 and T034 have the Log entry only). INTENT C7 changes SC4, which no wave 1 task owns (PLAN.md Intent coverage); the wave 1 calculus files the criteria below name (`skip.test.ts`, `chromium-only.test.ts`, the four builder tests in `builders.test.ts`, the Vitest and Stryker configs) are unchanged by the later tasks except the import list of `builders.test.ts`.

## T001 — Run the z3 spike from the repository's own install: pass

- ✅ T001/AC1 — `package.json` line 40 `"z3-solver": "5.4.1"` in devDependencies; `package-lock.json` `node_modules/z3-solver` version 5.4.1 with a `sha512-` integrity (read with node).
- ✅ T001/AC2 — `docs/records/z3-spike.md` lines 31-34 read `- unsat: yes`, `- sat with a model: yes (x = 7, y = 3)`, `- unknown with reason timeout: yes`, `- clean exit after killThreads: yes`; lines 7-8 give Node.js 26.13.1 and z3-solver 5.4.1, lines 10-14 the commands; no line reads `no`, so no fallback line is due. Orchestrator Verify at 25c0a47: pass, exit 0. The section appended later by 9f9116f ("Reuse after a watchdog stop") leaves these lines unchanged.
- ✅ T001/AC3 — `git ls-files .scratch` lists nothing at the review base; T001's landing changes no `.scratch/` path.
- ✅ T001/IF1 — the record carries the four contracted lines in the contracted shapes; no `no` value, so the fallback clause does not apply.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T002 — Set up the package workspace with the first calculus package: pass

- ✅ T002/AC1 — T002's Verify is superseded by T037 (wave 9), whose orchestrator Verify at d4810fc (ledger `result: pass`) ran `nx run-many -t typecheck lint test -p calculus` and matched `"test-browser"` in `nx show project calculus --json`; `packages/calculus/project.json` has `tags: ['pkg:calculus']` and targets `typecheck`, `test`, `test-browser` (plus T004's `mutate`), with `lint` inferred.
- ✅ T002/AC2 — `packages/calculus/src/skip.test.ts` asserts with `toStrictEqual` that `wp(skip(), equal(variable('x'), integer(0n)))` and the `wlp` call return the postcondition; unchanged since T002; run 46550325809 logs `✓ browser (chromium) src/skip.test.ts (2 tests)` (read with `gh run view --log`).
- ✅ T002/AC3 — `eslint.config.ts` line 80 turns on `@nx/enforce-module-boundaries` with 11 distinct `sourceTag` rows (counted with `rg -o | sort -u | wc -l`), `pkg:lint-calculus` and `pkg:notation` among them; root `project.json` `lint` is `eslint . --ignore-pattern "packages/"`.
- ✅ T002/AC4 — `package.json` `check:targets` lists `test-browser` and `check` runs `npm run check:targets && nx format:check --all`; `overlap` ends with `packages`; AGENTS.md lines 179-186 state the layout, the two test targets and "`test-browser` is a heavy run and runs in CI".
- ✅ T002/AC5 — `package.json` pins `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1, `playwright` 1.65.1, `@nx/eslint` and `@nx/eslint-plugin` 24.0.6, all exact; the package layout is as T002/IF1 below.
- ✅ T002/IF1 — `packages/calculus/package.json`: name `@nuenen/calculus`, version 0.0.0, `"type": "module"`, `"license": "MIT"`, `engines.node` `>=26.0.0`, the three keywords, `exports` `.` to `./src/index.ts`; README line 1 names Edsger W. Dijkstra; `tsconfig.json`, `vitest.config.ts`, `vitest.node.config.ts`, `vitest.browser.config.ts` present; sources and tests under `src`.
- ✅ T002/IF2 — `src/index.ts` exports `variable`, `integer`, `equal`, `skip`, `wlp` and `wp`, the subset T002 owns (`skip.test.ts` imports them); the rest of the core belongs to T007.

Warnings (non-blocking):
- AC1's "one tag" is read as one hand-written tag; Nx also derives `npm:` tags.

Contract violations (blocking):
- none

## T003 — Amend the docs-audit fix-doc rows in place: pass

- ✅ T003/AC1 — `references/oracle-firewall.md` lines 62-63: "Both sets started empty", `permittedPhrases` holds every admitted work's title and authors, `titledEntries` holds the EWD collection.
- ✅ T003/AC2 — ticket 01 lines 25-28 name EWD372 and record the four scanned manuscripts and three books as admitted, and `rg EWD371` finds nothing; ticket 12 lines 18-22 cite the re-check of the ten named rules dated 2026-11-30 against ESLint 10.13.0 and typescript-eslint 8.73.0; `tracker/composition/map.md` line 96 carries "(renamed `nuenen` by ticket 27)".
- ✅ T003/AC3 — tickets 16, 20 and 25 name `@nuenen/lang-typescript`, `@nuenen/cli`, `nuenen` and `nuenenRuntimeChecks` in place, each with an `## Errata` section (lines 66, 70, 54) between `## Decision brief` and `## Question`.
- ✅ T003/AC4 — orchestrator Verify at 4bb910a: pass, exit 0; Log records row 6's command exiting 0 and `[OK] no run of 8+ words shared with the store`, exit 0, for all seven amended files; `git diff 4bb910a HEAD` on the eight declared files is empty.

Warnings (non-blocking):
- AC2 says the map line "ends with" the rename; the line continues with ". Confirmed by Lars." Passed on the reading that the parenthesis closes the ticket 16 claim; the wording needs tightening.

Contract violations (blocking):
- none

## T004 — Set up StrykerJS on both calculus Vitest configs for the mutation workflow: pass

- ✅ T004/AC1 — `packages/calculus/project.json` `mutate`: `cache: false`, `options.config` `stryker.config.json`, `configurations.browser.config` `stryker.browser.config.json` (T028's single-command form); `stryker.config.json` runs `vitest.node.config.ts`, the browser config `vitest.browser.config.ts`; root `package.json` line 27 `"@stryker-mutator/vitest-runner": "10.1.1"`. Orchestrator Verify (T004 Log): pass, exit 0.
- ✅ T004/AC2 — `.github/workflows/mutate.yml` has the `configuration` choice input (`node`, `browser`), appends `:browser` to the target, installs Chromium with `--only-shell` when browser, `timeout-minutes: 15` on the shard job and 10 on the listing job; run 47442857239 (`gh run view`: workflow_dispatch, checkout of f16ce42, `CONFIGURATION: browser`, conclusion success) ran the browser configuration; `docs/records/workflow-reviews.md` holds `### .github/workflows/mutate.yml — T004` with both verdicts filled.
- T004/AC3 — disposition: Lars, 2026-12-01 (C6): the quoted Chromium launch line is replaced by a test that passes only in Chromium, carried by T032 and repaired by T036; judged under T032/AC4 below.
- ✅ T004/IF1 — both configs: default mutators, no checker, `tempDirName` `../../reports/mutation/calculus`; `mutate` globs `src/**/*.ts`, `!src/**/*.test.ts` in `stryker.config.json` only (T028); `--mutate ../../{args.mutate}` in the target; StrykerJS appears only in `mutate.yml`.
- ✅ T004/IF2 — every block of `docs/records/mutation/calculus.md` carries `- run:`, `- commit:`, `- result: success` and `- longest job:`; `rg pending` finds nothing in the record.
- T004/IF3 — disposition: Lars, 2026-12-01 (C6): the `- browser launch:` line of the mutation record contract is replaced by the `- chromium-only test:` line of T032's contract.
- ✅ T004/IF4 — the T004 entry in `docs/records/workflow-reviews.md` (lines 20-30) carries both filled verdicts, no `pending`.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T005 — Add the ci configuration, the mod-types snapshot and the GitHub Actions check workflow: pass

- ✅ T005/AC1 — orchestrator Verify (T005 Log): pass, exit 0, running `npm run check:targets -- -c ci --projects=tooling`; root `project.json` `test` and `overlap` carry `ci` configurations that echo the name and reason; `test-mods` has none; `check` and `check:ci` both call `npm run check:targets`.
- ✅ T005/AC2 — `.github/workflows/check.yml`: `on: push`, `concurrency` per ref with `cancel-in-progress: true`, `permissions: contents: read`, no secret, `runs-on: ubuntu-latest` on every job, one matrix job per `nx show projects` entry plus `Check formatting`, `timeout-minutes` 10, 15 and 10, CLI version read from the snapshot and installed, the `Require the pinned claude CLI` step failing on a mismatch, Chromium installed when the project is not `tooling`, the step `npm run check:targets -- -c ci "--projects=$PROJECT" --output-style=static`, and no upload, cache or copy step.
- ✅ T005/AC3 — `.claude/mods/types-snapshot/` committed and unchanged since 447dfbe; `typecheck` passed in the orchestrator's sidecar Verify (no engine-written types); `tools/mod-types-hash.test.ts` holds the differing-file failure test; Log records the N6 read of the snapshot.
- ✅ T005/AC4 — AGENTS.md lines 207-219: the check scripts, the `ci` configuration with both left-out targets and their reason, the per-project jobs; lines 271-274: the snapshot's first line is the one place of the CLI version, moved in one commit of its own.
- ✅ T005/AC5 — `### .github/workflows/check.yml — T005` in `docs/records/workflow-reviews.md` with both verdicts filled.
- ✅ T005/AC6 — `docs/records/ci/first-run.md`: `- claude --version:`, `- chromium install:` and `- cli install seconds: 6` from green run 46516031867 (`gh run view`: all four jobs success), and, in the block T033 adds for run 46550325809, `- left out:` with both lines, `- test-mods:` with four `exit 0` lines and `- browser launch: "✓  browser (chromium)  src/skip.test.ts (2 tests) 4ms"`, all present in that run's log.
- ✅ T005/IF1 — `check:targets` is `nx run-many -t typecheck lint test test-browser test-mods overlap public-paths`, the one list, with extra arguments passed through; `tooling:test` and `tooling:overlap` echo under `-c ci`; `check.yml` runs one job per project and the format job, each at most 15 minutes.
- ✅ T005/IF2 — both first-run blocks carry run address, full SHA, `- result: success` and the longest job.
- ✅ T005/IF3 — every `check.yml` and `mutate.yml` entry in the review record has both verdicts filled.

Warnings (non-blocking):
- IF1 quotes the target list without `public-paths`, which commit 656e2a9 appended outside this wave (AGENTS.md: Lars, 2026-12-01, "Windows-username paths leaked: This must be resolved and prevented in the future."). Passed on the reading that the contract fixes the one list and its required targets; the contract text needs updating.

Contract violations (blocking):
- none

## T026 — Fix the round 1 review findings on T005's mod-types check and check workflow: pass

- ✅ T026/AC1 — orchestrator Verify at 4e6f097 (ledger pass) ran `node --test tools/mod-types-hash.test.ts` and `check:targets -c ci --projects=tooling` (which runs `tooling:typecheck`), exit 0; Log records the in-checkout skip of the 2.1.322 folder against the 2.1.327 snapshot; the tool is unchanged since T027's landing.
- ✅ T026/AC2 — `tools/mod-types-hash.test.ts` holds the temp-dir cases (differs, is missing, other version skipped, extra engine files ignored, malformed snapshot version, printed version); passed in the same Verify.
- ✅ T026/AC3 — root `project.json` `typecheck` starts `node tools/mod-types-hash.ts && node ...` with a space, and its inputs hold no `node tools/mod-types-hash.ts` runtime input.
- ✅ T026/AC4 — `check.yml` has no `CLAUDE_VERSION` literal, reads the version with `node tools/mod-types-hash.ts --version`, sets `defaults: run: shell: bash`, fails the list step with `jq -c -e 'select(length > 0)'`, sets `DISABLE_AUTOUPDATER: 1` on the check job, installs Chromium with `--only-shell`, and holds no timing lines.
- ✅ T026/AC5 — AGENTS.md lines 257-260 quote Lars's three review-tool rulings, lines 267-274 the mod-types and CLI-version behaviour; overlap clean recorded in Log.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T027 — Fix the round 2 review findings on T026's mod-types check: pass

- ✅ T027/AC1 — orchestrator Verify at d37c033 (ledger pass) ran the tool's tests, exit 0; the test file covers an engine folder with no version line and an unknown argument and matches the printed version against a pattern; `tools/mod-types-hash.ts` and its test are unchanged since d37c033.
- ✅ T027/AC2 — AGENTS.md's mod-types bullet (lines 267-274) keeps where the version lives, that the workflow installs it and how to refresh the snapshot; `check.yml` holds no comment repeating it; overlap clean recorded in Log.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T028 — Fix the review findings on T004's StrykerJS sandbox, mutate target and mutation workflow: pass

- ✅ T028/AC1 — both calculus Stryker configs set `tempDirName` `../../reports/mutation/calculus`; `stryker.browser.config.json` has no `mutate` key; the record's "Known locally" states the four-folder sandbox depth; Log cites StrykerJS's tsconfig rewrite.
- ✅ T028/AC2 — `project.json` `mutate` runs `stryker.js run {args.config} --mutate ../../{args.mutate}` with one `config` option per configuration; run 47442857239 logs the browser interpolation.
- ✅ T028/AC3 — `mutate.yml` installs Chromium with `--only-shell`, names the artifact `mutation-` plus the configuration through `jq --arg`, fails the listing job with `configuration browser needs files` when `files` is empty, keeps SHA-pinned actions, inputs passed only through `env`, `contents: read` and no concurrency group. Orchestrator Verify (T028 Log): pass, exit 0.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T029 — Make the oracle-guard mod test's transcript fixtures absolute on every platform: pass

- ✅ T029/AC1 — orchestrator Verify at 73987c6 (ledger pass) ran `check:targets -c ci --projects=tooling`, whose `test-mods` runs `claude plugin test .claude/mods/oracle-guard`; `register.test.ts` unchanged since 73987c6; Log records the Linux check.
- ✅ T029/AC2 — `docs/records/ci/first-run.md` records green run 46516031867 at 889a767, whose counterpart 731e23d contains T029's landing (`git merge-base --is-ancestor 73987c6 731e23d`); `Check tooling` concluded success (`gh run view --json jobs`).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T030 — Move this checkout's stale Nx native-cache entry aside after every install on Windows: pass

- ✅ T030/AC1 — `package.json` line 11 `"postinstall": "node tools/nx-native-cache.ts"`; the script and its tests are unchanged since b0b9574; the orchestrator Verify (T030 Log) ran `npm ci` three times and the test, pass, exit 0.
- ✅ T030/AC2 — `tools/nx-native-cache.test.ts` passed in the same Verify; Log records the entry-name and folder checks against Nx.
- ✅ T030/AC3 — orchestrator Verify: `npm ci`, the test, `nx show projects`, `npm ci`, no "Failed to copy native module" line, `npm ci`, exit 0.
- ✅ T030/AC4 — AGENTS.md line 188 onward states the postinstall and its reason.

Warnings (non-blocking):
- AC3's Verify does not keep a daemon started before the second install alive by itself; the Log's manual run covers the live-daemon case.

Contract violations (blocking):
- none

## T031 — Record the first calculus mutation runs and the rewritten lineage in the CI records: pass

- ✅ T031/AC1 — T031's Verify is superseded by T036 (wave 9, T036/AC5); against the tree: `rg pending docs/records/mutation/calculus.md` finds nothing, and the record keeps run 46517044842's score 14.29, counts `2, 12, 0, 0`, twelve survivors, one shard and longest job 0.4 minutes, and run 46517052032's result and launch finding (lines 84-88).
- ✅ T031/AC2 — `docs/records/ci/first-run.md` line 23 names 731e23d for 889a767 and b382d50 for 2fdb98a.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T032 — Add calculus's Chromium-only test, kill the first run's survivors and repair the mutation record: pass

- ✅ T032/AC1 — `chromium-only.test.ts` expects `Chromium` among `navigator.userAgentData.brands`; `vitest.node.config.ts` line 7 excludes it; orchestrator Verify at c6a5b08 (ledger pass) ran calculus `typecheck lint test`; Log records the Node.js run failing with `expected [] to include 'Chromium'`.
- ✅ T032/AC2 — `builders.test.ts` asserts `toStrictEqual` values and `Object.isFrozen` for `variable`, `integer`, `equal` and `skip` (lines 23-60 at the review base, only the import list changed later); Log names the targeting test for each of the 12 survivors; run 47442857239's report shows each `builds ...` test killing three mutants, 14 of 14 killed.
- ✅ T032/AC3 — record lines 28-88: both run addresses, 889a767710b3ff8b13545b343e228e3d301a2e09 with counterpart 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, `- longest job: Mutate calculus packages/calculus/src/index.ts, 0.4 minutes` and `1.1 minutes`, both dispatch commands, twelve `  - survivor:` lines; lines 5-10 state C6's rule and that run 46517052032 does not count, line 87 repeats it in the browser block.
- ✅ T032/AC4 — with T036's repair (wave 9, f16ce42): block "Browser Mode config, rerun after T036" (lines 127-148) reads `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`; run 47442857239 (checkout of f16ce42, conclusion success) logs "Initial test run succeeded. Ran 11 tests" and lists `chromium-only.test.ts` under "All tests" with `covered 0`; StrykerJS stops on a failed initial run, so the run ran Vitest in Chromium. The Node.js rerun block "Node.js config, rerun after T032" and T036's browser block have `- survivors: none` (`14, 0, 0, 0`), as T036/AC4 defines "both reruns".
- ✅ T032/AC5 — Log line 174 onward: `/lars-verify` verdict `verified`, verdict file `tmp/control-calculus-browser/verify/run-test-file/20261201T075243Z-chromium-only/verdict.json`.
- ✅ T032/IF1 — every block carries run address, full SHA, `- result: success` and `- longest job:` in minutes.
- ✅ T032/IF2 — T036's block gives date 2026-12-04, the dispatch command with `-f ref=f16ce42840d1a73eeb1ac92d425fd6ac58bb771e -f configuration=browser`, config file and Nx configuration, StrykerJS and runner 10.1.1, one shard, score 100.00 with `14, 0, 0, 0` (the run's table: 14 killed, 0 timeout, 0 survived, 0 no cov), survivors none, and the concluded `- chromium-only test:` line; `vitest.browser.config.ts` includes `src/**/*.test.ts`.

Warnings (non-blocking):
- Block "Browser Mode config, rerun after T032" keeps `- chromium-only test: not in the initial test run ...` with `- counts for SC10: no`, a true record of run 46603004893; the contract gives no shape for a non-counting browser run and needs tightening.
- The `- commit:` lines of the post-rewrite blocks name the current-lineage counterpart of the commit the run checked out: runs 46603000480 and 46603004893 checked out 62a8e18 (record: 0ed6742), and runs 46550325809 and 46550355145 checked out cfda2b0 (records: d4598d9). `git diff --stat` on `packages`, `.github`, `package.json`, `package-lock.json`, `stryker.config.json`, `tools`, `project.json`, `.claude/mods` and AGENTS.md between each pair is empty (measured); the pairs differ only in redacted records. Unlike the first blocks, these lines carry no counterpart note.

Contract violations (blocking):
- none

## T033 — Make the check workflow print each task's output and repair the first-run record: pass

- ✅ T033/AC1 — `check.yml`'s Nx step runs `npm run check:targets -- -c ci "--projects=$PROJECT" --output-style=static`, every other property as T005/AC2 above; `### .github/workflows/check.yml — T033` has both verdicts filled.
- ✅ T033/AC2 — orchestrator Verify at 767005d (ledger pass) matched `tooling:overlap left out under the ci configuration` and `claude plugin test .claude/mods/oracle-guard: exit 0`; `test-mods` has no `configurations`.
- ✅ T033/AC3 — first block names `https://github.com/nuenenjs/nuenen/actions/runs/46516031867`, the full SHA with its counterpart, `- result: success`, longest job 0.7; `rg 46505836884` finds nothing in the record.
- ✅ T033/AC4 — block "First push with each task's output printed" (run 46550325809, conclusion success, all four jobs success): one `- left out:` line quoting both lines, four `  - "claude plugin ...: exit 0"` items and `- browser launch: "✓  browser (chromium)  src/skip.test.ts (2 tests) 4ms"`, each present in the run's log.
- ✅ T033/AC5 — AGENTS.md line 215 names `npm run check:targets -- -c ci --projects=<project> --output-style=static`.
- ✅ T033/IF1 — every `nx run-many` the project job's Nx step runs carries `--output-style=static`.
- ✅ T033/IF2 — the new block carries run address, full SHA, `- result: success` and `- longest job: 0.6 minutes`.
- ✅ T033/IF3 — the T033 entry holds both verdicts and no `pending`.

Warnings (non-blocking):
- The first block's `- longest job: 0.7` has no unit word.
- The second block's `- commit: d4598d9...` is the redaction-rewrite counterpart of cfda2b0, the commit run 46550325809 checked out (see T032's warning).

Contract violations (blocking):
- none

## T034 — Stop StrykerJS from rewriting tooling's TypeScript files in its sandbox: pass

- ✅ T034/AC1 — the landing adds only `"disableTypeChecks": false` to the root `stryker.config.json` (`git show 3b2b081 -- stryker.config.json`), unchanged since; orchestrator Verify parsed it as JSON (T034 Log: pass, exit 0).
- ✅ T034/AC2 — `docs/records/mutation/tooling.md` line 5 `## tools/mod-types-hash.ts after T034`, landed with `pending` fields and `- initial test run: pending`.
- ✅ T034/AC3 — the block, filled from run 46550355145, reads `- result: success` and `- initial test run: passed (the log reads "Initial test run succeeded. Ran 339 tests in 1 second")` and lists its survivors with dispositions deferred to T024.
- ✅ T034/IF1 — the block carries run address, full SHA, `- result: success` and the longest job.
- ✅ T034/IF2 — the block gives date, dispatch command, config, versions, shard count, score with counts and each survivor's disposition.

Warnings (non-blocking):
- The block's `- commit: d4598d9...` is the redaction-rewrite counterpart of cfda2b0, the commit run 46550355145 checked out; the tooling config and tool are identical between the two (measured).

Contract violations (blocking):
- none

## T035 — Create the calculus Browser Mode control skill with /lars-create-verification: pass

- ✅ T035/AC1 — orchestrator Verify at 251a816 (ledger pass) ran `check-skill.ts .claude/skills/control-calculus-browser`, exit 0; the skill folder and `.nxignore` are unchanged since the landing.
- ✅ T035/AC2 — Log records the three probes (browser server port from the command line, CDP attach, watch mode); `features/README.md` lists the uncovered capability as manual only.
- ✅ T035/AC3 — `features/run-test-file.md` (one test file of the browser project, its result and console) and `features/runner-page.md`.
- ✅ T035/AC4 — Log records the step 5 run with each command's exit code, the evidence paths, `check-teardown.ts` and the refusal proof, exit 0.
- ✅ T035/AC5 — AGENTS.md lines 249-251, after the heavy-runs bullet: one test file of one package's browser project per run for the control skill and `lars-verify`, `test-browser` and mutation runs stay in CI, `Lars, 2026-12-01: "1-2: OK"`.

Warnings (non-blocking):
- The AGENTS.md line was added by the orchestrator after a classifier refusal, quoting the same approval as the plan ruling; Lars should confirm that edit.

Contract violations (blocking):
- none

## Intent coverage

### SC1 — The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.: pass
- ✅ `docs/records/z3-spike.md` lines 31-34 record all four outcomes `yes` from the root install of z3-solver 5.4.1 (T001/AC2, orchestrator Verify at 25c0a47). E1 is T009's held-out edge, outside this wave; N7 dismissed.

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share (T002/AC1, carried by T037's Verify at d4810fc, ledger pass): `calculus` passes `typecheck`, `lint` and `test`, and `nx show project calculus` lists `test-browser`; `eslint.config.ts` holds the eleven-row boundary table. `check`, `smt`, `interpreter` and the throwaway-file refusal belong to T007, T009 and T015 (PLAN.md Intent coverage). E3 and N8 dismissed.

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: pass
- ✅ Browser-config clause (T032/AC4 with T036's repair, f16ce42): run 47442857239 logs "Initial test run succeeded. Ran 11 tests", one more than the Node.js config's 10, with `chromium-only.test.ts` in the initial run; that test failed under Node.js (T032 Log) and passed in Chromium under `/lars-verify`, so the initial run passes only in Chromium (C6). The last-checkpoint runs of the four packages and `tooling` belong to T019 to T022 and T024 (PLAN.md Intent coverage); T034's `tooling` run is a pre-checkpoint run. E14 and N13 dismissed.

### SC11 — The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.: pass
- ✅ This wave's share (T003/AC3, AC4): rows 7, 11 to 16 amended, Errata lines in tickets 16, 20 and 25, overlap clean on all seven amended files (T003 Log); row 2 belongs to T006 and the package docs to T019 to T022. N5 held for these files; E15 dismissed.

### SC12 — At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a pushed commit completes green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each store-dependent target and how it was handled.: pass
- ✅ This wave's share (T005/AC2, T033/AC4): push run 46550325809 on `ubuntu-latest` (image ubuntu-26.04) concluded success with all four jobs green; its log shows `Successfully ran targets typecheck, lint, test, test-browser for project calculus`, `skip.test.ts` passing in `browser (chromium)`, and `tooling:test` and `tooling:overlap` left out with their reason. E16: per-ref `concurrency` with `cancel-in-progress: true`. N1: no upload, cache or copy step, and the left-out targets only echo. The run with all four packages belongs to T023 and T025.

## Fixed since last cycle

- Not applicable: cycle 1 after the build recovery at 8b2e8e8. The repairs of the set-aside reviews are judged above where their landings are the evidence: T036 (f16ce42) under T031/AC1, T032/AC4, T032/IF2 and SC10; T037 (d4810fc) under T002/AC1 and SC3.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none in this cycle; SC10's browser-config clause, which failed twice under the earlier INTENT, passes through run 47442857239.
- warnings worth a human eye: the post-rewrite `- commit:` lines in `docs/records/mutation/calculus.md`, `docs/records/mutation/tooling.md` and `docs/records/ci/first-run.md` name the redaction-rewrite counterparts (0ed6742, d4598d9) of the commits the runs checked out (62a8e18, cfda2b0) without a counterpart note, product files identical; T035's AGENTS.md line (Lars to confirm); the check-scripts contract in T005/IF1 and T037/IF1 omits `public-paths`; T036/AC1 copies SC10 whole, including later waves' scope; the non-counting T032 browser block has no contract shape.
