# Mutation record: calculus

StrykerJS runs of `calculus` through the on-demand `.github/workflows/mutate.yml`, one shard per file its
`stryker.config.json` selects. The run on the Node.js config is the package's mutation gate; the run on the Browser
Mode config is the measurement of StrykerJS under Vitest 5 Browser Mode, and counts only when its log at the default
log level shows the Chromium launch.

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

## Node.js config

- date: pending
- dispatch: `gh workflow run mutate.yml -f ref=<commit> -f files=<calculus files> -f configuration=node`
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: pending
- commit: pending
- result: pending
- longest job: pending
- shards: pending
- score: pending
- killed, survived, timed out, no coverage: pending
- survivors: pending

## Browser Mode config

- date: pending
- dispatch: `gh workflow run mutate.yml -f ref=<commit> -f files=<calculus files> -f configuration=browser`
- config: `packages/calculus/stryker.browser.config.json`, Nx configuration: `browser` (`calculus:mutate:browser`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: pending
- commit: pending
- result: pending
- longest job: pending
- shards: pending
- score: pending
- killed, survived, timed out, no coverage: pending
- survivors: pending
- browser launch: pending
