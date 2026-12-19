# Mutation record: smt

StrykerJS runs of `smt` through the on-demand `.github/workflows/mutate.yml`, one shard per file its
`stryker.config.json` selects. The run on the Node.js config is the package's mutation gate. `smt` has no Browser Mode
config for StrykerJS: the z3 adapter runs in Node.js only, and the browser project leaves out `src/z3-adapter.test.ts`,
the one test file that starts z3.

## Known locally

- StrykerJS: `@stryker-mutator/core` 10.1.1 and `@stryker-mutator/vitest-runner` 10.1.1, pinned exactly in the root
  `package.json`; default mutators, no TypeScript checker, Vitest's `isolate` at its default.
- `mutate` globs, in `stryker.config.json`: `src/**/*.ts`, `!src/**/*.test.ts`, relative to `packages/smt/`. They
  select 2 source files, each its own shard (listed by `node tools/mutate-shards.ts`): `index.ts` and `z3-adapter.ts`,
  both under `packages/smt/src/`.
- Timeout: `timeoutMS` is 15 000, added to each test's time from the initial test run. Every test in
  `src/z3-adapter.test.ts` starts its own z3 instance, which took about 0.2 s to load and about 0.25 s more for its first
  check, warm-up included, in the z3 spike (`docs/records/z3-spike.md`), so the margin covers z3's start-up many times
  over on a slower runner; a mutant
  that makes z3 or the watchdog hang counts as timed out.
- Reports and the temporary sandbox: `reports/mutation/smt/` at the workspace root (git-ignored).
- The `mutate` target runs StrykerJS with `packages/smt/` as its working directory and passes the shard's repository
  path as `--mutate ../../<file>`.
- Open runner issues to rule out before a score is recorded: 6272 (debug logging), 6329 (Vitest `isolate`, and
  `NoCoverage` on covered code), 6335 (a survivor after a bail).

## Node.js config, last checkpoint (T021)

The gate on the finished package: the Node.js config over every file its `stryker.config.json` selects, after the
README, the docs and their tests landed.

- date: 2026-12-19
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=44a3ee71c40fa9eb1b7f47b41413f8de7983be48 -f files="packages/smt/src/index.ts packages/smt/src/z3-adapter.ts"`,
  with the default configuration
- config: `packages/smt/stryker.config.json`, Nx configuration: none (`smt:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50415591556
- commit: 44a3ee71c40fa9eb1b7f47b41413f8de7983be48
- result: success
- longest job: Mutate smt packages/smt/src/index.ts, 2.7 minutes
- shards: 2, one per file above; both succeeded with the 15-second `timeoutMS`
- score: 88.35 (covered: 88.68)
- killed, survived, timed out, no coverage: 234, 30, 1, 1, summed over both shards
- survivors: 30 survived (23 in `index.ts`, 7 in `z3-adapter.ts`) and 1 with no coverage (`index.ts`), read from the
  shards' report artifacts; their dispositions are pending, to come from the fix task the orchestrator plans for
  them (PLAN.md, CI evidence, item 3)
