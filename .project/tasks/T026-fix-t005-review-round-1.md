---
id: T026
title: Fix the round 1 review findings on T005's mod-types check and check workflow
wave: 1
deps: [T005]
status: done
agent: build_T026
base: aa2849a9c3995496ab797861a7befe8068d413a1
worktree: null
task_branch: null
files:
  - project.json
  - AGENTS.md
  - .github/workflows/check.yml
  - tools/mod-types-hash.ts
  - tools/mod-types-hash.test.ts
  - docs/records/ci/first-run.md
---

# T026 — Fix the round 1 review findings on T005's mod-types check and check workflow

## Context

T005 landed `.github/workflows/check.yml`, the committed mod-types snapshot `.claude/mods/types-snapshot/` and
`tools/mod-types-hash.ts`, which `typecheck` runs first. Before the first push runs the workflow, AGENTS.md requires a
code review and a security review; Lars ruled on 2026-11-30 that code review is `/thermos` plus
`/open-code-review:delegate-review` and security review is `/security-review` plus `/security-audit:security-audit`,
run as `/lars-review` rounds. Round 1's triaged survivors are below under Review findings. The main one: on a machine
where one mod's engine-written types came from an older Claude Code session (here `oracle-guard`'s, written by
2.1.322, while the CLI and the snapshot are 2.1.327), `node tools/mod-types-hash.ts` exits 1, so `tooling:typecheck`,
`npm run check` and the tool's command-line test fail on the commit that adds them. The CLI version is also written
twice (the workflow's `CLAUDE_VERSION` and the snapshot's `// Written by Claude Code <version>.` first line) with no
guard between them.

## Approach

- The orchestrator decided these designs (labelled as the orchestrator's, not Lars's):
  - The snapshot's first line is the one place the CLI version is written. The tool reads it from
    `.claude/mods/types-snapshot/claude-code/index.d.ts` and fails when that line is missing or malformed. `check.yml` drops
    `env.CLAUDE_VERSION` and the `tooling` job gets the version from the tool (for example
    `node tools/mod-types-hash.ts --version`), so a snapshot refresh moves the CI pin with no second edit.
  - The tool compares an engine-written folder with the snapshot only when that folder's
    first declaration file (the `claude-code` one) names the snapshot's version. A folder written by another version is skipped, and the tool
    prints one line naming the folder and both versions. A same-version folder that lacks a snapshot file fails with
    "is missing"; one whose file differs fails with "differs". Each message gives the path from the repository root
    (`.claude/mods/...`).
  - The hash is gone: nothing consumes it. Delete the hash loop and both `{ "runtime": "node tools/mod-types-hash.ts" }`
    inputs (measured by the round 1 bug reviewer: Nx does not fail a task when a `runtime` command fails, and the
    snapshot is already in the `default` inputs). `typecheck` keeps running the tool as its first command and keeps
    `{ "runtime": "claude --version" }`. The file keeps its name (renaming it is deferred: outside this task's files).
- Tests in `tools/mod-types-hash.test.ts` use temp-dir fixtures and never read the machine's real engine-written
  folders. The command-line test runs against a fixture (give the command an optional folder argument) or checks only
  the `--version` output against the committed snapshot.
- `check.yml`: add `defaults: run: shell: bash` at the workflow level, so every `run` step gets `-o pipefail`; make the
  list step fail with a clear message when `nx show projects` fails or the list is empty (`jq -e 'length > 0'`); set
  `DISABLE_AUTOUPDATER: 1` for the `check` job, so the CLI cannot update itself between the version check and the
  `test-mods` commands; install Chromium with `--only-shell` (AGENTS.md's local install is the headless shell too); drop
  the install-timing lines (`start=` and `cli install seconds`), since the run's step duration gives the number.
  Keep everything mutate.yml's review settled: SHA pins with the version comment, `persist-credentials: false`,
  `contents: read`, inputs reaching the shell only through `env`, no package cache.
- `docs/records/ci/first-run.md`: the `- cli install seconds: ` line says it is read from the install step's
  duration in the run's job data.
- `project.json`: put a space in `&&node` in the `typecheck` command.
- AGENTS.md's Nx section: rewrite the `check.yml` and mod-types bullets for the new behaviour (the version lives in the
  snapshot's first line, the CI job reads it from there, other-version folders are skipped with a printed line), and
  extend the workflow-review bullet with the tools Lars named, quoting him: "Use /security-review and
  /security-audit:security-audit for security review", "For code review, we use thermos but also
  /open-code-review:delegate-review except for files its CLI excludes", and "Generally, we follow the /lars-review
  workflow with these skills and plugins for code review and security review".
- Leave `docs/records/workflow-reviews.md` to the orchestrator: T004 writes it in this wave, and the orchestrator
  records this task's reviews there with T005's.
- Never run `test-browser` locally. Everything committed is public: no private names, local user paths or email
  addresses. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder
  you mean. Run `node tools/source-overlap.ts AGENTS.md` before reporting ready.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. In this checkout, where `.claude/mods/oracle-guard/.claude-plugin/types/` was written by an older Claude Code than
   the snapshot, `node tools/mod-types-hash.ts` exits 0 and prints a line naming that folder and both versions;
   `npm exec -- nx run tooling:typecheck` exits 0.
2. `tools/mod-types-hash.test.ts` shows, with temp-dir fixtures only: a same-version folder whose file differs fails
   naming the file with "differs"; one lacking a snapshot file fails naming it with "is missing"; an other-version
   folder is skipped; engine files the snapshot leaves out do not count; a snapshot without a well-formed version line
   fails; and the command prints the snapshot's version.
3. `project.json` has no `node tools/mod-types-hash.ts` runtime input and no `&&node`; `typecheck` still starts with the
   tool.
4. `check.yml` has no `CLAUDE_VERSION` literal, takes the CLI version from the snapshot through the tool, sets
   `defaults: run: shell: bash`, fails the list step on an empty or failed project list, sets `DISABLE_AUTOUPDATER: 1`
   for the check job, installs Chromium with `--only-shell`, and holds no install-timing lines.
5. AGENTS.md's Nx section states the new mod-types and CLI-version behaviour and the review tools with Lars's three
   quotes; overlap is clean on AGENTS.md.

## Verify

```bash
set -e
(
ls .github/workflows/check.yml tools/mod-types-hash.test.ts docs/records/ci/first-run.md docs/records/workflow-reviews.md && rg -q 'cancel-in-progress: true' .github/workflows/check.yml && rg -q 'timeout-minutes' .github/workflows/check.yml && rg -q '"check:targets": "nx run-many -t ' package.json && npm ci && node --test tools/mod-types-hash.test.ts && npm run check:targets -- -c ci --projects=tooling
)
```

Heavy: no

## Review findings

### t005_mod_types_check

Criterion: The mod-types snapshot is committed, `typecheck` passes from a checkout with no engine-written types, `tools/mod-types-hash.test.ts` shows the snapshot check failing on a difference, and Log records that the snapshot holds no private tool name.

- thermos bug reviewer, M1 (major), `tools/mod-types-hash.ts:35-48`: "Local typecheck goes red because of a stale copy of the types. I ran it locally with `claude --version` = 2.1.327, the pinned version: `node tools/mod-types-hash.ts` exits 1: oracle-guard's types under `.claude-plugin/types/` differ from the snapshot. Its `claude-code/index.d.ts` says "Written by Claude Code 2.1.322". oracle-scrub's copy and the snapshot both say 2.1.327. `nx run tooling:typecheck` exits 1. So `npm run check` and `npm run check:ci` fail on the commit that adds them, and so does the test "run as a command ... status 0" in `tools/mod-types-hash.test.ts`. The cause: whichever session last loaded a mod writes its types folder, and that can be an older Claude Code that is still running. The check cannot tell that case from "the local CLI moved past the pin". Its message tells you to refresh the snapshot, and copying from the stale folder would downgrade the snapshot. CI is not affected: a fresh checkout has no engine-written folders. Fix, smallest first: only compare folders whose "Written by Claude Code <v>" line matches the installed CLI or the snapshot's version. Also by design: the check goes red after every local CLI auto-update until a snapshot-and-pin commit lands."
- thermos quality reviewer, M1 (major), `.github/workflows/check.yml:16`, `.claude/mods/types-snapshot/claude-code/index.d.ts:1`: "The CLI version is written twice, and the copy that matters has no guard. Nothing guards the snapshot against the CI pin. Bump the snapshot and forget the workflow, and CI keeps running `test-mods` under the old CLI while `typecheck` reads the new declarations. Every check stays green. Fix direction: delete the second copy. The snapshot header already holds the version. Read it in the `tooling` job, or have the tool print it (`node tools/mod-types-hash.ts --version`, tested)."
- thermos quality reviewer, M3 (major), `tools/mod-types-hash.ts:27-60`, `project.json:24-25,34-35`: "The tool now does two jobs, and its hash adds nothing to the cache key. Those files are committed, and the `default` named input already hashes them. So the two runtime inputs `{ "runtime": "node tools/mod-types-hash.ts" }` add no cache information. Delete the hash loop (lines 50-59) and both `node tools/mod-types-hash.ts` runtime inputs. Keep `{ "runtime": "claude --version" }` on `typecheck`."
- thermos bug reviewer, cosmetic: "The `runtime: node tools/mod-types-hash.ts` inputs are now redundant: the snapshot is already in the `default` inputs, and Nx doesn't fail the task when that command fails. I measured this: `tooling:lint` passed while the script exited 1."
- thermos quality reviewer, m4 (minor), `tools/mod-types-hash.test.ts:71-80`: "The CLI unit test depends on the developer's machine. It runs the tool against the real `.claude/mods`, so its result depends on local engine-written files. A unit test should not fail because of ambient session state."
- thermos quality reviewer, m5 (minor), `mod-types-hash.ts:39-45`: ""differs" for a file that is missing. One message covers both "absent" and "different content". Say "is missing" when `!existsSync`, so the person updating the snapshot knows whether to copy a file or reload a mod."
- thermos bug reviewer, cosmetic: "The error message names the folder as `types-snapshot` instead of the repo path `.claude/mods/types-snapshot`."
- thermos quality reviewer and open-code-review, cosmetic, `project.json:18`: "`&&node` has no space."
- thermos quality reviewer, cosmetic, `mod-types-hash.ts:29,44,53` and `35-48`: "`relative(...).split(sep).join('/')` is written twice" and "nested `forEach` with a `throw` sits beside a `for...of` loop at line 52. Use one loop style."

### t005_check_workflow

Criterion: (SC12) `.github/workflows/check.yml` runs on every push on x64 Linux runners, one job per Nx project plus the format job, each with `timeout-minutes` of at most 15; it cancels an earlier run of the same branch (E16), holds `contents: read` and no secret, installs the CLI at one exact version and fails unless `claude --version` prints it, installs Chromium in the package jobs, runs the check scripts contract's step, and uploads nothing and copies no file in (N1).

- thermos bug reviewer, m1 (minor), `check.yml:39`: "A failing `nx` in list-projects gives a misleading error. The step has no `pipefail`, so if `nx` fails, `jq` prints nothing and exits 0. The run then fails later with a `fromJSON('')` error that hides the cause. An empty project list fails the matrix the same way. Fix: add `set -o pipefail`, or `shell: bash`; optionally `jq -e 'length > 0'`."
- thermos bug reviewer, m2 (minor), `check.yml:63-76`: "The CLI auto-updates in the background, and `test-mods` runs `claude` four times after the version check. Set `DISABLE_AUTOUPDATER: 1` so the pin holds for the whole job."
- thermos quality reviewer, m3 (minor), `check.yml:69-72`: "Timing scaffolding for the first-run record inside a permanent step. `start=$(date +%s)` ... `echo "cli install seconds: ..."` exists only to fill `docs/records/ci/first-run.md:26`. GitHub already shows each step's duration in the run log, so read the number there and keep the step to `curl ... | bash -s` plus the `GITHUB_PATH` line."
- thermos bug reviewer, cosmetic: "Chromium could use `--only-shell` to cut download time."

## Log

- 2026-11-30 — created by the orchestrator from the /lars-review round 1 triage of T005 (thermos bug and quality at
  Opus medium, open-code-review delegate-review, /security-review). Declined, with evidence: the exact-string
  `claude --version` compare (it fails loud, and the first pushed run measures the Linux output); pinning install.sh
  by hash (it checks the binary's SHA-256, the job holds no secret and `contents: read`); splitting the `tooling` job
  out of the matrix (a fourth copy of the setup steps for the same result; revisit when a second project needs the CLI
  or a package lacks `test-browser`); dropping `check:ci` or adding a `format:check` script (T005's interface contract
  defines the three scripts); a composite setup action (one more file and indirection, same pattern as the reviewed
  mutate.yml); an npm cache (T005's approach rules it out); a local `-c ci` run of calculus (measured: `nx run-many -t
  typecheck lint test -c ci --projects=calculus` exits 0, the missing configuration falls back to the default
  command; `test-browser` stays for the first pushed run). Deferred: renaming the tool to `tools/mod-types-check.ts`
  (outside this task's files; costs one `git mv` and the references in project.json, AGENTS.md and the test).
- 2026-11-30 — coder (build_T026). Removal before the cycles, decided by the Approach: the hash loop, the hash test
  and the command test that read the real `.claude/mods` deleted; `modTypesHash` became `checkModTypes`, returning the
  notes to print (spec 3/3 green). Cycles (lz-red, lz-tpp, lz-refactor, one test each):
  1 | a snapshot without a well-formed version line fails the check | red: `ℹ fail 1` / AssertionError: Missing
  expected exception. | green: (unconditional -> if), `snapshotVersion` throws on no match | refactor: none.
  2 | a differing same-version file fails naming `.claude/mods/...` with "differs" | red: `ℹ fail 1` / The input did
  not match the regular expression (message lacked the `.claude/mods/` prefix) | green: (constant -> scalar) on the
  message | refactor: Extract Function `repoPath` (the path expression was written twice).
  3 | a missing engine file fails with "is missing" | red: `ℹ fail 1` / The input did not match the regular
  expression (said "differs") | green: (unconditional -> if), its own branch | refactor: none.
  4 | an other-version folder is skipped with a note naming the folder and both versions | red: `ℹ fail 1` / Error:
  .claude/mods/guard/.claude-plugin/types/claude-code/index.d.ts differs from ... | green: Extract Function
  `versionIn` first (spec green with the test skipped), then (unconditional -> if) and the returned notes list |
  refactor: none (loop audit: the folder loop throws and pushes, keep the loop).
  5 | `--version` prints the committed snapshot's version | red: `ℹ fail 1` / Expected values to be strictly equal:
  '' !== '2.1.327\n' | green: (unconditional -> if) on the argument | refactor: none.
  test-after | engine files the snapshot leaves out do not count | kept from T005, fixtures given version lines.
  Other files: `project.json` drops both `node tools/mod-types-hash.ts` runtime inputs and the `&&node`; `check.yml`
  as the Approach lists (no `env.CLAUDE_VERSION`: a `Read the claude CLI version from the mod-types snapshot` step
  runs `node tools/mod-types-hash.ts --version` and the install and require steps take it as `CLI_VERSION`, renamed
  so the token `CLAUDE_VERSION` is gone from the file under either reading of criterion 4); `first-run.md`'s
  `cli install seconds` line, plus its Known-locally pin and Chromium lines, which named the removed env value and the
  old install command; AGENTS.md's check.yml, mod-types and workflow-review bullets.
  AC1 reproduced in the worktree: copied the primary's `oracle-guard/.claude-plugin/types/` (first line
  `2.1.322`) and, as a same-version control, `oracle-scrub`'s (`2.1.327`); `node tools/mod-types-hash.ts` exit 0,
  printed `skipped .claude/mods/oracle-guard/.claude-plugin/types: written by Claude Code 2.1.322, the snapshot by
  2.1.327`; `npm exec -- nx run tooling:typecheck` exit 0 with that line in its output. Verify: exit 0 (spec 6/6,
  `check:targets -c ci --projects=tooling` 5 tasks succeeded). `nx format:check --all` exit 0; `source-overlap.ts
  AGENTS.md` clean. Not run locally: the workflow itself (the `jq -e 'select(length > 0)'` exit codes were checked
  locally: 4 on `[]`, 0 on a list).
- 2026-11-30 — orchestrator Verify (isolate gsd-path-task/T026): pass, exit 0; output tail:
  ```
  ℹ tests 6
  ℹ suites 0
  ℹ pass 6
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 507.3912
  
  [7m[1m[32m NX [39m[22m[27m  [32m5 tasks: 5 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      277ms
    Cache:             3/5 hit (60%)
    Critical path:     51ms (1 task)
    Recoverable time:  <1ms
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap -c ci --projects=tooling
  ```
