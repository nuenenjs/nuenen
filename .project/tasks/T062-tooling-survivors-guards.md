---
id: T062
title: Dispose of the mutation survivors in tooling's guards, panel children and remaining tools
wave: 8
deps: [T024, T059]
status: done
agent: build_T062
base: fca8d66e24760100916d5fe8665d894b28e80b5a
worktree: null
task_branch: null
files:
  - .claude/hooks/hook-input.ts
  - .claude/hooks/hook-input.test.ts
  - .claude/hooks/oracle-guard.ts
  - .claude/hooks/oracle-guard.test.ts
  - .claude/hooks/oracle-hand-back.ts
  - .claude/hooks/oracle-hand-back.test.ts
  - .claude/mods/oracle-guard/hooks/decide.ts
  - .claude/mods/oracle-guard/hooks/paths.ts
  - .claude/mods/oracle-guard/.node-test/decide.test.ts
  - .claude/mods/oracle-guard/.node-test/paths.test.ts
  - .claude/mods/oracle-scrub/hooks/scrub.ts
  - .claude/mods/oracle-scrub/.node-test/scrub.test.ts
  - .commandcode/mods/oracle
  - tools/cmdc-panel-child.ts
  - tools/cmdc-panel-child.test.ts
  - tools/opencode-panel-child.ts
  - tools/opencode-panel-child.test.ts
  - tools/mod-types-hash.ts
  - tools/mod-types-hash.test.ts
  - tools/panel-file.ts
  - tools/panel-file.test.ts
  - tools/public-paths.ts
  - tools/public-paths.test.ts
  - tools/source-overlap.ts
  - tools/source-overlap.test.ts
  - tools/store-check.ts
  - tools/store-check.test.ts
  - tools/temp-dir.ts
  - tools/temp-dir.test.ts
  - docs/records/mutation/tooling.md
---

# T062 — Dispose of the mutation survivors in tooling's guards, panel children and remaining tools

## Context

T024's last-checkpoint `mutate.yml` run of `tooling` (run 50474474576) left 568 survivors. T059 disposes of those in
`tools/check-replay.ts`, `tools/mutate-shards.ts`, `tools/nx-native-cache.ts` and `tools/local-paths.ts` and fills the
run's lines of the `## Last checkpoint after T024` block. This task takes the other sixteen files, with survived and
no-coverage counts from that run: `.claude/hooks/hook-input.ts` 2, 0; `.claude/hooks/oracle-guard.ts` 3, 0;
`.claude/hooks/oracle-hand-back.ts` 3, 0; `.claude/mods/oracle-guard/hooks/decide.ts` 10, 1;
`.claude/mods/oracle-guard/hooks/paths.ts` 4, 1; `.claude/mods/oracle-scrub/hooks/scrub.ts` 2, 0;
`.commandcode/mods/oracle/decide.ts` 53, 6; `.commandcode/mods/oracle/scrub.ts` 13, 0; `tools/cmdc-panel-child.ts`
16, 5; `tools/mod-types-hash.ts` 12, 6; `tools/opencode-panel-child.ts` 19, 5; `tools/panel-file.ts` 7, 0;
`tools/public-paths.ts` 45, 8; `tools/source-overlap.ts` 3, 0; `tools/store-check.ts` 4, 2; `tools/temp-dir.ts` 2, 0.
The `tools/mod-types-hash.ts` block of T034 deferred its 12 survivors and 6 no-coverage mutants to this block. Wave 8's
cycle 1 review (2026-12-19) blocked T024's acceptance 3 (SC10) until every survivor has a disposition, and no later wave
runs while wave 8 is blocked, so this work runs in wave 8 on the code as T024 left it; the tooling fixes T055 and T057
come later, keep these tests passing, and T060 opens the block of the rerun that measures the final code. Lars,
2026-12-19, "1-3: OK" on fix tasks before T025 for tooling's mutation survivors, and on the second repair he typed
`/gsd-path-plan` on the orchestrator's recommendation to put this work in wave 8.

## Approach

- Download the sixteen shards' report artifacts with `gh run download 50474474576 --repo nuenenjs/nuenen` (read
  `$HOME/.claude/references/gh-cli-gotchas.md` first; never `gh run watch`), and read each survivor's mutator, position
  and replacement.
- For each survivor: write a test that fails on the mutant (test-first, `tddux:tddux-red`), or record it as equivalent
  with the reason, or as a runner defect with the upstream issue number. A no-coverage mutant in code nothing reaches
  may be removed here with its code (`removed by T062`), with no behaviour change. Leave the behaviour the review's
  findings 4, 9, 10, 11, 40, 41 and 43 name to T055 and T057; pin today's behaviour where a survivor needs it.
- Tests of the guard, scrub, hand-back, `source-overlap.ts` and `store-check.ts` use path strings and temporary fixture
  folders only: never read, list, glob or search the git-ignored store, and never pass the store folder's name in a
  shell command. Tests that need the real store skip themselves without it, as they do in StrykerJS's sandbox.
- Never run StrykerJS locally (AGENTS.md: heavy runs go to CI).
- Add the sixteen files' survivor lines to the `## Last checkpoint after T024` block in the contract's shape, so the
  block disposes of all 568 survivors.
- Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public
  (AGENTS.md).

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

1. The `## Last checkpoint after T024` block holds a survivor line with a disposition for every survivor of the
   sixteen files named in Context, so every one of the run's 20 shard files has survivor lines and every survivor line
   in the shape of the contract carries a disposition.
2. Every `killed by T062` survivor has a test in this task's diff that fails on that mutant, named in the Log beside
   the mutant.
3. `tooling`'s tests pass under `node --test` without the store, and `tooling` passes `typecheck` and `lint`.

## Verify

```bash
npm ci && test "$(rg -c '^  - survivor: [^ ]+\.ts ' docs/records/mutation/tooling.md)" -eq "$(rg -c '^  - survivor: [^ ]+\.ts .+: (killed by T0[0-9]+|equivalent|runner defect|removed by T0[0-9]+)' docs/records/mutation/tooling.md)" && test "$(rg -o '^  - survivor: [^ ]+\.ts ' docs/records/mutation/tooling.md | sort -u | wc -l)" -ge 20 && node --test ".claude/hooks/*.test.ts" ".claude/mods/oracle-guard/.node-test/*.test.ts" ".claude/mods/oracle-scrub/.node-test/*.test.ts" ".commandcode/mods/oracle/*.test.ts" "tools/*.test.ts" && npm exec -- nx run-many -t typecheck lint -p tooling
```

Heavy: no

## Log

- 2026-12-19 — created by planner (second build repair at recovery base 701db91: the sixteen files' survivor work moves
  from T060 to wave 8, so T024's block is complete before wave 8's review reruns)
- 2026-12-19 — coder build_T062: read the 232 survivors (198 survived, 34 no coverage) of the sixteen files from run
  50474474576's report artifacts (`mutation.html` per shard, the report JSON read as data); none of the sixteen files
  changed between the run's commit 3b999ab and this base, so the record keeps the run's positions. Every test is a pin
  (`tddux:tddux-red`): it passes on today's code, and each one's kill is reasoned from the mutant's diff, written beside
  each survivor in `docs/records/mutation/tooling.md` with the legend keys [H1]-[H4], [G1]-[G8], [S1]-[S2], [K1]-[K28],
  [P1]-[P14], [T1]-[T7], [U1]-[U12] and [O1]-[O8]. The reasons that are not obvious from the test name:
  - argv guards (`oracle-guard.ts` 53:3, `oracle-hand-back.ts` 187:3, `mod-types-hash.ts` 103:3, `source-overlap.ts`
    520:3, `store-check.ts` 171:3): a module imported from `--eval` has no `process.argv[1]`, so the mutant
    `argv[1] !== undefined` to `true` calls `basename(undefined)` and the import throws; the tests expect exit 0.
  - oracle-guard mod `decide.ts` 237/238/272/277: `resolvePath` turns a missing directory into the text `undefined`, so
    a cwd or project directory literally named `undefined` compares equal under each mutant and is let through, where
    today's code denies. 278:19: with cwd and project directory both set, `&&` resolves against the project directory.
  - `paths.ts`: an unanchored drive pattern roots a path whose drive letter and colon follow a backslash mid-string; a
    base without a drive (`ab:`) makes the non-optional `exec(...)[0]` throw and the unanchored one find `b:`; an
    unanchored end pattern adds a separator after such a mid-string drive.
  - Command Code `decide.ts`: a store-tool command preceded or followed by another command, two blanks, several
    arguments and a trailing blank each meet one regex mutant at 29:3; a non-string or empty curator path from a cwd
    inside the store resolves inside it under the 120:12 and 173 mutants; the full denial text pins 41-46.
  - Command Code `scrub.ts`: the folder alone, `.oracle:` and a drive path ending at the folder match only the line
    pattern, so each of its four mutants misses one; the mention mutants each miss one of a quoted path, a line-start
    path, a longer name, or a path that starts a token.
  - panel children: `runCmdcProcess` and `runOpencodeProcess` are exported and take the platform (shape change, no
    behaviour change). The tests run them in a process of their own whose PATH holds only a fake under the Windows name,
    so the mutant that drops the shell finds nothing; the fake echoes its arguments and input as more than 64 bytes,
    writes one stderr line and exits with FAKE_EXIT 3, which kills the encoding, maxBuffer, stdio and `?? 1` mutants;
    an empty PATH with platform `linux` gives ENOENT for the error branch on both hosts.
  - `mod-types-hash.ts`: a junction in the snapshot is neither a file nor a folder entry (measured: Dirent reports
    neither); the CLI's no-argument branch runs from a copy of the tool in a repository of its own, so its note is
    printed. 66:25 is equivalent: a file at the top of the mods folder has no `.claude-plugin/types` below it.
  - `public-paths.ts` 137: the repository holds files named `filter` and `local-paths` next to each other in git's
    order; a script on a real `git check-attr` output (measured) showed each mutant's set differs from
    `["notes/ledger.jsonl"]`, so the file `filter` is localized or the ledger is not. The fake home folder makes the
    filter's effect visible on Linux too.
  - `store-check.ts` 14: a copy of the tool and `source-overlap.ts` in a temporary repository with a made-up store
    folder; either mutant points the default store elsewhere.
  - `temp-dir.ts` 9:43: without `force`, the exit handler's `rmSync` throws on a folder removed earlier (measured).
  - removed by T062: `isGatedAgent` and its set in `.commandcode/mods/oracle/decide.ts` had no caller (Grep over
    `.commandcode` and `tools`), so 11:51, 207:70, 208:27 and 208:40 go with the code.
  - equivalents: 27 lines, each with its one-line reason in the record (empty catch blocks, the empty encoding, fallbacks
    no match can reach, an empty stdio entry, sets that never hold the mutant's value).
- 2026-12-19 — coder build_T062 Verify (without the leading `npm ci`): exit 0. 568 survivor lines over 20 files, every
  one with a disposition (counted per file against the report artifacts: all 20 match); `node --test` 508 tests, 505
  pass, 3 skipped (the existing skips), 0 fail; `nx run-many -t typecheck lint -p tooling` succeeded. Also
  `nx format:check` on the changed files, `node tools/public-paths.ts` and `source-overlap.ts` on the record: clean.
  Not run on Linux: the panel-child, mod-types-hash, store-check and public-paths tests were written for both hosts
  (shell scripts and `cmdc`/`opencode` names on Linux), but ran on Windows only.
- 2026-12-19 — orchestrator Verify (sidecar gsd-path-verify/task-t062-verify): pass, exit 0; output tail:
  ```
  ℹ pass 503
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 5
  ℹ todo 0
  ℹ duration_ms 7317.2581
  
  [7m[1m[32m NX [39m[22m[27m  [32m2 tasks: 2 succeeded, 2 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      148ms
    Cache:             2/2 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint -p tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t062-verify): fail, exit 1; output tail:
  ```
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 943.1287
    Run duration:      5.3s
    Cache:             2/5 hit (40%)
    Critical path:     5.2s (1 task)
    Recoverable time:  46ms (1% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  
  [7m[1m[31m NX [39m[22m[27m  [31m6 tasks: 5 succeeded, 2 cached, 1 failed[39m
  
  
  [31m✖[39m [2mnx run[22m tooling:public-paths
  [2m  full log: ~/.nx/1456d1a78ccea9ad/cache/terminalOutputs/13615545358634370412[22m
  
  [2mRe-run with --output-style=static to inline logs.[22m
  ```
- 2026-12-19 — orchestrator regression Verify of T026 (sidecar gsd-path-verify/task-t062-verify): fail, exit 1; output tail:
  ```
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1037.1732
    Run duration:      569ms
    Cache:             3/5 hit (60%)
    Critical path:     402ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  
  [7m[1m[31m NX [39m[22m[27m  [31m6 tasks: 5 succeeded, 3 cached, 1 failed[39m
  
  
  [31m✖[39m [2mnx run[22m tooling:public-paths
  [2m  full log: ~/.nx/1456d1a78ccea9ad/cache/terminalOutputs/13615545358634370412[22m
  
  [2mRe-run with --output-style=static to inline logs.[22m
  ```
- 2026-12-19 — orchestrator regression Verify of T027 (sidecar gsd-path-verify/task-t062-verify): fail, exit 1; output tail:
  ```
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 920.4205
    Run duration:      676ms
    Cache:             3/5 hit (60%)
    Critical path:     524ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  
  [7m[1m[31m NX [39m[22m[27m  [31m6 tasks: 5 succeeded, 3 cached, 1 failed[39m
  
  
  [31m✖[39m [2mnx run[22m tooling:public-paths
  [2m  full log: ~/.nx/1456d1a78ccea9ad/cache/terminalOutputs/13615545358634370412[22m
  
  [2mRe-run with --output-style=static to inline logs.[22m
  ```
- 2026-12-19 — orchestrator regression Verify of T034 (sidecar gsd-path-verify/task-t062-verify): pass, exit 0
- 2026-12-19 — orchestrator Verify (sidecar gsd-path-verify/task-t062-verify): pass, exit 0; output tail:
  ```
  ℹ pass 503
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 5
  ℹ todo 0
  ℹ duration_ms 8336.6538
  
  [7m[1m[32m NX [39m[22m[27m  [32m2 tasks: 2 succeeded, 2 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      154ms
    Cache:             2/2 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint -p tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t062-verify): fail, exit 1; output tail:
  ```
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 884.2842
    Run duration:      626ms
    Cache:             3/5 hit (60%)
    Critical path:     467ms (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  
  [7m[1m[31m NX [39m[22m[27m  [31m6 tasks: 5 succeeded, 3 cached, 1 failed[39m
  
  
  [31m✖[39m [2mnx run[22m tooling:public-paths
  [2m  full log: ~/.nx/1456d1a78ccea9ad/cache/terminalOutputs/10626703279227873895[22m
  
  [2mRe-run with --output-style=static to inline logs.[22m
  ```
- 2026-12-19 — orchestrator regression Verify of T026 (sidecar gsd-path-verify/task-t062-verify): fail, exit 1; output tail:
  ```
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1048.1211
    Run duration:      998ms
    Cache:             3/5 hit (60%)
    Critical path:     737ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  
  [7m[1m[31m NX [39m[22m[27m  [31m6 tasks: 5 succeeded, 3 cached, 1 failed[39m
  
  
  [31m✖[39m [2mnx run[22m tooling:public-paths
  [2m  full log: ~/.nx/1456d1a78ccea9ad/cache/terminalOutputs/10626703279227873895[22m
  
  [2mRe-run with --output-style=static to inline logs.[22m
  ```
- 2026-12-19 — orchestrator regression Verify of T027 (sidecar gsd-path-verify/task-t062-verify): fail, exit 1; output tail:
  ```
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1157.7023
    Run duration:      836ms
    Cache:             3/5 hit (60%)
    Critical path:     575ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  
  [7m[1m[31m NX [39m[22m[27m  [31m6 tasks: 5 succeeded, 3 cached, 1 failed[39m
  
  
  [31m✖[39m [2mnx run[22m tooling:public-paths
  [2m  full log: ~/.nx/1456d1a78ccea9ad/cache/terminalOutputs/10626703279227873895[22m
  
  [2mRe-run with --output-style=static to inline logs.[22m
  ```
- 2026-12-19 — orchestrator regression Verify of T034 (sidecar gsd-path-verify/task-t062-verify): pass, exit 0
- 2026-12-19 — orchestrator Verify (sidecar gsd-path-verify/task-t062-verify): pass, exit 0; output tail:
  ```
  ℹ pass 503
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 5
  ℹ todo 0
  ℹ duration_ms 13990.6417
  
  [7m[1m[32m NX [39m[22m[27m  [32m2 tasks: 2 succeeded, 2 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      306ms
    Cache:             2/2 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint -p tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t062-verify): pass, exit 0; output tail:
  ```
  ℹ pass 15
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1390.6162
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      722ms
    Cache:             3/6 hit (50%)
    Critical path:     524ms (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T026 (sidecar gsd-path-verify/task-t062-verify): pass, exit 0; output tail:
  ```
  ℹ pass 15
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1377.8589
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      275ms
    Cache:             4/6 hit (67%)
    Critical path:     57ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T027 (sidecar gsd-path-verify/task-t062-verify): pass, exit 0; output tail:
  ```
  ℹ pass 15
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1160.422
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      239ms
    Cache:             4/6 hit (67%)
    Critical path:     46ms (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T034 (sidecar gsd-path-verify/task-t062-verify): pass, exit 0
