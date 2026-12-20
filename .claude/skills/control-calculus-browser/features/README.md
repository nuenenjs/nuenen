# Feature map: calculus's Vitest Browser Mode run

The features are capabilities of the browser run, not test files: a claim about any test file of
`packages/calculus/src`, a new one included, is driven through the same feature with a different `--file`.

## Baseline preconditions

- Node.js 26.12 or later and `npm ci` done at the checkout root (`node_modules/vitest/vitest.mjs` exists).
- Playwright's headless Chromium shell installed:
  `node node_modules/playwright/cli.js install chromium-headless-shell` on a fresh machine.
- playwright-cli on PATH for the page features (`playwright-cli --version`).
- No instance of this checkout's flow running (`control.mjs info` exits 2).
- One test file per run; never the full `test-browser` target, never StrykerJS (AGENTS.md, Nx workspace).

## Driving conventions

- Start with `node .claude/skills/control-calculus-browser/scripts/control.mjs up --file <file> --json` and take
  `session`, `cdpUrl`, `evidenceDir`, `logFile` and `resultsFile` from its output; never type the session name.
- Run `doctor --json` before reading anything; a failing line means the instance is not worth reading.
- On the runner page: snapshot, one action, fresh snapshot. Do not click or navigate the Vitest Browser Runner
  page; it belongs to Vitest.
- Write every capture under `evidenceDir` with `--filename`, and close with `down`.

## Proof and skip reporting

- A result counts only from `results.json` and the log of a run this skill started, after `doctor` exits 0.
- "Passes in Chromium" needs both: `run` reports `in chromium` and the file's assertions passed in `results.json`.
- Read the test console in `vitest.log` after the run; read the page console (`console debug`) only for what
  happened after `attach`.
- Report every entry point not driven as not covered, with the reason; never report a test file as covered
  through another file's run.
- A verdict on a claim (verified, not verified, inconclusive) comes from `/lars-verify`, which uses this skill.
- Evidence stays in the git-ignored `tmp/control-calculus-browser/`; the repository is public, so nothing from it
  goes into a commit.

## Feature entry contract

Each feature file has one H1, a paragraph on what the capability shows, and the H2s `Sub-features`,
`How to get to it (user POV)`, `Driving it with control-calculus-browser` (starting with a `Preconditions:`
line) and `Gotchas`. Sub-features name their success and failure paths.

## Features

- [run-test-file.md](run-test-file.md): run one test file of calculus's browser project in Chromium and read
  its result, the browser it ran in, and its console output.
- [runner-page.md](runner-page.md): attach to the live Chromium over CDP and snapshot, screenshot or evaluate the
  Vitest Browser Runner page.

## Full sweep

1. [run-test-file.md](run-test-file.md)
2. [runner-page.md](runner-page.md)

## Manual only

Not reachable by an agent through this skill (not covered):

- Rerunning inside a running instance: watch mode's rerun on a file change was not probed (it would need an edit
  under `packages/calculus`), and the keyboard shortcuts need a terminal on Vitest's stdin, which the detached
  launcher does not have. Run `down` and `up` instead.
- The console of a run that finished before `attach`: CDP history starts at attach. The log has it.
- Vitest's UI and Chromium DevTools as windows: `@vitest/ui` is not installed and the browser is headless.
- Other engines: the browser config has one Chromium instance; Firefox and WebKit are not part of this project.
- The full `test-browser` target and mutation runs: CI only.
