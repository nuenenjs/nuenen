---
id: T058
title: Put the calculus browser control skill's scripts under Nx targets and re-prove it
wave: 19
deps: [T035]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - .claude/skills/control-calculus-browser
  - .claude/skills/control-calculus-browser/features/.proven.json
  - .nxignore
  - eslint.config.ts
---

# T058 — Put the calculus browser control skill's scripts under Nx targets and re-prove it

## Context

T035 created the `control-calculus-browser` control skill with `/lars-create-verification`. T025's first milestone
review (2026-12-19) found its scripts run in no target:
`control.test.mjs` passes by hand (8 of 8) and `tsc -p` exits 0, but no `test`, `typecheck` or ESLint block covers them
(finding 24), and `.nxignore` hides the scripts' tracked `package.json` (the `.nxignore` part of finding 41). Part of
finding 44 concerns `control.mjs`: it parses JSON unchecked (`doctor` exits 2 on a half-written report), imports itself
to wait, and has three hand-made "gone" shapes. The review's verification-skills check found the
`/lars-maintain-verification` pass due: `features/.proven.json` is missing, so
`node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check` exits 1 with `run-test-file` and
`runner-page` unproven. Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for the `control-calculus-browser`
maintain pass with its scripts' missing test target. Finding 25 (port selection that belongs in the generator's shared
copies) is deferred to the next milestone.

## Approach

- Give the scripts their own Nx project named `control-calculus-browser`, with its `project.json` inside the skill
  folder (the root `project.json` belongs to T057 in this wave), exposing `typecheck`, `lint` and `test` with explicit
  inputs; the check workflow lists projects at run time, so CI then runs them. Remove the `.nxignore` line, and add an
  ESLint block for the scripts to `eslint.config.ts`, keeping `enforce-module-boundaries` passing for the new project.
- `fingerprint.ts` and `proctree.ts` are byte copies of `lars-create-verification`'s scripts: change them only if a
  target cannot run them as they are, and say so in the Log.
- `control.mjs`: parse each JSON input with a check so `doctor` reports a half-written report instead of exiting 2; wait
  without importing itself; one "gone" shape.
- Run the `/lars-maintain-verification` pass on `control-calculus-browser`; it writes `features/.proven.json`. The pass
  may run Browser Mode locally, one test file of `calculus`'s browser project per run (AGENTS.md; Lars, 2026-12-01:
  "1-2: OK").
- Test-first for the `control.mjs` changes (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md): skills
  may name the fixed Windows system folders, nothing under a home folder. Oracle firewall: never read, list, glob or
  search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 24) `npm exec -- nx show project control-calculus-browser` lists `typecheck`, `lint` and `test`, and each
   passes; `test` runs `control.test.mjs`.
2. (Finding 41, part) `.nxignore` no longer hides `.claude/skills/control-calculus-browser/scripts/package.json`.
3. (Finding 44, part) A test shows `doctor` reporting a half-written report with a message and a non-crash exit code the
   skill documents.
4. `.claude/skills/control-calculus-browser/features/.proven.json` exists and
   `node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check` exits 0; the Log records the maintain
   pass's result.

## Verify

```bash
npm ci && ls .claude/skills/control-calculus-browser/features/.proven.json && node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check && npm exec -- nx run-many -t typecheck lint test -p control-calculus-browser
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 24, 41 (`.nxignore`
  part), 44 (`control.mjs` part) and the verification-skills pass)
