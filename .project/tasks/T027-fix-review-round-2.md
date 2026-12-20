---
id: T027
title: Fix the round 2 review findings on T026's mod-types check
wave: 1
deps: [T026]
status: done
agent: build_T027
base: dbc16a32a004f1872887caceb050d22c40f6a443
worktree: null
task_branch: null
files:
  - .github/workflows/check.yml
  - tools/mod-types-hash.ts
  - tools/mod-types-hash.test.ts
  - AGENTS.md
---

# T027 — Fix the round 2 review findings on T026's mod-types check

## Context

Round 2 of the `/lars-review` of wave 1's workflow changes reviewed T026 (the round 1 fix of T005's check workflow and
mod-types check) with thermos (bug and quality reviewers, Opus at medium) and open-code-review's delegate-review. Every
round 1 finding was fixed; the triaged survivors below are minor or cosmetic. This task first also carried T004's
findings; the orchestrator split those into T028 (see Log). Nothing here has been pushed; every workflow change still
waits for its reviews.

## Approach

- `tools/mod-types-hash.ts`:
  - Keep comparing an engine folder whose `claude-code` declaration file is missing or has no well-formed version line
    (the safer reading); state it in the header comment and pin it with a test.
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

1. `node tools/mod-types-hash.ts --bogus` exits non-zero with a message; `tools/mod-types-hash.test.ts` covers an
   engine folder without a version line (compared, not skipped) and an unknown argument, and its command test matches
   a version pattern; `filesBelow` has no nested ternary.
2. AGENTS.md's mod-types bullet is shortened as the Approach says, `check.yml` has no comment repeating it, and overlap
   is clean on AGENTS.md.

## Verify

```bash
set -e
(
set -e
(
ls .github/workflows/check.yml tools/mod-types-hash.test.ts docs/records/ci/first-run.md docs/records/workflow-reviews.md && rg -q 'cancel-in-progress: true' .github/workflows/check.yml && rg -q 'timeout-minutes' .github/workflows/check.yml && rg -q '"check:targets": "nx run-many -t ' package.json && npm ci && node --test tools/mod-types-hash.test.ts && npm run check:targets -- -c ci --projects=tooling
)
)
```

Heavy: no

## Review findings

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
  snapshot's version). Deferred: renaming `tools/mod-types-hash.ts` to `tools/mod-types-check.ts` (outside this
  task's files; now one `git mv` and five references: project.json, check.yml, AGENTS.md twice, the test).
- 2026-11-30 — orchestrator: split. This task first carried T004's findings too, with a Verify running T004's and
  T026's Verify in turn. That cannot land on this machine: the first half's `nx show project` starts the Nx daemon,
  which holds `nx.win32-arm64-msvc.node` open on Windows, so the second half's `npm ci` fails with EPERM (measured by
  build_T027), and in serial mode the daemon kept the verify sidecar from being deleted, which stopped the driver
  before it wrote the Verify result (two attempts). T004's findings moved to T028, with one source Verify each. The
  serial activation was undone by restoring this file and the product files to the committed state, after saving
  build_T027's work; the orchestrator copies that work into the new isolates unchanged.
- 2026-11-30 — build_T027 (before the split), the part of its report for these files:
  - `check.yml`: the comment above the version step is gone. AGENTS.md's mod-types bullet keeps where the version
    lives, that the workflow installs it and how to refresh the snapshot, and points at the tool's header for the
    comparison rules.
  - `tools/mod-types-hash.ts`: header states that a folder whose `claude-code/index.d.ts` is missing or has no
    well-formed version line is compared; an argument other than none or `--version` prints
    `unknown argument: <arg>; usage: ...` to stderr and exits 1 (measured: `--bogus` exits 1); the version file's
    path is one `versionFile` constant and the snapshot error builds its path with `repoPath`; `filesBelow` uses two
    `if`s in place of the nested ternary.
  - Cycles (node:test, `node --test tools/mod-types-hash.test.ts`):
    - 1 | run as a command with an unknown argument, it fails naming the argument | red: `ℹ fail 1` / `AssertionError [ERR_ASSERTION]: Expected "actual" to be strictly unequal to: 0` | green: (unconditional -> if) an `else if (argument !== undefined)` branch that writes to stderr and sets `process.exitCode = 1` | refactor: Extract Function `runCommand` in the spec (two copies of the spawn call); then the Approach's structure-only items in the tool (Decompose Conditional on `filesBelow`, one `versionFile` path), spec green after each
    - test-after | a mod whose engine-written types have no version line is compared, not skipped | pins existing behaviour; with `engineVersion !== undefined &&` removed by a temporary edit (reverted right after) it fails with `ℹ fail 1`
    - the command test now matches `/^\d+\.\d+\.\d+\n$/` and no longer imports `snapshotVersion`.
  - This half of the Verify, run alone in the primary after `nx daemon --stop`: exit 0 (8 tests pass;
    `check:targets -c ci --projects=tooling` 5 tasks succeeded). `node tools/source-overlap.ts AGENTS.md`: clean.
    `nx format:check --all`: exit 0.
- 2026-11-30 — orchestrator Verify (isolate gsd-path-task/T027): pass, exit 0; output tail:
  ```
  ℹ tests 8
  ℹ suites 0
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1892.7181
  
  [7m[1m[32m NX [39m[22m[27m  [32m5 tasks: 5 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      2.4s
    Cache:             3/5 hit (60%)
    Critical path:     428ms (1 task)
    Recoverable time:  <1ms
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap -c ci --projects=tooling
  ```
