---
id: T077
title: Stop the control skill's recorded processes when its launcher has died, and re-prove the skill
wave: 20
deps: [T058]
status: done
agent: build_T077
base: 9b42b253849089854bbb56c642bcf1c9e4c2d275
worktree: null
task_branch: null
files:
  - .claude/skills/control-calculus-browser
  - .claude/skills/control-calculus-browser/features/.proven.json
---

# T077 — Stop the control skill's recorded processes when its launcher has died, and re-prove the skill

## Context

The `control-calculus-browser` control skill drives `calculus`'s Browser Mode project for agents; T058 put its scripts
under Nx targets and proved it at cfafa27. T025's second milestone review (2026-12-20, over e564abb...44c707a) found
(finding 91, minor): `up` and `down` in `.claude/skills/control-calculus-browser/scripts/control.mjs` check only the
launcher process recorded first in the state file's `tree`; when it has died, `up` deletes the state file and starts
again and `down` reports "was no longer running" and deletes it, without stopping the Vitest and Chromium processes
the same `tree` records, which on Windows keep running with nothing left that names them. The code at the recovery base
1c2a070 is unchanged since. `features/.proven.json` hashes `control.mjs`, so any change to it makes
`node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check` report both features stale until the skill
is proved again. Finding 85 (the file's size and its `setImmediate` wait) and finding 25 (port selection) are deferred
to the next milestone. Lars, 2026-12-20, "1: OK".

## Approach

- When the launcher is gone, `up` and `down` stop every other process the state file records that still matches its
  record (the same identity check `stop` and `rootStatus` already make, so a reused PID is never killed), report each,
  and only then delete the state file.
- `fingerprint.ts` and `proctree.ts` are byte copies of `lars-create-verification`'s scripts; leave them as they are.
  Keep the generator's contract checks passing (T035's Verify runs `check-skill.ts` on the skill; the `__serve` block
  stays first, as T058's Log records).
- Then run the `/lars-maintain-verification` pass on `control-calculus-browser`; it refreshes `features/.proven.json`.
  The pass may run Browser Mode locally, one test file of `calculus`'s browser project per run (AGENTS.md; Lars,
  2026-12-01: "1-2: OK"). Leave nothing running afterwards.
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`), with stand-in
  processes in the test rather than Vitest or Chromium. Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or
  `NX_DAEMON=false`. Everything committed is public (AGENTS.md): skills may name the fixed Windows system folders,
  nothing under a home folder. Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 91) `control.test.mjs` holds a test titled `down stops the recorded processes when the launcher has died`
   and one titled `up stops the recorded processes when the launcher has died`, each showing the recorded child
   processes stopped, a process whose identity no longer matches its record left alone, and the state file removed
   only after.
2. `features/.proven.json` is refreshed by the maintain pass, `node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check`
   exits 0, and the Log records the pass's result.
3. `control-calculus-browser` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && rg -q 'down stops the recorded processes when the launcher has died' .claude/skills/control-calculus-browser/scripts/control.test.mjs && rg -q 'up stops the recorded processes when the launcher has died' .claude/skills/control-calculus-browser/scripts/control.test.mjs && node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check && npm exec -- nx run-many -t typecheck lint test -p control-calculus-browser
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; finding 91 of T025's second milestone
  review)
- 2026-12-20 — coder build_T077. Measured at HEAD 9b42b25: finding 91 holds. `down` printed "[OK] PID <launcher>
  was no longer running" and removed the state file without stopping anything, and `up` removed the state file and
  went on; both checked only `tree[0]`.
  - Cycle 1 (tddux-red): `down stops the recorded processes when the launcher has died`. The fixture
    `launcherDied` records a launcher stand-in that has exited, two live child stand-ins that watch the state file
    and write `<state>.removed-first` and exit if it disappears while they still run, and a live stray process
    recorded with a start time 5 s off. `down` is exported for the test. RED: AssertionError, the output lacked
    "[OK] stopped PID <child>" (the children exited on their own when the state file went). GREEN: condition edit,
    so `down` runs the closeBrowser + `stop` path whenever a root is recorded and keeps the "no longer running" line
    for a dead launcher; 12 tests green. REFACTOR: none.
  - Cycle 2 (tddux-red): `up stops the recorded processes when the launcher has died`. `up` is exported. RED:
    AssertionError, the output held only "[ERROR] up needs --file". GREEN: reuse. `down`'s stop block became
    `stopRecorded(state, root0)`, which `up` now calls for a dead (gone or reused) launcher before it removes the
    state file. Each line goes to stdout, or to stderr under `--json`. `up` refuses with exit 2 and keeps the state
    file when a process survived; 13 tests green. REFACTOR: none. Both tests show the children stopped
    ("[OK] stopped PID"), no `.removed-first` marker (the state file was removed only after), the state file gone,
    and the stray left running with a "reused:" line.
  - SKILL.md Cleanup, Scripts and test list updated. `node tools/source-overlap.ts` on SKILL.md: "[OK] no run of 8+
    words shared with the store". fingerprint.ts and proctree.ts untouched; check-skill.ts exit 0 before and after.
  - /lars-maintain-verification pass (run dir `tmp/control-calculus-browser/maintain/20261220T225446Z`): both
    features were stale through control.mjs only. Two live instances, one test file each. `src/skip.test.ts`:
    doctor 0, run "2 passed, 0 failed" in chromium. A throwaway failing probe test (deleted afterwards, with
    `packages/calculus/.vitest/`): run reports 1 failed, console line in vitest.log, "Tests failed. Watching".
    Ports: 63315 on ::1 owned by tree Vitest, 63316 on 127.0.0.1 owned by tree Chromium. runner-page: attach,
    snapshot, screenshot, eval "Vitest Browser Runner", tab-list, console debug, doctor 0 after detach. Refused
    `--file` exit 2 x3 idle and x1 while running. Live dead-launcher probe: force-stopping the launcher took Vitest
    and Chromium down within 0.5 s on this machine, so `down` ran the new path with nothing left to stop (exit 0,
    state removed). The stand-in tests carry the stop proof. check-teardown exit 0 for both instances; the first
    try on instance 1 was exit 1 because a later pwsh reused the launcher's PID, and the rerun gave 0.
    prove-refusal exit 0. `fingerprint.ts record` for both features (typescript, 7 files), and `check` gives both
    fresh. Outcome: changed (`features/.proven.json`). Nothing left running: `info` exit 2, no playwright-cli session.
  - Verify (without `npm ci`): exit 0. rg x2 found, fingerprint check fresh x2, nx typecheck lint test
    control-calculus-browser succeeded. The test target ran uncached once at 13 tests, and the Verify replayed it.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t077-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  [OK] run-test-file: fresh since 9b42b2538490
  [OK] runner-page: fresh since 9b42b2538490
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      33ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p control-calculus-browser
  ```
- 2026-12-20 — orchestrator regression Verify of T035 (sidecar gsd-path-verify/task-t077-verify): pass, exit 0; output tail:
  ```
  [OK] required-commands
  [OK] doctor-map-fresh
  [OK] doctor-ports
  [OK] ports-os-assigned
  [OK] proctree-import
  [OK] up-launcher
  [OK] fingerprint-copy
  [OK] proctree-copy
  [OK] scripts-package
  [OK] scripts-tsconfig
  [OK] script-paths
  [OK] readme-sections
  [OK] feature-index
  [OK] full-sweep
  [OK] feature:run-test-file.md
  [OK] feature:runner-page.md
  [OK] links
  [OK] proven-manifest
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-20 — orchestrator regression Verify of T058 (sidecar gsd-path-verify/task-t077-verify): pass, exit 0; output tail:
  ```
  a different dependency.
  
  Run `npm audit` for details.
  .claude/skills/control-calculus-browser/features/.proven.json
  [OK] run-test-file: fresh since 9b42b2538490
  [OK] runner-page: fresh since 9b42b2538490
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      25ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p control-calculus-browser
  ```
