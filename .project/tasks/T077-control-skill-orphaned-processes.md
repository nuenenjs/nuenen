---
id: T077
title: Stop the control skill's recorded processes when its launcher has died, and re-prove the skill
wave: 20
deps: [T058]
status: pending
agent: null
base: null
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
