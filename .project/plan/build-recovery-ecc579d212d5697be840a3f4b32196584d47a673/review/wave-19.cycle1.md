# Review — wave 19, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 7

Inspection mode: immutable patch. The supplied checkout is the combined review base 9f05d0fb5f8d4451a728ab6a8378602ef4792320; each task was judged from `git show` of its landing commit. Identity (a) measured for all seven: the landing commit's parent equals the task file's `base` (T055 e62c229^ = 885dd03, T056 f5d7b3f^ = 8144e71, T057 cf69bda^ = 5c6d976, T058 d382f23^ = cfafa27, T060 719359e^ = 6404341, T068 0770e4a^ = 4359f25, T069 819a046^ = b50112c). The one check run from the combined checkout (`fingerprint.ts check`) reads files no later task in the wave changed. Every landing changes only paths in its task's `files` plus its own task file; each task-file diff only sets `status`, `agent` and `base` and appends Log entries (measured).

CI evidence after the landings (measured with `gh run view`): Check run 50660528753 at 9f05d0f, success, all eight jobs including `Check formatting` and `Check control-calculus-browser`. Its `Check tooling` job installed the pinned CLI (`claude --version: 2.1.327 (Claude Code)`), ran `tooling:test` in both passes with no store ("tests 575", "pass 571", "fail 0", "skipped 4"), printed the `tooling:overlap left out under the ci configuration` line, and ended with "check-replay ci: both passes exited 0; the second replayed tooling:lint, tooling:test-mods, tooling:typecheck, tooling:public-paths and ran tooling:overlap:ci, tooling:test again." Mutation run 50658379886 at 6404341 (after T069): success. Tooling mutation rerun 50660527306 (listed at 9f05d0f): success; T025 fills its record block.

## T055 — Gate every non-oracle session in the Command Code oracle mod: pass

- ✅ T055/AC1 — `sessions.test.ts` (e62c229) has "is withheld in a subagent:explore session", "is withheld in the main session" and "is returned whole in each oracle agent session". `index.ts` `afterToolCall` now skips only when `oracleAgents.has(agentTypeOfSession(...))`, where before it skipped every subagent session.
- ✅ T055/AC2 — the same file's "a background oracle report read through agent_output" tests (withheld when it shares wording, delivered whole otherwise) go through `handsBack`, which returns true for every `agent_output`. "the hand-back refusal" test checks that `handBackRefusal` says "Ask the agent again" and does not contain "your report".
- ✅ T055/AC3 — "a run_command whose command names a store path ... is denied in the main session and in an explore or oracle reader session". `decide.ts` moves `run_command` out of the message tools and adds it to `pathFields` with `['command']`.
- ✅ T055/AC4 — `search-scrub.test.ts` covers glob, grep and read_directory results that name store paths. `index.ts` has a `searchFields` table and a `keep` filter that runs unless `aimedAtStore`.
- ✅ T055/AC5 — one shared module: `.commandcode/mods/oracle/scrub.ts` now only re-exports `.claude/mods/oracle-scrub/hooks/scrub.ts`, and `decide.ts` re-exports `storePath` from the Claude Code guard. The Log records the loader measurement that a cross-folder import resolves. The "decide each folder-alone line form alike" test runs the three forms through the mod and compares the result with `listsStore`.
- ✅ T055/AC6 — the AGENTS.md Enforcement paragraph and `references/review-panel.md` now name the run_command guard, the glob/grep/read_directory scrub, the non-oracle session gate and the agent/agent_output hand-back, which matches `index.ts`. In the final orchestrator Verify, tests passed 116 with 2 skipped, typecheck and lint for `tooling` succeeded, and the regression Verifies of T005/T026/T027/T033 passed after the re-export fix.

Warnings (non-blocking):
- On the three folder-alone line forms, the mod now makes the Claude Code scrub's decision, which is to keep the line. The Log infers rather than measures that a recursive listing below the folder is still withheld at the next header. This is a deliberate change that AC5 allows, and T062's tests were restated in the diff as the Approach requires.

Contract violations (blocking):
- none

## T056 — Stream check-replay's passes and pin the check workflow's CLI install: pass

- ✅ T056/AC1 — in `tools/check-replay.ts` (f5d7b3f), `checkTargets()` reads `check:targets` from package.json, and the `modes` Map adds `--output-style=static` to both modes. A `Map` lookup refuses inherited names, and `replayProblems` matches exact task keys with no `split(':')`. Tests: "run as a command in ci mode, it runs the check targets of package.json twice under ci with static output ...", "... in store mode ...", "run as a command with a mode named after an inherited property, it prints the usage and exits 1", and "an uncached target whose name holds a colon is not counted as cached when its task ran again". The orchestrator Verify ran 20 tests, 20 passed.
- ✅ T056/AC2 — "run as a command, a pass prints its output while the pass is still running". `nxPass` now uses async `spawn` and writes each chunk to the parent stream as it arrives.
- ✅ T056/AC3 — `check.yml` no longer runs `curl ... | bash`. One step, with `if: ${{ matrix.project == 'tooling' }}` written once, checks that the snapshot version is `x.y.z`, runs `npm install --global "@anthropic-ai/claude-code@$version"` (npm checks the registry integrity hash), and keeps the `claude --version` comparison. The check step calls `node tools/check-replay.ts ci "--projects=$PROJECT"` without `--output-style=static`. Run 50660528753 printed `claude --version: 2.1.327 (Claude Code)`.
- ✅ T056/AC4 — the `### .github/workflows/check.yml — T056` entry has `- code review: pending` and `- security review: pending`. The `## Pushed run after T056` block has the run, commit, result and longest-job lines, each pending. The Verify `rg` clauses passed.
- ✅ T056/AC5 — the AGENTS.md check workflow paragraph describes the streaming two-pass script, the skipped second pass and the npm install with its integrity check. The adoption rule row (`.project/build/rebase-adoption.json`, the `lars-gsd-path-guard` adoption-commit hook) was added to "Rules and what enforces them".
- ✅ T056/AC6 — the orchestrator Verify exited 0, so every clause held: no `--output-style=static` in `check.yml`; `npm run check:targets -- -c ci --projects=tooling --output-style=static` exited 0 and printed both required lines; `first-run.md` names run 46516031867; T033's workflow-review entry is still there. T033's regression Verify was retired as superseded by T056.
- ✅ T056/IF1 — the CI record block follows the contract: facts known locally, then the run, commit, result and longest-job lines, each pending, for T025 to fill.
- ✅ T056/IF2 — the workflow review entry was created with both lines pending. The orchestrator reports that thermos, open-code-review, /security-review and the security-audit diff review all ran before the push with no Critical/High/Medium finding. T025 replaces the pending lines, as the contract says.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T057 — Run tooling's tests in CI, give its cached targets their real inputs and close the panel children's gaps: pass

- ✅ T057/AC1 — `project.json` (cf69bda) gives `typecheck` the input `{ "runtime": "node tools/mod-types-hash.ts --digest" }`. It gives `public-paths` the env inputs `GSD_PATH_WORKTREE_ROOT`, `HOME` and `USERPROFILE` plus `{ "runtime": "node tools/public-paths.ts --inputs" }`. `tools/nx-inputs.test.ts` asserts each of the five inputs. The Log records cache misses: "0/1" after an engine-types probe file and after a change to each env input and a placement receipt, then "1/1" replays once each change was undone.
- ✅ T057/AC2 — in `cmdc-panel-child.test.ts`, `--config`, `--mod other-mod`, `--mod=other-mod`, `--plugin-dir`, `--add-dir ..`, `--cloud`, `--resume`, `-c`, `--continue`, `--session` and an unknown flag are each refused before cmdc starts, because the child now allows only `-m`, `--model` and `--effort`.
- ✅ T057/AC3 — `opencode-panel-child.test.ts` "opencode runs under a config that denies reads of the git-ignored store and of anything under it" evaluates the config with OpenCode 2.0.29's last-match rule. The Log and `references/review-panel.md` record the limit that glob and grep rules cannot fence the store.
- ✅ T057/AC4 — `public-paths.test.ts` "a tracked file deleted in the working tree and not staged is skipped, and the other files are still scanned" expects exit 1 for the other file's finding, not exit 2.
- ✅ T057/AC5 — the `ci` configuration of `tooling:test` is removed. Without the store, the coder's clone gave "tests 564, pass 560, fail 0, skipped 4". CI run 50660528753 on Linux with no store gave "tests 575", "pass 571", "fail 0", "skipped 4", and `tooling:overlap` still printed its reason. AGENTS.md quotes "2: Add tooling tests to CI in this milestone when/if possible." and keeps the 2026-11-30 quote for overlap.
- ✅ T057/AC6 — at cf69bda, `docs/records/check-replay.md` ends with `## Pushed run after T057` and its five pending lines, `- tooling:test: pending` included.
- ✅ T057/AC7 — the orchestrator Verify passed (`nx run-many -t typecheck lint public-paths -p tooling` exit 0), and so did the regression Verifies of T005, T023, T024, T056 and T062.
- ✅ T057/IF1 — the CI record block follows the contract, with each line pending for T025.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T058 — Put the calculus browser control skill's scripts under Nx targets and re-prove it: pass

- ✅ T058/AC1 — `.claude/skills/control-calculus-browser/scripts/project.json` declares `typecheck` and `test` (the test runs `node --test .../control.test.mjs`), and `@nx/eslint` infers `lint`. The orchestrator Verify passed `nx run-many -t typecheck lint test -p control-calculus-browser`, and CI job "Check control-calculus-browser" in run 50660528753 succeeded.
- ✅ T058/AC2 — `.nxignore` lost both of its lines (d382f23), so the file is now empty.
- ✅ T058/AC3 — `control.test.mjs` "reports a half-written JSON report as a failing run line, exit 1". SKILL.md documents the `not valid JSON` detail with exit 1, and exit 2 for a state file that cannot be used.
- ✅ T058/AC4 — `features/.proven.json` was added. I ran `node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check` in the review checkout at 9f05d0f: "[OK] run-test-file: fresh", "[OK] runner-page: fresh", exit 0. The Log records the maintain pass: contract check, a live drive, a failing-run drive, refusals and teardown.

Warnings (non-blocking):
- `tooling:lint` runs `eslint .`, which now lints `.claude/skills/control-calculus-browser/scripts` under the shared strict block, but `tooling`'s `default` named input in `project.json` has no `.claude/skills/**`. A change to those scripts alone can therefore replay a stale `tooling:lint` result, which is an AGENTS.md explicit-inputs gap. The new project's own `lint` covers the same files with `{projectRoot}/**/*`, so a lint error still fails CI, and no T058 criterion names this. Fix direction (T025 or a later task, since `project.json` is not in T058's files): add `{projectRoot}/.claude/skills/control-calculus-browser/scripts/**/*` to `tooling`'s lint inputs, or leave that folder out of `tooling`'s eslint command.

Contract violations (blocking):
- none

## T060 — Pin the tooling fixes' new code against mutants and open the rerun's record block: pass

- ✅ T060/AC1 — the Log goes through the 254 `killed by T059` or `killed by T062` lines, file by file, in the seven mutated files that T055, T056 and T057 changed. For each it names the test kept, restated or new: T1-T7, P1-P9, U1-U12, K1-K28 with K21's split, and C1-C10 mapped onto T056's rewritten functions.
- ✅ T060/AC2 — the Log names each new test with its file and the case it pins: the cmdc refusal text, the digest format, `--inputs` given a further argument, a deleted file under `--staged`/`--rev`, five check:targets shapes, the manifest guard, runs of blanks, cached tasks reported one line each, none replayed, no final newline, and configurations that are not objects. The 719359e diff touches only test files (the three `.commandcode/mods/oracle/*.test.ts` changes are formatting) and `docs/records/mutation/tooling.md`.
- ✅ T060/AC3 — `## Last checkpoint after T060` ends `tooling.md`. Its 20 shards match the `stryker.config.json` selection at 719359e: the 5 named files plus the 15 non-test `.ts` files under `.claude/hooks/` and `tools/` (measured with `git ls-tree`). The run lines are pending.
- ✅ T060/AC4 — the orchestrator Verify in the sidecar, which has no store, passed the `node --test` globs and `tooling` typecheck/lint. Check run 50660528753 at 9f05d0f ran the tooling suite with no store, 0 failed, and the format job passed after T060 formatted T055's three test files.
- ✅ T060/IF1 — the CI record block has the run, commit, result and longest-job lines, each pending, for T025.
- ✅ T060/IF2 — the mutation record block has the date, the dispatch command, the config with its Nx configuration, the versions and the shard count, and pending score, counts and survivors lines. Rerun 50660527306 succeeded, and T025 fills the block.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T068 — Give the interpreter's 131072-run limits test room for StrykerJS's initial test run: pass

- ✅ T068/AC1 — `limits.test.ts` (0770e4a) passes `{ timeout: strykerInitialRunTimeoutMs }` (60_000) to that one test. Both the name and the comment refer to StrykerJS's instrumented initial test run.
- ✅ T068/AC2 — the search is unchanged (8 ** 6), and both assertions are kept: `toHaveLength(262_144)` and `longestPath` `toBe(6)`.
- ✅ T068/AC3 — the orchestrator Verify passed `nx run-many -t typecheck lint test -p interpreter`, and so did the regression Verifies of T015, T017, T022, T048/T049 and T054. In mutation run 50638103783 the initial test run passed, as the brief reports.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T069 — Bring the interpreter's mutation shard inside its 15-minute job: pass

- ✅ T069/AC1 — `packages/interpreter/stryker.config.json` (819a046) sets `"timeoutFactor": 1` and `"timeoutMS": 2000`, both below the defaults of 1.5 and 5000. The Log derives the values from StrykerJS v10.1.1's timeout formula and run 50638103783's measured net time, and estimates about 11 minutes. Run 50658379886 at 6404341 succeeded, with StrykerJS done in 7m23s at 98.02% per the brief.
- ✅ T069/AC2 — `mutate`, reporters and thresholds are unchanged, and the diff adds only the two keys, so no ignorer or exclusion. Timed-out mutants keep StrykerJS's default handling as detected.
- ✅ T069/AC3 — `limits.test.ts` did not change in 819a046, so this criterion does not apply. T068's timeout and assertions stay as they were.
- ✅ T069/AC4 — `git diff 885dd03 HEAD -- .github/workflows/mutate.yml` is empty (measured). The third orchestrator Verify passed `nx run-many -t typecheck lint test -p interpreter`, and so did all regression Verifies, T048/T049 included.

Warnings (non-blocking):
- Two of the three finish attempts failed the T048/T049 regression Verify on `smt:test` with z3 "WebAssembly.Memory(): could not allocate memory" in the watchdog test. T069 changes only the interpreter's StrykerJS config, so this is a local memory flake carried over from T053, not a T069 defect. It still deserves a human eye before T025.

Contract violations (blocking):
- none

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none
- warnings worth a human eye: the `tooling:lint` inputs leave out `.claude/skills/control-calculus-browser/scripts` (T058 warning; the owner of `project.json` should fix it); the z3 WebAssembly memory flake in `smt:test`'s watchdog test, which failed two T069 finish attempts.
