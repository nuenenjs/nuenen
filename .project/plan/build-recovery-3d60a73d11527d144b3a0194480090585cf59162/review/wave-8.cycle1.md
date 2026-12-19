# Review — wave 8, cycle 1

Wave verdict: blocked
Cycle: 1
Depth: full
Tasks reviewed: 5

Inspection mode: immutable patch. The brief supplied one combined checkout at review base
e35f0492dbce6fbc2a279b15218fe70db56b161f. Identities, measured: each landing's parent equals its task file's `base`
(964e4ff^ = ab75311, 3b999ab^ = 7ab1409, b4619eb^ = 450bf45, d5332d2^ = 0b0cec4, 49e8e92^ = fca8d66), and every file
judged from the checkout has the blob of the landing that last changed it (`docs/records/check-replay.md` and
`docs/records/workflow-reviews.md` = b4619eb, `docs/records/mutation/tooling.md` = 49e8e92, `.github/workflows/check.yml`,
`AGENTS.md` and `packages/smt/vitest.config.ts` = 964e4ff, `tools/check-replay.ts` and `tools/nx-native-cache.ts` =
d5332d2, `docs/records/precondition-evidence.md` and `references/review-panel.md` = 3b999ab, `tools/cmdc-panel-child.ts`,
`tools/opencode-panel-child.ts` and `.commandcode/mods/oracle/decide.ts` = 49e8e92). No task Verify was re-run; each
task's isolated Verify is read from its Log. Every task commit changes only paths in its `files` list plus its own task
file, and each task file's body above `## Log` is unchanged apart from the orchestrator-owned front-matter fields.

## T023 — Prove the check replay rule on the runner and record the run with all four packages: fail

- ✅ T023/AC1 — `docs/records/check-replay.md` holds `- store targets: ` (local `store` run: exit 0, both passes ran
  `tooling:overlap` and `tooling:test`) and the filled `## Pushed run` block. Checked against check run 50473610930
  (`gh run view --log`, measured): its five `check-replay ci: both passes exited 0; ...` lines match the `- replay: `
  quotes word for word, each package line lists that package's `typecheck`, `lint`, `test` and `test-browser` as
  replayed, and the `tooling` line replays its cached targets and runs `tooling:overlap:ci`, `tooling:test:ci` again;
  `Check formatting` ran `npm exec -- nx format:check --all` and ended success (`- format: `). The record quotes the
  `check` script as `npm run check:targets && nx format:check --all`, which equals package.json (measured).
- ✅ T023/AC2 — `packages/check/vitest.config.ts` names `src/solver.test.ts` and `src/workers-solver.test.ts` with their
  reason, `packages/smt/vitest.config.ts` names `src/z3-adapter.test.ts` with its reason (this landing), and each
  browser config excludes exactly those files; calculus and interpreter have no Node.js-only file and their browser
  configs include `src/**/*.test.ts` (read at the review base).
- ✅ T023/AC3 — orchestrator Verify (sidecar task-t023-verify): pass, exit 0, 7 of 7 tests, among them "a second pass
  that exits 0, replays every cached target and runs the uncached ones again is accepted", "a second pass in which a
  cached target ran again is rejected", "a second pass in which an uncached target replayed is rejected" and "a pass
  that exits non-zero is rejected"; the fixtures are trimmed from check run 50471036661's job log and a local pass
  (`tools/check-replay.test.ts` at 964e4ff).
- ✅ T023/AC4 — `- left out: ` quotes both lines in the required one-line shape; the run log holds each line verbatim
  (measured, four occurrences each). `- claude --version: ` quotes "claude --version: 2.1.327 (Claude Code)", present in
  the `tooling` job's log (measured). The run is green with all seven jobs success.
- ❌ `.github/workflows/check.yml`'s project jobs run `node tools/check-replay.ts ci --projects=<project>` with `--output-style=static`, AGENTS.md's check workflow bullet names that step and the flag, and this change has its workflow review entry, filled before the landing is pushed. — found: the step (`.github/workflows/check.yml:104`) and the AGENTS.md bullet hold, and the four reviews finished before the change ran (review outputs 09:56:24Z to 09:59:21Z, check run 50473610930 created 09:59:27Z, per the orchestrator's answer in T061's Log), but the entry was not filled before the push: at the pushed commit 7ab1409 the `### .github/workflows/check.yml — T023` entry reads `- code review: pending` and `- security review: pending` (`git show 7ab1409:docs/records/workflow-reviews.md`, measured), and T061 filled it later in b4619eb, whose text says "this entry was written after that push" (`docs/records/workflow-reviews.md`). The same criterion failed in the earlier cycle 1 review because the entry read `pending`; it now fails for a different reason, the order, which no later commit can change.
  fix: no product change can satisfy this text. Take it to Lars: an INTENT correction that records the T023 entry as
  filled after the push, with all four reviews completed before check run 50473610930 ran the change, lets the next
  review dispose of T023/AC5 by that `Cn`; or the planner amends T023's acceptance 5 to the route T061 carries.
- ✅ T023/IF1 — `check:targets`, `check` and `check:ci` read as the contract says (package.json, measured; the list also
  holds `public-paths` from an earlier task); every job sets `timeout-minutes` of 10 or 15
  (`.github/workflows/check.yml:23`, `:51`, `:109`); the project step runs `node tools/check-replay.ts ci
  "--projects=$PROJECT" --output-style=static`.
- ✅ T023/IF2 — the step passes `--output-style=static`, and `ci` mode appends the step's arguments to both passes
  (`tools/check-replay.ts:156-157`); the run log shows each task's output.
- ✅ T023/IF3 — `docs/records/check-replay.md` was created with `- run: pending` and `- result: pending` (964e4ff) and now
  reads `- run: `, `- commit: `, `- result: success`, `- longest job: ` plus the lines AC1 and AC4 name, each checked
  against the run above; longest job 68 s (`Check calculus`, 10:00:33Z to 10:01:41Z, measured).
- ❌ Workflow review entry: `docs/records/workflow-reviews.md` holds one `### <workflow file> — <task id>` section per task that changes a workflow, which the task creates with `- code review: pending` and `- security review: pending`; before pushing the landing, the orchestrator runs a code review and a security review of the task's workflow diff and replaces each line with its verdict and the findings with their dispositions, leaving no open non-cosmetic finding. — found: the task created the section with both `pending` lines (964e4ff), but the lines were replaced after the push (pending at 7ab1409, filled by b4619eb), and the filled entry keeps three non-cosmetic findings open: "Quality review: three major maintainability findings ... Open, carried by T056 as milestone review findings 27, 28 and 29" (`docs/records/workflow-reviews.md`, T023 entry), among them piped output that leaves an empty step log when a pass is stopped and a second pass that runs after a failed first.
  fix: the open findings close when T056 fixes 27, 28 and 29 and T025 updates the entry (the route T061's contract
  names); the before-push order needs the same Lars ruling as T023/AC5.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T024 — Record tooling's last-checkpoint mutation run and the panel wrappers' evidence: pass

- ✅ T024/AC1 — `docs/records/precondition-evidence.md` (3b999ab) shows the restore commit ff4eb76 adding the five mod
  files, check run 50473610930 green at a descendant (`ci` configuration, as SC9's record splits the check), the
  wrappers' 50 tests passing with the restriction tests named per wrapper, `- opencode shell probe: ` with the refusal
  of shell and write and empty `git status --short` before and after, `- cmdc shell probe: ` with the credit wait, the
  plan panel file named as produced by the OpenCode wrapper with `review_panel.py merge` exit 0, and the lockfile entry
  with its `sha512-` integrity.
- ✅ T024/AC2 — orchestrator Verify (sidecar task-t024-verify): pass, 50 of 50, including "run as a command, a stopped
  opencode child makes the wrapper exit non-zero and leave no output file"; the cmdc twin and the existing non-zero-exit
  tests ("a failed cmdc run fails and leaves no output file", "a failed opencode run fails and leaves no output file,
  even with a text reply") are in the same run.
- ✅ T024/AC3 — the `## Last checkpoint after T024` block names run 50474474576 (`mutate.yml`, created
  2026-12-19T10:08:27Z, after T024's landing at 10:08:05Z; ref input 3b999ab in the log, measured), success with all 21
  jobs green, the pinned runner, config and Nx configuration, 20 shards including `tools/check-replay.ts`, score 81.00
  and counts 2403, 303, 18, 265 (runtime errors 8). Measured: the 20 shards' `All files` rows in the run log sum to
  exactly those counts, (2403+18)/2989 = 81.00, and all 20 shards print "Initial test run succeeded". The block holds
  495 survivor lines covering 568 mutants (303 + 265); per file the mutant sums equal the run's survived plus
  no-coverage counts in T059's and T062's Context, and every line matches the contract's shape with a disposition
  (`killed by T059` 266, `killed by T062` 173, `equivalent` 52 lines each with a reason, `removed by T062` 4).
- ✅ T024/IF1 — the block was created with `- run: pending` and `- result: pending` and now reads run, full commit,
  `- result: success` and `- longest job: 1.8 minutes` (`tools/source-overlap.ts`, 10:09:28Z to 10:11:13Z, measured).
- ✅ T024/IF2 — the block gives date, dispatch as run (read back from the log's inputs), config and Nx configuration,
  StrykerJS and runner versions, shard count, score and summed counts, and each survivor with a disposition; `tooling`
  has no Browser Mode config, so no `- chromium-only test: ` line applies.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T059 — Dispose of the mutation survivors in tooling's check, shard, cache and path scripts: pass

- ✅ T059/AC1 — the block names run 50474474576, commit 3b999ab568f663a603b8b8dff23d51165c094da9, `- result: success`,
  score and counts (checked under T024/AC3); survivor mutants per file: `tools/check-replay.ts` 140,
  `tools/mutate-shards.ts` 119, `tools/nx-native-cache.ts` 44, `tools/local-paths.ts` 33, equal to 28+112, 43+76, 7+37
  and 27+6 (measured from the record).
- ✅ T059/AC2 — every `killed by T059` line names a legend key ([C1]-[C10], [M1]-[M15], [N1]-[N9], [L1]-[L7]); the Log's
  cycle entry names each key's test and the record names its mutants. Measured: every legend title exists in its test
  file, and each one is in an added line of d5332d2 except [M8] and [N1], whose bodies d5332d2 changes (stderr
  assertion sharpened; the test now runs on Linux with `locateEntry(hostBindingPackage)`). Kills are reasoned from each
  mutant's diff, as the brief allows; T060 measures them.
- ✅ T059/AC3 — orchestrator Verify (sidecar task-t059-verify): pass, exit 0; `node --test` on the four files 98 pass, 2
  skipped, 0 fail; `nx run-many -t typecheck lint -p tooling` succeeded.
- ✅ T059/IF1 — the run's lines are filled per the CI record contract (checked under T024/IF1).
- ✅ T059/IF2 — the four files' lines use the contract's shape and disposition prefixes (measured, no line outside the
  shape). The product changes keep behaviour: `npm` in `tools/check-replay.ts` is exported and takes `platform`,
  defaulting to `process.platform`, with the same two spawn branches; `locateEntry` takes the binding package,
  defaulting to the same `@nx/nx-win32-${process.arch}-msvc`; `nxVersion` reads the same `nx/package.json`, now passed
  as a path (d5332d2).

Warnings (non-blocking):
- [C8] and [N3] skip on Windows and [N1], [N2], [N8], [N9] take Linux paths that were not run on Linux (T059 Log); if
  one fails on the runner, StrykerJS's initial test run fails for every `tooling` shard in T060's rerun.

Contract violations (blocking):
- none

## T061 — Fill T023's pushed-run record and workflow review entry from the finished run and reviews: pass

- ✅ T061/AC1 — `## Pushed run` reads the run address, commit 7ab14092b97f658129a732417d33b47c809427f9, `- result:
  success`, `- longest job: 1.1 minutes`, and the `- replay: `, `- format: `, `- left out: ` and `- claude --version: `
  lines, each found in check run 50473610930's log (measured; see T023/AC1 and AC4). The run's head SHA, status and
  conclusion match (`gh run view --json`, measured).
- ✅ T061/AC2 — the T023 entry gives the review date (2026-12-19), each review's verdict, the open findings 27, 28 and 29
  with their carrier T056, and the order from the orchestrator's answer; no line reads `pending`.
- ✅ T061/AC3 — neither the `## Pushed run` block nor the T023 entry holds a line ending in `: pending` (read at the
  review base); orchestrator Verify (sidecar task-t061-verify, after the Verify repair): pass, exit 0.
- ✅ T061/IF1 — the record's lines follow the CI record contract as revised for the rebase adoption.
- ✅ T061/IF2 — the entry replaces both lines with verdicts and findings with dispositions; under this revised contract
  T025 closes the entry with no open non-cosmetic finding, so the open 27, 28 and 29 are T025's to settle, not T061's.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T062 — Dispose of the mutation survivors in tooling's guards, panel children and remaining tools: pass

- ✅ T062/AC1 — survivor mutants per file match T062's Context: hook-input 2, oracle-guard hook 3, hand-back 3, guard mod
  `decide.ts` 11, `paths.ts` 5, scrub mod 2, Command Code `decide.ts` 59, `scrub.ts` 13, `cmdc-panel-child.ts` 21,
  `mod-types-hash.ts` 18, `opencode-panel-child.ts` 24, `panel-file.ts` 7, `public-paths.ts` 53, `source-overlap.ts` 3,
  `store-check.ts` 6, `temp-dir.ts` 2 (measured); all 20 shard files have lines, and every line in the contract's shape
  carries a disposition.
- ✅ T062/AC2 — every `killed by T062` line names a legend key ([H1]-[H4], [G1]-[G8], [S1]-[S2], [K1]-[K28], [P1]-[P14],
  [T1]-[T7], [U1]-[U12], [O1]-[O8]); every legend title exists in its test file and in an added line of 49e8e92
  (measured, all 124 legend keys across both tasks resolve). The Log gives the kill reasoning per group; kills are
  reasoned, as the brief allows.
- ✅ T062/AC3 — orchestrator Verify (sidecar task-t062-verify, without the store): pass, exit 0, 503 pass, 5 skipped, 0
  fail; typecheck and lint succeeded. The final regression Verifies of T005, T026 and T027 pass (earlier attempts
  failed on `tooling:public-paths`); `node tools/public-paths.ts` exits 0 at the review base (measured).
- ✅ T062/IF1 — no new run lines; the block's run lines stay as T059 filled them.
- ✅ T062/IF2 — the sixteen files' lines use the shape and prefixes; the four `removed by T062` lines name the code that
  went. Behaviour kept: `runCmdcProcess` and `runOpencodeProcess` are exported with a `platform` parameter defaulting
  to `process.platform`, spawn branches unchanged; `isGatedAgent` and the `oracleAgents` set it alone read are removed
  from `.commandcode/mods/oracle/decide.ts`, and nothing at fca8d66 called it (`git grep` over code, measured;
  `.commandcode/mods/oracle/index.ts` keeps its own `gatedAgents` set).

Warnings (non-blocking):
- T055 (wave 19, pending) names `isGatedAgent` (`decide.ts:207`) in its Context and Approach ("Gate every session except
  the oracle agents' (`isGatedAgent`)"); the function no longer exists, so T055's coder must add the check back or use
  `index.ts`'s `gatedAgents`.
- The panel-child, `mod-types-hash`, `store-check` and `public-paths` tests were written for both hosts but ran on
  Windows only (T062 Log); the same initial-test-run risk as T059's applies to T060.
- T062's Log says "568 survivor lines"; the record holds 495 lines for 568 mutants (wording only).

Contract violations (blocking):
- none

## Intent coverage

### SC2 — The restored oracle mod is a tracked folder in its own commit, `npm run check` exits 0 after that commit, and the wrapper's tests pass, including one showing the child's shell tool stays blocked; one panel file produced through the wrapper parses under `review_panel.py`; the lockfile records the pinned runner tarball with its integrity hash.: pass
- ✅ T024/AC1 evidence: restore commit ff4eb76, check run 50473610930 green, wrapper tests 50 of 50 with the restriction
  tests named, OpenCode probe refused shell and write, the panel file parsed by `review_panel.py merge` (exit 0), the
  runner tarball's lockfile entry with integrity. Held-out E2: T024's recorded Verify shows "run as a command, a stopped
  opencode child makes the wrapper exit non-zero and leave no output file" passing, with its cmdc twin and both
  non-zero-exit tests in the same 50-pass run.

### SC9 — `npm run check` exits 0 with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, without `--skip-nx-cache` or `NX_DAEMON=false`; every browser-capable test file passes in Chromium and each Node.js-only file is named with its reason in its Vitest config.: pass
- ✅ Shown in parts per T023/AC1: each project job of check run 50473610930 ran the target list twice under `-c ci` and
  exited 0 with the four packages' four targets, the format job passed, and the store targets passed twice locally;
  `tools/check-replay.ts` passes neither flag (read). T023/AC2 covers the Node.js-only files. Held-out E13: T023's
  recorded Verify shows "a second pass that exits 0, replays every cached target and runs the uncached ones again is
  accepted" and the three rejection tests passing (7 of 7).

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: pass
- ✅ `tooling`: T024/AC3 (run 50474474576 success, every survivor dispositioned). The packages: `docs/records/mutation/`
  `calculus.md`, `check.md`, `smt.md` and `interpreter.md` each hold a `last checkpoint after T048` block with
  `- result: success` (run 50437349798), and `calculus.md`'s Browser Mode rerun after T036 reads `- chromium-only test:
  packages/calculus/src/chromium-only.test.ts passed in the initial test run`.

### SC12 — At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a pushed commit completes green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each store-dependent target and how it was handled.: pass
- ✅ Check run 50473610930 (push, `ubuntu-latest`, head 7ab1409) completed success with all seven jobs green; the replay
  lines list the four packages' four targets, and the log prints "tooling:test left out under the ci configuration:
  ..." and "tooling:overlap left out under the ci configuration: ..." (measured); the checkout holds no store file, and
  the left-out targets echo their reason rather than run against a stand-in (N1).

## Summary for orchestrator

- blocked findings: T023/AC5 and T023/IF4, both in `docs/records/workflow-reviews.md` (T023 entry): the entry was
  filled after the push (pending at 7ab1409, filled by b4619eb), and IF4 also keeps findings 27, 28 and 29 open. No
  product code fails; the order cannot be repaired by any task, so it needs a Lars ruling (an INTENT correction to
  dispose of both claims) or a plan amendment of T023's acceptance 5 and interface bullet to the T061 and T025 route.
- repeat offenders: T023/AC5 failed in the earlier cycle 1 review on `pending` lines and fails now on the order; the
  earlier review already said the order "cannot now be repaired". Possible plan defect: T023's text was not amended
  when the repair moved the fill to T061.
- warnings worth a human eye: T055 names the removed `isGatedAgent`; T059's and T062's Linux-side tests ran on Windows
  only, so T060's rerun may fail its initial test run on the runner.
