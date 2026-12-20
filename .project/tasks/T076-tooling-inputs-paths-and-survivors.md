---
id: T076
title: Close tooling's input, path, panel-child and mutate-target gaps and pin its four survivors
wave: 20
deps: [T060]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - tools/check-replay.ts
  - tools/check-replay.test.ts
  - tools/mod-types-hash.ts
  - tools/mod-types-hash.test.ts
  - tools/public-paths.ts
  - tools/public-paths.test.ts
  - tools/opencode-panel-child.ts
  - tools/opencode-panel-child.test.ts
  - tools/panel-file.ts
  - tools/panel-file.test.ts
  - tools/nx-inputs.test.ts
  - project.json
  - packages/calculus/project.json
  - packages/check/project.json
  - packages/smt/project.json
  - packages/interpreter/project.json
  - references/review-panel.md
---

# T076 — Close tooling's input, path, panel-child and mutate-target gaps and pin its four survivors

## Context

T025's second milestone review (2026-12-20, over e564abb...44c707a) left six tooling and project-configuration findings
open; the code at the recovery base 1c2a070 is unchanged since. Finding 52 (minor): 4 mutants of `mutate.yml` run
50660527306 have no killing test (`docs/records/mutation/tooling.md`, "Last checkpoint after T060", in the parked record
T025 re-applies): `tools/check-replay.ts` 120:16 (no test makes the Nx process fail to start, where the mutant waits for
a close that never comes) and 198:9 (no test runs the main path with a replay problem, where the mutant prints the
success line and exits 0); `tools/mod-types-hash.ts` 114:29 (no test feeds the same files in two orders, so a digest
that depends on the order survives); `tools/public-paths.ts` 99:16 (T062's test no longer kills `256 / 1024` for
`maxBuffer`). Finding 89 (minor): `tools/public-paths.ts` misses `/mnt/c/Users/<account>`,
`\\wsl.localhost\<distro>\home\<account>` and Git Bash drive paths such as `/d/...` (the `homePath` and `drivePath`
patterns), though AGENTS.md says it covers Git Bash and drive-letter paths. Finding 84 (minor): the OpenCode panel child
keeps a denylist of forwarded flags (`refusedFlags`) where the `cmdc` child has an allowlist, and its glob and grep
store protection rests on a sidecar without the store, which nothing checks (`readOnlyConfig`'s comment in
`tools/opencode-panel-child.ts`); today's list covers every risky flag of OpenCode 2.0.29. Finding 81 (minor):
`tooling:lint` runs `eslint . --ignore-pattern "packages/"`, which lints the control skill's scripts that the
`control-calculus-browser` project owns, while tooling's inputs do not hold them, so a cached replay never saw them.
Finding 66 (minor): `fast-check`, which `packages/check/src/sampling.ts` imports, is missing from the
`externalDependencies` of `check`'s `typecheck`, `test` and `test-browser`, against AGENTS.md's explicit-inputs rule.
Finding 64 (minor): the packages' `mutate` targets hand StrykerJS `--mutate ../../{args.mutate}`, and Nx turns a missing
`--mutate` into an empty string, so a run without one gets `--mutate ../../`; `mutate.yml` always passes one. Lars,
2026-12-20, "1: OK".

## Approach

- Finding 52: a test kills each survivor, or T025 records an equivalence with its reason; never exclude code from
  `mutate`, add a disable comment or lower a threshold.
- Finding 89: detect the three forms the finding names without flagging a URL or a longer path, and keep
  `node tools/public-paths.ts` passing on the repository; a tracked file the wider check flags is a block for the
  orchestrator, not an edit outside `files`.
- Finding 84: forwarded flags pass through an allowlist as in `tools/cmdc-panel-child.ts`, and the child refuses to run
  in a working directory that holds the store folder; build that folder's name in tests as the existing tests do.
  Update `references/review-panel.md` where it states what protects the OpenCode child.
- Finding 81: `tooling:lint` lints no file another Nx project owns, or its inputs hold every file it lints;
  `tools/nx-inputs.test.ts` pins whichever you choose.
- Finding 66: add `fast-check` to those three targets' `externalDependencies`, keeping `z3-solver` there (T046's
  Verify reads it), with a case in `tools/nx-inputs.test.ts`.
- Finding 64: a package `mutate` run without `--mutate` mutates the files its `stryker.config.json` selects or refuses
  with a message, never `../../`; `nx run <package>:mutate --mutate=<repository-relative file>` keeps today's command
  line, which `mutate.yml` depends on, and `calculus`'s `browser` configuration keeps its config file (T004's Verify
  reads `stryker.browser.config.json` in `packages/calculus/project.json`). Do not change `.github/workflows/*`.
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`). Never run
  StrykerJS, `test-browser` or `npm run check` locally: the orchestrator dispatches `mutate.yml` for `tooling` after
  this wave's fix tasks land and T025 records the run. Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or
  `NX_DAEMON=false`. Everything committed is public (AGENTS.md): test fixtures may hold absolute paths only under
  placeholder accounts. Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 52) Tests kill the four survivors the Context lists: a spawn failure of the Nx process rejecting instead of
   hanging, the main path with a replay problem exiting non-zero without the success line, the digest unchanged by
   the order its files are found in, and `maxBuffer` at its stated size.
2. (Finding 89) `tools/public-paths.test.ts` shows `/mnt/c/Users/<account>`, `\\wsl.localhost\<distro>\home\<account>`
   and a Git Bash drive path flagged, placeholder accounts and URLs not flagged; `node tools/public-paths.ts` exits 0
   on the repository.
3. (Finding 84) `tools/opencode-panel-child.test.ts` shows a forwarded flag outside the allowlist refused and a working
   directory that holds the store folder refused before OpenCode runs.
4. (Findings 81, 66) `tools/nx-inputs.test.ts` shows `tooling:lint` linting no file of another project, or holding
   every file it lints in its inputs, and `fast-check` among the `externalDependencies` of `check`'s `typecheck`,
   `test` and `test-browser`.
5. (Finding 64) A test shows a package `mutate` target without `--mutate` never handing StrykerJS a pattern for the
   repository root, and with `--mutate=<file>` handing `../../<file>` as today.
6. `tooling` passes `typecheck`, `lint`, `test` and `public-paths`.

## Verify

```bash
npm ci && node -e 'const t=require("./packages/check/project.json").targets;for(const n of ["typecheck","test","test-browser"]){const d=t[n].inputs.flatMap((i)=>i.externalDependencies??[]);if(!d.includes("fast-check")){console.error(n+" lacks fast-check");process.exit(1)}}' && node --test tools/check-replay.test.ts tools/mod-types-hash.test.ts tools/public-paths.test.ts tools/opencode-panel-child.test.ts tools/nx-inputs.test.ts && npm exec -- nx run-many -t typecheck lint test public-paths -p tooling
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; findings 52, 64, 66, 81, 84, 89 of
  T025's second milestone review)
