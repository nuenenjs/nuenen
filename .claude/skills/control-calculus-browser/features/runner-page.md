# Inspect the live runner page over CDP

While the instance runs, Chromium exposes a debug port (Vitest's `--inspect`), and playwright-cli attaches to it
as a named session. The Vitest Browser Runner page, which hosts the test iframes, can then be snapshotted,
screenshotted, evaluated, and its console read from the moment of attaching.

## Sub-features

- Attach: `attach --cdp=<cdpUrl>` reports the page `Vitest Browser Runner` at the recorded api URL.
- Snapshot and screenshot of the runner page into the evidence directory.
- Page reads: `eval`, `tab-list`, `console debug` (messages after attach only).
- Detach without harm: closing the attached session leaves Chromium and Vitest running; `down` stops them.

## How to get to it (user POV)

A developer would open the browser that Vitest drives to look at the runner. Headless Chromium has no window, so
the entry point is the CDP endpoint `info` reports as `cdpUrl`.

## Driving it with control-calculus-browser

Preconditions: an instance from `up --file <file>` with `doctor` exiting 0.

```bash
node .claude/skills/control-calculus-browser/scripts/control.mjs info --json
playwright-cli -s=<session> attach --cdp=<cdpUrl>
playwright-cli -s=<session> snapshot --filename=<evidenceDir>/runner.yml
playwright-cli -s=<session> screenshot --filename=<evidenceDir>/runner.png
playwright-cli -s=<session> eval "() => document.title"
playwright-cli -s=<session> console debug
```

Expect `document.title` to be `Vitest Browser Runner`. Then `down`, which closes the session.

## Gotchas

- Headless, the runner page renders nothing: the snapshot is empty and the screenshot blank (measured). They
  prove the page was reached, not a result; the result is the run-test-file feature's.
- Never navigate or reload the runner page: it is Vitest's connection to the browser.
- The first run's console messages came before `attach`; they are in the Vitest log, not in `console`.
