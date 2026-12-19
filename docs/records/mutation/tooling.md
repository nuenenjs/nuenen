# Mutation record: tooling

StrykerJS runs of `tooling` through the on-demand `.github/workflows/mutate.yml`, from the root `stryker.config.json`.

## tools/mod-types-hash.ts after T034

This block proves the setup: with `"disableTypeChecks": false`, StrykerJS no longer puts `// @ts-nocheck` atop the
TypeScript files in its sandbox, so the initial test run can pass. It is not a checkpoint run; its survivors are listed
here and their dispositions come in T024's last-checkpoint block, which mutates the same file again.

- date: 2026-12-01
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=d4598d9266b79efff4536e74a4c69ca9bd4ddaf3 -f files=tools/mod-types-hash.ts -f configuration=node`
- config: `stryker.config.json`, Nx configuration: none (`tooling:mutate`)
- versions: StrykerJS 10.1.1, `@layzee/stryker-node-test-runner` 0.0.0 from lz-node-test at a78a56c (vendored)
- run: https://github.com/nuenenjs/nuenen/actions/runs/46550355145
- commit: d4598d9266b79efff4536e74a4c69ca9bd4ddaf3
- result: success
- longest job: 0.6 minutes (`Mutate tooling tools/mod-types-hash.ts`, 34 s, 01:04:43Z to 01:05:17Z)
- shards: one, `tools/mod-types-hash.ts`
- score: 82.18 (101 mutants)
- killed, survived, timed out, no coverage: 83, 12, 0, 6 (errors: 0)
- initial test run: passed (the log reads "Initial test run succeeded. Ran 339 tests in 1 second")
- survivors: 12, listed by mutator and position in `tools/mod-types-hash.ts`; dispositions deferred to T024's
  last-checkpoint block
  - survivor: ConditionalExpression at 25:9
  - survivor: ConditionalExpression at 38:7
  - survivor: Regex at 44:10 (four mutants)
  - survivor: MethodExpression at 66:25
  - survivor: ConditionalExpression at 103:3 (two mutants) and LogicalOperator at 103:3
  - survivor: ConditionalExpression at 104:3
  - survivor: ConditionalExpression at 110:14
- no coverage: 6, being ArrayDeclaration at 29:12, BlockStatement at 38:26, StringLiteral at 45:18, BlockStatement
  at 115:10 and 116:41, and CallExpression at 117:7

## Last checkpoint after T024

The last-checkpoint run of `tooling`, dispatched once T024 lands, after T023's `tools/check-replay.ts`. It mutates every
file `stryker.config.json` selects, one job each, and gives every survivor a disposition: killed by a test in a named
fix task, equivalent with the reason, or a runner defect with its upstream issue number. It covers the survivors of
the `tools/mod-types-hash.ts` block above.

- date: pending
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f ref=<landed commit> -f
  files="<the shard list below>" -f configuration=node`
- config: `stryker.config.json`, Nx configuration: none (`tooling:mutate`)
- versions: StrykerJS 10.1.1, `@layzee/stryker-node-test-runner` 0.0.0 from lz-node-test at a78a56c (vendored)
- run: pending
- commit: pending
- result: pending
- longest job: pending
- shards: 20, the files `stryker.config.json` selects at T024's base: `.claude/hooks/hook-input.ts`,
  `.claude/hooks/oracle-guard.ts`, `.claude/hooks/oracle-hand-back.ts`, `.claude/mods/oracle-guard/hooks/decide.ts`,
  `.claude/mods/oracle-guard/hooks/paths.ts`, `.claude/mods/oracle-scrub/hooks/scrub.ts`,
  `.commandcode/mods/oracle/decide.ts`, `.commandcode/mods/oracle/scrub.ts`, `tools/check-replay.ts`,
  `tools/cmdc-panel-child.ts`, `tools/local-paths.ts`, `tools/mod-types-hash.ts`, `tools/mutate-shards.ts`,
  `tools/nx-native-cache.ts`, `tools/opencode-panel-child.ts`, `tools/panel-file.ts`, `tools/public-paths.ts`,
  `tools/source-overlap.ts`, `tools/store-check.ts`, `tools/temp-dir.ts`
- score: pending
- killed, survived, timed out, no coverage: pending
- survivors: pending
