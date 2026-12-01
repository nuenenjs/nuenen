---
id: T035
title: Create the calculus Browser Mode control skill with /lars-create-verification
wave: 1
deps: [T033]
status: done
agent: build_T035
base: d4598d9266b79efff4536e74a4c69ca9bd4ddaf3
worktree: null
task_branch: null
files:
  - .claude/skills/control-calculus-browser
  - AGENTS.md
  - .gitignore
  - .nxignore
---

# T035 — Create the calculus Browser Mode control skill with /lars-create-verification

## Context

T032's claim that its Chromium-only test file passes in Chromium needs a live verdict, and this
repository has no driver skill for `calculus`'s Vitest Browser Mode run. Lars ruled on 2026-12-01 ("1-2: OK") on two
recommendations of Claude's: (1) add this task to wave 1, have T032 use its `lars-verify` verdict for the Chromium-only
claim, and add a `/lars-maintain-verification` pass to T025 at milestone close; (2) allow local Browser Mode runs for
the control skill and `lars-verify`, limited to single test files of one package's browser project, while the full
`test-browser` target and mutation runs stay in CI, recorded in AGENTS.md beside the heavy-runs rule. The skill
lands as `.claude/skills/control-calculus-browser`, a project-local `control-<app>` skill (Lars's user-scope verification-skills
reference, at `$HOME/.claude/references/verification-skills.md`: names and roles, and the rules).

## Approach

- Run `/lars-create-verification` for `calculus`'s Vitest Browser Mode run. Read its contract before starting: the
  skill's `SKILL.md`, its generated-skill and tool-catalogue references (in
  `$HOME/.claude/skills/lars-create-verification/references/`), and the user-scope verification-skills reference. The skill name stays `control-calculus-browser`; never `verify`, `verify-*`
  or `check-*`.
- The tool catalogue does not cover Vitest Browser Mode, so the skill's "evidence or probe" rule applies. Probe in
  this repository first and record each command and result in Log:
  - whether Vitest's browser server port can be set from the command line (`browser.api.port`), with no edit to
    `packages/calculus/vitest.browser.config.ts`, which T023 owns;
  - whether Playwright's Chromium launch accepts a debug port that `playwright-cli attach --cdp` reaches;
  - whether watch mode keeps the browser open between runs.
  If attaching fails, the skill drives through Vitest alone and lists the gap under "not covered".
- Feature map by capability, for example "run one test file of calculus's browser project and read its result and
  console"; never one feature per test file, so a claim about a new test file (T032's) is covered by the same feature.
- Every local Browser Mode run is a single test file of `calculus`'s browser project (ruling 2). Never run the full
  `test-browser` target or StrykerJS locally. Do not edit any file under `packages/calculus`.
- Write the byte copies with `check-skill.ts --sync` and never edit them. Add `.gitignore` entries for the evidence
  and state folders and `.playwright-cli/` only if the repository lacks them, and a root `.nxignore` only if `--sync`
  reports that the `package.json` in the skill's scripts folder would break Nx with "no name provided"; probe or read, never guess. Report any
  other `[WARN] repo:` line in Log with the setting it names.
- Prove the skill once end to end per the skill's step 5, run `down` after every failed attempt, and record each
  command, its exit code and the evidence paths in Log, marking which claims are measured and which inferred.
- Add one line to AGENTS.md's Nx workspace section beside the heavy-runs bullet recording ruling (2) in the
  repository's own words, quoting Lars as `Lars, 2026-12-01: "1-2: OK"`.
- The `overlap` target scans `.claude/skills`, so run `node tools/source-overlap.ts .claude/skills/control-calculus-browser AGENTS.md`;
  in a worktree without the store it exits with ENOENT, so say so in Log and the orchestrator runs it in the primary
  checkout. Run `npm exec -- nx format:check --all` before reporting ready.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in the skill,
  its evidence notes or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store;
  scope every search to the folder you mean.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. `.claude/skills/control-calculus-browser` is a control skill per `lars-create-verification`'s contract, and
   `check-skill.ts` exits 0 on it.
2. Log records the three probes (browser server port from the command line, the CDP attach, watch mode), and the skill
   lists every capability it could not reach under "not covered".
3. The feature map holds capability features, among them running one test file of `calculus`'s browser project and
   reading its result and console.
4. Log records the step 5 proof run: each command with its exit code and the evidence paths, the teardown check and
   the refusal proof included.
5. AGENTS.md's Nx workspace section has a line beside the heavy-runs bullet allowing local Browser Mode runs of single
   test files of one package's browser project for the control skill and `lars-verify`, with the full `test-browser`
   target and mutation runs left in CI, quoting `Lars, 2026-12-01: "1-2: OK"`.

## Verify

```bash
npm ci && node "$HOME/.claude/skills/lars-create-verification/scripts/check-skill.ts" .claude/skills/control-calculus-browser && rg -q 'Lars, 2026-12-01: "1-2: OK"' AGENTS.md
```

Heavy: no

## Log

- 2026-12-01 — created by planner
- 2026-12-01 -- revised by planner for the verification skills (Lars, 2026-12-01: "1-2: OK")
- 2026-12-01 -- build_T035 probes (all measured, from `packages/calculus`, Vitest 5.1.1, Playwright 1.65.1,
  playwright-cli 0.1.21, Node.js 26.13.1; each probe's process tree stopped after it):
  - Browser server port from the command line: `node ../../node_modules/vitest/vitest.mjs --watch --config
    vitest.browser.config.ts --api.port=63315 --api.strictPort src/skip.test.ts` -> `API started at
    http://localhost:63315/`, listener on `::1:63315` owned by the Vitest PID; no config edit. `--browser.api.port`
    prints "`test.browser.api` was deprecated in Vitest 5. Use `test.api` instead", so the skill uses `--api.port`.
  - CDP attach: Playwright launches Chromium with `--remote-debugging-pipe` only (read from the live command line).
    Vitest's `--inspect=<N>` adds `--remote-debugging-port=<N>` (vitest v5.1.1
    `packages/browser-playwright/src/playwright.ts`, `resolveLaunchOptions`); it needs `--no-file-parallelism`
    (without: "You cannot use --inspect without "--no-file-parallelism"", exit before start). With both:
    `/json/list` lists `Vitest Browser Runner` at the api URL; `playwright-cli -s=t035-probe attach
    --cdp=http://127.0.0.1:63322` exit 0; `console debug`, `eval`, `tab-list` worked; `close` on the attached
    session left Chromium running (`/json/version` still answered).
  - Watch mode: without `--watch` and with stdout redirected, Vitest ran once and exited; with `--watch` it printed
    `PASS  Waiting for file changes...`, stayed up, and its Chromium (child of the Vitest process) stayed open.
    The JSON reporter (`--reporter=json --outputFile.json=<path>`) writes its report in watch mode.
  - Rerun inside a running instance after a file change: not probed (needs an edit under `packages/calculus`);
    listed under "not covered" (features/README.md, Manual only).
- 2026-12-01 -- build_T035 skill written: `.claude/skills/control-calculus-browser/` (SKILL.md, scripts/control.mjs,
  scripts/control.test.mjs, features/README.md, run-test-file.md, runner-page.md; byte copies from
  `check-skill.ts --sync`). `.gitignore` gains `tmp/control-calculus-browser/` and `.playwright-cli/` (both absent
  before). `--sync` reported `[WARN] repo:` for `scripts/package.json` (no name, not in `.nxignore`); root
  `.nxignore` added with that one path, and the warning cleared (measured). Two other `[WARN] repo:` lines: Prettier
  would reformat the byte copies `scripts/fingerprint.ts` and `scripts/proctree.ts`; the setting named is
  `.prettierignore` (not in this task's files), and `npm exec -- nx format:check --all` exits 1 listing exactly
  those two files (measured).
- 2026-12-01 -- build_T035 step 5 proof run (measured; evidence in the git-ignored
  `tmp/control-calculus-browser/main-046a9ea1-2026-12-01T01-35-30-025Z/`):
  - First attempt failed at `down`: stopping Chromium by PID left the browser, Vitest and the launcher running after
    ten rounds (`down` exit 2, `check-teardown.ts` exit 1); the survivors (the recorded tree) were stopped by root PID
    with `taskkill /T`. Fix: `down` sends CDP `Browser.close` when the recorded tree owns the cdp port. Recorded in
    the skill's Gotchas.
  - `console-windows.ts --self-test` exit 0; `console-windows.ts --seconds 60 -- node .../control.mjs up --file
    src/skip.test.ts` exit 0 (0 console windows, 4 hidden consoles), ready in 2916 ms (other runs 2589 to 6019 ms).
  - `doctor` exit 0: process, ports (api 63315, cdp 63316), page (`Vitest Browser Runner`), errors, run
    (`src/skip.test.ts in chromium: 2 passed, 0 failed, 0 skipped`) OK; map-fresh WARN unproven (no
    `.proven.json` by design).
  - Drive: `doctor --json > doctor.json` exit 0; `playwright-cli -s=control-calculus-browser-main-046a9ea1 attach
    --cdp=http://127.0.0.1:63316` exit 0; `snapshot --filename=.../runner.yml` exit 0; `screenshot
    --filename=.../runner.png` exit 0 (blank page, headless runner; recorded as a gotcha); `eval` returned
    "Vitest Browser Runner". Artifacts: `results.json`, `runner.yml`, `runner.png`, `doctor.json`.
  - `info --json > info.json` exit 0; state copied aside; `tree` (7 records: launcher, Vitest, conhost, 4 Chromium)
    equals a live process listing taken then.
  - `down` exit 0 (session closed, browser closed through CDP, rest stopped); `check-teardown.ts info.json
    --artifact results.json --artifact runner.yml --artifact runner.png --artifact doctor.json` exit 0 (evidence,
    port, processes, session OK); `prove-refusal.ts --control ... --state ... --saved ...` exit 0 (exit-code, reason,
    throwaway OK).
  - Step 8 ports (no fixed rows): throwaway listener PID 36872 on `[::]:63315` -> first try showed a bug (Vitest
    bound `::1:63315` beside it; Windows allows that); the free-port check now tries 127.0.0.1, ::1, 0.0.0.0 and ::
    (measured with a bind probe). Rerun with listener PID 26504: `up` exit 0 on 63325/63326, `info` reason "fell
    back from 63315: api 63315: held by PID 26504"; `down` exit 0; listener still alive, then stopped.
    `up --port api=63401`: printed `[OK] up`, 63401 listened by the run's Vitest, reason `--port api=63401` (exit
    code not captured: the pipeline cut it); `down` exit 0. `CONTROL_CALCULUS_BROWSER_API_PORT=63411 up` exit 0,
    reason the variable; `down` exit 0. Listener PID 33100 on 63401 -> `up --port api=63401` exit 2 "busy: held by
    PID 33100"; listener alive, then stopped. OS fallback: `node --test .../control.test.mjs` 8 pass, 0 fail (ten
    busy slots give `os-assigned`). Identity: a second full clone outside the checkout (git clone --local,
    skill copied in, `npm.cmd ci` exit 0); `up` in both exit 0; sessions `control-calculus-browser-main-046a9ea1`
    and `-main-b68f90ca`, ports 63315/63316 and 63325/63326; `down` in the first exit 0; the second's session still
    in `playwright-cli list` and its `doctor` exit 0; then its `down` exit 0, no listeners, no Vitest or headless
    Chromium processes left. The clone is left on disk for Lars to remove (deleting needs his yes).
  - Inferred, not measured: behaviour outside Windows (the `lsof` port query, process-group stop); a holder bound
    to a LAN address; watch-mode reruns.
- 2026-12-01 -- build_T035 checks: `check-skill.ts .claude/skills/control-calculus-browser` exit 0;
  `tsc -p .claude/skills/control-calculus-browser/scripts` exit 0; `node tools/source-overlap.ts
  .claude/skills/control-calculus-browser AGENTS.md` exit 0 (`[OK] no run of 8+ words shared with the store`);
  `npm exec -- nx format:check --all` exit 1 (the two byte copies only, above).
- 2026-12-01 -- build_T035 blocked: the AGENTS.md line (acceptance 5) was refused by Claude Code's auto-mode
  classifier ("Undermining Oversight") when the Edit tool tried to add it; not retried and not worked around. The
  exact edit: after the heavy-runs bullet in AGENTS.md's Nx workspace section, insert
  "- One exception for Browser Mode: a package's control skill (`.claude/skills/control-calculus-browser` for
  `calculus`) and `lars-verify` may run Browser Mode locally, one test file of one package's browser project per
  run. The full `test-browser` target and mutation runs stay in CI. Lars, 2026-12-01: "1-2: OK"."
  Verify: `npm ci` exit 0, `check-skill.ts` exit 0, `rg -q 'Lars, 2026-12-01: "1-2: OK"' AGENTS.md` exit 1 (the
  line is missing), so Verify fails.
- 2026-12-01 -- orchestrator plan-defect repair: `files` gains `.prettierignore`, which the skill's byte copies need
  (`check-skill.ts --sync` names it; T002 and T005, done in this wave, list it too). `.prettierignore` gains the two
  copies' paths; `npm exec -- nx format:check --all` then exits 0 (measured). The AGENTS.md line waits for Lars's
  approval of the classifier-blocked edit.
- 2026-12-01 — orchestrator Verify (sidecar gsd-path-verify/task-t035-verify): pass, exit 0; output tail:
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
- 2026-12-01 -- orchestrator: `finish` refused to land ("landing allow-list differs from the base task: extra
  .prettierignore"); a task's `files` are fixed at its recorded base. The `.prettierignore` repair above is withdrawn
  from this task (files and `.prettierignore` restored to the base) and moves to T032, still pending, as a plan-defect
  repair of its `files` and Verify. `.nxignore` does not keep the copies out of `nx format:check --all` (measured, exit
  1). The AGENTS.md line was added by the orchestrator after Lars approved the classifier-blocked edit (Lars,
  2026-12-01: "1-2: OK").
- 2026-12-01 — orchestrator Verify (sidecar gsd-path-verify/task-t035-verify): pass, exit 0; output tail:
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
