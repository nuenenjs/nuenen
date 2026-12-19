# Review — wave 7, cycle 2

Wave verdict: blocked
Cycle: 2
Depth: full
Lens:
Tasks reviewed: 7

Inspection mode: immutable patch, in full at review base 13f188bde0e4831b9fab7141f001334751f8d168 without a repair
receipt (`review_findings.py repair-evidence --wave 7 --cycle 1 --task T048` exits 2 after the adopted rebase; GSD
Path's documented fallback). The repair task T048 (wave 16, rebased landing 7defc44) is judged inside the sections of
the criteria it repairs, against those criteria and cycle 1's fix directions.

Identity (a): for each of the eight tasks, `.project/build/rebase-adoption.json` maps the rebased landing to an
original landing whose parent equals the task file's `base` (T006 2054897, T019 ae1ef0e, T020 cb3ca7e, T021 c12a229,
T022 44a3ee7, T046 b4c8f00, T047 c33690e, T048 8006d9e), and `git diff <original> <rebased>` is empty with equal
`git patch-id --stable` for every pair (measured), so each rebased landing carries the original patch. Identity (b):
`git diff --stat 7defc44 HEAD -- packages docs GLOSSARY-MAP.md package.json package-lock.json project.json` is empty
(measured): every product file and record judged from the checkout has T048's landing blob; only build commits
7075d4e and 13f188b follow it. T048's commit changes only paths in its `files` plus its task file, whose hunks are
`status`, `agent` and `base` (`@@ -3,9 +3,9 @@`) and Log lines appended after line 136. T048's ledger row (original
landing fccd6d0, adopted as 7defc44) reads `"exit_code": 0`, `"result": "pass"`.

The four record blocks for run 50437349798, dispatched at T048's landing (the rerun cycle 1's fixes ask for), are not
committed at the review base: `rg '50437349798' docs/records/mutation` finds nothing. The run itself is checked:
`gh run view 50437349798` reads `conclusion: success`, 22 jobs, none failed (the shard listing plus 21 shards).

## T006 — Add the package glossaries, the glossary map and the first ADR: pass

- ✅ T006/AC1, T006/AC2, T006/AC3, T006/AC4 — settled in cycle 1 and unaffected: T048 changes no glossary, no
  `GLOSSARY-MAP.md`, no ADR and no `project.json` (`git show --stat 7defc44`); landing 5991050 carries the cycle 1
  patch unchanged (identity above).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T019 — Document calculus and record its last-checkpoint mutation run: fail

- ✅ T019/AC1, T019/AC2, T019/AC3, T019/AC4, T019/AC6 — settled in cycle 1; T048 only adds tests under
  `packages/calculus/src` and three `Stryker disable next-line` comments in `src/index.ts`, no code change, and its
  orchestrator Verify of `nx run-many -t typecheck lint test -p calculus` passed (ledger exit 0). The record still
  names 46517044842, 46517052032 and 14.29 (lines 35, 74, 41).
- ❌ (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: T048 gave the T019 block (run 50409765527) a disposition for all 129 mutants (129 `- survivor:` lines after line 150; 12 before it belong to the T004 block), 113 of them "killed by a test in T048". The rerun cycle 1's fix required to prove those kills, run 50437349798 (99.29, `1122, 7, 1, 1`), succeeded, but its block and its remaining mutants' dispositions are not in the committed record, which ends at the T019 block. Same criterion as cycle 1, now failing only for the missing rerun block.
  fix: commit the calculus block "Node.js config, last checkpoint after T048" for run 50437349798, with each remaining mutant's disposition, through the fix task.
- ✅ T019/IF1 — `packages/calculus/stryker.config.json` unchanged by T048; settled in cycle 1.
- ✅ T019/IF2 — the T019 block's run, commit, result and longest-job lines are unchanged from cycle 1.
- ✅ T019/IF3 — re-checked: the T019 block now gives each survivor with a disposition in the contract's forms
  (killed by a named T048 test [A] to [AG], or equivalent with its reason); `rg 'pending'` finds none in the record.

Warnings (non-blocking):
- T048's Log records local StrykerJS range runs for calculus ("its local StrykerJS range runs over 340-1610"),
  against the Mutation setup contract's "StrykerJS runs only in `mutate.yml`, never locally" and AGENTS.md. The
  committed setup runs StrykerJS only through `mutate.yml`, and no product change can undo past runs, so this does
  not block.
- Cycle 1's warning stands: no later oracle-reviewer verdict on the fixed `packages/calculus/ATTRIBUTION.md` row.

Contract violations (blocking):
- none

## T020 — Document check and record its last-checkpoint mutation run: fail

- ✅ T020/AC1, T020/AC2, T020/AC3, T020/AC4 — settled in cycle 1; T048 adds tests, moves the Worker's request
  handling from `worker.ts` to `src/answer.ts` with the same behaviour (diff of 7defc44), and adds disable comments;
  its orchestrator Verify of `nx run-many -t typecheck lint test -p check` passed (ledger exit 0); T048 removes no
  test, so the required-test titles stay.
- ❌ (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: the only run block in `docs/records/mutation/check.md` is "Node.js config, last checkpoint (T020)", which still reads `- result: failure` (line 36, run 50411767056). T048 gave its 402 mutants dispositions (402 `- survivor:` lines), but PLAN.md, CI evidence, item 3 says "A criterion counts only from a record that reads `- result: success`." The successful rerun, run 50437349798 (98.39, `1099, 18, 3, 0`, the `worker.ts` shard included), has no block in the committed record. Same criterion as cycle 1, now failing only for the missing success record.
  fix: commit the check block "Node.js config, last checkpoint after T048" for run 50437349798, with its 18 survivors' dispositions and `worker.ts`'s mutants recorded as ignored, through the fix task.
- ✅ T020/IF1 — re-checked: `packages/check/stryker.config.json` now sets `"related": false` beside
  `"configFile": "vitest.node.config.ts"` (Vitest runner, default mutators, no checker, globs and report folder
  unchanged); run 50437349798's `worker.ts` shard succeeded (`gh run view`, no failed job). `worker.ts` starts with
  `// Stryker disable all` naming the runner limit, kept on Lars's "1-3: OK" (2026-12-19) as relayed in the brief.
- ✅ T020/IF2 — the T020 block's run, commit, `- result: failure` and longest-job lines are values the contract
  allows; unchanged from cycle 1.
- ✅ T020/IF3 — re-checked: the T020 block now gives all 402 mutants of the 15 shards that ran a disposition (killed
  by [W1] to [W58], or equivalent with its reason) and records the failed `worker.ts` shard and its decision.
- ✅ N2 (judgment, SC6) — T048's `answer.ts` move keeps what a Worker answers (diff of `worker.ts` and `answer.ts`);
  no change to which results are proofs.

Warnings (non-blocking):
- T048's Log records a local StrykerJS run for check ("StrykerJS over `run.ts:120-140` read 100.00"), against the
  Mutation setup contract's "never locally"; not blocking, for the reason given under T019.
- Cycle 1's warning stands: no later oracle-reviewer verdict on the fixed `docs/results.md` and ATTRIBUTION.md row.

Contract violations (blocking):
- none

## T021 — Document smt and record its last-checkpoint mutation run: fail

- ✅ T021/AC1, T021/AC3 — settled in cycle 1; T048 adds tests to `emit.test.ts` and `z3-adapter.test.ts` and three
  disable comments in `src/index.ts` and `src/z3-adapter.ts`, no code change; orchestrator Verify of `nx run-many -t
  typecheck lint test -p smt` passed (ledger exit 0).
- ❌ (SC10) `docs/records/mutation/smt.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: T048 gave the T021 block (run 50415591556) a disposition for all 31 mutants (31 `- survivor:` lines). The rerun cycle 1's fix required, run 50437349798 (100.00, `259, 0, 1, 0`), succeeded, but its block is not in the committed record, which ends at the T021 block. Same criterion as cycle 1, now failing only for the missing rerun block.
  fix: commit the smt block "Node.js config, last checkpoint after T048" for run 50437349798 through the fix task.
- ✅ T021/IF1, T021/IF2 — unchanged from cycle 1 (`packages/smt/stryker.config.json` untouched by T048).
- ✅ T021/IF3 — re-checked: the T021 block gives each survivor with a disposition in the contract's forms.

Warnings (non-blocking):
- T048's Log records local StrykerJS runs for smt ("kills measured by local StrykerJS runs"); not blocking, for the
  reason given under T019.
- Cycle 1's warning stands: no later oracle-reviewer verdict on the replaced `docs/deciding-a-derivation.md` example.

Contract violations (blocking):
- none

## T022 — Document interpreter and record its last-checkpoint mutation run: fail

- ✅ T022/AC1, T022/AC2, T022/AC3 — settled in cycle 1; T048 adds tests and disable comments in
  `packages/interpreter/src/index.ts` (one `[]` reflowed under its comment, no code change); orchestrator Verify of
  `nx run-many -t typecheck lint test -p interpreter` passed (ledger exit 0).
- ❌ (SC10) `docs/records/mutation/interpreter.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: T048 gave the T022 block (run 50417117078) a disposition for all 58 mutants (58 `- survivor:` lines). The rerun cycle 1's fix required, run 50437349798 (98.65, `496, 6, 17, 1`), succeeded, but its block and its remaining mutants' dispositions are not in the committed record, which ends at the T022 block. Same criterion as cycle 1, now failing only for the missing rerun block.
  fix: commit the interpreter block "Node.js config, last checkpoint after T048" for run 50437349798, with each remaining mutant's disposition, through the fix task.
- ✅ T022/IF1 — no change to `run`, `RunOptions` or `RunReport` in T048's diff.
- ✅ T022/IF2, T022/IF3 — unchanged from cycle 1.
- ✅ T022/IF4 — re-checked: the T022 block gives each survivor with a disposition in the contract's forms.

Warnings (non-blocking):
- T048's Log records local StrykerJS runs for interpreter ("its local StrykerJS runs over every range holding a
  survivor"); not blocking, for the reason given under T019.
- Cycle 1's warning stands: no later oracle-reviewer verdict on the fixed `packages/interpreter/ATTRIBUTION.md`.

Contract violations (blocking):
- none

## T046 — Make check's nested-loop test cheap and give check's cached targets their z3-solver input: pass

- ✅ T046/AC1, T046/AC2, T046/AC3, T046/AC4 — settled in cycle 1; T048 only adds lines to `loops.test.ts` and
  leaves `packages/check/project.json` untouched; the orchestrator regression Verify of T046 passed in each of T048's
  three rounds (T048 Log lines 710, 1241, 1772).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T047 — Clear the fixable npm audit findings and migrate Nx to latest: pass

- ✅ T047/AC1, T047/AC2, T047/AC3, T047/AC4, T047/AC5 — settled in cycle 1; T048 changes no `package.json`, lockfile
  or Nx configuration, and its Verify's `npm ci` reports the same 10 findings (6 low, 4 moderate).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## Intent coverage

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: pass
- ✅ Settled in cycle 1 (T019/AC1, held-out E4, E5, E18, E19, E20); T048 adds calculus tests and changes no code,
  and its calculus Verify passed.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ Settled in cycle 1 (T019/AC2, held-out E7, E8); unaffected by T048.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ Settled in cycle 1 (T020/AC1, held-out E9, E10, E21, judgment N2); T048's `answer.ts` move keeps behaviour and
  its check Verify passed.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ Settled in cycle 1 (T020/AC2); T048 removes no test.

### SC8 — At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.: pass
- ✅ Settled in cycle 1 (T022/AC1, held-out E12, E22, E23); T048 adds interpreter tests and changes no code.

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: fail
- ❌ Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium. — found: T048 changed sources in all four packages (disable comments, `packages/check/src/answer.ts`, `worker.ts`), so their last checkpoint is T048's landing; run 50437349798 at that landing succeeded, but no committed record names it, and `docs/records/mutation/check.md` holds no block reading `- result: success`. The browser-config clause stays met by run 47442857239 (calculus record, "Browser Mode config, rerun after T036"); `tooling`'s run belongs to T024 in wave 8.
  fix: the T019/AC5, T020/AC5, T021/AC2 and T022/AC4 fixes above: commit the four post-T048 blocks for run 50437349798.

### SC11 — The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.: pass
- ✅ Settled in cycle 1 (T019/AC4, T020/AC4, T021/AC1, T022/AC3, T006/AC4, N5); T048 changes no package README,
  ATTRIBUTION.md or `docs/` folder of a package.

## Fixed since last cycle

- T019 Mutation record (T019/IF3) — confirmed fixed: 129 dispositions in the T019 block.
- T020 Mutation setup (T020/IF1) — confirmed fixed: `"related": false`, and run 50437349798's `worker.ts` shard
  succeeded.
- T020 Mutation record (T020/IF3) — confirmed fixed: 402 dispositions in the T020 block.
- T021 Mutation record (T021/IF3) — confirmed fixed: 31 dispositions.
- T022 Mutation record (T022/IF4) — confirmed fixed: 58 dispositions.
- T019/AC5, T020/AC5, T021/AC2, T022/AC4 and SC10 — still failing, for a different reason: the dispositions are in,
  but the rerun run 50437349798 that cycle 1's fixes required (and, for check, the only success record) is not
  committed.
- No regression found: T048's product changes are tests, disable comments and the behaviour-preserving `answer.ts`
  move, and its third round of regression Verifies passed for every listed task.

## Summary for orchestrator

- blocked findings: one file scope, `docs/records/mutation/{calculus,check,smt,interpreter}.md`: T019/AC5,
  T020/AC5, T021/AC2, T022/AC4 and SC10 all need the four "Node.js config, last checkpoint after T048" blocks for run
  50437349798 committed; their text is ready outside the repository, and no code or test change is needed.
- repeat offenders: those four criteria and SC10 fail in both cycles, now only because the rerun's record is not
  committed; the adopted-rebase rule that admits `docs/records/` changes only through a task landing is what leaves
  them open, so a fix task that only lands the record text closes them.
- warnings worth a human eye: T048 ran StrykerJS locally for all four packages, against the Mutation setup contract's
  "never locally" and AGENTS.md's "mutation runs stay in CI"; four oracle-reviewer gates from cycle 1 still end on a
  fix with no later verdict.
