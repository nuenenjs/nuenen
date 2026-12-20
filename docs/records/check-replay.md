# Check record: the replay of `npm run check`

`npm run check` runs `npm run check:targets` and then `nx format:check --all`; package.json's `check` script is
`npm run check:targets && nx format:check --all`, and `check:targets` is
`nx run-many -t typecheck lint test test-browser test-mods overlap public-paths`. Heavy runs go to CI (Lars,
2026-11-30: "Delegate heavy runs to CI"), and no store file reaches a runner, so the check and its replay are shown in
parts: each project job of the check workflow replays the target list under `-c ci`, the format job runs the format
check, and the targets of `tooling` run twice in the primary checkout, where the store is.

`node tools/check-replay.ts <mode>` runs its command twice and fails unless both passes exit 0, the second pass
replays every cached task and runs every uncached task again, and both passes list the same tasks. A target is
uncached when `nx show project <project> --json` does not give it `cache: true`.

## Known locally

- Both modes read the target list from package.json's `check:targets` script and start
  `node node_modules/nx/dist/bin/nx.js run-many -t <targets>`, adding `--output-style=static` themselves: without the
  static style Nx prints no task header outside a terminal, and the reader refuses a pass with no task.
- `ci` mode adds `-c ci` and the step's arguments; the project jobs of `.github/workflows/check.yml` run
  `node tools/check-replay.ts ci "--projects=$PROJECT"`.
- `store` mode adds `-p tooling`, so it runs every target of the list that `tooling` has.
- The store-targets line below and the first pushed run predate T056; they ran `test overlap -p tooling` and the
  workflow call ending in `--output-style=static`.
- store targets: `node tools/check-replay.ts store` in the primary checkout on Windows 11 on ARM64, 2026-12-19: exit 0;
  both passes exited 0 and ran `tooling:overlap` ("[OK] no run of 8+ words shared with the store") and
  `tooling:test` (396 tests, 395 passed, 0 failed), "Cache: 0/2 hit (0%)" in each; the script printed "check-replay
  store: both passes exited 0; the second replayed none and ran tooling:overlap, tooling:test again."

## Pushed run

- run: https://github.com/nuenenjs/nuenen/actions/runs/50473610930
- commit: 7ab14092b97f658129a732417d33b47c809427f9
- result: success
- longest job: 1.1 minutes (`Check calculus`, 68 s, 10:00:33Z to 10:01:41Z, from the jobs' start and end times in
  `gh run view 50473610930 --json jobs`)
- replay: the last line of each project job's `node tools/check-replay.ts ci "--projects=$PROJECT"
  --output-style=static` step:
  - "check-replay ci: both passes exited 0; the second replayed calculus:test-browser, calculus:lint, calculus:test, calculus:typecheck and ran none again."
  - "check-replay ci: both passes exited 0; the second replayed check:lint, check:test, check:test-browser, check:typecheck and ran none again."
  - "check-replay ci: both passes exited 0; the second replayed smt:test, smt:lint, smt:test-browser, smt:typecheck and ran none again."
  - "check-replay ci: both passes exited 0; the second replayed interpreter:test-browser, interpreter:lint, interpreter:test, interpreter:typecheck and ran none again."
  - "check-replay ci: both passes exited 0; the second replayed tooling:lint, tooling:test-mods, tooling:typecheck, tooling:public-paths and ran tooling:overlap:ci, tooling:test:ci again."
- format: `Check formatting` ran `npm exec -- nx format:check --all`, which printed nothing; the step and the job
  ended `success` (`gh api repos/nuenenjs/nuenen/actions/jobs/155740030016`)
- left out: "tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds"; "tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds"
- claude --version: "claude --version: 2.1.327 (Claude Code)", printed by the `tooling` job's version step, which
  passed

## Pushed run after T056

- Known locally: the project jobs run `node tools/check-replay.ts ci "--projects=$PROJECT"`; the script reads the
  target list from package.json's `check:targets` script, adds `-c ci --output-style=static`, starts Nx with
  `node node_modules/nx/dist/bin/nx.js`, prints each pass's output as it arrives and runs no second pass after a
  failed first. The `tooling` job installs `@anthropic-ai/claude-code` at the version
  `node tools/mod-types-hash.ts --version` prints (2.1.327 at T056's base) with `npm install --global`.
- run: pending
- commit: pending
- result: pending
- longest job: pending

## Pushed run after T057

- Known locally: `tooling:test` has no `ci` configuration any more, so under `-c ci` it runs the whole tooling suite,
  still uncached; the tests that need the store skip themselves. In a clone of the branch without the store, on
  Windows 11 on ARM64, 2026-12-20, `npm exec -- nx run tooling:test -c ci --output-style=static` exited 0 with
  "tests 564", "pass 560", "fail 0", "skipped 4" (two hand-back tests with no store, the store-check test with no
  store work, and one test that runs only off Windows), and `tooling:overlap -c ci` still printed its reason.
- run: pending
- commit: pending
- result: pending
- longest job: pending
- tooling:test: pending
