# CI record: the walking skeleton on the runner

The check run pushed after the walking skeleton lands. Its `calculus` and `check` jobs give the skeleton's Browser
Mode result on GitHub Actions x64 Linux runners, which is not run on the development machine.

## Known locally

- Workflow: `.github/workflows/check.yml`, one job per Nx project from `nx show projects --json`; with this change the
  projects are `calculus`, `check` and `tooling`.
- Test file: `packages/check/src/skeleton.test.ts`. It checks the program with precondition `x = 0`, body
  `x := x + 1` and postcondition `x = 1`, expects one result, `proved by rule` for the obligation `postcondition`
  with premises 1 and 2, and also expects a program with precondition `true` and the same body and postcondition to
  come back `refused`.
- Local run on Windows 11 on ARM64 of `npm exec -- nx run-many -t typecheck lint test -p calculus check`: exit 0,
  `skeleton.test.ts` passing in `check:test` (Node.js project). `check:test-browser` was not run locally.

## Pushed run

- run: https://github.com/nuenenjs/nuenen/actions/runs/47455846808
- commit: b419d55dbca552164ba5023123a226cb0a431c3e
- result: success
- longest job: 0.6 minutes (`Check check`)
- skeleton.test.ts: `check:test` "✓ node src/skeleton.test.ts (2 tests) 6ms"; `check:test-browser` "✓ browser
  (chromium) src/skeleton.test.ts (2 tests) 4ms"
- jobs: `Check calculus` "Successfully ran targets typecheck, lint, test, test-browser for project calculus"
  (`calculus:test` 36 tests in 4 files passed, `calculus:test-browser` 37 tests in 5 files passed); `Check check`
  "Successfully ran targets typecheck, lint, test, test-browser for project check" (`check:test` and
  `check:test-browser` 2 tests in 1 file passed each)
