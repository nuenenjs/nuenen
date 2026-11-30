---
id: T027
title: Fix the round 2 review findings on T004's mutation setup and T026's mod-types check
wave: 1
deps: [T004, T026]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/calculus/stryker.config.json
  - packages/calculus/stryker.browser.config.json
  - packages/calculus/project.json
  - .github/workflows/mutate.yml
  - .github/workflows/check.yml
  - tools/mod-types-hash.ts
  - tools/mod-types-hash.test.ts
  - AGENTS.md
---

# T027 — Fix the round 2 review findings on T004's mutation setup and T026's mod-types check

## Context

Round 2 of the `/lars-review` of wave 1's workflow changes reviewed T026 (the round 1 fix of T005's check workflow and
mod-types check) and T004 (StrykerJS on calculus and the `browser` configuration of `.github/workflows/mutate.yml`)
with thermos (bug and quality reviewers, Opus at medium) and open-code-review's delegate-review. The triaged survivors
are below under Review findings. The one blocker is in T004: both calculus Stryker configs put StrykerJS's temp folder
at `../../reports/mutation/calculus/.stryker-tmp`, so its sandbox sits five folders below the repository root, while
StrykerJS 10.1.1's tsconfig rewriter adds exactly `../../` to a path that leaves the working folder. The package
tsconfig's `extends` then points at a tsconfig in the reports folder, which does not exist, and Vite's transform throws on every
`.ts` file (measured by the reviewer with the installed Vite on that layout). No mutant would ever be tested. Nothing
here has been pushed; every workflow change still waits for its reviews.

## Approach

- The orchestrator decided these designs (labelled as the orchestrator's, not Lars's):
  - Both calculus Stryker configs set `tempDirName` to `../../reports/mutation/calculus`, so the sandbox
    (`reports/mutation/calculus/sandbox-<id>`) is four folders deep and the rewritten `extends` reaches the root
    tsconfig. This keeps the mutation setup contract's wording (reports and sandbox under `reports/mutation/<project>`).
    StrykerJS 10.1.1 deletes only its `sandbox-<id>` folder on disposal and removes the parent only when it is empty
    (its temporary-directory module at tag v10.1.1, read by the orchestrator in the local stryker-js clone), so the HTML report
    in the same folder survives.
  - `packages/calculus/stryker.config.json` is the one place the file selection lives: drop the `mutate` key from
    `stryker.browser.config.json` (every run passes `--mutate`, and `tools/mutate-shards.ts` reads only
    `stryker.config.json`).
  - The `mutate` target has one command that names its config through an option, for example
    `run {args.config} --mutate ../../{args.mutate}` with `options.config` set to `stryker.config.json` and
    `configurations.browser.config` set to `stryker.browser.config.json`. That options reach `{args.*}` is read from
    Nx 24.0.6's `run-commands.impl.ts` (`parsedArgs` built from options outside the executor schema), not run: measure
    it with the installed Nx `interpolateArgsIntoCommand` the way T004's Log did, for both the default and the
    `browser` configuration, and record the two resulting commands in Log. If it does not interpolate, keep the two
    commands and say so in Log.
  - `mutate.yml`: install Chromium with `npm exec -- playwright install --with-deps --only-shell chromium`, the
    command `check.yml` uses for the same headless Vitest Browser Mode launch; put the configuration in the report
    artifact's name so a `node` and a `browser` run of the same file are told apart; fail the shard-listing job with a
    clear message when `configuration` is `browser` and `files` is empty (only some projects define the `browser`
    configuration, and the listing cannot tell which).
- `tools/mod-types-hash.ts`:
  - Keep comparing an engine folder whose `claude-code` declaration file is missing or has no well-formed version line (the
    safer reading); state it in the header comment and pin it with a test.
  - Reject any argument other than none or `--version` with a message and a non-zero exit.
  - Spell the version file's path once (one repository-relative path built the way `repoPath` builds the others).
  - Replace the nested ternary in `filesBelow` with plain control flow.
- `tools/mod-types-hash.test.ts`: the command test matches the printed version against `/^\d+\.\d+\.\d+\n$/` instead
  of the value of `snapshotVersion()`; add the no-version-line test and an unknown-argument test.
- AGENTS.md's mod-types bullet: keep only where the CLI version lives (the snapshot's first line), that the check
  workflow installs that version, and how to refresh the snapshot; leave the comparison rules to the tool's header.
  Delete the comment above the version step in `check.yml` that repeats it.
- Never run StrykerJS, `test-browser` or a full test suite locally. Never set `NX_DAEMON=false` or pass
  `--skip-nx-cache`. Run Nx as `npm exec -- nx`. Everything committed is public: no private names, local user paths
  or email addresses. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to
  the folder you mean. Run `node tools/source-overlap.ts AGENTS.md` before reporting ready.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. Both calculus Stryker configs set `tempDirName` to `../../reports/mutation/calculus`; `stryker.browser.config.json`
   has no `mutate` key; Log records the reason from StrykerJS's source.
2. `packages/calculus/project.json`'s `mutate` target names its config through one option per configuration, or, if
   Nx does not interpolate options, keeps two commands; Log records the measured interpolation for `mutate` and
   `mutate:browser` with `--mutate=packages/calculus/src/index.ts`.
3. `mutate.yml` installs Chromium with `--only-shell`, names the artifact with the configuration, and fails the
   listing job with a message when `configuration` is `browser` and `files` is empty; it keeps the SHA pins, `env`-only
   inputs, `contents: read` and no concurrency group.
4. `node tools/mod-types-hash.ts --bogus` exits non-zero with a message; `tools/mod-types-hash.test.ts` covers an
   engine folder without a version line (compared, not skipped) and an unknown argument, and its command test matches
   a version pattern; `filesBelow` has no nested ternary.
5. AGENTS.md's mod-types bullet is shortened as the Approach says, `check.yml` has no comment repeating it, and overlap
   is clean on AGENTS.md.

## Verify

```bash
set -e
(
ls packages/calculus/stryker.config.json packages/calculus/stryker.browser.config.json docs/records/mutation/calculus.md && rg -q '^- browser launch: ' docs/records/mutation/calculus.md && rg -q 'stryker\.browser\.config\.json' packages/calculus/project.json && rg -q '"@stryker-mutator/vitest-runner": "10\.1\.1"' package.json && npm ci && npm exec -- nx show project calculus --json | rg -q '"mutate"'
)
(
set -e
(
ls .github/workflows/check.yml tools/mod-types-hash.test.ts docs/records/ci/first-run.md docs/records/workflow-reviews.md && rg -q 'cancel-in-progress: true' .github/workflows/check.yml && rg -q 'timeout-minutes' .github/workflows/check.yml && rg -q '"check:targets": "nx run-many -t ' package.json && npm ci && node --test tools/mod-types-hash.test.ts && npm run check:targets -- -c ci --projects=tooling
)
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

### t026_mod_types_check

Criterion: In this checkout, where `.claude/mods/oracle-guard/.claude-plugin/types/` was written by an older Claude Code than the snapshot, `node tools/mod-types-hash.ts` exits 0 and prints a line naming that folder and both versions; `npm exec -- nx run tooling:typecheck` exits 0.

- thermos quality reviewer, minor, `tools/mod-types-hash.ts:70`, `:3-5`, `AGENTS.md:243-244`: "what the code does with an engine folder that has no version line is not what the comment and the docs say, and no test covers it. Such a folder is compared, not skipped (the safer choice). But the header comment and AGENTS.md both say a folder is compared "only when it names the same version", which reads as the opposite. No test pins the case: every engine fixture carries `v1`, so deleting the `engineVersion !== undefined &&` check passes all 6 tests. Fix: add one test with an engine folder that has no version line, and reword both texts."
- thermos bug reviewer, minor, `tools/mod-types-hash.ts:68-70`: "The docs say less is compared than the code compares. It also compares a folder whose `claude-code/index.d.ts` is missing or has an unreadable version line (malformed, or starting with a BOM). Such a folder fails with "is missing" or "differs". No test covers this case. Fix the wording, and add a test if this is the intended behaviour."
- thermos quality reviewer, minor, `tools/mod-types-hash.ts:101-107`: "treats any argument other than `--version` as "run the check". A typo prints nothing and exits 0. In CI that gives an empty `version`, which fails two steps later with a misleading message. Reject unknown arguments."
- thermos quality reviewer, minor, `AGENTS.md:241-242`, `tools/mod-types-hash.ts:2`, `check.yml:73`: "the mod-types bullet in AGENTS.md went from 5 to 9 lines and repeats the tool's header comment almost line for line. Keep in AGENTS.md where the version lives, that the workflow installs it, and how to refresh the snapshot. Leave the comparison rules to the tool, and delete the `check.yml:73` comment."
- thermos quality reviewer, cosmetic: "the path of the version file is spelled three ways (`tools/mod-types-hash.ts:45`, `:50` as a hard-coded string instead of `repoPath`, `:68`)" and "the command test takes its expected value from `snapshotVersion()`, the function it is testing (`tools/mod-types-hash.test.ts:89`). Match the output against `/^\d+\.\d+\.\d+\n$/` instead."
- open-code-review (orchestrator), cosmetic, `tools/mod-types-hash.ts:19-23`: "nested ternary in `filesBelow` (rule: nested ternaries not allowed)."

## Log

- 2026-11-30 — created by the orchestrator from the /lars-review round 2 triage of T026 and the first review of T004.
  Declined, with evidence: restoring a `runtime` input so a cached `typecheck` re-runs the folder check (an engine
  folder of the snapshot's version is written by that same CLI version, so it can only differ from the snapshot when
  the committed snapshot changes, which is a `default` input; `{ "runtime": "claude --version" }` re-runs typecheck
  when the CLI changes, the only event that rewrites a same-version folder; a folder an older session rewrites is
  skipped); merging the three CLI steps of `check.yml` into one (separate steps show which stage failed in the run
  summary; the cost is two `env` lines); making the skipped-folder line more visible (by design, CI installs the
  snapshot's version); an `.mjs` Stryker config that imports the JSON one (the repository's scripts are erasable
  TypeScript or JSON; StrykerJS JSON configs have no `extends`; after this task the two configs share no file
  selection); making `nx run calculus:mutate` without `--mutate` fail (StrykerJS runs only in `mutate.yml`, which
  always passes it, per the mutation setup contract). Deferred: renaming `tools/mod-types-hash.ts` to
  `tools/mod-types-check.ts` (outside this task's files; now one `git mv` and five references: project.json,
  check.yml, AGENTS.md twice, the test).
