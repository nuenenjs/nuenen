---
id: T057
title: Run tooling's tests in CI, give its cached targets their real inputs and close the panel children's gaps
wave: 19
deps: [T024, T056]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - project.json
  - tools/nx-inputs.test.ts
  - tools/mod-types-hash.ts
  - tools/mod-types-hash.test.ts
  - tools/public-paths.ts
  - tools/public-paths.test.ts
  - tools/cmdc-panel-child.ts
  - tools/cmdc-panel-child.test.ts
  - tools/opencode-panel-child.ts
  - tools/opencode-panel-child.test.ts
  - tools/source-overlap.test.ts
  - tools/store-check.test.ts
  - .claude/hooks/oracle-guard.test.ts
  - .claude/hooks/oracle-hand-back.test.ts
  - .claude/mods/oracle-guard/.node-test/decide.test.ts
  - .claude/mods/oracle-guard/.node-test/paths.test.ts
  - .claude/mods/oracle-scrub/.node-test/scrub.test.ts
  - .commandcode/mods/oracle/firewall.test.ts
  - docs/records/check-replay.md
  - AGENTS.md
  - references/review-panel.md
---

# T057 — Run tooling's tests in CI, give its cached targets their real inputs and close the panel children's gaps

## Context

T025's first milestone review (2026-12-19) found:
`tooling:typecheck` has no input for the git-ignored engine-types folders `tools/mod-types-hash.ts` compares with the
snapshot, and `tooling:public-paths` is cached without the environment and receipt inputs it reads (finding 41; its
`.nxignore` part belongs to T058); the `cmdc` panel child's flag denylist lets `--config`, `--mod`, `--plugin-dir`,
`--add-dir`, `--cloud` and the session flags through (finding 43, `tools/cmdc-panel-child.ts`); and `public-paths` exits
2 on a deleted, unstaged tracked file (part of finding 44). The ungated first security-audit run of 2026-12-19 left a
lead: the OpenCode panel child (`tools/opencode-panel-child.ts:31`) grants read across the repository with no store
guard, and the panel child's model is an outside service, so a read of the git-ignored store would carry its text out.
Finding 47 adds that `tools/mod-types-hash.ts` no longer hashes. AGENTS.md (Nx workspace) requires explicit inputs for
every cached target: "A stale replay means an input is missing; add it." Lars, 2026-12-19, "1-3: OK" on fix tasks
before T025 for every correctness and security finding.

Finding 42: CI never runs the tooling tests, because under `-c ci` `tooling:test` prints a reason and exits 0 (Lars,
2026-11-30: "1-2: OK", recorded in AGENTS.md, Nx workspace), though the suite already runs without the store in
StrykerJS's sandbox, where the tests that need the store skip themselves. Lars, 2026-12-19: "2: Add tooling tests to
CI in this milestone when/if possible." That supersedes the `tooling:test` part of the 2026-11-30 ruling;
`tooling:overlap` keeps its printed skip under `-c ci`.

## Approach

- Finding 42 first, because it decides what CI runs for the rest of the wave. Measure: in a checkout without the store
  (this task's worktree or a verify sidecar), run the `tooling:test` command and record which tests fail and why. Make
  each test that needs the store skip itself when the store is absent, as the existing ones do (for example
  `{ skip: noStore }` in `.commandcode/mods/oracle/firewall.test.ts`), and leave every other test running. Then make
  `tooling:test`'s `ci` configuration run the suite (still uncached). Only if the suite cannot be made to pass without
  the store, keep the printed skip, and record in AGENTS.md and the Log why, with the failing test named.
- AGENTS.md, Nx workspace: rewrite the `ci` configuration paragraph to what `-c ci` now does for `tooling:test` and
  `tooling:overlap`, with Lars's words of 2026-12-19 quoted as above; keep the 2026-11-30 quote for `tooling:overlap`.
  Correct the check workflow paragraph's description of the `tooling` job if it says `tooling:test` is left out.
- `.github/workflows/check.yml` is not changed: its `tooling` job already runs `tooling:test` through
  `tools/check-replay.ts ci`. If the suite needs a workflow change to run there, stop and ask the orchestrator (the
  workflow review rule would apply).
- Append a block `## Pushed run after T057` to `docs/records/check-replay.md` per the CI record contract, with
  `- run: pending`, `- commit: pending`, `- result: pending`, `- longest job: pending` and `- tooling:test: pending`,
  the last to hold the `node --test` summary lines (`tests`, `pass`, `fail`, `skipped`) quoted from the `tooling` job's
  log; T025 fills it from the first pushed check run after this task lands.
- Nx hashes only files outside `.gitignore`; reach the engine-written types through an input Nx can hash (for example a
  `runtime` input whose command prints a digest of them, which `tools/mod-types-hash.ts` can provide), and give
  `public-paths` an input for each environment variable and file it reads. Measure each change with
  `npm exec -- nx run tooling:<target> --verbose` before and after a change to that input and record the result in the
  Log.
- `tools/nx-inputs.test.ts`: a test over `project.json` that fails when `typecheck` or `public-paths` loses an input
  this task adds.
- `cmdc-panel-child.ts`: pass through only the flags the panel needs (an allowlist), so a new flag of the CLI is refused
  until added.
- `opencode-panel-child.ts`: its config denies reading the git-ignored store; a test pins it. Check the `cmdc` child's
  equivalent and record it in the Log.
- `public-paths.ts`: a tracked file deleted in the working tree is skipped, not an exit 2.
- Update AGENTS.md's `typecheck` paragraph and `references/review-panel.md` where they describe what changed.
- Finding 44's unification of the process-spawning functions and of the two `nx show project --json` parses is deferred
  to the next milestone.
- T062 (wave 8) adds tests to the panel children's, `public-paths.ts`'s, `mod-types-hash.ts`'s and the
  store-dependent tests that pin today's behaviour for their mutation survivors; where this task changes that
  behaviour on purpose, restate those tests in this diff and say so in the Log.
- Test-first (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Write test fixtures with path strings
  only; never read, list, glob or search the git-ignored store, and never pass the store folder's name in a shell
  command. Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public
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

## Intent coverage

- None

## Acceptance criteria

1. (Finding 41) `tools/nx-inputs.test.ts` passes and fails when an input this task adds to `typecheck` or
   `public-paths` is removed; the Log shows each target missing the cache after a change to an engine-types file and to
   each `public-paths` input, and replaying with none.
2. (Finding 43) `tools/cmdc-panel-child.test.ts` shows `--config`, `--mod` other than the oracle mod's, `--plugin-dir`,
   `--add-dir`, `--cloud` and a session flag each refused.
3. (Security-audit lead) `tools/opencode-panel-child.test.ts` shows the child's config denying reads under the
   git-ignored store.
4. (Finding 44, part) `tools/public-paths.test.ts` shows a deleted, unstaged tracked file not making `public-paths` exit
   2.
5. (Finding 42) In a checkout without the store, `npm exec -- nx run tooling:test -c ci` runs the tooling suite and
   exits 0, with the tests that need the store reported as skipped, while `tooling:overlap -c ci` still prints its
   reason; or, if the suite cannot pass without the store, the printed skip stays and AGENTS.md says why. AGENTS.md
   quotes Lars's words of 2026-12-19 and describes the `ci` configuration as it now is.
6. `docs/records/check-replay.md` ends with the `## Pushed run after T057` block and its pending lines.
7. `tooling` passes `typecheck`, `lint` and `public-paths`.

## Verify

```bash
npm ci && ls tools/nx-inputs.test.ts && rg -q 'Add tooling tests to CI in this milestone' AGENTS.md && rg -q '^## Pushed run after T057$' docs/records/check-replay.md && node --test tools/nx-inputs.test.ts tools/public-paths.test.ts tools/cmdc-panel-child.test.ts tools/opencode-panel-child.test.ts tools/mod-types-hash.test.ts && npm exec -- nx run tooling:test -c ci && npm exec -- nx run-many -t typecheck lint public-paths -p tooling
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 41 (inputs), 43, 44
  (`public-paths` part), the OpenCode store-read lead and the `mod-types-hash.ts` item of finding 47)
- 2026-12-19 — revised by planner: finding 42 added on Lars's ruling of 2026-12-19 ("2: Add tooling tests to CI in this
  milestone when/if possible."), with the store-dependent test files, the check-replay record block and acceptance 5
  and 6
- 2026-12-19 — revised by planner (second build repair): T062's wave 8 tests named in Approach
