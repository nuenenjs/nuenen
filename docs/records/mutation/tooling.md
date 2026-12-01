# Mutation record: tooling

StrykerJS runs of `tooling` through the on-demand `.github/workflows/mutate.yml`, from the root `stryker.config.json`.

## tools/mod-types-hash.ts after T034

This block proves the setup: with `"disableTypeChecks": false`, StrykerJS no longer puts `// @ts-nocheck` atop the
TypeScript files in its sandbox, so the initial test run can pass. It is not a checkpoint run; its survivors are listed
here and their dispositions come in T024's last-checkpoint block, which mutates the same file again.

- date: pending
- dispatch: pending
- config: pending
- versions: pending
- run: pending
- commit: pending
- result: pending
- longest job: pending
- shards: pending
- score: pending
- killed, survived, timed out, no coverage: pending
- initial test run: pending
- survivors: pending; dispositions deferred to T024's last-checkpoint block
