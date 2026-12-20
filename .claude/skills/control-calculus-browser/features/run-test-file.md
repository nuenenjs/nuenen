# Run one test file in Chromium and read its result and console

Vitest runs a single test file of `packages/calculus/src` in headless Chromium, through the package's own browser
config, and stays in watch mode with the browser open. The run's result, the browser that ran it and every
`console.*` line the tests printed can then be read from the JSON report and the log.

## Sub-features

- Passing run: `run` reports `<file> in chromium: N passed, 0 failed`; the log ends with
  `PASS  Waiting for file changes...`.
- Failing run: `run` still passes as a doctor check and reports the failed count; the log shows
  `FAIL  Tests failed. Watching for file changes...` and `results.json` holds each failure message.
- Chromium only: the log's per-file line carries `|browser (chromium)|`, the one instance the config defines.
- Console output: each `console.*` call of a test appears in `vitest.log` under the test's name.
- Refused input: a file outside `packages/calculus/src`, not ending in `.test.ts`, or missing exits 2 at `up`.

## How to get to it (user POV)

A developer who wants to know whether one calculus test passes in the browser would run Vitest's browser project
on that file and watch the result. Here that is `up --file <file>`; the entry points are the package-relative
path (`src/x.test.ts`) and the repository-relative path (`packages/calculus/src/x.test.ts`).

## Driving it with control-calculus-browser

Preconditions: the README baseline; the test file exists in this checkout.

```bash
node .claude/skills/control-calculus-browser/scripts/control.mjs up --file src/skip.test.ts --json
node .claude/skills/control-calculus-browser/scripts/control.mjs doctor --json
```

Then read, from the paths `up` printed:

- `results.json`: `numPassedTests`, `numFailedTests`, and `testResults[0].assertionResults[*]` with `status`,
  `title` and `failureMessages`.
- `vitest.log`: the `|browser (chromium)| src/<file>` line, the summary, and the tests' console lines.

Save the doctor result as evidence:

```bash
node .claude/skills/control-calculus-browser/scripts/control.mjs doctor --json > <evidenceDir>/doctor.json
```

Finish with `down`.

## Gotchas

- The log holds ANSI-free text because stdout is a file, but the pass mark is a Unicode check mark; match on
  `|browser (chromium)|` and the counts, not on the mark.
- A file changed after the report makes `run` fail until watch mode reruns; rerun with `down` and `up`.
- A failing run writes a failure screenshot to `packages/calculus/.vitest/attachments/`, which git does not
  ignore; delete that folder after the drive (measured 2026-12-20).
- A refused `--file` is only reached with no instance running: while one runs, `up` refuses on the instance first.
