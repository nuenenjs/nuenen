---
id: T028
title: Fix the review findings on T004's StrykerJS sandbox, mutate target and mutation workflow
wave: 1
deps: [T004]
status: done
agent: build_T028
base: dbc16a32a004f1872887caceb050d22c40f6a443
worktree: null
task_branch: null
files:
  - packages/calculus/stryker.config.json
  - packages/calculus/stryker.browser.config.json
  - packages/calculus/project.json
  - .github/workflows/mutate.yml
---

# T028 — Fix the review findings on T004's StrykerJS sandbox, mutate target and mutation workflow

## Context

T004 set up StrykerJS on the calculus package's Node.js and Browser Mode Vitest configs and gave
`.github/workflows/mutate.yml` a `browser` configuration. Its first review (round 2 of the `/lars-review` of wave 1's
workflow changes: thermos bug and quality reviewers at Opus medium, open-code-review's delegate-review) found the
survivors below under Review findings. The blocker: both calculus Stryker configs put StrykerJS's temp folder at
`../../reports/mutation/calculus/.stryker-tmp`, so its sandbox sits five folders below the repository root, while
StrykerJS 10.1.1's tsconfig rewriter adds exactly `../../` to a path that leaves the working folder. The package
tsconfig's `extends` then points at a tsconfig in the reports folder, which does not exist, and Vite's transform throws
on every `.ts` file (measured by the reviewer with the installed Vite on that layout). No mutant would ever be tested.
These findings first went into T027 together with T026's; the orchestrator split them out (see Log), because one
Verify running both source Verifies runs `npm ci` twice with the Nx daemon alive in between, which fails on Windows.

## Approach

- The orchestrator decided these designs (labelled as the orchestrator's, not Lars's):
  - Both calculus Stryker configs set `tempDirName` to `../../reports/mutation/calculus`, so the sandbox
    (`reports/mutation/calculus/sandbox-<id>`) is four folders deep and the rewritten `extends` reaches the root
    tsconfig. This keeps the mutation setup contract's wording (reports and sandbox under `reports/mutation/<project>`).
    StrykerJS 10.1.1 deletes only its `sandbox-<id>` folder on disposal and removes the parent only when it is empty
    (its temporary-directory module at tag v10.1.1, read by the orchestrator in the local stryker-js clone), so the
    HTML report in the same folder survives.
  - `packages/calculus/stryker.config.json` is the one place the file selection lives: drop the `mutate` key from
    `stryker.browser.config.json` (every run passes `--mutate`, and `tools/mutate-shards.ts` reads only
    `stryker.config.json`).
  - The `mutate` target has one command that names its config through an option:
    `run {args.config} --mutate ../../{args.mutate}` with `options.config` set to `stryker.config.json` and
    `configurations.browser.config` set to `stryker.browser.config.json`, measured with the installed Nx
    `interpolateArgsIntoCommand` for both configurations.
  - `mutate.yml`: install Chromium with `npm exec -- playwright install --with-deps --only-shell chromium`, the
    command `check.yml` uses for the same headless Vitest Browser Mode launch; put the configuration in the report
    artifact's name so a `node` and a `browser` run of the same file are told apart; fail the shard-listing job with a
    clear message when `configuration` is `browser` and `files` is empty (only some projects define the `browser`
    configuration, and the listing cannot tell which).
- Never run StrykerJS, `test-browser` or a full test suite locally. Never set `NX_DAEMON=false` or pass
  `--skip-nx-cache`. Everything committed is public. Oracle firewall: never read, list, glob or search the
  git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. Both calculus Stryker configs set `tempDirName` to `../../reports/mutation/calculus`; `stryker.browser.config.json`
   has no `mutate` key; Log records the reason from StrykerJS's source.
2. `packages/calculus/project.json`'s `mutate` target names its config through one option per configuration; Log
   records the measured interpolation for `mutate` and `mutate:browser` with `--mutate=packages/calculus/src/index.ts`.
3. `mutate.yml` installs Chromium with `--only-shell`, names the artifact with the configuration, and fails the
   listing job with a message when `configuration` is `browser` and `files` is empty; it keeps the SHA pins, `env`-only
   inputs, `contents: read` and no concurrency group.

## Verify

```bash
set -e
(
ls packages/calculus/stryker.config.json packages/calculus/stryker.browser.config.json docs/records/mutation/calculus.md && rg -q '^- browser launch: ' docs/records/mutation/calculus.md && rg -q 'stryker\.browser\.config\.json' packages/calculus/project.json && rg -q '"@stryker-mutator/vitest-runner": "10\.1\.1"' package.json && npm ci && npm exec -- nx show project calculus --json | rg -q '"mutate"'
)
```

Heavy: no

## Review findings

### t004_stryker_sandbox

Criterion: Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally.

- thermos bug reviewer, blocker, `packages/calculus/stryker.config.json:8`, `packages/calculus/stryker.browser.config.json:8`: "the copied tsconfig's `extends` points at a missing file, so Vite cannot transform any `.ts` file in either run. `tempDirName: "../../reports/mutation/calculus/.stryker-tmp"` puts StrykerJS's working copy (its sandbox) five folders below the repo root. Its tsconfig rewriter adds exactly `../../` to any path that leaves the cwd (`tryRewriteReference` in `packages/core/src/sandbox/ts-config-preprocessor.ts` at tag v10.1.1). That only works when the sandbox is at its default depth. Here it turns `packages/calculus/tsconfig.json:2` `"extends": "../../tsconfig.json"` into `"../../../../tsconfig.json"`, which resolves to `<repo>/reports/tsconfig.json`. That file does not exist. Measured: I called the installed Vite's `transformWithOxc` on a `.ts` file in the exact sandbox layout with the rewritten `extends`. It threw `[TSCONFIG_ERROR] Failed to load tsconfig '.../reports/tsconfig.json': Tsconfig not found`. Fix: put the sandbox four folders below the root, so the added `../../` lands on the root. `tempDirName: "../../reports/mutation/calculus"` keeps the contract's "under `reports/mutation/<project>`"."
- thermos quality reviewer, M1 (major), `tools/mutate-shards.ts:92`, `packages/calculus/project.json:49,53`, `stryker.browser.config.json:7`: "The listing tool doesn't know which configuration runs, so the browser config's globs are dead. Nothing in CI reads `stryker.browser.config.json:7`: it is a copy that can drift without effect or failure. The rule "browser only for projects that define it" exists only as text in the input description (`mutate.yml:20-22`). With `browser` and empty `files`, the tooling shards fail. Smaller fallback: delete the unread `mutate` key from the browser config, and have the listing refuse a configuration a project lacks."
- thermos quality reviewer, m1 (minor): "the `browser` configuration repeats the whole command. Nx 24.0.6 run-commands passes options that are not in its schema into `parsedArgs` (`run-commands.impl.ts:284-294`, read with `{args.*}` at 317-327). One command with `run {args.config} ...` would do the job, with `options.config` holding `stryker.config.json` and `configurations.browser.config` holding `stryker.browser.config.json`. I checked this in the source but did not run it."
- thermos bug reviewer, minor, `.github/workflows/mutate.yml:19-28`, `:92-97`: "`configuration: browser` with empty `files` starts one `tooling:mutate:browser` job per tooling file. `tools/mutate-shards.ts` reads only each project's `stryker.config.json`, so it does not know which projects have a browser configuration. I did not measure whether Nx 24.0.6 fails on the missing configuration or quietly runs the default one. The first wastes runner minutes; the second records a node run as a browser run."
- thermos quality reviewer, m3 (minor), `mutate.yml:59`: "both configs write `reports/mutation/calculus/mutation.html`, and `mutate.yml:59` names the artifact by project and file only. A node run and a browser run of the same file therefore look identical, although the mutation record contract requires the config per run. One of the two should carry the configuration."
- open-code-review (orchestrator), minor, `.github/workflows/mutate.yml:86`: "Chromium installs as `--with-deps chromium`, while check.yml (T026) now installs `--with-deps --only-shell chromium` for the same headless Vitest Browser Mode launch. Two commands for one need."

## Log

- 2026-11-30 — created by the orchestrator, split out of T027. T027's coder (build_T027) did this work in the primary
  checkout; its combined Verify (T004's and T026's) could not land: the first half's `nx show project` starts the Nx
  daemon, which holds `nx.win32-arm64-msvc.node` open on Windows, so the second half's `npm ci` fails with EPERM, and
  in serial mode the daemon also kept the verify sidecar from being deleted, which stopped the driver before it wrote
  the Verify result. One fix task per source task gives each Verify one `npm ci`. Declined, with evidence: an `.mjs`
  Stryker config that imports the JSON one (the repository's scripts are erasable TypeScript or JSON; StrykerJS JSON
  configs have no `extends`; after this task the two configs share no file selection); making `nx run calculus:mutate`
  without `--mutate` fail (StrykerJS runs only in `mutate.yml`, which always passes it, per the mutation setup
  contract).
- 2026-11-30 — build_T027 (before the split), the part of its report for these files:
  - Stryker configs: both set `tempDirName` to `../../reports/mutation/calculus`; `stryker.browser.config.json` has no
    `mutate` key. Reason from StrykerJS at tag v10.1.1 (local clone): the tsconfig preprocessor's
    `tryRewriteReference` returns `join('..', '..', reference)` for any reference that resolves outside the cwd, a
    fixed two levels, so `reports/mutation/calculus/sandbox-<id>` makes the rewritten `../../../../tsconfig.json` land
    on the root tsconfig; the temporary-directory module's `dispose` removes the `sandbox-<id>` folder and the parent
    only when it is empty, so the HTML report beside it survives (read, not run).
  - `project.json`: one `mutate` command, `run {args.config} --mutate ../../{args.mutate}`, with `options.config`
    `stryker.config.json` and `configurations.browser.config` `stryker.browser.config.json`. Measured with the
    installed Nx `normalizeArgs` and `interpolateArgsIntoCommand` on the target's options merged with each
    configuration plus `--mutate=packages/calculus/src/index.ts`:
    - `mutate`: `node ../../node_modules/@stryker-mutator/core/bin/stryker.js run stryker.config.json --mutate ../../packages/calculus/src/index.ts`
    - `mutate:browser`: `node ../../node_modules/@stryker-mutator/core/bin/stryker.js run stryker.browser.config.json --mutate ../../packages/calculus/src/index.ts`
    `nx show project calculus --json` shows `config` in `options` and in `configurations.browser` (measured). The merge
    of a configuration into options at run time is Nx's standard behaviour, inferred, not run.
  - `mutate.yml`: Chromium installs with `--with-deps --only-shell chromium`; the listing step gets `CONFIGURATION`
    through `env`, fails with `::error::configuration browser needs files: ...` when it is `browser` and `FILES` is
    empty, and the artifact name is `mutation-<configuration>-<project>-<file>` (jq `--arg`). SHA pins, `env`-only
    inputs, `contents: read` and no concurrency group unchanged. Not run (no dispatch).
  - This half of the Verify, run alone in the primary: exit 0.
- 2026-11-30 — orchestrator Verify (isolate gsd-path-task/T028): pass, exit 0; output tail:
  ```
  
  added 572 packages, and audited 574 packages in 45s
  
  113 packages are looking for funding
    run `npm fund` for details
  
  13 moderate severity vulnerabilities
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
