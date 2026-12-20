---
id: T068
title: Give the interpreter's 131072-run limits test room for StrykerJS's initial test run
wave: 19
deps: [T054]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/interpreter/src/limits.test.ts
---

# T068 — Give the interpreter's 131072-run limits test room for StrykerJS's initial test run

## Context

Once wave 18 landed, the orchestrator dispatched `mutate.yml` for the four packages. Run 50624361324 (job
156209146089, `gh run view 50624361324 --repo nuenenjs/nuenen`) failed its `packages/interpreter/src/index.ts` shard in
StrykerJS's initial test run: "Test timed out in 5000ms" on T054's test `the run limits > reports the longest path of an
exhaustive search with more than 131072 runs` in `packages/interpreter/src/limits.test.ts`. The test explores
8 ** 6 = 262144 runs and takes about 2 s in the normal Check run; under StrykerJS's instrumented code and per-test
coverage it passes Vitest's default 5000 ms. Without a green initial test run the shard reports no score, so T025 cannot
fill the `## After the milestone review fixes` block of `docs/records/mutation/interpreter.md`. Lars, 2026-12-20: "1:
OK" on the recommendation "a small plan repair that adds one task before T025 ... give that test an explicit timeout, or
a smaller search that still goes past 131,072 runs, then rerun `mutate.yml` for `packages/interpreter/src/index.ts`".

## Approach

- Give that one test an explicit Vitest timeout in the test itself (the `{ timeout }` option or the third argument of
  `it`), named so a reader sees why: a constant or option whose name or the line's comment says it covers StrykerJS's
  instrumented initial test run. Pick a value with headroom over the instrumented run (a slowdown of ten times or more
  over the 2 s is plausible) that still fits a mutation shard's 15-minute job; say in the Log how you chose it. A
  smaller search is allowed only in addition, and it must still yield more than 131072 runs, since that count is what
  finding 38's test proves (T054 acceptance 1).
- Keep every assertion of the test and of the file as it is; change no other test and no production code. Touch the
  shared Vitest configs (`packages/interpreter/vitest*.config.ts`) only if a per-test timeout cannot be set in the
  test, and then record that as a block, since those files are not in this task's `files`.
- This task never runs StrykerJS (AGENTS.md: mutation runs go to CI). After it lands, the orchestrator dispatches
  `mutate.yml` for `packages/interpreter/src/index.ts`, and T025 fills `docs/records/mutation/interpreter.md`'s
  `## After the milestone review fixes` block from that run.
- Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Run `nx format:check` on the file.
  Everything committed is public (AGENTS.md). Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. In `packages/interpreter/src/limits.test.ts`, the test `reports the longest path of an exhaustive search with more
   than 131072 runs` sets an explicit timeout in the test itself, longer than Vitest's default 5000 ms, and its name or
   comment says it covers StrykerJS's initial test run.
2. The test still explores more than 131072 runs and keeps its assertions on the run count and the longest path.
3. `interpreter` passes `typecheck`, `lint` and `test`.

## Verify

```bash
rg -q 'timeout' packages/interpreter/src/limits.test.ts && rg -q 'more than 131072 runs' packages/interpreter/src/limits.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter
```

Heavy: no

## Log

- 2026-12-20 — created by planner (third build repair, recovery base a284c64; Lars, 2026-12-20: "1: OK")
