# Mutation record: interpreter

StrykerJS runs of `interpreter` through the on-demand `.github/workflows/mutate.yml`, one shard per file its
`stryker.config.json` selects. The run on the Node.js config is the package's mutation gate. `interpreter` has no
Browser Mode config for StrykerJS: its one source file is plain TypeScript with no browser-only path, and its browser
project runs the same test files as its Node.js project.

## Known locally

- StrykerJS: `@stryker-mutator/core` 10.1.1 and `@stryker-mutator/vitest-runner` 10.1.1, pinned exactly in the root
  `package.json`; default mutators, no TypeScript checker, Vitest's `isolate` at its default.
- `mutate` globs, in `stryker.config.json`: `src/**/*.ts`, `!src/**/*.test.ts`, relative to `packages/interpreter/`.
  They select 1 source file, its own shard (listed by `node tools/mutate-shards.ts`): `packages/interpreter/src/index.ts`.
- Vitest's `related` option stays at its default: no source file of the package is started only as a Worker by URL, so
  every mutated file has related tests.
- Reports and the temporary sandbox: `reports/mutation/interpreter/` at the workspace root (git-ignored).
- The `mutate` target runs StrykerJS with `packages/interpreter/` as its working directory and passes the shard's
  repository path as `--mutate ../../<file>`.
- Open runner issues to rule out before a score is recorded: 6272 (debug logging), 6329 (Vitest `isolate`, and
  `NoCoverage` on covered code), 6335 (a survivor after a bail).

## Node.js config, last checkpoint (T022)

The gate on the finished package: the Node.js config over every file its `stryker.config.json` selects, after the
README, the docs and their tests landed.

- date: 2026-12-19
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=2054897819cce6455663d264ede46ee074a27745 -f files="packages/interpreter/src/index.ts"`, with the default
  configuration
- config: `packages/interpreter/stryker.config.json`, Nx configuration: none (`interpreter:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50417117078
- commit: 2054897819cce6455663d264ede46ee074a27745
- result: success
- longest job: Mutate interpreter packages/interpreter/src/index.ts, 1.5 minutes
- shards: 1, the file above
- score: 88.99 (covered: 91.07)
- killed, survived, timed out, no coverage: 452, 46, 17, 12
- survivors: 46 survived and 12 with no coverage, read from the shard's report artifact; their dispositions are
  pending, to come from the fix task the orchestrator plans for them (PLAN.md, CI evidence, item 3)
