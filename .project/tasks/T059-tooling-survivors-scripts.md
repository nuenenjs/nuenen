---
id: T059
title: Dispose of the mutation survivors in tooling's check, shard, cache and path scripts
wave: 8
deps: [T024]
status: done
agent: build_T059
base: 0b0cec4555d7ead03537fada4af883e728598449
worktree: null
task_branch: null
files:
  - tools/check-replay.ts
  - tools/check-replay.test.ts
  - tools/mutate-shards.ts
  - tools/mutate-shards.test.ts
  - tools/nx-native-cache.ts
  - tools/nx-native-cache.test.ts
  - tools/local-paths.ts
  - tools/local-paths.test.ts
  - docs/records/mutation/tooling.md
---

# T059 — Dispose of the mutation survivors in tooling's check, shard, cache and path scripts

## Context

T024's last-checkpoint `mutate.yml` run of `tooling` left 568 survivors. The run's facts, as T025's first attempt read
them on 2026-12-19: run https://github.com/nuenenjs/nuenen/actions/runs/50474474576 at commit
3b999ab568f663a603b8b8dff23d51165c094da9 (T024's landing; the workflow file ran from df81237), result success, all 21
jobs green, longest job 1.8 minutes (`Mutate tooling tools/source-overlap.ts`), 20 shards, initial test run passed in
each, score 81.00 (covered 88.88; 2997 mutants), killed, survived, timed out, no coverage 2403, 303, 18, 265 (runtime
errors 8). Each mutant is listed in its shard's report artifact `mutation-node-tooling-<file>` (kept until
2027-03-19); confirm the facts against the run before writing them. This task takes the four files with the most:
`tools/check-replay.ts` (28 survived, 112 no coverage), `tools/mutate-shards.ts` (43, 76), `tools/nx-native-cache.ts`
(7, 37) and `tools/local-paths.ts` (27, 6); T062 takes the other sixteen. Both run in wave 8, on the code as T024
left it, because wave 8's cycle 1 review (2026-12-19) blocked T024's acceptance 3 on this block's pending lines and no
later wave runs while wave 8 is blocked; the tooling fixes T056 and T057 come later, keep this task's tests passing,
and T060 then opens the block of the rerun that measures the final code. Lars, 2026-12-19, "1-3: OK" on fix tasks
before T025 for tooling's mutation survivors, and on the second repair he typed `/gsd-path-plan` on the orchestrator's
recommendation to put this work in wave 8.

## Approach

- Download the four shards' report artifacts with `gh run download 50474474576 --repo nuenenjs/nuenen` (read
  `$HOME/.claude/references/gh-cli-gotchas.md` first; never `gh run watch`), and read each survivor's mutator, position
  and replacement.
- For each survivor: write a test that fails on the mutant (test-first, `tddux:tddux-red`), or record it as equivalent
  with the reason, or as a runner defect with the upstream issue number. A no-coverage mutant in code nothing reaches
  may be removed here with its code (`removed by T059`), with no behaviour change. Leave the behaviour T056's findings
  name (27, 28, 29, 46) to T056; pin today's behaviour where a survivor needs it.
- Never run StrykerJS locally (AGENTS.md: heavy runs go to CI); T060's block records the run that measures the final
  code.
- Fill the `## Last checkpoint after T024` block of `docs/records/mutation/tooling.md` from run 50474474576: its
  pending lines (date, dispatch as it was run, run, commit, result, longest job, score, counts) and one survivor line
  per mutant or per group of mutants at one position, for this task's four files, in the shape the mutation record
  contract gives. Leave the block's other files to T062.
- Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public
  (AGENTS.md). Oracle firewall: never read, list, glob or search the git-ignored store.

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

1. The `## Last checkpoint after T024` block of `docs/records/mutation/tooling.md` names run 50474474576 with commit
   3b999ab568f663a603b8b8dff23d51165c094da9, `- result: success` and the run's score and counts, and holds a survivor
   line with a disposition for every survivor of `tools/check-replay.ts`, `tools/mutate-shards.ts`,
   `tools/nx-native-cache.ts` and `tools/local-paths.ts`.
2. Every `killed by T059` survivor has a test in this task's diff that fails on that mutant, named in the Log beside
   the mutant.
3. `node --test` passes on the four files' tests, and `tooling` passes `typecheck` and `lint`.

## Verify

```bash
npm ci && rg -q 'actions/runs/50474474576' docs/records/mutation/tooling.md && rg -q '^  - survivor: tools/check-replay\.ts .+: (killed by T0[0-9]+|equivalent|runner defect|removed by T0[0-9]+)' docs/records/mutation/tooling.md && rg -q '^  - survivor: tools/mutate-shards\.ts .+: (killed by T0[0-9]+|equivalent|runner defect|removed by T0[0-9]+)' docs/records/mutation/tooling.md && node --test tools/check-replay.test.ts tools/mutate-shards.test.ts tools/nx-native-cache.test.ts tools/local-paths.test.ts && npm exec -- nx run-many -t typecheck lint -p tooling
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; tooling mutation survivors, part 1)
- 2026-12-19 — revised by planner (second build repair at recovery base 701db91): moved to wave 8 with deps [T024],
  working on the code as T024 left it; T062 takes the other sixteen files
- 2026-12-19 — coder build_T059: run 50474474576 read from its 20 report artifacts (`gh run download`; the counts
  summed by a scratch script over the embedded reports): 2403 killed, 303 survived, 18 timed out, 265 no coverage, 8
  runtime errors, 17 ignored, score 81.00, covered 88.88, 2997 mutants; the four files' survived and no-coverage counts
  match Context (28/112, 43/76, 7/37, 27/6). Longest job read from `gh run view --json jobs`; the dispatch inputs
  (`ref`, `FILES`, `CONFIGURATION`) from the run's log. The block of `docs/records/mutation/tooling.md` holds 291 survivor
  lines for the 336 mutants, each with a disposition, and the legend [C1]-[C10], [M1]-[M15], [N1]-[N9], [L1]-[L7]
  naming the test beside each `killed by T059` line.
- 2026-12-19 — tddux cycles (one test per cycle; each test pins today's behaviour, so each passed on its first run and
  no green or refactor step followed): every test below is a PIN; its mutants are named on its record line.
  PIN [C1]-[C10] in `tools/check-replay.test.ts`; PIN [M1]-[M7], [M9]-[M15] in `tools/mutate-shards.test.ts`, and [M8]
  sharpened (stderr now matched as the whole trimmed git error line); PIN [N2]-[N9] in `tools/nx-native-cache.test.ts`,
  and [N1] now runs on Linux too with Linux's binding package; PIN [L1]-[L7] in `tools/local-paths.test.ts`.
- 2026-12-19 — why the tests kill their mutants (reasoned from each mutant's diff; no StrykerJS run, per the brief):
  a spawned command inherits the active mutant, as T024's run shows (mutate-shards' `import.meta.main` body was
  covered through the existing spawned test), so the command tests ([C4]-[C6], [C9], [C10], [M8]-[M15], [N8], [N9],
  [L7]) kill mutants in the command code. They run against stand-ins: a fake `node_modules/nx/dist/bin/nx.js` in a
  temporary folder that prints a JSON answer per argument list (any mutated argument finds no answer and fails), and a
  fake `npm`/`npm.cmd` first on PATH that prints its arguments; exact stdout and stderr assertions kill message,
  join, trim and branch mutants; answers longer than 64 bytes kill the `maxBuffer` arithmetic mutants; invalid
  answers (null, a string, `{}`, a wrong-typed field) kill each conjunct of the shape checks, either by the expected
  message or by the TypeError a mutant raises. [C1] holds one header per regex mutant (two-code-point icon, two spaces,
  no prefix, icon without group marker, no space after `>`); [C2]'s echoed line is read as a task only without `^`.
  [M15]'s `**` pattern selects the empty name that `git ls-files -z` leaves when the filter is gone. [N8]/[N9] run a
  copy of the script outside the workspace with `process.platform` preloaded as `win32`, so the copy cannot import Nx
  and warns; [N9] imports it and expects no warning (kills `import.meta.main` -> true).
- 2026-12-19 — equivalents (one-line reasons in the record): fallbacks that never apply (check-replay 20:23, 103:69,
  144:17; local-paths 156:22, 156:37), an empty encoding that yields a Buffer JSON.parse reads alike (check-replay
  117:9, 117:21; mutate-shards 221:33; nx-native-cache 100:54; local-paths 126:58; measured with Node.js 26.13.1), empty
  stdio entries Node.js treats as pipes (mutate-shards 165:12-165:31; measured), unique project names (40:26 `<=`),
  filters after a refusal (48:18, 49:26, 49:45), the middle-number regex mutant (82:19), the empty catch (119:11;
  nx-native-cache 32:11), the fallback array before a throw (193:75), readFileSync errors always carrying a code
  (224:9 over the first two conjuncts), and the untrimmed git output (local-paths 122:10). No `runner defect`, no
  `removed by`.
- 2026-12-19 — product changes, behaviour unchanged, so the code is reachable from a test on the Linux runner: `npm` in
  `tools/check-replay.ts` is exported and takes the platform (default `process.platform`), because Node.js reads
  `process.platform` when it spawns, so a preloaded platform cannot test the Windows branch; `locateEntry` takes the
  binding package (default the Windows one) and `nxVersion` is exported and takes the manifest path. T056 rewrites
  `check-replay.ts`'s process start (finding 29) and its mode table (finding 46): [C4], [C5] and [C7]-[C10] pin today's
  argument lists and shell rule and are the tests T056 restates.
- 2026-12-19 — risk for T060: four tests run differently off Windows and were not run here (no Linux host; Docker is
  not running and is a heavy run): [C8] and [N3] skip on Windows, and [N1], [N2] and [N8]/[N9] take Linux paths there
  ([N1] needs Nx to trust a cache folder under the runner's temp folder, as its native loader does by default). If one
  fails on the runner, StrykerJS's initial test run fails for every tooling shard.
- 2026-12-19 — Verify (without the leading `npm ci`): the three `rg -q` checks passed; `node --test` on the four test
  files: 100 tests, 98 passed, 2 skipped on Windows ([C8], [N3]), 0 failed; `npm exec -- nx run-many -t typecheck lint
  -p tooling` passed. Also `node tools/public-paths.ts` exit 0, `node tools/source-overlap.ts` on the record clean, and
  Prettier clean on the changed files.
- 2026-12-19 — orchestrator Verify (sidecar gsd-path-verify/task-t059-verify): pass, exit 0; output tail:
  ```
  ℹ pass 98
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 2
  ℹ todo 0
  ℹ duration_ms 5490.5474
  
  [7m[1m[32m NX [39m[22m[27m  [32m2 tasks: 2 succeeded, 2 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      146ms
    Cache:             2/2 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint -p tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T030 (sidecar gsd-path-verify/task-t059-verify): pass, exit 0; output tail:
  ```
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show projects
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-19 — orchestrator regression Verify of T034 (sidecar gsd-path-verify/task-t059-verify): pass, exit 0
