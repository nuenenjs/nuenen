---
id: T081
title: Let tooling's tests run in StrykerJS's sandbox, close the Command Code guard's field and UNC gaps, fix the control skill's down and public-paths' drive pattern, and record the Command Code probes
wave: 20
deps: [T075, T076, T077]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - tools/nx-inputs.test.ts
  - tools/public-paths.ts
  - tools/public-paths.test.ts
  - .commandcode/mods/oracle
  - .commandcode/mods/oracle/unlisted-fields.test.ts
  - .claude/mods/oracle-guard/hooks/paths.ts
  - .claude/mods/oracle-guard/hooks/decide.ts
  - .claude/mods/oracle-guard/.node-test/paths.test.ts
  - .claude/mods/oracle-guard/.node-test/decide.test.ts
  - .claude/hooks/oracle-guard.ts
  - .claude/hooks/oracle-guard.test.ts
  - .claude/skills/control-calculus-browser
  - .claude/skills/control-calculus-browser/features/.proven.json
  - docs/records/precondition-evidence.md
---

# T081 — Let tooling's tests run in StrykerJS's sandbox, close the Command Code guard's field and UNC gaps, fix the control skill's down and public-paths' drive pattern, and record the Command Code probes

## Context

T025's closing review of fa9edc8..e341dc4 (2026-12-21) left these `tooling` findings; the code at the recovery base
ecc579d is unchanged since e341dc4. Finding 92 (major): every `tooling` job of mutation run 50696882398 failed
StrykerJS's initial test run on T076's test "tooling:lint lints no file of another Nx project": `otherProjectRoots()`
in `tools/nx-inputs.test.ts` lists the project files with `git ls-files`, which finds none inside StrykerJS's sandbox
(a folder below the repository that git tracks nothing in; inferred from four shard logs), so `assert.ok(roots.length >
0)` fails and `tooling` has no mutation evidence for T075 to T077 (finding 52). Finding 108 (minor, security): in the
Command Code guard (`.commandcode/mods/oracle/decide.ts`) the store-tool exception allows a call before the all-strings
check and reads the folder only from `cwd` and `directory`; a probe at ecc579d allowed a store-tool command with the
folder in `workdir`, `working_directory`, a non-string `cwd` or `env`; `grep` (`paths`, `directory`, `include`),
`run_command`'s `args` and the curator write check (a second path field, an array `file_path`) read fixed field
tables and allowed a store path or an outside folder in an unlisted field, and so did `write_file` and `edit_file` with a
store path in `path` or `target_file` in the main session. Command Code's real tool schema is unmeasured. Finding 114
(minor, security, new in the range): `resolvePath` (`.claude/mods/oracle-guard/hooks/paths.ts`, which the Command Code
guard imports) reads a UNC path as a path on the project's drive, so a UNC lookalike of the project folder passes as
the project folder (measured for the store-tool exception and the curator write check). Finding 109 (minor):
`down` in `.claude/skills/control-calculus-browser/scripts/control.mjs` refuses on a `mismatch` launcher status before `stopRecorded`, so a
reused launcher PID leaves Vitest and Chromium running (the rest of finding 91). Finding 110 (minor): the Git Bash drive
pattern in `tools/public-paths.ts` flags one-letter regular-expression literals and one-letter route segments, and the
home and drive patterns miss a WSL network home path written with JSON-escaped backslashes and a WSL drive mount
(`/mnt/` and a drive letter) outside the home folders (the rest of finding 89; probe rows at ecc579d). Finding 111
(minor): the Command Code mod reads the session folder as `ctx?.cwd ?? projectDir` (`index.ts`), and whether Command
Code passes that context is unmeasured, so finding 59's session-folder half may do nothing. The `cmdc` shell probe
passed on 2026-12-20, run by the orchestrator once credits came back (Lars, 2026-12-20: "Command Code credits are now
available"): the child refused to run a shell command and to write a file, and `git status` was empty before and
after; `docs/records/precondition-evidence.md` still reads that it waits for credits. Lars, 2026-12-21, "1-2: OK".

## Approach

- Finding 92: list the other projects' roots without git, so the test passes wherever its files are, StrykerJS's
  sandbox included. The listing must never enter the git-ignored store, `node_modules`, `.nx`, `.stryker-tmp` or any
  other ignored folder (prefer named globs such as the packages folder and the skills folder over a walk from the root).
  The lookup takes the folder to search as a parameter, so a test can point it at a fixture. A test titled
  `finds the other project roots outside a git work tree without entering ignored folders` builds a fixture folder
  under the operating system's temporary folder (outside any git work tree) with `project.json` files in two project
  folders and decoy `project.json` files inside `node_modules`, `.nx`, `.stryker-tmp` and a folder named as the store,
  and asserts that the lookup returns exactly the two project roots and no decoy. The fixture's store-named folder is a
  temporary stand-in, never the repository's store; build its name from the same constant the lookup excludes, and
  remove the fixture afterwards.
- Finding 108: in the Command Code guard, a call is allowed by the store-tool exception only after the all-strings
  check, and the exception's folder check reads every field that can name a folder; a field it cannot read as a string
  folder denies. The `grep`, `run_command` and write checks read every string in the input, not a fixed field table,
  for a store path, and the curator write check requires every path-like value inside the store. Fail closed on a field
  the tables do not list. T075's Verify must keep passing: no `function isListing` or `const deniedReason` in
  `decide.ts`.
- Finding 114: `resolvePath` keeps a UNC path a UNC path (`\\server\share\...` never resolves onto a drive), so neither
  guard reads one as the project folder or the store. Both guards share `paths.ts`; keep the Claude Code guard's and
  the command hook's decisions identical and their tests passing.
- Finding 109: `down` on a launcher whose recorded identity no longer matches stops the other recorded processes that
  still match their records, reports each, and only then removes the state file, as T077 made `up` and the gone case do;
  a process whose identity does not match is never stopped. Then run the `/lars-maintain-verification` pass on
  `control-calculus-browser` so `features/.proven.json` matches (T077's Verify runs `fingerprint.ts check` at this
  landing). The pass may run Browser Mode locally, one test file of `calculus`'s browser project per run (AGENTS.md;
  Lars, 2026-12-01: "1-2: OK"); leave nothing running.
- Finding 110: the Git Bash drive pattern stops flagging a one-letter regular-expression literal (one letter between
  slashes followed by flags, a comma or a closing parenthesis) and a route whose one-letter segment is followed by a
  number; the home and drive patterns flag a WSL network home path with JSON-escaped backslashes and a WSL drive mount
  outside the home folders. A one-letter route segment followed by a word cannot be told from a Git Bash drive path;
  keep flagging it and pin that in a test named as a known false positive. Every drive form T076's tests flag stays
  flagged, and `node tools/public-paths.ts` still exits 0 on the repository. Write the new fixtures only in
  `tools/public-paths.test.ts`, which the drive check skips.
- Finding 111: record whether Command Code passes the hook context's `cwd`, from the orchestrator's one `cmdc` probe
  when its result is in this task's brief (quote the date and what it showed), or as unmeasured with the reason. This
  task's Verify and tests never run `cmdc` and never spend credits. Keep the fallback unless the measurement shows
  Command Code passes no context, and then say in the record what the session-folder check does instead.
- `docs/records/precondition-evidence.md`: replace the credit-wait text of the `- cmdc shell probe: ` line with the
  passed probe of 2026-12-20 (keep the line's prefix; T024's Verify reads it), and add the line
  `- cmdc session folder: ` for finding 111. Run `node tools/source-overlap.ts` on the record.
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`). The guard tests
  are the reviewers' probe rows turned into deny tests; the allowed controls of those probes (a store tool run from the
  project folder, a curator write inside the store) stay allowed. Never run StrykerJS, `test-browser` or
  `npm run check` locally, and do not change `.github/workflows/*`. Run Nx as `npm exec -- nx`; never
  `--skip-nx-cache` or `NX_DAEMON=false`. No drive-letter or home-folder path in the Log or any committed file outside
  the test fixtures AGENTS.md allows. Everything committed is public (AGENTS.md). Oracle firewall: never read, list,
  glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 92) `tools/nx-inputs.test.ts` lists the other projects' roots without running git and still finds every
   other project's root in the repository, and its test
   `finds the other project roots outside a git work tree without entering ignored folders` passes on a fixture under
   the temporary folder, returning the two project roots and none of the decoys in `node_modules`, `.nx`,
   `.stryker-tmp` and the store-named folder.
2. (Finding 108) `.commandcode/mods/oracle/unlisted-fields.test.ts` shows each call of the Context denied: a store-tool
   command with its folder in `workdir`, `working_directory`, a non-string `cwd` or `env` pointing elsewhere; `grep`
   with a store path in `paths`, `directory` or `include`; `run_command` with a store path in `args`; a curator write
   with a second path field or an array `file_path` outside the store; `write_file` and `edit_file` with a store path in
   `path` or `target_file` in the main session; and the store tool run from the project folder and a curator write
   inside the store still allowed.
3. (Finding 114) `.claude/mods/oracle-guard/.node-test/paths.test.ts` shows `resolvePath` keeping a UNC path a UNC
   path, and the Command Code test shows a UNC lookalike of the project folder denied for the store-tool exception and
   the curator write check.
4. (Finding 109) `.claude/skills/control-calculus-browser/scripts/control.test.mjs` holds a test titled
   `down stops the recorded processes when the launcher PID was reused`, showing the matching recorded processes
   stopped, a non-matching one left alone and the state file removed only after; `fingerprint.ts check` exits 0.
5. (Finding 110) `tools/public-paths.test.ts` shows the one-letter regular-expression literals and the numbered
   one-letter route not flagged, the JSON-escaped WSL network home path and the WSL drive mount flagged, and the
   one-letter route followed by a word pinned as a known false positive, and `node tools/public-paths.ts` exits 0 on the
   repository.
6. (Finding 111 and the shell probe) `docs/records/precondition-evidence.md` holds `- cmdc shell probe: passed` with
   the 2026-12-20 probe's facts and a `- cmdc session folder: ` line giving the measurement or `unmeasured` with the
   reason.
7. `tooling` and `control-calculus-browser` pass `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ! rg -q 'ls-files' tools/nx-inputs.test.ts && rg -q -F 'finds the other project roots outside a git work tree without entering ignored folders' tools/nx-inputs.test.ts && ls .commandcode/mods/oracle/unlisted-fields.test.ts && rg -q 'down stops the recorded processes when the launcher PID was reused' .claude/skills/control-calculus-browser/scripts/control.test.mjs && rg -q '^- cmdc shell probe: passed' docs/records/precondition-evidence.md && rg -q '^- cmdc session folder: ' docs/records/precondition-evidence.md && node --test tools/nx-inputs.test.ts tools/public-paths.test.ts ".commandcode/mods/oracle/*.test.ts" ".claude/mods/oracle-guard/.node-test/*.test.ts" ".claude/hooks/*.test.ts" && node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check && node tools/public-paths.ts && npm exec -- nx run-many -t typecheck lint test -p tooling,control-calculus-browser
```

Heavy: no

## Log

- 2026-12-21 — created by planner (sixth build repair at recovery base ecc579d; findings 92, 108, 109, 110, 111 and 114
  of T025's closing review of fa9edc8..e341dc4, and the `cmdc` shell probe's record line)
- 2026-12-21 — revised by planner for plan panel F3 and F4 (Lars, 2026-12-21: "1: OK"): finding 92 gets a named test on
  a fixture outside any git work tree with decoys in the ignored folders, and acceptance 5 and the Verify add
  `node tools/public-paths.ts` on the repository
