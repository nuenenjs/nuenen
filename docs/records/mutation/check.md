# Mutation record: check

StrykerJS runs of `check` through the on-demand `.github/workflows/mutate.yml`, one shard per file its
`stryker.config.json` selects. The run on the Node.js config is the package's mutation gate. `check` has no Browser
Mode config for StrykerJS: in a browser it differs from Node.js only where the solver is refused, which
`src/skeleton.test.ts` covers in the `test-browser` target.

## Known locally

- StrykerJS: `@stryker-mutator/core` 10.1.1 and `@stryker-mutator/vitest-runner` 10.1.1, pinned exactly in the root
  `package.json`; default mutators, no TypeScript checker, Vitest's `isolate` at its default.
- `mutate` globs, in `stryker.config.json`: `src/**/*.ts`, `!src/**/*.test.ts`, relative to `packages/check/`. They
  select 16 source files, each its own shard (listed by `node tools/mutate-shards.ts`): `decide.ts`, `domain.ts`,
  `index.ts`, `loops.ts`, `names.ts`, `one-point.ts`, `parts.ts`, `results.ts`, `rule.ts`, `run.ts`, `sampling.ts`,
  `solver.ts`, `transfer.ts`, `worker-channel.ts`, `worker.ts` and `workers.ts`, all under `packages/check/src/`.
- Reports and the temporary sandbox: `reports/mutation/check/` at the workspace root (git-ignored).
- The `mutate` target runs StrykerJS with `packages/check/` as its working directory and passes the shard's repository
  path as `--mutate ../../<file>`.
- The Node.js config's tests include `src/solver.test.ts` and `src/workers-solver.test.ts`, which start z3, the second
  inside a Worker; mutants those tests cover run z3 in the shard.
- Open runner issues to rule out before a score is recorded: 6272 (debug logging), 6329 (Vitest `isolate`, and
  `NoCoverage` on covered code), 6335 (a survivor after a bail).

## Node.js config, last checkpoint (T020)

The gate on the finished package: the Node.js config over every file its `stryker.config.json` selects, after the
README, the docs and their tests landed.

- date: 2026-12-18
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=c12a229111f44d1bb8ca303dc1f12af6cd64f04a -f files="<the 16 files above>"`, with the default configuration
- config: `packages/check/stryker.config.json`, Nx configuration: none (`check:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50411767056
- commit: c12a229111f44d1bb8ca303dc1f12af6cd64f04a
- result: failure
- longest job: Mutate check packages/check/src/workers.ts, 1.2 minutes
- shards: 16, one per file above; 15 succeeded and `packages/check/src/worker.ts` failed. Its initial test run ran no
  test: the log reads "Vitest failed to find test files related to mutated files" and then "No tests were executed",
  because no test file imports `worker.ts`, which the package starts as a Worker by its URL
- score: 63.95 over the 15 shards that ran (covered: 83.29)
- killed, survived, timed out, no coverage: 710, 143, 3, 259, summed over the 15 shards; 227 of the 259 with no
  coverage are in `packages/check/src/transfer.ts`
- survivors: 143 survived and 259 with no coverage, read from the 15 shards' report artifacts; their dispositions,
  and the failed `worker.ts` shard, are pending, to come from the fix task the orchestrator plans for them (PLAN.md,
  CI evidence, item 3)
