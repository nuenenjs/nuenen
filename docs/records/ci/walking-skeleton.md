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

- run: pending
- result: pending
- skeleton.test.ts: pending (its result in `check:test` and in `check:test-browser`, quoted from the job log)
- jobs: pending (the `calculus` and `check` jobs' `typecheck`, `lint`, `test` and `test-browser` targets each)
