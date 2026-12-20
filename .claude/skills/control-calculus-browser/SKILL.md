---
name: control-calculus-browser
description: Run, verify, reproduce or inspect one test file of @nuenen/calculus in Chromium through Vitest Browser Mode - start Vitest in watch mode on a single test file of the package's browser project, read its result, the browser it ran in and its console output, and attach playwright-cli over CDP to snapshot or screenshot the live Vitest Browser Runner page. Use to prove a claim that a calculus test passes (or passes only) in Chromium, or to drive the browser project locally without running the full test-browser target.
---

# Control calculus's Vitest Browser Mode run

This skill runs one test file of `packages/calculus`'s Vitest browser project (`vitest.browser.config.ts`,
headless Chromium through `@vitest/browser-playwright`) in watch mode, so the result, the console and the
runner page stay readable, with `scripts/control.mjs` for the deterministic steps and playwright-cli for the
page. Skip it for Node.js-only claims (`npm exec -- nx test calculus`) and for the full browser suite, which
runs in CI: a local run is always a single test file (AGENTS.md, Nx workspace).

## Pick a flow

The flow is the checkout kind plus a hash of its root: `main-<hash>` in a full clone (`.git` is a folder),
`wt-<hash>` in a worktree (`.git` is a file). The session is `control-calculus-browser-main-<hash>` or
`control-calculus-browser-wt-<hash>`; read it from `up --json` or `info --json`, never type it. A full clone
prefers slot 0 (the defaults below); a worktree takes a slot from 1 to 40 from its hash, so its ports differ
from the full clone's and stay the same from run to run. Each slot adds 10 to both ports. There is no browser
profile to keep: Playwright gives Chromium a fresh temporary profile on every launch.

| Port | Kind | Default | How it moves |
|---|---|---|---|
| api | derived | 63315 | `--port api=<N>` or `CONTROL_CALCULUS_BROWSER_API_PORT`; passed as Vitest's `--api.port=<N>` with `--api.strictPort`; Vitest's server listens on localhost (IPv6 `::1` here) (measured: listened on 63315, 63325 after a fallback, 63401 from the flag, 63411 from the variable) |
| cdp | derived | 63316 | `--port cdp=<N>` or `CONTROL_CALCULUS_BROWSER_CDP_PORT`; passed as Vitest's `--inspect=<N>`, which makes the Playwright provider launch Chromium with `--remote-debugging-port=<N>` on 127.0.0.1 (measured: Chromium listened on 63316, and 63326 after a fallback) |

A busy port moves both to the next slot (at most 10 slots), then to ports from the OS (`os-assigned`). A port
set by hand never moves: busy exits 2 naming the holder's PID. From a worktree, 63315 and 63316 are refused.

## Launch

From the checkout root:

```bash
node .claude/skills/control-calculus-browser/scripts/control.mjs up --file src/skip.test.ts --json
```

`--file` is required and names exactly one `.test.ts` file under `packages/calculus/src`, package-relative
(`src/x.test.ts`) or repository-relative (`packages/calculus/src/x.test.ts`); anything else is refused. `up`
starts, from `packages/calculus` and through the script's hidden launcher:

```text
node node_modules/vitest/vitest.mjs --watch --config vitest.browser.config.ts --api.port=<api> --api.strictPort
  --inspect=<cdp> --no-file-parallelism --reporter=default --reporter=json --outputFile.json=<evidence>/results.json <file>
```

Vitest runs directly, not through `nx run calculus:test-browser`: the Nx target is `vitest run` over every test
file and is cached, so it can neither keep the browser open nor take a single file without replaying a cached
result. `--watch` is required because Vitest falls back to run mode when stdout is not a terminal (measured: it
exited after the run). `--inspect` needs `--no-file-parallelism` (Vitest refuses it otherwise; measured).

Ready means: the log shows Vitest's watch-mode line after the first run (`Waiting for file changes` when it
passed, `Tests failed. Watching for file changes` when it failed), the JSON report exists, and both ports are
listening and owned by the recorded process tree. Measured time to ready: 2.6 to 6.0 s on Lars's machine.
`up --json` prints `session`, `evidenceDir`, `url`, `cdpUrl`, `ports`, `pid`, `tree`, `file`, `logFile`,
`resultsFile` and `readyMs`. A second `up` in the same checkout while one runs exits 2 naming it.

## Doctor

```bash
node .claude/skills/control-calculus-browser/scripts/control.mjs doctor --json
```

One line per check, read-only apart from refreshing the recorded process tree:

- `process`: the recorded launcher still runs with its recorded start time and command line.
- `ports`: api and cdp listen and the recorded tree owns them.
- `page`: Chromium's debug endpoint (`<cdpUrl>/json/list`) lists a page titled `Vitest Browser Runner` served
  from the recorded api URL: the app marker, and proof that this checkout's Vitest drives this browser.
- `errors`: the log has no startup error and no `Unhandled Errors` block.
- `run`: the JSON report holds exactly the one file, the log names the browser it ran in (`chromium`), and no
  file under `packages/calculus` changed after the report; the detail gives the passed, failed and skipped counts.
  A failing test is a result, not an unhealthy instance: `run` passes and reports the failures. A report that
  is not valid JSON (Vitest still writing it) fails `run` with `not valid JSON` in the detail, and doctor exits 1.
- `map-fresh`: whether the feature map still matches its proven sources; never changes the exit code.

With `--url <url>`, `process` and `ports` report skipped and `page` only checks that the URL answers.
Exit 0 healthy, 1 not healthy (the failing line is named), 2 could not run (no state file, or a state file that
is not valid JSON or not one this script wrote; every command refuses such a file and names it).

## Drive

Driving is two things: running a test file (that is `up --file`, then reading the result) and reading the live
runner page through playwright-cli attached over CDP. Take the session name and the CDP URL from `info --json`:

```bash
playwright-cli -s=<session> attach --cdp=<cdpUrl>
playwright-cli -s=<session> snapshot --filename=<evidenceDir>/runner.yml
```

The loop on the page: snapshot, one action, a fresh snapshot, check the change. The runner page is Vitest's, not
an app: drive no clicks on it unless a recipe says so, and never navigate it away (Vitest would lose its
browser). Wait by polling an end state inside `run-code` (`page.waitForFunction`), never a fixed sleep. To run a
different test file, or the same file again, run `down`, then `up --file <file>`: a rerun inside a running
instance after an edit is not covered (features/README.md, Manual only). Recipes per capability:
[features/README.md](features/README.md).

## Inspect

- The Vitest log (`logFile`): the per-file line `|browser (chromium)| src/<file>`, the summary, and every
  `console.*` call of the tests, which Vitest forwards to the terminal.
- The JSON report (`resultsFile`): every assertion with its status and failure messages.
- Over CDP: `playwright-cli -s=<session> console debug` (the page's console from the moment of attaching; the
  first run's messages came before it), `eval`, `tab-list`, `snapshot`, `screenshot`.
- Not reachable: the console of a run that finished before `attach`; Vitest's UI (`@vitest/ui` is not installed);
  Chromium DevTools as a window (headless).

## Evidence

Each `up` makes `tmp/control-calculus-browser/<flow>-<timestamp>/` (git-ignored), holding `vitest.log` (written by
`up`, proves nothing alone) and `results.json` (Vitest's JSON reporter: the run's result). The drive adds what it
captures there: `runner.yml` (snapshot), `runner.png` (screenshot), a saved `doctor.json`. The state file lives in
`tmp/control-calculus-browser/state/<flow>.json`. Proof rules: [features/README.md](features/README.md). A
verdict on a claim comes from `/lars-verify`.

## Cleanup

```bash
node .claude/skills/control-calculus-browser/scripts/control.mjs down
```

Closes every playwright-cli session named `<session>` or `<session>-<suffix>` (closing an attached session leaves
the browser running; measured), closes Chromium with the CDP `Browser.close` command when the recorded tree owns
the cdp port, stops the rest of the recorded process tree by PID through `scripts/proctree.ts`, children first,
removes the state file and any
`tmp/control-calculus-browser/state/<session>.storage.json`, and keeps the evidence directory. A recorded PID
that now belongs to another process is refused with exit 2 and left alone. When the launcher has died, `down` (and
`up`, before it starts again) still stops every other recorded process that runs as recorded, Vitest and Chromium
included, and removes the state file only after that; on Windows they would otherwise keep running with nothing
left that names them. Never `playwright-cli close-all` or `kill-all`: they reach other sessions.

## Scripts

`node .claude/skills/control-calculus-browser/scripts/control.mjs <command> [flags]`, ASCII lines with `[OK]`,
`[ERROR]`, `[WARN]`, `[SKIP]`, or one JSON object with `--json`. Exit 0 done or healthy, 1 not healthy, 2 refused
or could not run. `--help` prints the same.

- `up --file <test file> [--port <N>] [--port <name>=<N>] [--json]`: starts Vitest on the one file and waits up to
  120 s for its first run. Refusals (exit 2): no or a wrong `--file`, an instance of this flow already running, a
  busy port set by hand, a documented port from a worktree, no free ports, Vitest exiting before ready, a
  process of a dead earlier run that survived the stop (the state file is kept; run `down`). With `--json`, the
  lines for the processes it stopped go to stderr.
- `doctor [--url <url>] [--json]`: the checks under Doctor.
- `info [--json]`: `url`, `cdpUrl`, `port`, `ports` (`name`, `port`, `kind`, `reason` when it fell back, came from
  the OS or was set by hand), `pid`, `tree`, `flow`, `session`, `file`, `evidenceDir`, `logFile`, `resultsFile`,
  `statePath`, `startedAt`. Exit 2 when nothing runs.
- `down [--json]`: the steps under Cleanup. Exit 2 on a refused PID or a process that survived; a recorded PID
  that is already gone is not a refusal (exit 0, state removed).
- `scripts/control.test.mjs`: the port selection (ten busy slots give `os-assigned` ports, fallback, refusals),
  the `--file` rule, doctor on a half-written report or state file, `up` and `down` after the launcher died (with
  stand-in processes), and `--help`.
- `scripts/project.json`: the Nx project `control-calculus-browser` with `typecheck`, `lint` and `test`;
  run them with `npm exec -- nx run-many -t typecheck lint test -p control-calculus-browser` (CI runs them too).
- `scripts/fingerprint.ts` (byte copy, never edited):
  `node .claude/skills/control-calculus-browser/scripts/fingerprint.ts check [--feature <id>] [--json]` (exit 0
  fresh, 1 stale or unproven, 2 could not run) and `record --feature <id> --entries <path>...`, which only
  `/lars-maintain-verification` runs after proving a feature live.
- `scripts/proctree.ts` (byte copy, never edited): records and stops the process tree; `control.mjs` imports it.
- `scripts/package.json` and `scripts/tsconfig.json` (byte copies): ES modules for the copies, and
  `tsc -p .claude/skills/control-calculus-browser/scripts` type-checks the folder. `scripts/tsconfig.strict.json`
  adds `noUncheckedIndexedAccess`; the `typecheck` and `lint` targets use it.

## Gotchas

- First proof run: stopping Chromium's processes by PID failed. Chromium started a new child for each one stopped,
  and after ten rounds the browser, Vitest and the launcher still ran (`down` exit 2, teardown check exit 1). `down`
  now closes the browser over CDP first; the rerun stopped everything (teardown check exit 0).
- Windows lets two sockets bind one port on different addresses: Vitest bound `::1:63315` with `--api.strictPort`
  while a test listener held `[::]:63315`, and nothing failed. The free-port check therefore tries 127.0.0.1, ::1,
  0.0.0.0 and :: (a holder on a LAN address is still not seen).
- The runner page shows nothing in headless mode: its snapshot is empty and its screenshot blank. The result is in
  `results.json` and the log, not on the page.
- Without `--watch`, Vitest ran the file and exited, because the launcher's stdout is a file, not a terminal.
- `test.browser.api` is deprecated in Vitest 5 (`--browser.api.port` prints a deprecation notice); the script
  passes `--api.port`.
- Vitest refuses `--inspect` without `--no-file-parallelism`. One file per run makes that harmless.
- Playwright starts Chromium with `--remote-debugging-pipe` by default, so there is no debug port to attach to
  unless `--inspect` adds one; the Chromium-only browser config itself is never edited for this.
- Attaching after the run sees no console messages from that run: read the test console in the Vitest log.
- playwright-cli writes snapshots to `.playwright-cli/` in the working directory unless `--filename` is given;
  the folder is git-ignored, but give `--filename` under the evidence directory anyway.
- The api port listens on `::1` only (Vitest binds `localhost`), so a probe of `127.0.0.1:<api>` finds nothing.
- A pass here is a pass in the local Playwright Chromium headless shell (Windows on ARM64 runs the x64 build);
  CI's x64 Linux run is the evidence for what CI runs.
