# Review — wave 1, cycle 1

Wave verdict: blocked
Cycle: 1
Depth: full
Tasks reviewed: 15

Inspection mode: immutable patch. The brief supplies one sidecar at the review base ee6d94fee635a790b1e3a179ca152e94290189f1, and every landing commit is an ancestor of it. Identity per task: for T001, T002, T003, T026, T027, T029, T031, T032, T033 and T035 the landing's parent equals the recorded `base`; for T004, T005, T028, T030 and T034 (landed on a later parent) `git diff <base> <landing^>` is empty on the declared files and `git diff <base> <landing>` equals `git diff <landing^> <landing>` on them, so the patch's result at `base` equals the landing blobs. Every landing changed only its declared `files` plus its own task file, and each task-file change is the orchestrator fields (`status`, `agent`, `base`) plus appended Log entries. CI records were read at the review base under `docs/records/`. Both mutation reruns ran at 0ed6742, whose `packages`, `.github`, `stryker.config.json`, `package.json` and `package-lock.json` equal T032's landing c6a5b08; the tooling run and the static-output check run ran at d4598d9, which equals T034's and T033's landings on their product files (`git diff --stat` empty).

## T001 — Run the z3 spike from the repository's own install: pass

- ✅ T001/AC1 — `25c0a47:package.json:29` `"z3-solver": "5.4.1"` in devDependencies; `package-lock.json:8151-8154` records `node_modules/z3-solver` 5.4.1 with a `sha512-` integrity; orchestrator Verify printed `-- z3-solver@5.4.1` from `npm ls`.
- ✅ T001/AC2 — `docs/records/z3-spike.md` holds `- unsat: yes`, `- sat with a model: yes (x = 7, y = 3)`, `- unknown with reason timeout: yes`, `- clean exit after killThreads: yes` (Verify output lines 31-34), Node.js 26.13.1 and z3-solver 5.4.1 under Versions, and the install and probe commands under Commands; no line reads `no`, so no fallback line is required.
- ✅ T001/AC3 — `git ls-tree -r --name-only 25c0a47` and `HEAD` list no `.scratch/` path.
- ✅ T001/IF1 — the record has the four one-line outcomes in the contract's exact shapes; no `no`, so the fallback clause does not apply.

Warnings (non-blocking):
- The task Log's orchestrator Verify output quotes a local user path (the sidecar path under the user's home folder) in a committed file; see the summary.

Contract violations (blocking):
- none

## T002 — Set up the package workspace with the first calculus package: pass

- ✅ T002/AC1 — orchestrator Verify ran `nx run-many -t typecheck lint test -p calculus` (3 tasks succeeded) and `nx show project calculus --json | rg -q '"test-browser"'`, exit 0; `dbbc987:packages/calculus/project.json` has `"tags": ["pkg:calculus"]` and targets `typecheck`, `test`, `test-browser`, with `lint` inferred (the run-many ran it).
- ✅ T002/AC2 — `packages/calculus/src/skip.test.ts` asserts `wp(skip(), equal(variable('x'), integer(0n)))` and the `wlp` call return the postcondition (`toStrictEqual`); `calculus:test` passed in Verify; the file is in the browser config's `src/**/*.test.ts`, and run 46550325809 recorded `✓  browser (chromium)  src/skip.test.ts (2 tests)` (`docs/records/ci/first-run.md`).
- ✅ T002/AC3 — `dbbc987:eslint.config.ts` adds a `packages/*/**/*.ts` block with `@nx/enforce-module-boundaries` and eleven `sourceTag` rows matching the Approach's table (`lint-calculus` on `lang-typescript` and `notation`); root `project.json` `lint` is `eslint . --ignore-pattern "packages/"`.
- ✅ T002/AC4 — `package.json` `check` held `test-browser` at landing (now `check:targets`), `project.json` `overlap` ends with `packages`, and the AGENTS.md diff adds the layout bullet, the two test targets and "`test-browser` is a heavy run and runs in CI".
- ✅ T002/AC5 — root `package.json` pins `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1, `playwright` 1.65.1 exactly; no `@nx/` plugin added by this task; `packages/calculus` matches the layout contract (below).
- ✅ T002/IF1 — `packages/calculus/package.json` has name `@nuenen/calculus`, version 0.0.0, `"type": "module"`, `"license": "MIT"`, `engines.node` `>=26.0.0`, the three keywords and `exports` `.` to `./src/index.ts`; project.json, tsconfig.json, `vitest.config.ts` (both projects), `vitest.node.config.ts`, `vitest.browser.config.ts` exist; README first line names Edsger W. Dijkstra; sources and tests under `src/`.
- ✅ T002/IF2 — `src/index.ts` exports `variable`, `integer`, `equal`, `skip`, `wp` and `wlp` returning frozen values (T002's share; the rest is T007's).

Warnings (non-blocking):
- AC1 "the project carries the one tag `pkg:calculus`": project.json has one tag, but `nx show project calculus` also lists four `npm:` tags Nx derives from package.json (task Log). Passed on the project.json reading; the criterion needs tightening.

Contract violations (blocking):
- none

## T003 — Amend the docs-audit fix-doc rows in place: pass

- ✅ T003/AC1 — `4bb910a` diff of `references/oracle-firewall.md`: "Both sets started empty. `permittedPhrases` now holds 70 phrases, among them every admitted work's title and its authors' names, and `titledEntries` holds the EWD collection".
- ✅ T003/AC2 — ticket 01 names EWD372 and records the four scanned manuscripts and three books as admitted (line 26); ticket 12 cites the re-check dated 2026-11-30 against ESLint 10.13.0 and typescript-eslint 8.73.0 naming the ten rules; map line reads "the `dijkstra` command (renamed `nuenen` by ticket 27). Confirmed by Lars."
- ✅ T003/AC3 — tickets 16, 20 and 25 name `@nuenen/lang-typescript`, `@nuenen/cli`, `nuenen` and `nuenenRuntimeChecks` in place; each has `## Errata` between `## Decision brief` and `## Question` (lines 66, 70, 54) with a new line for the rename.
- ✅ T003/AC4 — orchestrator Verify exit 0 (row 6 command `rg -q -i -w -e 'calculus' packages AGENTS.md references` passes, every claim check passes); Log records row 6 exit 0 and `[OK] no run of 8+ words shared with the store` for all seven files, run with the primary checkout's tool.

Warnings (non-blocking):
- AC2 says the map line "ends with" the parenthesis; it is followed by "Confirmed by Lars.", matching the Approach's placement. Passed on that reading; needs tightening.

Contract violations (blocking):
- none

## T004 — Set up StrykerJS on both calculus Vitest configs for the mutation workflow: pass

- ✅ T004/AC1 — `0f798cc:packages/calculus/project.json` adds an uncached `mutate` target on `stryker.config.json` (Node.js config) with a `browser` configuration on `stryker.browser.config.json`; T028 (`d0af4fd`) folds both into one command with `{args.config}`; root `package.json` pins `@stryker-mutator/vitest-runner` 10.1.1.
- ✅ T004/AC2 — `mutate.yml` gains a `configuration` choice input reaching the shell through `env`, appends `:browser`, installs Chromium only for `browser` (T028: `--only-shell`); shard job `timeout-minutes: 15`, listing job 10; both configurations dispatched successfully (runs 46517044842, 46517052032, 46603000480, 46603004893 in `docs/records/mutation/calculus.md`); the `### .github/workflows/mutate.yml — T004` review entry is filled with both verdicts (`docs/records/workflow-reviews.md`), committed in b382d50 before the first push.
- T004/AC3 — disposition: Lars, 2026-12-01 (C6): C6 replaces the quoted Chromium launch line this criterion asks for with a test that passes only in Chromium, carried by T032 (judged there under T032/AC4); both dispatched runs are recorded per the remaining contract fields (run addresses, full SHA, score, counts, survivors with dispositions, after T031 and T032).
- ✅ T004/IF1 — after T028 the configs set `tempDirName` `../../reports/mutation/calculus` (reports and sandbox under the git-ignored `reports/`), default mutators, no checker; `mutate` globs `src/**/*.ts`, `!src/**/*.test.ts` live in `stryker.config.json`, and every run passes `--mutate ../../{args.mutate}`, so the browser configuration mutates the same file selection; the Node.js run at 0ed6742 scored 14 of 14 on `packages/calculus/src/index.ts`.
- ✅ T004/IF2 — the calculus record blocks carry `- run:` addresses, full `- commit:` SHAs, `- result: success` and `- longest job:` in minutes.
- T004/IF3 — disposition: Lars, 2026-12-01 (C6): C6 replaces the `- browser launch:` line of the mutation record contract with the `- chromium-only test:` line now in T032's contract.
- ✅ T004/IF4 — `docs/records/workflow-reviews.md` holds `### .github/workflows/mutate.yml — T004` with filled code and security verdicts and no open non-cosmetic finding.

Warnings (non-blocking):
- At T004's own landing the sandbox depth broke every StrykerJS transform (review blocker fixed by T028 before any push); judged on the repaired wave product.

Contract violations (blocking):
- none

## T005 — Add the ci configuration, the mod-types snapshot and the GitHub Actions check workflow: pass

- ✅ T005/AC1 — orchestrator Verify ran `npm run check:targets -- -c ci --projects=tooling`, exit 0 (5 tasks succeeded); Log quotes both left-out lines and the four `claude plugin` commands; `check` and `check:ci` both call `npm run check:targets` (`package.json` scripts at review base).
- ✅ T005/AC2 — `.github/workflows/check.yml` at review base: `on: push`, `ubuntu-latest`, one matrix job per project from `nx show projects --json` plus `format`, `timeout-minutes` 10/15/10, `concurrency` per ref with `cancel-in-progress: true`, `permissions: contents: read`, no secret, CLI installed at the snapshot's version and a step failing unless `claude --version` prints it, Chromium only for non-`tooling` jobs, step `npm run check:targets -- -c ci "--projects=$PROJECT"`, no upload or copy step.
- ✅ T005/AC3 — `.claude/mods/types-snapshot/` committed; `typecheck` passed in the orchestrator's sidecar Verify (a checkout with no engine-written types); `tools/mod-types-hash.test.ts` has "a mod whose engine-written types differ from the snapshot fails the check, naming the file"; Log records the N6 read (only `team@example.com`, no private tool name).
- ✅ T005/AC4 — AGENTS.md Nx section lines 207-218 and 248-255: the check scripts, the `ci` configuration with both left-out targets and the store reason, the per-project jobs, and the snapshot and CLI version moving in one commit of their own.
- ✅ T005/AC5 — `### .github/workflows/check.yml — T005` filled with both verdicts in b382d50, before the first push.
- ✅ T005/AC6 — `docs/records/ci/first-run.md`: `- claude --version: `2.1.327 (Claude Code)``, `- chromium install:` with the command, `- cli install seconds: 6` (green run 46516031867), and, from the static-output run 46550325809 that T033's repair adds, `- left out:` with both lines quoted, `- test-mods:` with four `exit 0` lines, and `- browser launch: "✓  browser (chromium)  src/skip.test.ts (2 tests) 4ms"`.
- ✅ T005/IF1 — `check:targets` is `nx run-many -t typecheck lint test test-browser test-mods overlap`; `check` and `check:ci` as contracted; `tooling:test` and `tooling:overlap` `ci` configurations echo the target and reason; `test-mods` has none; one job per project plus the format job.
- ✅ T005/IF2 — both first-run blocks carry run address, full SHA, `- result: success` and the longest job.
- ✅ T005/IF3 — review entries for T005, T026, T027 exist with filled verdicts.

Warnings (non-blocking):
- AC6's fields are split over two blocks of the record; the left-out, test-mods and browser-launch lines come from the T033 repair run, which the plan names as the repair of this criterion.

Contract violations (blocking):
- none

## T026 — Fix the round 1 review findings on T005's mod-types check and check workflow: pass

- ✅ T026/AC1 — the other-version skip is pinned by "a mod whose engine-written types come from another Claude Code version is skipped with a note" (passed in the orchestrator Verify, 6 tests), and Verify's `check:targets -c ci --projects=tooling` ran `tooling:typecheck` successfully; Log records the in-checkout reproduction (`skipped .claude/mods/oracle-guard/.claude-plugin/types: written by Claude Code 2.1.322, the snapshot by 2.1.327`, typecheck exit 0).
- ✅ T026/AC2 — `tools/mod-types-hash.test.ts` tests at review base cover differs, is missing, other-version skipped, left-out engine files, a malformed snapshot version line, and `--version` output, all on temp-dir fixtures; 6 pass in Verify.
- ✅ T026/AC3 — `project.json` `typecheck` starts `node tools/mod-types-hash.ts && node ...`, has no `node tools/mod-types-hash.ts` runtime input and keeps `{ "runtime": "claude --version" }`.
- ✅ T026/AC4 — `check.yml` has no `CLAUDE_VERSION`, reads the version with `node tools/mod-types-hash.ts --version`, sets `defaults: run: shell: bash`, fails the list step through `jq -c -e 'select(length > 0)'` with an error, sets `DISABLE_AUTOUPDATER: 1` on the check job, installs `--only-shell` Chromium, holds no `start=` timing line.
- ✅ T026/AC5 — AGENTS.md lines 236-241 hold Lars's three quotes on the review tools; the mod-types bullet states the version lives in the snapshot's first line; Log records overlap clean on AGENTS.md.

Warnings (non-blocking):
- AC1's stale-folder state exists only on the coder's machine; the orchestrator sidecar has no engine-written folders, so the in-checkout half rests on the fixture test plus the coder's Log.

Contract violations (blocking):
- none

## T027 — Fix the round 2 review findings on T026's mod-types check: pass

- ✅ T027/AC1 — `tools/mod-types-hash.ts:112` prints `unknown argument: ...` and the test "run as a command with an unknown argument, it fails naming the argument" passed; "a mod whose engine-written types have no version line is compared, not skipped" exists; the `--version` test matches a version pattern; `filesBelow` (`d37c033`) uses two `if`s, no ternary; Verify 8 tests pass.
- ✅ T027/AC2 — AGENTS.md mod-types bullet (lines 248-255) keeps where the version lives, that CI installs it and how to refresh; `check.yml` keeps no comment repeating it; Log records overlap clean.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T028 — Fix the review findings on T004's StrykerJS sandbox, mutate target and mutation workflow: pass

- ✅ T028/AC1 — `d0af4fd` sets `tempDirName` `../../reports/mutation/calculus` in both configs and drops `mutate` from `stryker.browser.config.json`; Log gives the reason from StrykerJS v10.1.1's tsconfig rewriter and temp-dir disposal.
- ✅ T028/AC2 — `mutate` command `run {args.config} --mutate ../../{args.mutate}` with `options.config` and `configurations.browser.config`; Log records both interpolated commands for `--mutate=packages/calculus/src/index.ts`.
- ✅ T028/AC3 — `mutate.yml` installs `--with-deps --only-shell chromium`, artifact name `mutation-<configuration>-...` via `jq --arg`, listing step fails with `::error::configuration browser needs files` when `files` is empty; SHA pins, `env`-only inputs, `contents: read` and the no-concurrency comment unchanged.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T029 — Make the oracle-guard mod test's transcript fixtures absolute on every platform: pass

- ✅ T029/AC1 — `register.test.ts:113-151` builds `C:\Users\u\...\subagents\` or `/home/u/.../subagents/` from `$.plugin.root` in a `classic.SessionStart` hook and throws if the hook never ran; Verify's `check:targets -c ci --projects=tooling` ran `test-mods` (5 tasks succeeded); Log records the `path.posix`/`path.win32` check and the swapped-branch control.
- ✅ T029/AC2 — `docs/records/ci/first-run.md` records green run 46516031867 at 889a767, the pre-rewrite twin of 731e23d, which contains T029's landing 73987c6; `- result: success`.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T030 — Move this checkout's stale Nx native-cache entry aside after every install on Windows: pass

- ✅ T030/AC1 — `package.json` `"postinstall": "node tools/nx-native-cache.ts"`; `postinstall()` returns at once off `win32` and wraps every Windows step in a `try` that warns and resolves (`tools/nx-native-cache.ts:115-141`); tests "an entry older than the binding is moved aside", "an entry of the binding size and no older than it is left alone", "off Windows the postinstall does nothing", "an error becomes one warning line and the postinstall still resolves" passed (11/11, Log; Verify ran the spec, exit 0).
- ✅ T030/AC2 — the test at line 210 loads the binding through Nx in a child with a temporary `NX_NATIVE_FILE_CACHE_DIRECTORY` and asserts the computed entry is the file Nx wrote; the cache folder comes from Nx's exported `getNativeFileCacheLocationToDelete`.
- ✅ T030/AC3 — orchestrator Verify: `npm ci`, the spec, `nx show projects` ("Calculating the project graph on the Nx Daemon"), `npm ci`, `! (nx show projects | rg -q 'Failed to copy native module')`, `npm ci`, exit 0.
- ✅ T030/AC4 — AGENTS.md line 188 states the postinstall and its reason.

Warnings (non-blocking):
- AC3's Verify cannot hold a daemon across the install: the coder measured that the daemon exits during `npm ci`, so "a daemon started before it is still alive" is shown only by the coder's scratchpad held-process proof, not by the recorded Verify.

Contract violations (blocking):
- none

## T031 — Record the first calculus mutation runs and the rewritten lineage in the CI records: pass

- ✅ T031/AC1 — at `8c0128a` the calculus record has no `pending`, gives the Node.js run's score 14.29, counts, survivors, shard and longest job, and the Browser Mode run's result and "browser launch: not shown" finding (later reshaped by T032).
- ✅ T031/AC2 — `first-run.md` lineage line names b382d50 (for 2fdb98a) and 731e23d (for 889a767), kept at the review base.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T032 — Add calculus's Chromium-only test, kill the first run's survivors and repair the mutation record: fail

- ✅ T032/AC1 — `chromium-only.test.ts` reads `navigator.userAgentData.brands` through `Reflect.get` and expects `Chromium`; `vitest.node.config.ts` excludes it with `configDefaults.exclude`; `calculus:test` passed in Verify; Log records the Node.js run failing with `AssertionError: expected [] to include 'Chromium'`.
- ✅ T032/AC2 — `builders.test.ts` asserts `toStrictEqual` values and `Object.isFrozen` for `variable`, `integer`, `equal`, `skip`; Log maps each of the 12 survivors to a test; the rerun at 0ed6742 killed 14 of 14 (Node.js and browser blocks); Verify ran calculus `typecheck lint test`, exit 0.
- ✅ T032/AC3 — the two old blocks give `https://github.com/nuenenjs/nuenen/actions/runs/46517044842` and `.../46517052032`, `889a767710b3ff8b13545b343e228e3d301a2e09` with counterpart `731e23d4b0b0ba50134d05acea9bb8a7f440c1fc`, `- longest job: Mutate calculus packages/calculus/src/index.ts, 0.4 minutes` and `1.1 minutes`, the dispatch commands, twelve `  - survivor:` lines; the opening paragraph and the browser block state C6's rule and "counts for SC10: no".
- ❌ (SC10) The record holds one rerun block per config for the runs dispatched at this task's landed commit, per the mutation record contract; once the orchestrator fills them, the browser block reads `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, and every survivor of both reruns has a disposition. — found: `docs/records/mutation/calculus.md`, block "Browser Mode config, rerun after T032" (run 46603004893): `- chromium-only test: not in the initial test run. The run reports 10 tests, the Node.js config's count; the Vitest runner's related option defaults to true ... so only test files importing src/index.ts ran, and the Chromium-only test imports nothing from it` and `- counts for SC10: no`. `stryker.browser.config.json` at c6a5b08 sets only `configFile`, and `chromium-only.test.ts` imports only `vitest`.
  fix: make the Chromium-only test enter StrykerJS's initial test run, then redispatch `mutate.yml` with `configuration=browser` for `packages/calculus/src/index.ts` and fill the line. Either set the Vitest runner's `related` option to false in `packages/calculus/stryker.browser.config.json` (`"vitest": { "configFile": "vitest.browser.config.ts", "related": false }`; confirm the option name in StrykerJS's vitest-runner at tag v10.1.1), or have `chromium-only.test.ts` import from `./index.ts` so the runner counts it as related to the mutated file. Then confirm in the run's log that the initial test run's test count exceeds 10 (the Node.js count) before writing `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`.
- ✅ T032/AC5 — Log records `/lars-verify` verdict `verified` with `tmp/control-calculus-browser/verify/run-test-file/20261201T075243Z-chromium-only/verdict.json`, both runs `src/chromium-only.test.ts in chromium: 1 passed, 0 failed`.
- ✅ T032/IF1 — both rerun blocks carry `- run:` addresses, `- commit: 0ed67426298454c64fe52ab21e3ba0a947c6a3ab`, `- result: success`, `- longest job:` in minutes.
- ❌ Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the browser rerun block's line reads `- chromium-only test: not in the initial test run ...` (`docs/records/mutation/calculus.md`, "Browser Mode config, rerun after T032"), the shape the contract does not allow once the run is read.
  fix: same as the acceptance finding above: get the Chromium-only test into the browser config's initial test run, redispatch, and write the contracted line.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T033 — Make the check workflow print each task's output and repair the first-run record: pass

- ✅ T033/AC1 — `check.yml` step runs `npm run check:targets -- -c ci "--projects=$PROJECT" --output-style=static`; `git diff 767005d^ 767005d -- .github/workflows/check.yml` changes only that line and its comment; `### .github/workflows/check.yml — T033` filled in d4598d9 before the push of run 46550325809.
- ✅ T033/AC2 — orchestrator Verify ran the command with `--output-style=static`, exit 0, and matched `tooling:overlap left out under the ci configuration` and `claude plugin test .claude/mods/oracle-guard: exit 0`; Log quotes both left-out lines and all four `exit 0` lines; `project.json` `test-mods` has no `configurations`.
- ✅ T033/AC3 — first block names `https://github.com/nuenenjs/nuenen/actions/runs/46516031867`, the full SHA with its counterpart, `- result: success`, `- longest job: 0.7`; `rg 46505836884` finds nothing in the record.
- ✅ T033/AC4 — block "First push with each task's output printed" (run 46550325809 at d4598d9): `- result: success`, one `- left out:` line quoting both lines, four `  - "claude plugin ...: exit 0"` items, `- browser launch: "✓  browser (chromium)  src/skip.test.ts (2 tests) 4ms"`.
- ✅ T033/AC5 — AGENTS.md line 215 names `npm run check:targets -- -c ci --projects=<project> --output-style=static`.
- ✅ T033/IF1 — the only `nx run-many` in the project job's Nx step passes `--output-style=static`.
- ✅ T033/IF2 — both first-run blocks follow the CI record contract.
- ✅ T033/IF3 — the T033 review entry holds both filled verdicts and no open non-cosmetic finding.

Warnings (non-blocking):
- The first block's `- longest job: 0.7` carries no unit word (the second block says `0.6 minutes`); the value is minutes.

Contract violations (blocking):
- none

## T034 — Stop StrykerJS from rewriting tooling's TypeScript files in its sandbox: pass

- ✅ T034/AC1 — `3b2b081` adds only `"disableTypeChecks": false` to `stryker.config.json`; Verify parsed it with `JSON.parse` (`false`); Log records Prettier clean.
- ✅ T034/AC2 — `docs/records/mutation/tooling.md` holds `## tools/mod-types-hash.ts after T034` with `- initial test run:` (created pending, filled after the run).
- ✅ T034/AC3 — block filled from run 46550355145 at d4598d9 (equal to the landing on the configs and the tool): `- result: success`, `- initial test run: passed (the log reads "Initial test run succeeded. Ran 339 tests in 1 second")`, 12 survivors listed with dispositions deferred to T024.
- ✅ T034/IF1 — the tooling block has run address, full SHA, result and longest job in minutes.
- ✅ T034/IF2 — the block gives date, dispatch, config, versions, shard count, score with the four counts, and survivors with their deferral; no Browser Mode config applies.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T035 — Create the calculus Browser Mode control skill with /lars-create-verification: pass

- ✅ T035/AC1 — orchestrator Verify ran `check-skill.ts .claude/skills/control-calculus-browser`, exit 0, every check `[OK]`.
- ✅ T035/AC2 — Log records the three probes (`--api.port=63315` without a config edit, CDP attach through `--inspect` with `--no-file-parallelism`, watch mode staying up); `features/README.md` "Manual only" lists the uncovered rerun-after-edit capability.
- ✅ T035/AC3 — features `run-test-file.md` (one test file of the browser project, its result and console) and `runner-page.md`, by capability.
- ✅ T035/AC4 — Log records the step 5 run: `up`, `doctor`, attach, snapshot, screenshot, `info`, `down`, `check-teardown.ts` exit 0, `prove-refusal.ts` exit 0, with evidence paths under `tmp/control-calculus-browser/`.
- ✅ T035/AC5 — AGENTS.md lines 230-232, after the heavy-runs bullet: one test file of one package's browser project per run for the control skill and `lars-verify`, `test-browser` and mutation runs stay in CI, `Lars, 2026-12-01: "1-2: OK"`.

Warnings (non-blocking):
- The AGENTS.md line was refused by the auto-mode classifier for the coder and then added by the orchestrator, whose Log gives as approval the same quote `"1-2: OK"` as the earlier plan ruling. Lars should confirm he approved that specific edit.

Contract violations (blocking):
- none

## Intent coverage

### SC1 — The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.: pass
- ✅ `docs/records/z3-spike.md` records all four outcomes `yes` from the root install of z3-solver 5.4.1 (T001/AC2). E1 (held-out, adapter dispose) belongs to T009 in wave 3, not judged here; N7 dismissed.

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share (T002/AC1): `calculus` lists `typecheck`, `lint`, `test` and `test-browser` (orchestrator Verify), and the eleven-row boundary table is in `eslint.config.ts`. The `check`, `smt` and `interpreter` projects and the throwaway-file refusal belong to T007, T009 and T015 in later waves. E3 and N8 dismissed.

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: fail
- ❌ Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium. — found: the browser-config rerun 46603004893 (`docs/records/mutation/calculus.md`, "Browser Mode config, rerun after T032") ran 10 tests in its initial test run, the Node.js count, and records `- chromium-only test: not in the initial test run` and `- counts for SC10: no`; the earlier run 46517052032 also does not count. The last-checkpoint runs belong to T019 to T024 in later waves. E14 and N13 dismissed.
  fix: as T032's finding: put `chromium-only.test.ts` into StrykerJS's initial test run for the browser config (runner `related: false` in `packages/calculus/stryker.browser.config.json`, or import `./index.ts` from the test), redispatch `mutate.yml` with `configuration=browser`, and record the contracted `- chromium-only test:` line only after the log shows the larger test count.

### SC11 — The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.: pass
- ✅ This wave's share (T003/AC3, AC4): rows 6, 7 and 11 to 16 amended, tickets 16, 20 and 25 with `## Errata` lines, overlap clean on all seven files (Log). Row 2 (T006) and the package docs (T019 to T022) come later. N5: overlap clean on the amended files; E15 dismissed.

### SC12 — At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a pushed commit completes green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each store-dependent target and how it was handled.: pass
- ✅ This wave's share (T005/AC2, T033/AC4): run 46550325809 at d4598d9 on `ubuntu-latest` is green, `skip.test.ts` passed in `browser (chromium)`, and the log quotes `tooling:test` and `tooling:overlap` left out with their reason. E16: `concurrency` per ref with `cancel-in-progress: true`. N1: no upload, cache or copy step, and the left-out targets only echo their name and reason. The four-package run belongs to T023 and T025.

## Summary for orchestrator

- blocked findings: one file scope, `packages/calculus/stryker.browser.config.json` or `packages/calculus/src/chromium-only.test.ts` plus `docs/records/mutation/calculus.md`: T032/AC4, T032's mutation record contract, and SC10's browser-config clause all fail because the Chromium-only test was not in the browser rerun's initial test run (Vitest runner `related` filtering).
- repeat offenders: SC10's browser-config clause, which also blocked the earlier wave 1 review (commit 1096150, "block on the wave 1 SC10 browser-launch finding") and led to C6. Its replacement proof fails for a second, different reason (runner `related` filtering, not the missing launch line). A plan-level check that the browser run's test count exceeds the Node.js run's would catch this.
- warnings worth a human eye: T035's AGENTS.md line was added by the orchestrator after a classifier refusal, with an approval quote identical to the earlier plan ruling; committed task files `.project/tasks/T001-z3-spike.md` (Verify output), `T030-...md` and `T031-...md` (Context) hold local user paths in the public repository (N6, for T025's SC13 review); T030/AC3's Verify does not keep a daemon alive across the install.
