# Review — wave 6, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 3

Inspection mode: immutable patch. The review sidecar is at review base a598255 and holds no reconstructed product, so
each landing was judged from the immutable objects. Identity: `.project/build/rebase-adoption.json` binds T016's
rebased landing 1c806c2 to its original landing 765c6b7, T017's 479afa5 to 2414870 and T018's 17e1376 to 94acd2c.
`765c6b7^` is 10ad9c5, `2414870^` is 61de309 and `94acd2c^` is 41c769c, each equal to its task file's recorded `base`;
`git patch-id --stable` gives the same id for each original and its rebased landing (68fbabf, 1a30c1c, c13b4c0). No
file was judged from the combined checkout as task evidence; the review base was read only to measure later repairs.
Verify evidence: the orchestrator's isolated Verify in each task's Log (exit 0) and `.project/build/verify-ledger.jsonl`
lines 28 (765c6b7), 29 (2414870) and 30 (94acd2c), each `exit_code` 0 and `result` pass. Each of those Verify runs was a
full Nx cache replay (3/3 hit), so the CI runs below are the independent test evidence. No Verify was re-run. CI,
re-checked with `gh run view`: check run 47548381827 at 61de309 (765c6b7 plus its ledger commit) and 47549883009 at
41c769c (2414870 plus its ledger commit), each completed, success, every job success; check run 47551605617 at ff322bc
(94acd2c plus its ledger commit) completed failure, with only `check:test` failing, on one test of
`src/loops.test.ts` that is not a wave 6 test (see T018's warnings).

## T016 — Decide obligations through z3 with smt loaded only when needed: pass

- ✅ T016/AC1 — `decide` (`packages/check/src/index.ts` at 765c6b7) sends whatever the rule, the undeclared-range check,
  a given `domain` and given `samples` leave to `solver.decide`; `resultOfAnswer` maps `unsat` to `proved by the
  solver` with `provedPremises`, `sat` to `refuted` with `counterexample: answer.model` (then `withLoopValues` for loop
  obligations), `unknown` to `unknown` with `budgetMs` and `answer.reason`. `solver.test.ts` pins each with a stand-in
  seam (`proves an obligation whose negation the solver finds unsatisfiable, with premises 1 and 2`, `refutes ... with
  the model as the counterexample`, `keeps an obligation the solver gives up on unknown, with the time budget and the
  solver's reason`, budget 250) and with real z3 through the default `loadSolver` (`deciding through z3`, 2 tests);
  `solver.test.ts` (12 tests) passed in node in run 47548381827. Reading taken: a caller-given `domain` or `samples`
  picks that decider, so its refusals do not fall through to z3 (T016 Log); the default path reaches z3.
- ✅ T016/AC2 — `solverSession` (`packages/check/src/solver.ts`) calls `loadSolver` only inside `decide`, which runs only
  after the rule and domain branches return; tests `never happens for an obligation proved by rule` and `never happens
  for an obligation proved over a domain` assert `loads.length` 0 (run 47548381827).
- ✅ T016/AC3 — one test per kind: `proved by rule` (`skeleton.test.ts`, `loading the solver` in `solver.test.ts`),
  `proved by the solver`, `refuted`, `unknown` and `refused` (`solver not available`) in `solver.test.ts`, `proved over
  a domain` and `checked by sampling` in `domain-and-sampling.test.ts` (`reports an obligation that holds in every
  sample as checked by sampling ...`); `smt` not loaded for rule and domain proofs as in AC2. All passed in run
  47548381827.
- ✅ T016/AC4 — `solver.test.ts` holds `required test 8: every declared refusal reason is produced by some program, and
  every produced reason is declared`; its programs are typed `Record<RefusalReason, ...>`, so a declared reason without
  a program or an undeclared key fails `typecheck`, and the test asserts each program yields exactly its own reason
  (six reasons). Passed in run 47548381827 and in the build Verify (66 tests).
- ✅ T016/AC5 — `packages/check/vitest.config.ts` names `src/solver.test.ts` as Node.js only with its reason (it starts
  z3, the adapter is not offered in a browser), and `vitest.browser.config.ts` excludes it with the same reason.
- ✅ T016/IF1 — `check` consumes `program` and `obligations` unchanged; results come back in `obligations` order through
  `Promise.all` over its list.
- ✅ T016/IF2 — `solver.ts` uses the seam as declared: `SolverSeam`, `toSmtLib(obligation)`, `createZ3Adapter()` on the
  first decision, `decide(smtLib, budgetMs)` and `dispose()` once per check (test `disposes the solver once the check is
  done with it`; `happens once for a check whose obligations all need the solver`: 1 load, 1 disposal).
- ✅ T016/IF3 — `CheckOptions` gains `loadSolver?: LoadSolver` with `LoadSolver = () => Promise<SolverSeam>`; the result
  union keeps its shapes; proved kinds carry the non-empty premises tuple 1 and 2; `RefusalReason` drops `not reducible
  by rule` (no path produced it any longer) and adds `solver not available`, and required test 8 shows every member
  produced.
- ✅ N2 (judgment, for this task's code) — the only new proved result is `unsat` to `proved by the solver`; a rejected
  load or a rejected `decide` gives `undefined`, which maps to `refused`, never proved.

Warnings (non-blocking):
- The orchestrator Verify was a full cache replay, and `check`'s cached targets had no `z3-solver` input until T046
  (landing 1f2ae57, original c477c00); at review base a598255 `packages/check/project.json` lists `z3-solver` in the
  test targets' `externalDependencies`. Findings 8 and 34 of the milestone review (budget values that break the solver,
  every solver failure reading `solver not available`) touch this code and are carried by pending T051 and T053.

Contract violations (blocking):
- none: the landing changes `package-lock.json`, `packages/check/package.json`, files under `packages/check/src`, both
  Vitest configs and its task file (orchestrator fields and appended Log only), all within `files`.

## T017 — Explore small state spaces exhaustively in the interpreter: pass

- ✅ T017/AC1 — `exhaustive.test.ts` (at 2414870) runs `backAndForth`, a loop with a cycle and an abort, and reads back
  `cycles: [[{ x: 0n }, { x: 1n }]]`, `aborts: [[{ x: 0n }, { x: 1n }, { x: 2n }]]` and `longestPath: 3`; `reports a
  broken invariant in a reached state as a failed run with its position` (`failure: { kind: 'invariant', position:
  'body', loopDepth: 1 }`) and `reports a step that fails to lower the variant as a failed run with its position`
  (`kind: 'variant'`); `reads as bounded for %s` over three programs and the first test assert `bounded: true`, and
  `run` sets `bounded: true` on the exhaustive report (`packages/interpreter/src/index.ts`). 15 tests passed in node and
  chromium in run 47549883009.
- ✅ T017/AC2 — `gives the final state the uniform strategy gives when one guard holds in each state`: exhaustive and
  uniform both end at `{ n: 0n, total: 10n }` (same run).
- ✅ T017/IF1 — the exhaustive search runs every statement form through the existing `execute`; no statement form is
  changed.
- ✅ T017/IF2 — `ExhaustiveSummary` is `{ reachedStates: number; cycles; aborts; longestPath: number }` with the
  declared readonly types; the report fills it for `exhaustive` only, with `seeds: []` and runs without `seed`.

Warnings (non-blocking):
- Finding 38 of the milestone review (`Math.max(...runs)` throws past 131072 runs, the `longestPath` line this task
  adds) and `maxSteps: NaN` removing the step bound under `bounded: true` are carried by pending T054. Neither breaks
  a T017 criterion as written.
- A cycle is reported only when the step that returns to a loop-top state is the one that fails to lower the variant
  (T017 Log's reading); a cycle closed after an earlier failing step ends the path first. The criterion's cycle test
  holds.

Contract violations (blocking):
- none: the landing changes `packages/interpreter/src/index.ts`, `exhaustive.test.ts`, `strategies.test.ts` (the
  obsolete "not available yet" test removed) and its task file (orchestrator fields and appended Log only).

## T018 — Check over Workers with exactly the sequential results: pass

- ✅ T018/AC1 — `workers.test.ts` (at 94acd2c): `gives the same results in the same order on every run of the same
  program and options, sequential or over Workers` (four runs, two sequential and two with `workers: 2`, strictly
  equal), `gives with two Workers exactly the sequential results, in the order of the obligations` and the every-form
  program test, each `toStrictEqual(sequential)`; `workers.ts` puts each answer back at its obligation position. Held-out
  E10 is these tests: passed in node and chromium in run 47551605617, and `workers-solver.test.ts` (z3 in a Worker)
  passed in node.
- ✅ T018/AC2 — `required test 12: zero Workers decide in the calling thread, and the result list is never empty, so it
  never reads as all proved` (`workers.test.ts:155`) passed in node and chromium in run 47551605617. A program with no
  obligation cannot be built: `obligations` (`packages/calculus/src/index.ts:1002-1011` at 94acd2c) always puts the
  postcondition obligation first. Lars's ruling in `.project/research/SYNTHESIS.md`, `## Settled` (2026-12-05, "1-2:
  OK"): the criterion is met by `check` never returning an empty result list and never reporting a refused result as
  proved. The test shows both, and `decideInWorkers` rejects a reply of the wrong length rather than returning fewer
  results.
- ✅ T018/AC3 — `check` reads `const { workers = 0 } = options` (`packages/check/src/index.ts`); a negative or
  non-integer count throws a `RangeError` naming it (tested).
- ✅ T018/IF1 — `workers` is honoured: 0 (and any check with a caller `loadSolver`, which cannot cross to a Worker)
  decides in the calling thread; otherwise positions go round robin to `min(workers, obligations)` Workers. The result
  types move to `results.ts` and are re-exported unchanged. N2 (judgment): `resultFrom` (`transfer.ts`) gives a proved
  kind only when the Worker sent a proved kind, and attaches the calling thread's `provedPremises`; no other kind maps
  to proved. The Worker kind is chosen behind one seam, `worker-channel.ts`, and the Node.js-only
  `workers-solver.test.ts` is named with its reason in both Vitest configs.

Warnings (non-blocking):
- Check run 47551605617 at T018's state (and the later runs 47552653573 and 47557859588) failed `check:test` on
  `loops.test.ts` "come from running loops nested two levels deep in the body, each running hundreds of steps" (6962 ms
  against Vitest's 5000 ms default); every wave 6 test passed in the same run. T046 (landing 1f2ae57) repaired it, and
  at the review base check run 50550002029 at 82652c8 completed success with every job success (`git diff --stat
  82652c8 a598255 -- packages` is empty), `workers.test.ts` (15 tests) passing in node and chromium and `solver.test.ts`
  and `workers-solver.test.ts` in node.
- Required test 12 on its own would not catch zero Workers being sent to Workers, because its caller `loadSolver` keeps
  any check in the calling thread; the other `workers.test.ts` tests would (their sequential runs use the default 0).
- Finding 35 and the cosmetic finding 47 of the milestone review (untyped Worker reply; README saying Worker results
  equal the sequential results, not so for `samples` without `seed`) are carried by pending T052.

Contract violations (blocking):
- none: the landing changes files under `packages/check/src`, both Vitest configs and its task file (orchestrator fields
  and appended Log only).

## Intent coverage

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ This wave's share (T016/AC3, T018/AC1): each of the seven results reachable, one test per kind, and `smt` not
  loaded for rule and domain proofs (run 47548381827); held-out E10 is `gives the same results in the same order on
  every run ...` and `gives with two Workers exactly the sequential results ...`, passed in node and chromium in run
  47551605617. Held-out E9 (`meets the bound when the variant is 0 ...`, `refutes the bound when the variant is -1 ...`)
  and E21 (`is read for every value of the constant ...`) passed in node in that run, where the chromium
  `loops.test.ts` (34 tests) also passed; they belong to T014. The walking skeleton belongs to T007, the loop, refinement and constant clauses to
  T014.
- ✅ N2 (judgment): at 765c6b7 and 94acd2c no path turns a sampled, bounded, unknown or refused result into proved.
  `proved by the solver` comes only from `unsat`; a failed load or decision is `refused`; `resultFrom` keeps a Worker's
  kind and attaches premises 1 and 2 to proved kinds only; every proved kind carries the non-empty premises tuple.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ This wave's share (T016/AC4, T018/AC2): required test 8 in `solver.test.ts` and required test 12 in
  `workers.test.ts` exist and pass (runs 47548381827 and 47551605617; both still present at review base a598255 and
  passing in run 50550002029). The other required tests belong to T012 and T014. E11 and N11 are dismissed.

### SC8 — At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.: pass
- ✅ This wave's share (T017/AC1): the exhaustive mode reports the cycle, the abort and the longest path, and every
  exhaustive report reads `bounded: true` (run 47549883009, node and chromium). Held-out E12 (`gives the same run for
  the same seed`, `strategies.test.ts`), E22 and E23 (`refuses to start, naming the constant, when it has neither an
  equation nor a value from the caller`, `puts the caller's value in place of the equation, so a contradicting value
  fails the precondition at the start`, `constants.test.ts`) passed in node and chromium in the same run; they belong to
  T015. N4 holds: the exhaustive summary appears only on the `exhaustive` strategy's report, and every report reads
  `bounded: true`; the unbounded `maxSteps: NaN` case is carried by pending T054.

## Summary for orchestrator

- blocked findings: none.
- repeat offenders: none in this cycle.
- warnings worth a human eye: every orchestrator Verify in this wave was a full cache replay, with CI as the
  independent evidence; the check runs after T018 were red on a non-wave-6 test that T046 repaired (green at 82652c8,
  run 50550002029); milestone-review findings touching this wave's code stay with pending T051, T052, T053 and T054.
