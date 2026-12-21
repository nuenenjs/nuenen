# Review — wave 8, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 5

Inspection mode: immutable patch. The sidecar is at review base 79eeb9b. Each landing was read with `git show` on its
recorded commit, and each landing's parent equals the task file's `base`: T023 964e4ff^ = ab75311, T024 3b999ab^ =
7ab1409, T059 d5332d2^ = 0b0cec4, T061 b4619eb^ = 450bf45, T062 49e8e92^ = fca8d66 (measured). None of the five is in
`.project/build/rebase-adoption.json`, and each one is an ancestor of the review base. The CI records that later tasks
filled (`docs/records/check-replay.md`, `docs/records/workflow-reviews.md`, `docs/records/mutation/tooling.md`) are read
at the review base, as the brief directs. The run lines were checked against `gh run view` and the job logs (measured).
Each task commit changes its task file only in the orchestrator fields (`status`, `agent`, `base`) and by appending
Log lines (measured: the only removed lines are the three pending front-matter values).

## T023 — Prove the check replay rule on the runner and record the run with all four packages: pass

- ✅ T023/AC1 — `docs/records/check-replay.md` at the review base: `- store targets: ` gives the local `store` run (exit
  0, both passes ran `tooling:overlap` and `tooling:test`, "the second replayed none and ran tooling:overlap,
  tooling:test again"), and quotes the `check` script and the `check:targets` list. `## Pushed run` (filled by T061)
  has the `- replay: ` line with five quotes, one per project job, and the `- format: ` line. I measured each quote
  against the job logs of run 50473610930: the five `check-replay ci: both passes exited 0; ...` lines match
  byte-for-byte. The four package lines list `typecheck`, `lint`, `test` and `test-browser` as replayed, and the
  tooling line has "ran tooling:overlap:ci, tooling:test:ci again". `gh run view` shows `Check formatting` concluded
  `success`. `package.json` at 964e4ff: `"check": "npm run check:targets && nx format:check --all"`.
- ✅ T023/AC2 — at 964e4ff, `packages/check/vitest.config.ts` names `src/solver.test.ts` and
  `src/workers-solver.test.ts` with their reason. `packages/smt/vitest.config.ts` (this diff, lines 3-4) names
  `src/z3-adapter.test.ts` with its reason. Each browser config excludes exactly those files and includes
  `src/**/*.test.ts`. calculus (18 test files) and interpreter (7) have no Node.js-only file and no exclude.
- ✅ T023/AC3 — `tools/check-replay.test.ts` (964e4ff) builds its fixtures from check run 50471036661's tooling job
  log and from local passes. It accepts the replay and rejects a non-zero pass, a cached task that ran again, an
  uncached task that replayed, a differing task list and passes with no task header. The orchestrator Verify in the
  T023 Log shows 7 tests, 7 pass, 0 fail under `node --test`.
- ✅ T023/AC4 — `- left out: "tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds"; "tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds"`
  is on one line, and both quotes appear verbatim in job 155740238210's log. `- claude --version: ` quotes
  "claude --version: 2.1.327 (Claude Code)", which is also in that log (measured). Run 50473610930: conclusion
  `success`, every job green, head 7ab14092b97f658129a732417d33b47c809427f9, a descendant of 964e4ff by one build
  commit (measured).
- ✅ T023/AC5 (the workflow step and the AGENTS.md bullet) — `.github/workflows/check.yml:104` at 964e4ff runs
  `node tools/check-replay.ts ci "--projects=$PROJECT" --output-style=static`. AGENTS.md's check-workflow bullet
  names `node tools/check-replay.ts ci --projects=<project> --output-style=static`. The entry
  `### .github/workflows/check.yml — T023` exists and is filled at the review base.
- T023/AC5, T023/IF4 — disposition: Lars, 2026-12-20 (C8): the T023 workflow review is accepted as done in substance.
  The four reviews finished by 09:59:21Z (the review files' write times, per the brief), before run 50473610930 was
  created at 09:59:27Z (measured with `gh run view`). T061 wrote the entry after the push. Findings 27, 28 and 29
  remain open and are carried by T056, which is pending and whose acceptance 1 and 2 name findings 27, 28, 29 and 46
  (measured).
- ✅ T023/IF1 — `package.json` at 964e4ff holds the `check:targets`, `check` and `check:ci` scripts. The check
  workflow keeps one job per project, the step is T023's `check-replay.ts ci`, one format job runs
  `nx format:check --all`, and `timeout-minutes` is 10, 15 and 10 (`check.yml:23,51,109`).
- ✅ T023/IF2 — the step passes `--output-style=static`. `check-replay.ts` passes the step's arguments to both
  passes (`npm([...command, ...args])` twice), and the job logs print each task's output, including the left-out
  lines (measured).
- ✅ T023/IF3 — `## Pushed run` now reads `- run: https://github.com/nuenenjs/nuenen/actions/runs/50473610930`,
  `- commit: 7ab14092...`, `- result: success` and `- longest job: 1.1 minutes` (`Check calculus`, 10:00:33Z to
  10:01:41Z, 68 s, which is the longest job by the run's job times, measured), plus the lines AC1 and AC4 name.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: 964e4ff changes only files in T023's `files` list and its task file.

## T024 — Record tooling's last-checkpoint mutation run and the panel wrappers' evidence: pass

- ✅ T024/AC1 — `docs/records/precondition-evidence.md` (3b999ab) records the following:
  - ff4eb76 adds `.commandcode/mods/oracle/` in its own commit (an ancestor of 7ab1409, measured).
  - Check run 50473610930 at 7ab1409 is green (measured).
  - The wrapper tests pass (50 of 50), and the tests that pin each restriction are named: plan mode with the firewall
    mod for `cmdc`, and the read/glob/grep-only config for OpenCode.
  - `- opencode shell probe: ` shows the child refused both the shell command and the file, with empty
    `git status --short` output before and after.
  - `- cmdc shell probe: waits for Command Code credits`.
  - The plan panel file was produced through `tools/opencode-panel-child.ts`, and `review_panel.py merge` re-parsed
    it with exit 0.
  - The `package-lock.json` entry for the runner tarball carries its `sha512-DHW66...` integrity, which matches
    `package-lock.json` at 3b999ab (measured).
- ✅ T024/AC2 — the stopped-child tests are in this diff, one per wrapper: "run as a command, a stopped cmdc child
  makes the wrapper exit non-zero and leave no output file" and the same for opencode. Each uses a fake harness that
  kills itself with SIGKILL and asserts it started. Both assert `child.status !== 0` and an empty work folder. The
  non-zero-exit tests already existed. The orchestrator Verify shows 50 pass, 0 fail.
- ✅ T024/AC3 — the `## Last checkpoint after T024` block of `docs/records/mutation/tooling.md` at the review base
  holds the date, the dispatch command, the config and Nx configuration, StrykerJS 10.1.1 with the vendored runner,
  20 shards (`tools/check-replay.ts` among them), score 81.00 and the four counts.
  - Run 50474474576 was created at 10:08:27Z, after T024's landing at 10:08:05Z. Its conclusion is `success` with
    21 jobs green. The longest job is `Mutate tooling tools/source-overlap.ts` at 105 s. The check-replay shard's log
    names ref 3b999ab568f663a603b8b8dff23d51165c094da9 and "Initial test run succeeded. Ran 398 tests" (all
    measured).
  - Every survivor has a disposition. I summed the survivor lines per file, counting a group as its stated number of
    mutants: 568 mutants over 20 files. Each file's sum equals the survived plus no-coverage counts in T059 and T062's
    Context. Every line carries `killed by T059` (266), `killed by T062` (173), `equivalent` (52) or
    `removed by T062` (4), and no `pending` line is left (measured).
- ✅ T024/IF1 — the block carries `- run: `, `- commit: `, `- result: success` and `- longest job: 1.8 minutes`
  from the run.
- ✅ T024/IF2 — the block follows the mutation record contract: it gives the date, the dispatch command as run,
  `stryker.config.json` with Nx configuration none, the versions, the shard count, the score, the summed counts, and
  each survivor with a disposition. No Browser Mode config is involved, so no chromium-only line applies.

Warnings (non-blocking):
- `docs/records/precondition-evidence.md` says the check workflow "runs `npm run check:targets -- -c ci` per
  project". At 7ab1409 the step runs `node tools/check-replay.ts ci`, which runs that command twice. The statement
  is outdated but does not change the SC2 claim.

Contract violations (blocking):
- none: 3b999ab changes only test files, the two records and `references/review-panel.md` from T024's list, plus
  its task file.

## T059 — Dispose of the mutation survivors in tooling's check, shard, cache and path scripts: pass

- ✅ T059/AC1 — the block names run 50474474576, commit 3b999ab568f663a603b8b8dff23d51165c094da9, `- result: success`,
  score 81.00 and the counts 2403, 303, 18 and 265. The four files' survivor lines sum to the following mutants
  (measured), each line with a disposition:
  - `tools/check-replay.ts`: 140 (28 + 112)
  - `tools/mutate-shards.ts`: 119 (43 + 76)
  - `tools/nx-native-cache.ts`: 44 (7 + 37)
  - `tools/local-paths.ts`: 33 (27 + 6)
- ✅ T059/AC2 — each `killed by T059` line names a legend key, for example `[C1]`, and the record's legend gives the
  key's test file and title. The T059 Log names each key with its test file and gives the kill reasoning from each
  mutant's diff, as the brief accepts. I checked every legend title (124 keys across T059 and T062) against the
  added lines of d5332d2 and 49e8e92, and each one is present (measured by their first 30 characters). Examples:
  "a task header is read in each form Nx and the runner print it" (`tools/check-replay.test.ts`), and d5332d2 adds 10
  new tests to that file.
- ✅ T059/AC3 — the orchestrator Verify in the Log ran `node --test` on the four test files: 98 pass, 2 skipped on
  Windows, 0 fail. `nx run-many -t typecheck lint -p tooling` succeeded. Separately, `node tools/public-paths.ts
  --rev d5332d2` exits 0 (measured).
- ✅ T059/IF1 — the run lines `- run: `, `- commit: `, `- result: ` and `- longest job: ` are filled from the run
  (see T024/IF1).
- ✅ T059/IF2 — the survivor lines follow `  - survivor: <file> <mutator> at <line>:<column>: <disposition>`, with
  ` (<n> mutants)` for groups. Every one of them matches the disposition pattern (measured).

Warnings (non-blocking):
- The Log records that four of the new tests ([C8], [N1], [N2], [N3] with [N8]/[N9]) take Linux-only paths or skip on
  Windows and were never run on Linux. `tooling:test` is left out of the check workflow, so the first Linux run is
  T060's mutation rerun. If one of them fails there, every tooling shard's initial test run fails.
- AC2 wants the test named "in the Log beside the mutant". The Log names tests by legend key, and the record puts each
  key beside its mutant. The trace is complete, but it is indirect.

Contract violations (blocking):
- none: d5332d2 changes only files in T059's list and its task file. The product changes are an exported `npm` that
  takes the platform, a `locateEntry` that takes the binding package, and an exported `nxVersion`. Each keeps its old
  default, so behaviour is unchanged.

## T061 — Fill T023's pushed-run record and workflow review entry from the finished run and reviews: pass

- ✅ T061/AC1 — `## Pushed run` reads
  `- run: https://github.com/nuenenjs/nuenen/actions/runs/50473610930`,
  `- commit: 7ab14092b97f658129a732417d33b47c809427f9`, `- result: success` and a `- longest job: ` line. It also holds
  `- replay: `, `- format: `, `- left out: ` and `- claude --version: `, each checked against run 50473610930's job
  logs (see T023/AC1 and T023/AC4, measured).
- ✅ T061/AC2 — the `### .github/workflows/check.yml — T023` entry gives these facts:
  - the scope reviewed and that the reviews completed by 2026-12-19T09:59Z, before the run was created at 09:59:27Z;
  - the code review: date 2026-12-19, its reviewers, verdict "No blocker and no security finding", and findings 27,
    28 and 29 open, carried by T056;
  - the security review: date 2026-12-19, `/security-review` with no finding, and the security-audit diff review with
    0 findings.
  
  Both orchestrator answers in T061's Log are the source, and none of its lines reads `pending`.
- ✅ T061/AC3 — neither T023's `## Pushed run` block nor its entry has a line ending in `: pending` at the review base
  (read in full above).
- ✅ T061/IF1 — the CI record lines become the run address, the full SHA, `success` and the longest job, plus the
  lines named in the acceptance criteria, each quoted from the log.
- ✅ T061/IF2 — the entry exists in the `### <workflow file> — <task id>` shape. T023 created it with pending lines,
  and it now gives each review's verdict and the findings with their dispositions.
  - The reviews (09:56:24Z to 09:59:21Z) precede the run (09:59:27Z). The commit to the working branch (964e4ff,
    09:53:41Z) came first, which AGENTS.md's "before it runs or lands on `main`" allows.
  - The clause "leaving no open non-cosmetic finding" falls to T025, which this bullet names as the closing actor.
    Findings 27 to 29 are carried by T056, which is pending, and C8 accepts this state for T023's entry.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: b4619eb changes only `docs/records/check-replay.md`, `docs/records/workflow-reviews.md` and its task file.

## T062 — Dispose of the mutation survivors in tooling's guards, panel children and remaining tools: pass

- ✅ T062/AC1 — every survivor of the sixteen files has a disposition (measured, mutants per file):

  | File | Mutants |
  |------|---------|
  | `.claude/hooks/hook-input.ts` | 2 |
  | `.claude/hooks/oracle-guard.ts` | 3 |
  | `.claude/hooks/oracle-hand-back.ts` | 3 |
  | `.claude/mods/oracle-guard/hooks/decide.ts` | 11 |
  | `.claude/mods/oracle-guard/hooks/paths.ts` | 5 |
  | `.claude/mods/oracle-scrub/hooks/scrub.ts` | 2 |
  | `.commandcode/mods/oracle/decide.ts` | 59 |
  | `.commandcode/mods/oracle/scrub.ts` | 13 |
  | `tools/cmdc-panel-child.ts` | 21 |
  | `tools/mod-types-hash.ts` | 18 |
  | `tools/opencode-panel-child.ts` | 24 |
  | `tools/panel-file.ts` | 7 |
  | `tools/public-paths.ts` | 53 |
  | `tools/source-overlap.ts` | 3 |
  | `tools/store-check.ts` | 6 |
  | `tools/temp-dir.ts` | 2 |

  Each count equals the survived plus no-coverage count in Context. All 20 shard files have survivor lines, and every
  survivor line carries a disposition.
- ✅ T062/AC2 — each `killed by T062` line names a legend key ([H1] to [O8]). Every key's titled test is in 49e8e92's
  added lines, for example "a folder made by tempDir and removed before the process exits lets it exit cleanly" and
  the new `.commandcode/mods/oracle/firewall.test.ts` suites (measured). The kill reasoning per mutant is in the Log
  and the record.
- ✅ T062/AC3 — the last orchestrator Verify in the Log ran `node --test` over the hooks, mods, Command Code mod and
  `tools` tests in the sidecar: 503 pass, 5 skipped, 0 fail. The sidecar is a fresh worktree, which holds no
  git-ignored store (inferred). `nx run-many -t typecheck lint -p tooling` succeeded.
  - The earlier regression Verify of T005, T026 and T027 failed on `tooling:public-paths` twice. The last round
    passed all three (6 of 6 tasks succeeded).
  - `node tools/public-paths.ts --rev 49e8e92` exits 0 (measured).
- ✅ T062/IF1 — the run lines are as in T024/IF1, and T062 adds survivor lines only.
- ✅ T062/IF2 — the survivor lines follow the contract's shape. Each `removed by T062` line (11:51, 207:70, 208:27,
  208:40) goes with the deletion of the uncalled `isGatedAgent` and its set, 5 lines removed from
  `.commandcode/mods/oracle/decide.ts` in this diff.

Warnings (non-blocking):
- The Log says the panel-child, mod-types-hash, store-check and public-paths tests have Linux branches that were run
  on Windows only. As with T059, their first Linux run is T060's mutation rerun.

Contract violations (blocking):
- none: 49e8e92 changes only files in T062's list and its task file. `.commandcode/mods/oracle/firewall.test.ts`
  falls under the listed folder `.commandcode/mods/oracle`. `runCmdcProcess` and `runOpencodeProcess` are now
  exported and take the platform, with their old default.

## Intent coverage

### SC2 — The restored oracle mod is a tracked folder in its own commit, `npm run check` exits 0 after that commit, and the wrapper's tests pass, including one showing the child's shell tool stays blocked; one panel file produced through the wrapper parses under `review_panel.py`; the lockfile records the pinned runner tarball with its integrity hash.: pass

- ✅ `docs/records/precondition-evidence.md` (T024) records the following:
  - ff4eb76 adds only the mod folder plus the changes that connect it to `tooling`.
  - Check run 50473610930 is green at its descendant 7ab1409. The `ci` configuration shows the check, and the wrapper
    tests that `tooling:test` covers are recorded locally (50 of 50).
  - The OpenCode shell probe shows the child refusing both the shell command and the file. The `cmdc` probe waits for
    credits, and `references/review-panel.md:27` makes step 1 count only after it passes.
  - The plan panel's file re-parses under `review_panel.py merge` with exit 0.
  - The lockfile has the tarball's integrity.
- ✅ E2 (held-out): the stopped-child and failed-child tests for both wrappers pass in the orchestrator Verify output
  in T024's Log (50 pass, 0 fail). One example is "run as a command, a stopped opencode child makes the wrapper exit
  non-zero and leave no output file".

### SC9 — `npm run check` exits 0 with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, without `--skip-nx-cache` or `NX_DAEMON=false`; every browser-capable test file passes in Chromium and each Node.js-only file is named with its reason in its Vitest config.: pass

- ✅ The record shows the check in parts, as T023/AC1 sets out:
  - In run 50473610930, each project job ran both passes, exited 0, and has the four packages' four targets in its
    replay line.
  - The format job succeeded.
  - The store targets ran twice locally with exit 0.
  - The workflow step and `check-replay.ts` pass neither `--skip-nx-cache` nor `NX_DAEMON=false`.
  - The `test-browser` jobs passed in Chromium on the runner, and each Node.js-only file is named with its reason
    (T023/AC2).
- ✅ E13 (held-out): the orchestrator Verify output for `tools/check-replay.test.ts` in T023's Log reads 7 pass, 0
  fail. It includes the accepted replay and the rejections of a cached task run again and an uncached task replayed.

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: pass

- ✅ `tooling`: the `## Last checkpoint after T024` block records run 50474474576. It was dispatched after T024
  landed, has 20 shards with the initial test run passed, and gives all 568 survivors a disposition (T024/AC3,
  measured).
- ✅ The four packages' last-checkpoint blocks are recorded with `result: success`:
  - `docs/records/mutation/calculus.md`: "Node.js config, last checkpoint after T048".
  - `check.md`, `smt.md` and `interpreter.md`: the same heading, run 50437349798.
  - The browser-config block "Browser Mode config, rerun after T036" in `calculus.md:146` reads
    `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`.

### SC12 — At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a pushed commit completes green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each store-dependent target and how it was handled.: pass

- ✅ Run 50473610930 ran for pushed commit 7ab1409 on `ubuntu-latest` (`check.yml:50`). Its conclusion is `success`
  with every job green.
  - The four package jobs replay `typecheck`, `lint`, `test` and `test-browser`.
  - The `tooling` job log has "tooling:test left out under the ci configuration: ..." and "tooling:overlap left out
    under the ci configuration: ..." (measured, 4 times each). The record quotes them.
  - N1: the left-out targets print their reason and do not run against a stand-in. The run's checkout comes from git,
    where the store is git-ignored.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none
- warnings worth a human eye:
  - T059 and T062 added tests whose Linux branches have never run. `tooling:test` is not in the check workflow, so
    T060's mutation rerun is their first Linux run. A failure there stops every tooling shard's initial test run.
  - `docs/records/precondition-evidence.md` describes the check step as it was before T023.
