---
id: T055
title: Gate every non-oracle session in the Command Code oracle mod
wave: 19
deps: [T024]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - .commandcode/mods/oracle
  - .commandcode/mods/oracle/sessions.test.ts
  - .commandcode/mods/oracle/search-scrub.test.ts
  - .claude/mods/oracle-guard/hooks/decide.ts
  - .claude/mods/oracle-guard/hooks/paths.ts
  - .claude/mods/oracle-guard/.node-test/decide.test.ts
  - .claude/mods/oracle-guard/.node-test/paths.test.ts
  - .claude/mods/oracle-scrub/hooks/scrub.ts
  - .claude/mods/oracle-scrub/.node-test/scrub.test.ts
  - stryker.config.json
  - AGENTS.md
  - references/review-panel.md
---

# T055 — Gate every non-oracle session in the Command Code oracle mod

## Context

The Command Code oracle mod (`.commandcode/mods/oracle/`) carries the firewall's guard, scrub and hand-back for the
review panel's `cmdc` child. T025's first milestone review (2026-12-19) found: the mod turns its scrub and hand-back gate off in every
subagent session, not only in the oracle agents, because `isGatedAgent` (`decide.ts:207`) is never called (finding 4,
blocker, `index.ts:112-115`); background oracle reports read through `agent_output` are not gated, though
`references/review-panel.md` says the mod matches the Claude Code layers (finding 9, `index.ts:132-140`); there is no
Glob, Grep or `read_directory` scrub, though AGENTS.md says there is (finding 10, `index.ts:117-130`; the ungated first
security-audit run of 2026-12-19 reported it at medium); the mod copies the Claude Code guard and scrub instead of
importing them, and the copies already differ on three line forms (finding 11, `decide.ts`, `scrub.ts`); and the
hand-back refusal is worded for the subagent but reaches the driver (finding 40, `index.ts:73-78`). The `/security-review`
run left a lead for this task to settle: `run_command`'s input is never inspected. Finding 47 adds the mod's two copies
of its tool sets and its never-firing working-directory check. Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for
every correctness and security finding.

## Approach

- Gate every session except the oracle agents' (`isGatedAgent`), and give `run_command`, Glob, Grep and
  `read_directory` the same decisions the Claude Code guard and scrub make for Bash, Glob and Grep.
- Finding 11: keep one source for each decision. Import the Claude Code mods' decision and scrub modules if Command
  Code's mod loader resolves an import outside the mod folder (measure it with `cmdc` or its harness and record the
  result in the Log); otherwise keep the copy and add a test that fails when the two disagree on the same input set.
  If `.commandcode/mods/oracle/decide.ts` or `scrub.ts` goes away, update `stryker.config.json`'s `mutate` list.
- Word the hand-back refusal for the driver that receives it.
- Correct AGENTS.md's Enforcement text for the Command Code mod and `references/review-panel.md`'s claim to what the
  mod then does, no more.
- The cosmetic items above may be fixed here; any left stays open as cosmetic.
- T062 (wave 8) adds tests to the mod's and the Claude Code guard's and scrub's tests that pin today's behaviour for
  their mutation survivors; where this task changes that behaviour on purpose, restate those tests in this diff and say
  so in the Log.
- Test-first (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Test with path strings only: never read,
  list, glob or search the git-ignored store, and never pass the store folder's name in a shell command; the tests
  build fixture paths as the existing `firewall.test.ts` does. Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or
  `NX_DAEMON=false`. Everything committed is public (AGENTS.md).

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 4) `.commandcode/mods/oracle/sessions.test.ts` shows a shell listing that names a store path withheld in
   the main session and in a `subagent:explore` session, and returned only in an oracle agent's session.
2. (Finding 9, finding 40) The same file shows a background oracle report read through `agent_output` passing the
   hand-back check, and the refusal text addressed to the driver.
3. (Security-review lead) The same file shows a `run_command` whose command names a store path denied outside the
   oracle agents.
4. (Finding 10) `.commandcode/mods/oracle/search-scrub.test.ts` shows Glob, Grep and `read_directory` results that name
   store paths scrubbed outside the oracle agents.
5. (Finding 11) The Command Code mod and the Claude Code guard and scrub give the same decision on the three line forms
   the finding names, through one shared module or a test that fails when the copies differ.
6. AGENTS.md's Enforcement text and `references/review-panel.md` describe the mod as it now is; `tooling` passes
   `typecheck` and `lint`.

## Verify

```bash
npm ci && ls .commandcode/mods/oracle/sessions.test.ts .commandcode/mods/oracle/search-scrub.test.ts && node --test ".commandcode/mods/oracle/*.test.ts" ".claude/mods/oracle-guard/.node-test/*.test.ts" ".claude/mods/oracle-scrub/.node-test/*.test.ts" && npm exec -- nx run-many -t typecheck lint -p tooling
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 4, 9, 10, 11, 40, the
  `run_command` lead and the mod items of finding 47)
- 2026-12-19 — revised by planner (second build repair): T062's wave 8 tests named in Approach
