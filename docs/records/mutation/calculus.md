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

- date: 2026-11-30
- dispatch: `gh workflow run mutate.yml -f ref=<commit> -f files=<calculus files> -f configuration=node`
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: 46517044842
- commit: 889a767, of the lineage before the 2026-11-30 rewrite; its product files are identical to 731e23d
- result: success
- longest job: `Mutate calculus packages/calculus/src/index.ts`, 24 s (21:28:35Z to 21:28:59Z)
- shards: one, `packages/calculus/src/index.ts`
- score: 14.29 (14 mutants)
- killed, survived, timed out, no coverage: 2, 12, 0, 0 (errors: 0)
- survivors: 12, being 4 BlockStatement, 4 ObjectLiteral and 4 StringLiteral mutants in the bodies of `variable`,
  `integer`, `equal` and `skip`; no current test observes those bodies (`packages/calculus/src/skip.test.ts` checks
  only that `wp` and `wlp` of `skip()` return the postcondition)

## Browser Mode config

- date: 2026-11-30
- dispatch: `gh workflow run mutate.yml -f ref=<commit> -f files=<calculus files> -f configuration=browser`
- config: `packages/calculus/stryker.browser.config.json`, Nx configuration: `browser` (`calculus:mutate:browser`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: 46517052032
- commit: 889a767, of the lineage before the 2026-11-30 rewrite; its product files are identical to 731e23d
- result: success
- longest job: `Mutate calculus packages/calculus/src/index.ts`, 65 s (21:28:55Z to 21:30:00Z)
- shards: one, `packages/calculus/src/index.ts`
- score: 14.29 (14 mutants), the same as the Node.js config
- killed, survived, timed out, no coverage: 2, 12, 0, 0 (errors: 0)
- survivors: the same 12 as the Node.js config
- browser launch: not shown; at the default log level the log has no line naming the Chromium launch, so this run
  does not count as the Browser Mode measurement. The job installed Chrome Headless Shell 159.0.8154.6, and
  StrykerJS's initial test run took 3 s with 3323 ms of overhead (the Node.js run: 182 ms)
