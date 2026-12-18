# Mutation record: calculus

StrykerJS runs of `calculus` through the on-demand `.github/workflows/mutate.yml`, one shard per file its
`stryker.config.json` selects. The run on the Node.js config is the package's mutation gate; the run on the Browser
Mode config is the measurement of StrykerJS under Vitest 5 Browser Mode. A Browser Mode config run
counts when its initial test run passes with a test that passes only in Chromium
(`packages/calculus/src/chromium-only.test.ts`): StrykerJS stops when its initial test run fails, so a run whose
initial test run passed with that test included ran Vitest in Chromium. This rule (Lars, 2026-12-01) replaces the
earlier requirement that the log show the Chromium launch, a line StrykerJS 10.1.1 does not print at the default log
level. Run 46517052032 below does not count under it.

## Known locally

- StrykerJS: `@stryker-mutator/core` 10.1.1 and `@stryker-mutator/vitest-runner` 10.1.1, pinned exactly in the root
  `package.json`; default mutators, no TypeScript checker, Vitest's `isolate` at its default.
- `mutate` globs, in `stryker.config.json` only (the browser config has none; every run passes `--mutate`):
  `src/**/*.ts`, `!src/**/*.test.ts`, relative to `packages/calculus/`.
- Reports and the temporary sandbox: `reports/mutation/calculus/` at the workspace root (git-ignored); the sandbox is
  `reports/mutation/calculus/sandbox-<id>`, four folders deep, so StrykerJS's tsconfig rewrite reaches the root
  tsconfig.
- The `mutate` target runs StrykerJS with `packages/calculus/` as its working directory and passes the shard's
  repository path as `--mutate ../../<file>`.
- Open runner issues to rule out before a score is recorded: 6272 (debug logging), 6329 (Vitest `isolate`, and
  `NoCoverage` on covered code), 6335 (a survivor after a bail).
- The Chromium-only test is left out of the Node.js config (`vitest.node.config.ts`) and included by the browser
  config (`vitest.browser.config.ts`, `src/**/*.test.ts`).

## Node.js config

- date: 2026-11-30
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=889a767710b3ff8b13545b343e228e3d301a2e09 -f files=packages/calculus/src/index.ts -f configuration=node`
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/46517044842
- commit: 889a767710b3ff8b13545b343e228e3d301a2e09, of the lineage before the 2026-11-30 rewrite; its rewritten
  counterpart is 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, with identical product files
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 0.4 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 14.29 (14 mutants)
- killed, survived, timed out, no coverage: 2, 12, 0, 0 (errors: 0)
- survivors: 12, in the bodies of `variable`, `integer`, `equal` and `skip`, which no test at that commit observed
  (`packages/calculus/src/skip.test.ts` checks only that `wp` and `wlp` of `skip()` return the postcondition):
  - survivor: BlockStatement in variable: killed by a test in T032 (`builders.test.ts`, "builds a variable
    expression with its name")
  - survivor: ObjectLiteral in variable: killed by a test in T032 (`builders.test.ts`, "builds a variable
    expression with its name")
  - survivor: StringLiteral in variable: killed by a test in T032 (`builders.test.ts`, "builds a variable
    expression with its name")
  - survivor: BlockStatement in integer: killed by a test in T032 (`builders.test.ts`, "builds an integer
    expression with its value")
  - survivor: ObjectLiteral in integer: killed by a test in T032 (`builders.test.ts`, "builds an integer
    expression with its value")
  - survivor: StringLiteral in integer: killed by a test in T032 (`builders.test.ts`, "builds an integer
    expression with its value")
  - survivor: BlockStatement in equal: killed by a test in T032 (`builders.test.ts`, "builds an equality of its
    two operands")
  - survivor: ObjectLiteral in equal: killed by a test in T032 (`builders.test.ts`, "builds an equality of its
    two operands")
  - survivor: StringLiteral in equal: killed by a test in T032 (`builders.test.ts`, "builds an equality of its
    two operands")
  - survivor: BlockStatement in skip: killed by a test in T032 (`builders.test.ts`, "builds the skip statement")
  - survivor: ObjectLiteral in skip: killed by a test in T032 (`builders.test.ts`, "builds the skip statement")
  - survivor: StringLiteral in skip: killed by a test in T032 (`builders.test.ts`, "builds the skip statement")

## Browser Mode config

- date: 2026-11-30
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=889a767710b3ff8b13545b343e228e3d301a2e09 -f files=packages/calculus/src/index.ts -f configuration=browser`
- config: `packages/calculus/stryker.browser.config.json`, Nx configuration: `browser` (`calculus:mutate:browser`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/46517052032
- commit: 889a767710b3ff8b13545b343e228e3d301a2e09, of the lineage before the 2026-11-30 rewrite; its rewritten
  counterpart is 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, with identical product files
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 1.1 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 14.29 (14 mutants), the same as the Node.js config
- killed, survived, timed out, no coverage: 2, 12, 0, 0 (errors: 0)
- survivors: the same 12 as the Node.js config; their dispositions are the `survivor:` lines of the Node.js config
  block above
- browser launch: not shown; at the default log level the log has no line naming the Chromium launch. The job
  installed Chrome Headless Shell 159.0.8154.6, and StrykerJS's initial test run took 3 s with 3323 ms of overhead
  (the Node.js run: 182 ms)
- counts for SC10: no; under the Chromium-only rule above the run does not count, because no Chromium-only test was
  in its initial test run

## Node.js config, rerun after T032

- date: 2026-12-01
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=0ed67426298454c64fe52ab21e3ba0a947c6a3ab -f files=packages/calculus/src/index.ts -f configuration=node`
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/46603000480
- commit: 0ed67426298454c64fe52ab21e3ba0a947c6a3ab
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 0.5 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 100.00 (14 mutants)
- killed, survived, timed out, no coverage: 14, 0, 0, 0 (errors: 0)
- survivors: none; the initial test run ran 10 tests (`skip.test.ts` and `builders.test.ts`)

## Browser Mode config, rerun after T032

- date: 2026-12-01
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=0ed67426298454c64fe52ab21e3ba0a947c6a3ab -f files=packages/calculus/src/index.ts -f configuration=browser`
- config: `packages/calculus/stryker.browser.config.json`, Nx configuration: `browser` (`calculus:mutate:browser`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/46603004893
- commit: 0ed67426298454c64fe52ab21e3ba0a947c6a3ab
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 0.8 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 100.00 (14 mutants), the same as the Node.js config
- killed, survived, timed out, no coverage: 14, 0, 0, 0 (errors: 0)
- survivors: none
- chromium-only test: not in the initial test run. The run reports 10 tests, the Node.js config's count; the Vitest
  runner's `related` option defaults to true and its dry run passes the mutated files as related files (read from
  the runner's source at v10.1.1), so only test files importing `src/index.ts` ran, and the Chromium-only test
  imports nothing from it
- counts for SC10: no; the Chromium-only test was not in its initial test run

## Browser Mode config, rerun after T036

The browser config now sets the Vitest runner's `related` option to false, so the initial test run runs every test
file `vitest.browser.config.ts` includes, `chromium-only.test.ts` among them, instead of only the files related to the
mutated file.

- date: 2026-12-04
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=f16ce42840d1a73eeb1ac92d425fd6ac58bb771e -f configuration=browser -f files=packages/calculus/src/index.ts`
- config: `packages/calculus/stryker.browser.config.json`, Nx configuration: `browser` (`calculus:mutate:browser`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/47442857239
- commit: f16ce42840d1a73eeb1ac92d425fd6ac58bb771e
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 0.8 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 100.00 (14 mutants), the same as the Node.js config
- killed, survived, timed out, no coverage: 14, 0, 0, 0 (errors: 0)
- survivors: none
- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run
- counts for SC10: yes; the log reads "Initial test run succeeded. Ran 11 tests", one more than the Node.js config's
  10, and lists `chromium-only.test.ts` among the test files; it covers no mutant

## Node.js config, last checkpoint (T019)

The gate on the finished package: the Node.js config over every file its `stryker.config.json` selects, after the
README, the docs and their tests landed. The globs still select one source file, `packages/calculus/src/index.ts`;
every other file under `src/` is a test.

- date: 2026-12-18
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=cb3ca7eeeaaddfca4a133084c7ab11be93d3e786`, with no `files` and the default configuration, so the run mutated
  every package's files; this block reads only its `calculus` shard
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50409765527
- commit: cb3ca7eeeaaddfca4a133084c7ab11be93d3e786
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 2.5 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 88.64 (covered: 90.15)
- killed, survived, timed out, no coverage: 1006, 110, 1, 19 (errors: 0)
- survivors: 110 survived and 19 with no coverage, read from the run's report artifact
  `mutation-node-calculus-packages-calculus-src-index.ts`; their dispositions are pending, to come from the fix task
  the orchestrator plans for them (PLAN.md, CI evidence, item 3)
