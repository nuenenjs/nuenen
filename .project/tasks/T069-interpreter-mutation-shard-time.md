---
id: T069
title: Bring the interpreter's mutation shard inside its 15-minute job
wave: 19
deps: [T022, T068]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/interpreter/stryker.config.json
  - packages/interpreter/src/limits.test.ts
---

# T069 — Bring the interpreter's mutation shard inside its 15-minute job

## Context

After T068 landed, the orchestrator dispatched `mutate.yml` for `packages/interpreter/src/index.ts` at 5c6d976. Run
50638103783 (`gh run view 50638103783 --repo nuenenjs/nuenen --log`) passed StrykerJS's initial test run and scored the
shard: 556 mutants, 452 killed, 93 timed out, 9 survived, 2 without coverage, score 98.02%, "Done in 14 minutes and 22
seconds"; the job was then cancelled by its `timeout-minutes: 15` (`.github/workflows/mutate.yml`), so no record could
be filled. AGENTS.md: "CI jobs that run for more than 15 minutes should be sharded/binned/chunked". The 93 timed-out
mutants take most of that time: StrykerJS waits about netTime * timeoutFactor (default 1.5) + timeoutMS (default 5000)
for each, and T054's limits test (262144 runs, about 2 s in a normal run) covers most of `index.ts`, so each timed-out
mutant costs several seconds (Claude's inference, not measured). `packages/interpreter/stryker.config.json` sets no
`timeoutMS`, `timeoutFactor` or `concurrency` today. Lars, 2026-12-20: "1: OK" on the recommendation: "one more task in
the same plan repair style, before T025. It sets `timeoutMS` (or `timeoutFactor`) in
`packages/interpreter/stryker.config.json`, or makes the large-search test's mutants end sooner. The target is a shard
inside 15 minutes with room to spare. It reruns `mutate.yml` for `packages/interpreter/src/index.ts`, and T025 records
that run."

## Approach

- Set `timeoutMS` and/or `timeoutFactor` in `packages/interpreter/stryker.config.json` (StrykerJS 10.1.1; the
  `$schema` the file names lists both) so a timed-out mutant ends sooner. Aim for a shard of about 10 minutes or less:
  93 timed-out mutants at the defaults cost several minutes, and the killed ones stay as they are. Too low a value turns
  slow but correct runs into false timeouts, which still count as detected, so err toward ending sooner but keep the
  value above the longest covering test's instrumented time; say in the Log how you chose it. This reverses T022's
  "no `timeoutMS`" note on purpose.
- Optionally, in addition, make T054's large-search test in `packages/interpreter/src/limits.test.ts` cheaper under
  mutation, but only within T068's and T054's contracts: it still explores more than 131072 runs, keeps its assertions
  on the run count and the longest path, and keeps T068's explicit timeout. Change no other test and no production code.
- Keep timed-out mutants counted as detected (StrykerJS's default); lower no threshold, add no `ignorers`,
  `ignoreStatic` or exclusion, and leave `mutate` as it is. Never change `.github/workflows/mutate.yml` or its
  `timeout-minutes` (a workflow change needs its own code and security reviews).
- The coder never runs StrykerJS locally (AGENTS.md: heavy runs go to CI). After this task lands, the orchestrator
  dispatches `mutate.yml` for `packages/interpreter/src/index.ts`, and T025 fills `docs/records/mutation/interpreter.md`
  from that run. If that run still takes more than about 12 minutes, the orchestrator reports to Lars rather than
  raising the job limit.
- Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Run `nx format:check` on the changed files.
  Everything committed is public (AGENTS.md). Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. `packages/interpreter/stryker.config.json` sets `timeoutMS` or `timeoutFactor` (or both) to a value below
   StrykerJS's default, and the Log says how the value was chosen against the 15-minute job.
2. The config keeps its `mutate` patterns, sets no threshold lower than before, and adds no ignorer or exclusion;
   timed-out mutants still count as detected.
3. If `limits.test.ts` changed, the large-search test still explores more than 131072 runs, keeps its assertions on the
   run count and the longest path, and keeps T068's explicit timeout.
4. `.github/workflows/mutate.yml` is unchanged, and `interpreter` passes `typecheck`, `lint` and `test`.

## Verify

```bash
rg -q '"timeout(MS|Factor)"' packages/interpreter/stryker.config.json && rg -q 'more than 131072 runs' packages/interpreter/src/limits.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fourth build repair, recovery base 7888700; Lars, 2026-12-20: "1: OK")
