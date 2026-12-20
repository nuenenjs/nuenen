---
id: T056
title: Stream check-replay's passes and pin the check workflow's CLI install
wave: 19
deps: [T023, T055]
supersedes: [T033]
status: done
agent: build_T056
base: 8144e71bcc0fa5a04ed6cb2fb9e964949e30e75c
worktree: null
task_branch: null
files:
  - tools/check-replay.ts
  - tools/check-replay.test.ts
  - .github/workflows/check.yml
  - docs/records/workflow-reviews.md
  - docs/records/check-replay.md
  - AGENTS.md
---

# T056 — Stream check-replay's passes and pin the check workflow's CLI install

## Context

T023's workflow review (`docs/records/workflow-reviews.md`) and T025's first milestone review (2026-12-19) left these
open in `tools/check-replay.ts`: its two modes repeat the
target list the `check:targets` script owns (finding 27); the `ci` mode leaves `--output-style=static`, which its parser
needs, to the caller (finding 28); each pass's output is held until the pass ends (`spawnSync` with piped stdio), so a
pass the 15-minute timeout kills leaves an empty step log (finding 29); the `Record<string, ...>` mode table lets
`toString` through, a target name with a colon counts an uncached task as cached, task keys are compared by string
splitting, and Nx is started two ways (finding 46). In `.github/workflows/check.yml`, four steps are guarded by
`matrix.project == 'tooling'`, and the `claude` CLI is installed by piping `install.sh` into bash with no checksum
(finding 45; the security audit of 2026-12-19 reported the pipe at low, CWE-494). Finding 47 adds `check-replay.ts`'s
unread `child.error`, the second pass after a failed first, a regex nit, a comment that repeats AGENTS.md, and workflows
without an npm cache. AGENTS.md also owes a row in "Rules and what enforces them" for the rule the orchestrator's
correction of 2026-12-19 added: after a rebase adoption (`.project/build/rebase-adoption.json`), no commit outside a GSD
Path task landing changes a product path, enforced by the adoption-commit hook of Lars's user-scope
`lars-gsd-path-guard` mod, outside this repository. Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for T023's
three `check-replay.ts` findings and every correctness and security finding.

## Approach

- `check-replay.ts` reads the target list from `package.json`'s `check:targets` script, sets `--output-style=static`
  itself, streams each pass's output to the step log as it runs while still parsing it, looks modes up so that inherited
  property names are not modes, and compares task identities without splitting on `:`. Keep E13 (held-out,
  `tools/check-replay.test.ts`): a second run with no change exits 0, replays the cached targets and reruns the uncached
  `test` and `overlap`.
- `check.yml`: no remote script piped into a shell; the CLI install is pinned to the version
  `node tools/mod-types-hash.ts --version` prints and verified by a checksum or a registry integrity hash, and the
  existing `claude --version` comparison stays. Group the `tooling`-only steps so the condition is written once.
  Drop `--output-style=static` from the workflow's call. Every job keeps `timeout-minutes` at 15 or less.
- This task supersedes T033 (`supersedes: [T033]`): T033's Verify greps `check.yml` for `--output-style=static`, which
  this task removes on purpose (finding 28), so that Verify is retired and this task's Verify carries the rest of what
  it proved, which stays true: the local `tooling` share of `check:targets` under `-c ci` with static output prints
  `tooling:overlap`'s left-out line and `claude plugin test .claude/mods/oracle-guard: exit 0`,
  `docs/records/ci/first-run.md` names run 46516031867, and `docs/records/workflow-reviews.md` keeps T033's entry.
  Change none of those (T057 later makes `tooling:test` run under `-c ci`, so its left-out line is not checked).
- Workflow change rule (AGENTS.md; Lars, 2026-11-30: "GitHub Actions workflows must be code reviewed and security
  reviewed"): the orchestrator runs a code review and a security review of this task's `check.yml` diff before the
  change runs or lands. Create the entry `### .github/workflows/check.yml — T056` in `docs/records/workflow-reviews.md`
  with `- code review: pending` and `- security review: pending`; T025 fills it from the reviews.
- Append a block `## Pushed run after T056` to `docs/records/check-replay.md` per the CI record contract, with the
  facts known locally and `- run: pending`, `- commit: pending`, `- result: pending`, `- longest job: pending`; T025
  fills it from the first pushed check run after this task lands.
- AGENTS.md: update the check workflow paragraph (the `check-replay.ts ci` call, the CLI install) and add the rule row
  named in Context.
- The cosmetic items above may be fixed here; any left stays open as cosmetic. Finding 44's unification of the
  process-spawning functions across `tools/` is deferred to the next milestone.
- T059 (wave 8) adds tests to `tools/check-replay.test.ts` that pin today's behaviour for its mutation survivors; where
  this task changes that behaviour on purpose, restate those tests in this diff and say so in the Log.
- Test-first (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Run Nx as `npm exec -- nx`; never
  `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle firewall: never read, list,
  glob or search the git-ignored store.

## Interface contract

- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts
  it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes
  the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed
  commit, and the record's lines become `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success`
  or `- result: failure`, and `- longest job: <minutes>`, with each other line the task's acceptance criteria name
  quoted from the run's log or report artifact; since the rebase adoption of 2026-12-19, T025 writes those lines into
  the record. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with
  the same lines.
- Workflow review entry: `docs/records/workflow-reviews.md` holds one `### <workflow file> — <task id>` section per task
  that changes a workflow, which the task creates with `- code review: pending` and `- security review: pending`; the
  orchestrator runs a code review and a security review of the task's workflow diff before the change runs or lands,
  and T025 replaces each line with its verdict and the findings with their dispositions, leaving no open non-cosmetic
  finding.

## Intent coverage

- None

## Acceptance criteria

1. (Findings 27, 28, 46) `tools/check-replay.test.ts` shows both modes taking their target list from `package.json`'s
   `check:targets` script, the `ci` mode passing `--output-style=static` without the caller, `toString` refused as a
   mode, and a target name holding a colon not counted as cached when its task ran.
2. (Finding 29) A test shows a pass's output reaching the parent's output stream before the pass ends.
3. (Finding 45) `check.yml` pipes no downloaded script into a shell, installs the CLI version the mod-types snapshot
   names with an integrity check, writes the `tooling` condition once, and no longer passes `--output-style=static`.
4. `docs/records/workflow-reviews.md` holds the T056 entry and `docs/records/check-replay.md` the `## Pushed run after
   T056` block, each with its pending lines.
5. AGENTS.md describes the check workflow as it now runs and lists the adoption rule with its enforcement in "Rules and
   what enforces them".
6. (Replaces T033's Verify, which this task retires) `check.yml` relies on `tools/check-replay.ts` for static output
   instead of passing `--output-style=static`; `npm run check:targets -- -c ci --projects=tooling --output-style=static`
   still exits 0 and prints the `tooling:overlap left out under the ci configuration` line and
   `claude plugin test .claude/mods/oracle-guard: exit 0`; `docs/records/ci/first-run.md` still names run 46516031867
   and `docs/records/workflow-reviews.md` still holds T033's entry.

## Verify

```bash
npm ci && node --test tools/check-replay.test.ts && rg -q '^### \.github/workflows/check\.yml — T056$' docs/records/workflow-reviews.md && rg -q '^## Pushed run after T056$' docs/records/check-replay.md && ! rg -q 'curl .*\| *(bash|sh)\b' .github/workflows/check.yml && ! rg -q -- '--output-style=static' .github/workflows/check.yml && rg -q 'rebase-adoption\.json' AGENTS.md && rg -q 'https:[/][/]github\.com[/]nuenenjs[/]nuenen[/]actions[/]runs[/]46516031867' docs/records/ci/first-run.md && rg -q '^### \.github[/]workflows[/]check\.yml .+ T033$' docs/records/workflow-reviews.md && out="$(npm run check:targets -- -c ci --projects=tooling --output-style=static)" && printf '%s\n' "$out" | rg -q 'tooling:overlap left out under the ci configuration' && printf '%s\n' "$out" | rg -q 'claude plugin test \.claude[/]mods[/]oracle-guard: exit 0'
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 27, 28, 29, 45, 46, the
  `check-replay.ts` and workflow items of finding 47, and the adoption rule row)
- 2026-12-19 — revised by planner (second build repair): T059's wave 8 tests named in Approach; T061 fills T023's
  records before this task appends its own block and entry
- 2026-12-20 — revised by planner (third build repair, recovery base a284c64): `supersedes: [T033]`, acceptance 6 and
  the Verify clauses that carry what T033's Verify proved, without its `check.yml` grep (Lars typed `/gsd-path-plan` on
  2026-12-20 after the recommendation "add `supersedes: [T033]` to T056")
- 2026-12-20 — coder (build_T056): measured at HEAD e343f56 first: findings 27, 28, 29, 45 and 46 all still open
  (store mode hard-coded `test overlap`, the workflow passed `--output-style=static`, `spawnSync` with piped stdio,
  `Record` lookup, `split(':')` task comparison, `curl | bash` install, three `matrix.project == 'tooling'` guards).
- tddux cycle 1: RED "run as a command with a mode named after an inherited property, it prints the usage and exits 1"
  (TypeError: command is not iterable); GREEN own-property lookup, later replaced by a `Map`; REFACTOR none.
- tddux cycle 2: RED "an uncached target whose name holds a colon is not counted as cached when its task ran again"
  (reported as a cached task ran again); GREEN exact membership, with `uncachedTargets` now listing each uncached
  target alone and with each of its configurations; the shared `uncached` fixture restated to the exact identities
  (`tooling:test:ci`, `tooling:overlap:ci` added); REFACTOR none.
- tddux cycle 3: PIN "run as a command, an uncached task that runs under a configuration is expected to run again"
  (the configuration listing was written in cycle 2's green to keep the existing tests green).
- tddux cycle 4: RED "run as a command in ci mode, it runs the check targets of package.json twice under ci with static
  output ..." (real npm ran the temp package.json); GREEN reads `check:targets`, starts Nx one way
  (`node node_modules/nx/dist/bin/nx.js`), adds `-c ci --output-style=static`. Restated on purpose: the store-mode
  test (store mode now runs the `check:targets` list on `tooling`, `-p tooling --output-style=static`), and T059's two
  `npm` platform tests ("on Windows, npm starts through a shell ..." and "off Windows, each argument reaches npm
  whole") are removed with the `npm` function and its Windows shell shortcut they pinned. Added the guard test "a
  check:targets script of another shape stops it". REFACTOR none.
- tddux cycle 5: RED "run as a command, a failed first pass is reported on stderr with no second pass, and it exits 1"
  (the second pass ran; finding 47); restates the earlier "failed passes give one problem line each" test; GREEN
  skip the second pass after a failed first; REFACTOR none.
- tddux cycle 6: RED "run as a command, a pass prints its output while the pass is still running" (passRunning false:
  output reached the parent only after the stand-in Nx ended); GREEN async `spawn` that writes each chunk to the
  parent's stream as it arrives and rejects on the child's `error` event (finding 47's unread `child.error`);
  REFACTOR replaced `events.once` with a typed promise to clear two no-unsafe-assignment lint errors.
- check.yml: the three CLI steps are one step with the `tooling` condition written once; it validates the snapshot
  version as `x.y.z`, runs `npm install --global "@anthropic-ai/claude-code@$version"` (npm checks each tarball
  against the registry's sha512 integrity; `npm view @anthropic-ai/claude-code@2.1.327` lists the eight platform
  packages as optionalDependencies and a sha512 `dist.integrity`), and keeps the `claude --version` comparison and
  its echo text; the check step no longer passes `--output-style=static`. Timeouts unchanged (10, 15, 10). Not run:
  no push, no workflow run, no `act`.
- Left open as cosmetic (finding 47): the regex nit and the comment that repeats AGENTS.md (not identified from the
  task text), and the npm cache in workflows. Finding 44 deferred per Approach.
- Measured: `node tools/check-replay.ts store` (E13) exit 0, both passes exited 0, "Cache: 4/6 hit (67%)" in each,
  tooling:test 540 tests 0 failed, "check-replay store: both passes exited 0; the second replayed tooling:lint,
  tooling:test-mods, tooling:typecheck, tooling:public-paths and ran tooling:overlap, tooling:test again."
  `node tools/check-replay.ts ci --projects=tooling` exit 0, last line names tooling:overlap:ci and tooling:test:ci
  run again. `nx run-many -t typecheck lint public-paths -p tooling` passed; `nx format:check` on the six files
  clean; `node tools/source-overlap.ts` on AGENTS.md and both records: exit 0; `node tools/public-paths.ts` exit 0.
- Verify (without `npm ci`): pass, exit 0 (`node --test tools/check-replay.test.ts` 20 tests, 0 failed).
- 2026-12-20 — orchestrator: the first landing attempt was refused by T033's regression Verify, whose
  `--output-style=static` grep on `check.yml` this task removes by design (finding 28). The work was parked, the third
  build repair (Lars "1: OK", 2026-12-20) added `supersedes: [T033]`, and the parked product changes were re-applied
  unchanged on the repaired task file; the coder's Log lines above are restored from the parked copy.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  ✔ run as a command in store mode, it runs the check targets of package.json on tooling twice with static output (579.0538ms)
  ✔ run as a command, a pass prints its output while the pass is still running (605.6121ms)
  ✔ run as a command, a check:targets script of another shape stops it (192.9543ms)
  ✔ run as a command, a failed first pass is reported on stderr with no second pass, and it exits 1 (301.2356ms)
  ✔ run as a command, a project from Nx without a targets object stops it (2723.8599ms)
  ✔ run as a command without a known mode, it prints the usage and exits 1 (220.8187ms)
  ✔ run as a command with a mode named after an inherited property, it prints the usage and exits 1 (219.5561ms)
  ✔ passes that print no task header are rejected (0.1968ms)
  ℹ tests 20
  ℹ suites 0
  ℹ pass 20
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 6303.8806
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling --output-style=static
  ```
- 2026-12-20 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  packages/calculus/stryker.config.json
  
  added 580 packages, and audited 585 packages in 12s
  
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-20 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  ℹ pass 15
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1474.8875
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      375ms
    Cache:             4/6 hit (67%)
    Critical path:     65ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-20 — orchestrator regression Verify of T006 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  GLOSSARY-MAP.md
  docs/adr/0001-check-results-are-seven-kinds-and-only-three-are-proofs.md
  ```
- 2026-12-20 — orchestrator regression Verify of T023 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  ✔ run as a command in ci mode, it runs the check targets of package.json twice under ci with static output and names what the second pass replayed and ran (466.0332ms)
  ✔ run as a command, an uncached task that runs under a configuration is expected to run again (458.8606ms)
  ✔ run as a command in store mode, it runs the check targets of package.json on tooling twice with static output (458.4168ms)
  ✔ run as a command, a pass prints its output while the pass is still running (495.3769ms)
  ✔ run as a command, a check:targets script of another shape stops it (175.9846ms)
  ✔ run as a command, a failed first pass is reported on stderr with no second pass, and it exits 1 (274.5417ms)
  ✔ run as a command, a project from Nx without a targets object stops it (2299.3846ms)
  ✔ run as a command without a known mode, it prints the usage and exits 1 (167.1852ms)
  ✔ run as a command with a mode named after an inherited property, it prints the usage and exits 1 (178.8768ms)
  ✔ passes that print no task header are rejected (0.1724ms)
  ℹ tests 20
  ℹ suites 0
  ℹ pass 20
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 5203.9496
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-20 — orchestrator regression Verify of T026, T029 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  ℹ pass 15
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 958.3306
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      217ms
    Cache:             4/6 hit (67%)
    Critical path:     39ms (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-20 — orchestrator regression Verify of T027 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  ℹ pass 15
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 973.5934
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      243ms
    Cache:             4/6 hit (67%)
    Critical path:     45ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-20 — orchestrator regression Verify of T030 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show projects
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-20 — orchestrator regression Verify of T035 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  [OK] required-commands
  [OK] doctor-map-fresh
  [OK] doctor-ports
  [OK] ports-os-assigned
  [OK] proctree-import
  [OK] up-launcher
  [OK] fingerprint-copy
  [OK] proctree-copy
  [OK] scripts-package
  [OK] scripts-tsconfig
  [OK] script-paths
  [OK] readme-sections
  [OK] feature-index
  [OK] full-sweep
  [OK] feature:run-test-file.md
  [OK] feature:runner-page.md
  [OK] links
  [OK] proven-manifest
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-20 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-20 — orchestrator regression Verify of T059 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  ℹ pass 102
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 1
  ℹ todo 0
  ℹ duration_ms 6555.8098
  
  [7m[1m[32m NX [39m[22m[27m  [32m2 tasks: 2 succeeded, 2 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      183ms
    Cache:             2/2 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint -p tooling
  ```
- 2026-12-20 — orchestrator regression Verify of T061 (sidecar gsd-path-verify/task-t056-verify): pass, exit 0; output tail:
  ```
  
  added 580 packages, and audited 585 packages in 6s
  
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-20 — orchestrator regression Verify of T002 retired: superseded by T037
- 2026-12-20 — orchestrator regression Verify of T033 retired: superseded by T056
