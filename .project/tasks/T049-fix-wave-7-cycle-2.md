---
id: T049
title: Fix wave 7 cycle 2 review findings in T019, T020, T021, T022
wave: 17
deps: [T019, T020, T021, T022, T048]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - docs/records/mutation/calculus.md
  - docs/records/mutation/check.md
  - docs/records/mutation/interpreter.md
  - docs/records/mutation/smt.md
  - packages/calculus/ATTRIBUTION.md
  - packages/calculus/README.md
  - packages/calculus/docs
  - packages/calculus/package.json
  - packages/calculus/src
  - packages/calculus/stryker.config.json
  - packages/check/ATTRIBUTION.md
  - packages/check/README.md
  - packages/check/docs
  - packages/check/package.json
  - packages/check/project.json
  - packages/check/src
  - packages/check/stryker.config.json
  - packages/interpreter/ATTRIBUTION.md
  - packages/interpreter/README.md
  - packages/interpreter/docs
  - packages/interpreter/package.json
  - packages/interpreter/project.json
  - packages/interpreter/src
  - packages/interpreter/stryker.config.json
  - packages/smt/ATTRIBUTION.md
  - packages/smt/README.md
  - packages/smt/docs
  - packages/smt/package.json
  - packages/smt/project.json
  - packages/smt/src
  - packages/smt/stryker.config.json
---

# T049 — Fix wave 7 cycle 2 review findings in T019, T020, T021, T022

## Context

Repair task created from the wave 7 cycle 2 review of T019, T020, T021, T022.
The failed criteria and every reviewer observation are recorded verbatim under Review findings.
The source task contracts are unchanged; read them and .project/intent/INTENT.md before editing.

## Approach

- Fix only what the Review findings name, inside the listed files; do not change the source
  tasks' acceptance criteria or interface contracts.
- Re-run the source tasks' Verify commands after the fix and record the result in the Log.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.
2. (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
3. (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
4. (SC10) `docs/records/mutation/smt.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
5. (SC10) `docs/records/mutation/interpreter.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.

## Verify

```bash
set -e
(
ls packages/calculus/README.md packages/calculus/ATTRIBUTION.md docs/records/mutation/calculus.md && test "$(rg -c '^- run: ' docs/records/mutation/calculus.md)" -ge 3 && rg -q '46517044842' docs/records/mutation/calculus.md && rg -q '46517052032' docs/records/mutation/calculus.md && rg -q '14\.29' docs/records/mutation/calculus.md && rg -q '731e23d' docs/records/ci/first-run.md && rg -q 'b382d50' docs/records/ci/first-run.md && head -1 packages/calculus/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
)
(
ls packages/check/README.md packages/check/ATTRIBUTION.md docs/records/mutation/check.md packages/check/stryker.config.json && head -1 packages/check/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p check
)
(
ls packages/smt/README.md packages/smt/ATTRIBUTION.md docs/records/mutation/smt.md packages/smt/stryker.config.json && head -1 packages/smt/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p smt
)
(
ls packages/interpreter/README.md packages/interpreter/ATTRIBUTION.md docs/records/mutation/interpreter.md packages/interpreter/stryker.config.json && head -1 packages/interpreter/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter
)
```

Heavy: no

## Review findings

### sc10
Criterion: Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.
- Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium. — found: T048 changed sources in all four packages (disable comments, `packages/check/src/answer.ts`, `worker.ts`), so their last checkpoint is T048's landing; run 50437349798 at that landing succeeded, but no committed record names it, and `docs/records/mutation/check.md` holds no block reading `- result: success`. The browser-config clause stays met by run 47442857239 (calculus record, "Browser Mode config, rerun after T036"); `tooling`'s run belongs to T024 in wave 8. fix: the T019/AC5, T020/AC5, T021/AC2 and T022/AC4 fixes above: commit the four post-T048 blocks for run 50437349798.

### t019_ac5
Criterion: (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
- (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: T048 gave the T019 block (run 50409765527) a disposition for all 129 mutants (129 `- survivor:` lines after line 150; 12 before it belong to the T004 block), 113 of them "killed by a test in T048". The rerun cycle 1's fix required to prove those kills, run 50437349798 (99.29, `1122, 7, 1, 1`), succeeded, but its block and its remaining mutants' dispositions are not in the committed record, which ends at the T019 block. Same criterion as cycle 1, now failing only for the missing rerun block. fix: commit the calculus block "Node.js config, last checkpoint after T048" for run 50437349798, with each remaining mutant's disposition, through the fix task.

### t020_ac5
Criterion: (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
- (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: the only run block in `docs/records/mutation/check.md` is "Node.js config, last checkpoint (T020)", which still reads `- result: failure` (line 36, run 50411767056). T048 gave its 402 mutants dispositions (402 `- survivor:` lines), but PLAN.md, CI evidence, item 3 says "A criterion counts only from a record that reads `- result: success`." The successful rerun, run 50437349798 (98.39, `1099, 18, 3, 0`, the `worker.ts` shard included), has no block in the committed record. Same criterion as cycle 1, now failing only for the missing success record. fix: commit the check block "Node.js config, last checkpoint after T048" for run 50437349798, with its 18 survivors' dispositions and `worker.ts`'s mutants recorded as ignored, through the fix task.

### t021_ac2
Criterion: (SC10) `docs/records/mutation/smt.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
- (SC10) `docs/records/mutation/smt.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: T048 gave the T021 block (run 50415591556) a disposition for all 31 mutants (31 `- survivor:` lines). The rerun cycle 1's fix required, run 50437349798 (100.00, `259, 0, 1, 0`), succeeded, but its block is not in the committed record, which ends at the T021 block. Same criterion as cycle 1, now failing only for the missing rerun block. fix: commit the smt block "Node.js config, last checkpoint after T048" for run 50437349798 through the fix task.

### t022_ac4
Criterion: (SC10) `docs/records/mutation/interpreter.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
- (SC10) `docs/records/mutation/interpreter.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: T048 gave the T022 block (run 50417117078) a disposition for all 58 mutants (58 `- survivor:` lines). The rerun cycle 1's fix required, run 50437349798 (98.65, `496, 6, 17, 1`), succeeded, but its block and its remaining mutants' dispositions are not in the committed record, which ends at the T022 block. Same criterion as cycle 1, now failing only for the missing rerun block. fix: commit the interpreter block "Node.js config, last checkpoint after T048" for run 50437349798, with each remaining mutant's disposition, through the fix task.

## Log

- 2026-12-19 — created by dispatch_driver.py fix-tasks from wave 7 cycle 2
