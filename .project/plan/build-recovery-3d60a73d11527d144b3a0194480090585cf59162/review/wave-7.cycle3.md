# Review — wave 7, cycle 3

Wave verdict: pass
Cycle: 3
Depth: full
Lens:
Tasks reviewed: 7

Inspection mode: immutable patch, in full at review base 7c32f96d798ac67b858e68cc8301104ec0198f71 without a repair
receipt (`review_findings.py repair-evidence --wave 7 --cycle 2 --task T049` exits 2 after the adopted rebase; GSD
Path's documented fallback). The repair task T049 (wave 17, landing 8f8700e) is judged inside the sections of the
criteria it repairs, against those criteria and cycle 2's fix directions; T048 (rebased landing 7defc44) stays judged
as in cycle 2.

Identity (a): T049's landing parent `git rev-parse 8f8700e^` is ec37b53451f49791593a84f104ede2f7867b8fb2, equal to the
task file's `base` (measured). The cycle 2 identities for T006, T019, T020, T021, T022, T046, T047 and T048 through
`.project/build/rebase-adoption.json` stand; nothing since 13f188b rewrote history. Identity (b): `git diff --stat
8f8700e HEAD` lists only `.project/build/verify-ledger.jsonl` (measured), so every record judged from the checkout
has T049's landing blob. `git diff 7defc44 8f8700e --stat -- packages/` is empty (measured): no package file changed
after T048, so T048's landing 7defc44 is still the four packages' last checkpoint.

T049's commit changes only `docs/records/mutation/{calculus,check,smt,interpreter}.md`, all in its `files`, plus its
task file, whose hunks are `status`, `agent` and `base` (`@@ -3,9 +3,9 @@`, three removed lines, all in that hunk) and
Log lines appended after line 117. Its ledger row (commit 8f8700e) reads `"exit_code": 0`, `"result": "pass"`.

Run 50437349798, which all four new blocks name, is checked: `gh run view 50437349798 --repo nuenenjs/nuenen` reads
`conclusion: success`, event `workflow_dispatch`, 22 jobs all `success`: the shard listing, 17 check shards (`answer.ts`
and `worker.ts` among them), 2 smt shards, 1 calculus shard and 1 interpreter shard. The job durations match each
block's longest job (calculus `index.ts` 2.4 minutes, check `loops.ts` 1.0, smt `index.ts` 2.0, interpreter
`index.ts` 1.3 from job timestamps against 1.2 recorded, a rounding difference).

## T006 — Add the package glossaries, the glossary map and the first ADR: pass

- ✅ T006/AC1, T006/AC2, T006/AC3, T006/AC4 — settled in cycle 1 and unaffected: T049 changes only four mutation
  records (`git show --stat 8f8700e`); landing 5991050 carries the cycle 1 patch unchanged.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T019 — Document calculus and record its last-checkpoint mutation run: pass

- ✅ T019/AC1, T019/AC2, T019/AC3, T019/AC4, T019/AC6 — settled in cycles 1 and 2; T049 changes no calculus source,
  test, README or ATTRIBUTION.md, and its ledger Verify (calculus `typecheck lint test`, the 46517044842,
  46517052032 and 14.29 checks) exited 0.
- ✅ T019/AC5 — re-checked: `docs/records/mutation/calculus.md` gains the block "Node.js config, last checkpoint
  after T048" (from line 362) for run 50437349798 at commit 7defc44, dispatched after T048, the last change to the
  package, landed: date, dispatch, config and Nx configuration, versions, `- result: success`, shards 1, score 99.29
  with `1122, 7, 1, 1`, and 8 survivor lines (7 survived plus 1 no coverage), each equivalent with its reason and
  cross-referenced to the T019 block (spot-checked: 848:15 at line 295, 1464:10 at line 353).
- ✅ T019/IF1 — `packages/calculus/stryker.config.json` unchanged since cycle 1.
- ✅ T019/IF2 — the new block's run, commit, result and longest-job lines are in the contract's forms and match the
  run (2.4 minutes).
- ✅ T019/IF3 — the new block gives each survivor with a disposition in the contract's forms (equivalent with the
  reason); the T019 block's 129 dispositions are unchanged from cycle 2.

Warnings (non-blocking):
- Cycle 2's warnings stand: T048's local StrykerJS runs (past, not undoable) and no later oracle-reviewer verdict on
  the fixed `packages/calculus/ATTRIBUTION.md` row. T049 records no local StrykerJS run.

Contract violations (blocking):
- none

## T020 — Document check and record its last-checkpoint mutation run: pass

- ✅ T020/AC1, T020/AC2, T020/AC3, T020/AC4 — settled in cycles 1 and 2; T049 changes no check source or test, and
  its ledger Verify (check `typecheck lint test`) exited 0.
- ✅ T020/AC5 — re-checked: `docs/records/mutation/check.md` now holds "Node.js config, last checkpoint after T048"
  (line 523) for run 50437349798 at 7defc44 reading `- result: success` (line 534), so the criterion counts under
  PLAN.md, CI evidence, item 3: shards 17 (matches the run's 17 check jobs), score 98.39 with `1099, 18, 3, 0`, and 18
  survivor lines, each equivalent with its reason and cross-referenced to the T020 block (spot-checked: decide.ts
  62:30 at line 122, sampling.ts 49:29 at line 214, run.ts 95:9 at line 204).
- ✅ T020/IF1 — re-checked: the "Known locally" bullet now lists the 17 shard files with `answer.ts` and records
  `worker.ts`'s file-level `Stryker disable all` comment and why its mutants are ignored, kept on Lars's "1-3: OK"
  (2026-12-19) as relayed in the brief; `packages/check/stryker.config.json` unchanged since cycle 2.
- ✅ T020/IF2 — the new block's run, commit, `- result: success` and longest-job lines are in the contract's forms
  and match the run (`loops.ts`, 1.0 minutes).
- ✅ T020/IF3 — the new block gives each of its 18 survivors a disposition; the T020 block's 402 are unchanged.
- ✅ N2 (judgment, SC6) — T049 changes no check code; settled in cycle 2.

Warnings (non-blocking):
- The new blocks' dispatch lines show each package's slice of `files` ("`<the 17 files above>`" here) with the note
  "one dispatch for the four packages' shards", not the one command as run with all 21 files; the T020 block used
  the same condensed form and passed in cycles 1 and 2, so this does not block.
- Cycle 2's warnings stand: T048's local StrykerJS run and no later oracle-reviewer verdict on the fixed
  `docs/results.md` and ATTRIBUTION.md row.

Contract violations (blocking):
- none

## T021 — Document smt and record its last-checkpoint mutation run: pass

- ✅ T021/AC1, T021/AC3 — settled in cycles 1 and 2; T049 changes no smt source or test, and its ledger Verify (smt
  `typecheck lint test`) exited 0.
- ✅ T021/AC2 — re-checked: `docs/records/mutation/smt.md` gains "Node.js config, last checkpoint after T048" (from
  line 96) for run 50437349798 at 7defc44: `- result: success`, shards 2 (matches the run's two smt jobs), score
  100.00 with `259, 0, 1, 0`, survivors none.
- ✅ T021/IF1, T021/IF2 — unchanged since cycle 1 (`packages/smt/stryker.config.json` untouched).
- ✅ T021/IF3 — the new block has no survivor to disposition; the T021 block's 31 are unchanged.

Warnings (non-blocking):
- Cycle 2's warnings stand: T048's local StrykerJS runs and no later oracle-reviewer verdict on the replaced
  `docs/deciding-a-derivation.md` example.

Contract violations (blocking):
- none

## T022 — Document interpreter and record its last-checkpoint mutation run: pass

- ✅ T022/AC1, T022/AC2, T022/AC3 — settled in cycles 1 and 2; T049 changes no interpreter source or test, and its
  ledger Verify (interpreter `typecheck lint test`) exited 0.
- ✅ T022/AC4 — re-checked: `docs/records/mutation/interpreter.md` gains "Node.js config, last checkpoint after T048"
  (from line 141) for run 50437349798 at 7defc44: `- result: success`, shards 1, score 98.65 with `496, 6, 17, 1`,
  and 7 survivor lines (6 survived plus 1 no coverage), each equivalent with its reason and cross-referenced to the
  T022 block (spot-checked: 304:63 at line 53, 215:60 at line 79).
- ✅ T022/IF1 — no change to `run`, `RunOptions` or `RunReport`; T049 changes no source.
- ✅ T022/IF2, T022/IF3 — unchanged since cycle 1.
- ✅ T022/IF4 — the new block gives each survivor a disposition in the contract's forms; the T022 block's 58 are
  unchanged.

Warnings (non-blocking):
- Cycle 2's warnings stand: T048's local StrykerJS runs and no later oracle-reviewer verdict on the fixed
  `packages/interpreter/ATTRIBUTION.md`.

Contract violations (blocking):
- none

## T046 — Make check's nested-loop test cheap and give check's cached targets their z3-solver input: pass

- ✅ T046/AC1, T046/AC2, T046/AC3, T046/AC4 — settled in cycles 1 and 2; T049 touches no check test or
  `packages/check/project.json`.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T047 — Clear the fixable npm audit findings and migrate Nx to latest: pass

- ✅ T047/AC1, T047/AC2, T047/AC3, T047/AC4, T047/AC5 — settled in cycles 1 and 2; T049 changes no `package.json`,
  lockfile or Nx configuration, and its Verify's `npm ci` reports the same 10 findings (6 low, 4 moderate).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## Intent coverage

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: pass
- ✅ Settled in cycles 1 and 2 (T019/AC1, held-out E4, E5, E18, E19, E20); T049 changes no package file.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ Settled in cycles 1 and 2 (T019/AC2, held-out E7, E8); unaffected by T049.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ Settled in cycles 1 and 2 (T020/AC1, held-out E9, E10, E21, judgment N2); T049 changes no check file.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ Settled in cycles 1 and 2 (T020/AC2); T049 removes no test.

### SC8 — At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.: pass
- ✅ Settled in cycles 1 and 2 (T022/AC1, held-out E12, E22, E23); T049 changes no interpreter file.

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: pass
- ✅ The four packages' last checkpoint is T048's landing 7defc44 (`git diff 7defc44 8f8700e --stat -- packages/`
  empty), and each record now has a block for run 50437349798 at that commit reading `- result: success`, with every
  survivor dispositioned (T019/AC5, T020/AC5, T021/AC2, T022/AC4 above). The browser-config clause stays met by run
  47442857239 (calculus record, "Browser Mode config, rerun after T036"). `tooling`'s run belongs to T024 in wave 8,
  outside this wave's owners, as in cycles 1 and 2.

### SC11 — The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.: pass
- ✅ Settled in cycles 1 and 2 (T019/AC4, T020/AC4, T021/AC1, T022/AC3, T006/AC4, N5); T049 changes no package
  README, ATTRIBUTION.md or `docs/` folder of a package.

## Fixed since last cycle

- T019/AC5 — confirmed fixed: calculus block for run 50437349798 committed with 8 dispositions.
- T020/AC5 — confirmed fixed: check block for run 50437349798 reads `- result: success`, 18 dispositions.
- T021/AC2 — confirmed fixed: smt block for run 50437349798, no survivors.
- T022/AC4 — confirmed fixed: interpreter block for run 50437349798 committed with 7 dispositions.
- SC10 — confirmed fixed through the four blocks above.
- No regression found: T049 changes only the four mutation records and its own task file; its ledger Verify of all
  four packages exited 0.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none open; T019/AC5, T020/AC5, T021/AC2, T022/AC4 and SC10, which failed in cycles 1 and 2,
  pass now.
- warnings worth a human eye: T048 ran StrykerJS locally for all four packages, against the Mutation setup
  contract's "never locally"; four oracle-reviewer gates from cycle 1 still end on a fix with no later verdict; the
  new blocks' dispatch lines show per-package `files` slices of one combined dispatch.
