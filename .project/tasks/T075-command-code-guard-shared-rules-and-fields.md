---
id: T075
title: Give the Command Code guard the Claude Code guard's rules and check every path, directory and output field
wave: 20
deps: [T060]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - .commandcode/mods/oracle
  - .commandcode/mods/oracle/tool-fields.test.ts
  - .claude/mods/oracle-guard/hooks/decide.ts
  - .claude/mods/oracle-guard/hooks/paths.ts
  - .claude/mods/oracle-guard/hooks/register.ts
  - .claude/mods/oracle-guard/hooks/register.test.ts
  - .claude/mods/oracle-guard/.node-test/decide.test.ts
  - .claude/mods/oracle-guard/.node-test/paths.test.ts
  - .claude/hooks/oracle-guard.ts
  - .claude/hooks/oracle-guard.test.ts
  - stryker.config.json
  - AGENTS.md
---

# T075 — Give the Command Code guard the Claude Code guard's rules and check every path, directory and output field

## Context

The Command Code oracle mod (`.commandcode/mods/oracle/`) carries the firewall for the review panel's `cmdc` child.
T025's second milestone review (2026-12-20, over e564abb...44c707a) left five findings on it open; the code at the
recovery base 1c2a070 is unchanged since. Finding 58 (major, the security audit's one blocking finding): `decide`
allows `read_file` when `file_path` is the store's listing, before the general store check, and never looks at
`paths`, which Command Code's `read_file` also reads (`decide.ts`, the `isListing` early return); a probe of `decide()`
allows `file_path: <store>/README.md` with `paths: [<store>/<entry>/<file>]`. Whether Command Code renames a `path`
field before the guard runs is not measured. Finding 59 (major): for shell tools the guard reads only `command`
(`targets` in `decide.ts`), so `powershell { command: 'Get-Content index.md', cwd: <store>/<entry> }` is allowed, and
`monitor_command`'s `args` and `directory` are never checked; `index.ts` sets both `projectDir` and `cwd` to `cmd.cwd`,
so the working-directory condition on the store tools never fires. Finding 88 (minor): the afterToolCall scrub never
looks at `shell_output`, so a background shell's store listing reaches the session (`index.ts`, the shell branch of
`afterToolCall`). Finding 11 (major, the part T055 left): the scrub is imported from the Claude Code mod, but the guard
is still a hand copy of `.claude/mods/oracle-guard/hooks/decide.ts` and has drifted: `deniedReason`'s wording, two
forms of `isListing`, and the transcript check in one copy only. Finding 83 (minor, its configuration part):
`stryker.config.json` mutates `.commandcode/mods/oracle/scrub.ts`, now a re-export with no mutant, and leaves out
`index.ts`, where the session gate lives. Lars, 2026-12-20, "1: OK", and "2: We have no `cmdc` credits right now.", so
findings 58 and 59 are fixed and proved with the mod's fake host (`fake-host.ts`) and `decide()` tests, never by a
metered Command Code run.

## Approach

- Finding 11: one source for each rule both guards apply (the store pattern, the listing rule, the denial wording, the
  store-tool and threshold rules); the Command Code guard imports them from the Claude Code guard's module, as its
  scrub already does, and keeps only the mapping from Command Code's tool names and fields to those rules. A rule that
  only one host needs (the Claude Code transcript check) stays with that host and says why in one line.
- Finding 58: the listing exception holds only when every path the call names is the listing; read every field that
  can carry a path for each tool, `paths` included, and treat an unknown string field of a reading tool as a path.
- Finding 59: check each shell tool's working-directory and argument fields (`cwd`, `directory`, `args` and the like)
  as well as `command`; give the guard the session's real working directory where the host reports one, and keep the
  store tools' exception limited to calls run from the project directory.
- Finding 88: scrub `shell_output` as the other shell results are scrubbed.
- Finding 83: `stryker.config.json`'s `mutate` list names `.commandcode/mods/oracle/index.ts` and drops the re-export;
  the test globs written in two files stay as they are (deferred).
- T060 pinned today's guard behaviour with tests; where this task changes it on purpose, restate those tests in this
  diff and say so in the Log. Correct AGENTS.md's Enforcement sentences on the Command Code mod only if one becomes
  false.
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`); start findings
  58 and 59 from the reviewers' `decide()` probes as failing tests. Test with path strings only: never read, list,
  glob or search the git-ignored store, and never pass the store folder's name in a shell command; build fixture
  paths as the existing `firewall.test.ts` does. Never run StrykerJS or `npm run check` locally: the orchestrator
  dispatches `mutate.yml` for `tooling` after this wave's fix tasks land and T025 records the run. Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md).

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 58) `.commandcode/mods/oracle/tool-fields.test.ts` shows `read_file` with `file_path` on the listing and a
   store path in `paths` denied outside the oracle agents, and the listing alone still allowed.
2. (Finding 59) The same file shows `powershell` and `shell_command` with a store `cwd`, and `monitor_command` with a
   store path in `args` or `directory`, denied outside the oracle agents, and a store tool run from a directory other
   than the project's denied.
3. (Finding 88) The same file, through the fake host, shows a `shell_output` result that lists store paths withheld
   outside the oracle agents and returned in an oracle agent's session.
4. (Finding 11) `.commandcode/mods/oracle/decide.ts` defines neither the listing rule nor the denial wording; it
   imports them from `.claude/mods/oracle-guard/hooks/decide.ts`, and both guards give the same decision and wording
   on one shared set of inputs in a test.
5. (Finding 83) `stryker.config.json`'s `mutate` list holds `.commandcode/mods/oracle/index.ts` and not
   `.commandcode/mods/oracle/scrub.ts`.
6. `tooling` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls .commandcode/mods/oracle/tool-fields.test.ts && ! rg -q 'function isListing|const deniedReason' .commandcode/mods/oracle/decide.ts && rg -q 'commandcode/mods/oracle/index\.ts' stryker.config.json && ! rg -q 'commandcode/mods/oracle/scrub\.ts' stryker.config.json && node --test ".commandcode/mods/oracle/*.test.ts" ".claude/mods/oracle-guard/.node-test/*.test.ts" ".claude/hooks/*.test.ts" && npm exec -- nx run-many -t typecheck lint test -p tooling
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; findings 11 (guard part), 58, 59, 88
  and 83 (configuration part) of T025's second milestone review)
