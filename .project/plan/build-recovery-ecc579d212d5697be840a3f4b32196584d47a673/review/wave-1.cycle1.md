# Review — wave 1, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 15

Inspection mode: immutable patch. The supplied sidecar is the review base 82652c8; each landing was inspected with
`git show --format=fuller --stat --patch`. Identity (measured): `.project/build/rebase-adoption.json` binds each
rebased landing to its original; every rebased landing has the same `git patch-id --stable` as its original; for
T001, T002, T003, T026, T027, T029, T031, T032, T033 and T035 the original landing's parent is the recorded `base`,
and for T004, T005, T028, T030 and T034 every file the landing touches has the same blob at the original landing's
parent as at the recorded `base`, so the patch applied to `base` gives the landing's blobs. Every landing changes only
paths in its task's `files` plus its own task file; in every task file the body above `## Log` is unchanged apart
from orchestrator fields, and the Log is append-only (measured by script). Author and committer of all 15 landings:
the public address. CI records were read at the review base and their run lines checked with `gh run view` and
`gh run view --log`.

## T001 — Run the z3 spike from the repository's own install: pass

- ✅ T001/AC1 — landing c9aa0a79d: `package.json` adds `"z3-solver": "5.4.1"` to devDependencies; `package-lock.json` resolves `z3-solver-5.4.1.tgz` with a `sha512-` integrity hash; orchestrator Verify `npm ls z3-solver@5.4.1` printed `z3-solver@5.4.1`.
- ✅ T001/AC2 — `docs/records/z3-spike.md` holds `- unsat: yes`, `- sat with a model: yes (x = 7, y = 3)`, `- unknown with reason timeout: yes`, `- clean exit after killThreads: yes`, Node.js 26.13.1 and z3-solver 5.4.1, and the commands; no line reads `no`, so no fallback line is needed; Verify output tail shows the four lines.
- ✅ T001/AC3 — the landing's four paths are the task file, the record, `package.json` and `package-lock.json`; nothing under `.scratch/`.
- ✅ T001/IF1 — the record has the four one-line outcomes in the contract's form; the `- fallback: ` clause applies only on a `no`, and there is none.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T002 — Set up the package workspace with the first calculus package: pass

- ✅ T002/AC1 — `packages/calculus/project.json` carries `"tags": ["pkg:calculus"]` and targets `typecheck`, `test`, `test-browser`; `lint` is inferred from the new `packages/*/**/*.ts` block of `eslint.config.ts`; orchestrator Verify ran `nx run-many -t typecheck lint test -p calculus` (3 tasks succeeded) and `nx show project calculus --json` matched `"test-browser"`.
- ✅ T002/AC2 — `packages/calculus/src/skip.test.ts` asserts `wp(skip(), equal(variable('x'), integer(0n)))` and the `wlp` call return the postcondition; passes in `calculus:test` (Verify); its Browser Mode result is in run 46550325809 (log: `✓ browser (chromium) src/skip.test.ts (2 tests)`, checked).
- ✅ T002/AC3 — `eslint.config.ts` turns on `@nx/enforce-module-boundaries` for `packages/*/**/*.ts` with eleven `depConstraints` rows matching the task's table; root `tooling` lint is `eslint . --ignore-pattern "packages/"` at the landing.
- ✅ T002/AC4 — `check` script lists `test-browser`; `overlap` command ends with `packages`; AGENTS.md's Nx section states the layout, the two test targets and that `test-browser` runs in CI.
- ✅ T002/AC5 — root `package.json` pins `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1, `playwright` 1.65.1 exactly; no `@nx/` range; `packages/calculus` holds the layout's files.
- ✅ T002/IF1 — `packages/calculus/package.json`: `@nuenen/calculus`, 0.0.0, `"type": "module"`, MIT, `engines.node` `>=26.0.0`, the three keywords, `exports` `.` to `./src/index.ts`; project.json, tsconfig.json, the three Vitest configs, README.md whose first line names Edsger W. Dijkstra, `src/index.ts` the only entry.
- ✅ T002/IF2 — `src/index.ts` exports frozen `variable`, `integer`, `equal`, `skip`, and `wp`/`wlp` returning the predicate for `skip`, the part T002 owns.

Warnings (non-blocking):
- `nx show project calculus` lists four `npm:` tags beside `pkg:calculus`; Nx 24.0.6 derives them from the keywords the contract requires (Log). project.json carries the one tag.

Contract violations (blocking):
- none

## T003 — Amend the docs-audit fix-doc rows in place: pass

- ✅ T003/AC1 — `references/oracle-firewall.md` now says both sets started empty, that `permittedPhrases` holds every admitted title and author, and `titledEntries` holds the EWD collection.
- ✅ T003/AC2 — ticket 01 names EWD372 and records the four scanned manuscripts and three books as admitted; ticket 12 cites the 2026-11-30 re-check of the ten named rules against ESLint 10.13.0 and typescript-eslint 8.73.0; `tracker/composition/map.md`'s ticket 16 line reads "the `dijkstra` command (renamed `nuenen` by ticket 27)".
- ✅ T003/AC3 — tickets 16, 20 and 25 name `@nuenen/lang-typescript`, `@nuenen/cli`, `nuenen` and `nuenenRuntimeChecks` in place; each holds a new `## Errata` line (ticket 25 gains its section between the brief and `## Question`; tickets 16 and 20 add a line to theirs).
- ✅ T003/AC4 — orchestrator Verify exit 0 (row claims); Log: row 6's command exits 0 against the tree with `packages/`, and `node tools/source-overlap.ts` gave `[OK] no run of 8+ words shared with the store` on all seven amended files in the primary checkout.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T004 — Set up StrykerJS on both calculus Vitest configs for the mutation workflow: pass

- ✅ T004/AC1 — `packages/calculus/project.json` `mutate` is `"cache": false`, runs `stryker.config.json` (Node.js config) with a `browser` configuration running `stryker.browser.config.json` (after T028's single-command form); root `package.json` pins `"@stryker-mutator/vitest-runner": "10.1.1"`.
- ✅ T004/AC2 — `.github/workflows/mutate.yml` takes `configuration` `node` or `browser`, every job has `timeout-minutes` 15 or 10, the browser path installs Chromium; the T004 review entry was written in commit a33ea28 (21:24:24 local), whose pre-rewrite counterpart 2fdb98a is the first pushed commit (run 46505836884 at 21:24:51 local); the first dispatch came after it.
- ✅ T004/AC3 — `docs/records/mutation/calculus.md` records both runs (46517044842 and 46517052032, both `success` at ref 889a767 per `gh run view --log`, score 14.29, 2 killed and 12 survived, checked in the log). The browser-launch line this criterion quotes is replaced by INTENT C6 (Lars, 2026-12-01: "1: OK"): the browser-config run counts when its initial test run passes with a Chromium-only test; the record says run 46517052032 does not count and the block "rerun after T036" (run 47442857239) does, with the log line "Initial test run succeeded. Ran 11 tests" and `chromium-only.test.ts` listed (checked).
- ✅ T004/IF1 — both Stryker configs use the Vitest runner, default mutators, no checker; globs `src/**/*.ts`, `!src/**/*.test.ts`; reports and sandbox under `../../reports/mutation/calculus`; `--mutate ../../{args.mutate}` mutates only the shard's file.
- ✅ T004/IF2 — every block of the calculus record carries run, commit, result and longest job lines; none reads `pending`.
- ✅ T004/IF3 — each block gives date, dispatch, config and Nx configuration, versions, shards, score and counts, and every survivor line has a disposition starting `killed by` or `equivalent`; the browser-launch line is replaced by C6's chromium-only line, present in the T036 block.
- ✅ T004/IF4 — `docs/records/workflow-reviews.md` holds `### .github/workflows/mutate.yml — T004` with both verdicts filled; its non-cosmetic findings are dispositioned (fixed in T028, declined with evidence).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T005 — Add the ci configuration, the mod-types snapshot and the GitHub Actions check workflow: pass

- ✅ T005/AC1 — Log: local `npm run check:targets -- -c ci --projects=tooling` exit 0, printing both left-out lines with reasons and the four `claude plugin` commands; `check` and `check:ci` both call `npm run check:targets` (package.json at the landing chain's end).
- ✅ T005/AC2 — `check.yml` (as at T033's landing): `on: push`, `ubuntu-latest`, matrix from `nx show projects --json` plus `format`, `timeout-minutes` 10, 15, 10; `concurrency` with `cancel-in-progress: true` (E16); `contents: read`, no secret, `persist-credentials: false`; CLI installed at the snapshot's version and the job fails unless `claude --version` prints it; Chromium in package jobs; no upload or copy-in step (N1).
- ✅ T005/AC3 — `.claude/mods/types-snapshot/` committed; `tools/mod-types-hash.test.ts` shows a differing file failing (cycle 2); Log records the N6 read finding only built-in tool names and that `typecheck` passes from a worktree without engine types.
- ✅ T005/AC4 — AGENTS.md's Nx section states `check:targets`, `check`, `check:ci`, the `ci` configuration with `tooling:test` and `tooling:overlap` left out and why, the per-project jobs, and that the CLI pin moves with the snapshot.
- ✅ T005/AC5 — `### .github/workflows/check.yml — T005` holds both verdicts, filled in a33ea28 before the first push (see T004/AC2).
- ✅ T005/AC6 — `docs/records/ci/first-run.md` (after T033's repair) holds `- claude --version: `, `- chromium install: `, `- cli install seconds: ` for run 46516031867 and `- left out: `, `- test-mods: ` with four `exit 0` lines and `- browser launch: "✓  browser (chromium)  src/skip.test.ts (2 tests) 4ms"` for run 46550325809; each quoted line matches its run's log (checked).
- ✅ T005/IF1 — scripts as above; `tooling:test` and `tooling:overlap` have a `ci` configuration that echoes name and reason; `test-mods` has none; each project job runs `npm run check:targets -- -c ci --projects=...`.
- ✅ T005/IF2 — `first-run.md` blocks carry run, commit, result and longest job; no `pending` remains.
- ✅ T005/IF3 — the T005 entry lists fixed, declined and deferred findings; the deferred one (a file rename) is cosmetic.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T026 — Fix the round 1 review findings on T005's mod-types check and check workflow: pass

- ✅ T026/AC1 — Log: with a 2.1.322 engine folder copied in, `node tools/mod-types-hash.ts` exit 0 printing `skipped .claude/mods/oracle-guard/.claude-plugin/types: written by Claude Code 2.1.322, the snapshot by 2.1.327`, and `nx run tooling:typecheck` exit 0.
- ✅ T026/AC2 — the cycle log names temp-dir tests for "differs", "is missing", an other-version folder skipped, engine files outside the snapshot not counted, a malformed version line failing, and `--version`; orchestrator Verify passed (6 tests at the time).
- ✅ T026/AC3 — `project.json` `typecheck` is `node tools/mod-types-hash.ts && node node_modules/@typescript/native/bin/tsc ...` with no runtime input for the tool.
- ✅ T026/AC4 — `check.yml` has no `CLAUDE_VERSION`, reads the version through `node tools/mod-types-hash.ts --version`, sets `defaults: run: shell: bash`, the list step fails on an empty or failed list (`jq -c -e 'select(length > 0)'`), `DISABLE_AUTOUPDATER: 1`, `--only-shell`, and no timing lines.
- ✅ T026/AC5 — AGENTS.md states the mod-types and CLI-version behaviour and the review tools with the three quotes; Log: `source-overlap.ts AGENTS.md` clean.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T027 — Fix the round 2 review findings on T026's mod-types check: pass

- ✅ T027/AC1 — Log: `--bogus` exits 1 with `unknown argument: ...; usage: ...`; tests cover a folder without a version line (compared) and an unknown argument, the command test matches `/^\d+\.\d+\.\d+\n$/`; `filesBelow` uses two `if`s; orchestrator Verify 8 tests pass.
- ✅ T027/AC2 — AGENTS.md's mod-types bullet shortened; the comment above the version step is gone from `check.yml` (only the pipefail and autoupdater comments remain); Log: overlap clean on AGENTS.md.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T028 — Fix the review findings on T004's StrykerJS sandbox, mutate target and mutation workflow: pass

- ✅ T028/AC1 — both configs set `"tempDirName": "../../reports/mutation/calculus"`; `stryker.browser.config.json` has no `mutate` key; Log gives the reason from StrykerJS v10.1.1's tsconfig rewrite (two fixed levels).
- ✅ T028/AC2 — `mutate` is one command with `{args.config}`, `options.config` `stryker.config.json` and `configurations.browser.config` `stryker.browser.config.json`; Log records the measured interpolation for `mutate` and `mutate:browser` with `--mutate ../../packages/calculus/src/index.ts`.
- ✅ T028/AC3 — `mutate.yml` installs Chromium with `--only-shell`, names the artifact `mutation-<configuration>-<project>-<file>`, and fails the listing step with `::error::configuration browser needs files: ...`; SHA pins, `env`-only inputs, `contents: read` and no concurrency group are kept.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T029 — Make the oracle-guard mod test's transcript fixtures absolute on every platform: pass

- ✅ T029/AC1 — `register.test.ts` picks a Windows or POSIX absolute transcript folder from the hook's `plugin.root`; Log: `claude plugin test .claude/mods/oracle-guard` 8 pass on Windows, the Linux path checked with `path.posix.resolve` reproducing the CI ENOENT and the new paths `isAbsolute` on both, plus a swapped-branch control; orchestrator Verify pass.
- ✅ T029/AC2 — run 46516031867 (push, `success`, checked) passed `Check tooling`; it checked out 889a767, whose `register.test.ts` blob equals the T029 landing's (measured); the record names it.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T030 — Move this checkout's stale Nx native-cache entry aside after every install on Windows: pass

- ✅ T030/AC1 — root `package.json` has `"postinstall": "node tools/nx-native-cache.ts"`; tests cover stale moved aside, fresh kept, off Windows doing nothing, and any error becoming one warning with exit 0 (cycles 2 to 9).
- ✅ T030/AC2 — cycle 10, "the located entry is the file Nx writes in its native file cache", loads the binding through Nx in a child with a temporary cache folder and asserts the computed entry.
- ✅ T030/AC3 — orchestrator Verify exit 0 (`npm ci`, `nx show projects`, a second `npm ci`, no "Failed to copy native module", a third `npm ci`); the Log adds the held-process proof with a live holder across `npm ci`.
- ✅ T030/AC4 — AGENTS.md's Nx section states the postinstall and why.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T031 — Record the first calculus mutation runs and the rewritten lineage in the CI records: pass

- ✅ T031/AC1 — `docs/records/mutation/calculus.md` at the review base holds no `pending` (measured with `rg`), and states the Node.js run's score 14.29, counts, survivors, shard and longest job, and the Browser Mode run's result and launch finding.
- ✅ T031/AC2 — `docs/records/ci/first-run.md` names the counterparts 731e23d (for 889a767) and b382d50 (for 2fdb98a).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T032 — Add calculus's Chromium-only test, kill the first run's survivors and repair the mutation record: pass

- ✅ T032/AC1 — `src/chromium-only.test.ts` expects a `Chromium` brand in `navigator.userAgentData.brands`; `vitest.node.config.ts` excludes it; Log records it failing under Node.js with `AssertionError: expected [] to include 'Chromium'` and `calculus:test` passing without it (10 tests).
- ✅ T032/AC2 — `src/builders.test.ts` asserts the exact `toStrictEqual` value and `Object.isFrozen` for `variable`, `integer`, `equal`, `skip`; Log maps each of the 12 survivors to its test; Verify ran `typecheck`, `lint`, `test` for calculus (3 succeeded); rerun 46603000480 reads 14 killed, 0 survived (checked).
- ✅ T032/AC3 — the record's blocks for 46517044842 and 46517052032 give the addresses, 889a767710b3ff8b13545b343e228e3d301a2e09 with counterpart 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, `- longest job: <job>, 0.4 minutes` and `1.1 minutes`, the dispatch commands, and twelve `  - survivor: <mutator> in <function>: killed by ...` lines; the opening paragraph and the browser block state C6's rule and that 46517052032 does not count.
- ✅ T032/AC4 — the record holds both rerun blocks for the runs dispatched after this landing (46603000480 and 46603004893, `success`, 14 killed, no survivor). Its own browser rerun ran 10 tests, without the Chromium-only test (checked: "Ran 10 tests"); under the CI record contract ("A rerun after a fix replaces a failed run's lines") the block "Browser Mode config, rerun after T036" (run 47442857239, wave 9's T036 setting `related: false`) reads `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, confirmed by its log ("Ran 11 tests", `chromium-only.test.ts` listed).
- ✅ T032/AC5 — Log records `/lars-verify` verdict `verified`, verdict file `tmp/control-calculus-browser/verify/run-test-file/20261201T075243Z-chromium-only/verdict.json`, for the Chromium-only claim.
- ✅ T032/IF1 — the rerun blocks carry run, commit, result and longest job.
- ✅ T032/IF2 — every block gives the contract's fields; the browser block after T036 carries the concluded chromium-only line.

Warnings (non-blocking):
- T032's own browser rerun (46603004893) could not include the Chromium-only test (the Vitest runner's `related` default); the SC10 browser clause holds only from T036's rerun (wave 9), which the wave 9 review judges.

Contract violations (blocking):
- none

## T033 — Make the check workflow print each task's output and repair the first-run record: pass

- ✅ T033/AC1 — the project jobs' step is `npm run check:targets -- -c ci "--projects=$PROJECT" --output-style=static`, the only workflow change in the landing; the T033 review entry was written in 5731c83 (01:03:57Z, counterpart d4598d9/cfda2b0) before run 46550325809 (01:04:01Z) and no check run fell between the landing and it.
- ✅ T033/AC2 — Log: local `npm run check:targets -- -c ci --projects=tooling --output-style=static` exit 0 printing both left-out lines and the four `<command>: exit 0` lines; `test-mods` has no `configurations`.
- ✅ T033/AC3 — `first-run.md` names `https://github.com/nuenenjs/nuenen/actions/runs/46516031867`, 889a767710b3ff8b13545b343e228e3d301a2e09 with 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, `- result: success`, the longest job 0.7 (41 s, checked from job times); `rg -c 46505836884` finds nothing.
- ✅ T033/AC4 — the block for run 46550325809 (`success`, checked) reads `- result: success`, quotes both left-out lines on one `- left out:` line, four `exit 0` sub-items under `- test-mods:`, and `- browser launch: "✓  browser (chromium)  src/skip.test.ts (2 tests) 4ms"`; each quote is in the run's log (checked).
- ✅ T033/AC5 — AGENTS.md's check-workflow bullet names `--output-style=static`.
- ✅ T033/IF1 — every `nx run-many` the project step runs gets `--output-style=static`.
- ✅ T033/IF2 — the new block carries run, commit, result and longest job.
- ✅ T033/IF3 — the T033 entry has both verdicts; the quality findings left are cosmetic (deferred reflow, deferred script, declined wording).

Warnings (non-blocking):
- The block's `- commit:` is d4598d9, while the run's checkout and `headSha` are cfda2b0 (checked); the two differ only in local-path text under `.project/`, `tracker/` and `docs/records/` (`git diff --stat`, measured), and `check.yml` has the same blob in both. Unlike the 889a767 blocks, the record does not name the counterpart. T025 acceptance 3 rechecks every CI record.

Contract violations (blocking):
- none

## T034 — Stop StrykerJS from rewriting tooling's TypeScript files in its sandbox: pass

- ✅ T034/AC1 — the landing adds only `"disableTypeChecks": false` to `stryker.config.json`; Log: Prettier check passes.
- ✅ T034/AC2 — at the landing, `docs/records/mutation/tooling.md` holds `## tools/mod-types-hash.ts after T034` with every field `pending` and `- initial test run: pending`.
- ✅ T034/AC3 — the filled block reads `- result: success`, `- initial test run: passed` with the log line "Initial test run succeeded. Ran 339 tests in 1 second" (run 46550355145, checked; score 82.18 with 83 killed, 12 survived, 6 no coverage, checked), and lists its survivors with dispositions deferred to T024's block.
- ✅ T034/IF1 — the block carries run, commit, result and longest job.
- ✅ T034/IF2 — the block gives date, dispatch, config, versions, shards, score and counts; survivor dispositions are deferred to T024's last-checkpoint block as AC3 allows.

Warnings (non-blocking):
- The block's `- commit:` and dispatch `ref=` name d4598d9; the run checked out cfda2b0 (log `ref: cfda2b0...`, checked), the path-rewrite counterpart with the same `stryker.config.json` blob (measured). Same note as T033.

Contract violations (blocking):
- none

## T035 — Create the calculus Browser Mode control skill with /lars-create-verification: pass

- ✅ T035/AC1 — orchestrator Verify ran `check-skill.ts .claude/skills/control-calculus-browser` with exit 0; Log repeats it.
- ✅ T035/AC2 — Log records the port probe (`--api.port`), the CDP attach (`--inspect` with `--no-file-parallelism`) and watch mode; SKILL.md and `features/README.md` list the rerun after an edit under not covered.
- ✅ T035/AC3 — `features/` holds `run-test-file.md` (one test file of the browser project, result and console) and `runner-page.md`.
- ✅ T035/AC4 — Log records the proof run's commands with exit codes, evidence under the git-ignored `tmp/control-calculus-browser/...`, `check-teardown.ts` exit 0 and `prove-refusal.ts` exit 0.
- ✅ T035/AC5 — AGENTS.md's Nx section has the Browser Mode exception beside the heavy-runs bullet, quoting `Lars, 2026-12-01: "1-2: OK"`.

Warnings (non-blocking):
- The landing left `nx format:check --all` failing on two byte copies; T032 (this wave) added them to `.prettierignore`.

Contract violations (blocking):
- none

## Intent coverage

### SC1 — The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.: pass
- ✅ `docs/records/z3-spike.md` shows all four outcomes as `yes` from the root install of z3-solver 5.4.1 (T001). E1 (held-out): `packages/smt/src/z3-adapter.test.ts:284` "returns without error when dispose is called a second time" passes in `smt:test` (T009 orchestrator Verify, `nx run-many -t typecheck lint test -p smt` succeeded); `stop` in `packages/smt/src/z3-adapter.ts` clears its z3 handle, so a second call starts no solver work. N7 is dismissed.

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ T002 sets the layout and the calculus targets (Verify above). At the review base the four package `project.json` files each define `typecheck`, `test`, `test-browser` under their one `pkg:` tag and `lint` comes from the `packages/*/**/*.ts` ESLint block (read, not run here); `docs/records/boundary-refusal.md` (T007) records `nx lint calculus` failing on a throwaway import of `@nuenen/check` with an `@nx/enforce-module-boundaries` error and the file deleted. E3 and N8 are dismissed.

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: pass
- ✅ This wave's share (T004, T032, under C6): the calculus browser-config block after T036, run 47442857239, `success`, log "Initial test run succeeded. Ran 11 tests" with `chromium-only.test.ts` (checked), and the test fails under Node.js (T032 Log). Last-checkpoint runs at the review base: calculus, check, smt, interpreter in run 50437349798 and tooling in run 50474474576, both `success` (checked); those blocks belong to T019 to T024, and later reruns to pending T050, T052 to T054, T060 and T025. E14 and N13 are dismissed.

### SC11 — The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.: pass
- ✅ T003 amended rows 7, 11 to 16 in place with `## Errata` lines in tickets 16, 20 and 25, and its Log records `[OK] no run of 8+ words shared with the store` on all seven amended files. The package docs part is owned by T006 and T019 to T022 (wave 7). N5 is covered through this criterion; E15 is dismissed.

### SC12 — At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a pushed commit completes green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each store-dependent target and how it was handled.: pass
- ✅ This wave's share (T005, T033): push run 46550325809 on `ubuntu-latest` is `success` for every job, and its log names `tooling:test` and `tooling:overlap` with the reason each is left out (checked); N1: the workflow uploads nothing and copies nothing in, and the left-out targets only echo their reason; E16: `concurrency` with `cancel-in-progress: true`. The four-package run belongs to T023 (wave 8) and T025.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none (cycle 1 after C8)
- warnings worth a human eye: the `- commit:` lines of the T033 block in `docs/records/ci/first-run.md`, the "rerun after T032" blocks in `docs/records/mutation/calculus.md` (0ed6742; the runs checked out 62a8e18) and the T034 block in `docs/records/mutation/tooling.md` name the local-path-rewrite counterpart, not the SHA the run checked out, without saying so; product files are identical (measured). T025 acceptance 3 rechecks the CI records.
