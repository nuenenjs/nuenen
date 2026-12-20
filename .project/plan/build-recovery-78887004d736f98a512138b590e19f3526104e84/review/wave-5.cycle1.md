# Review — wave 5, cycle 1

Wave verdict: blocked
Cycle: 1
Depth: full
Tasks reviewed: 3

Inspection mode: immutable patch. The review sidecar is at review base 9ef0500 and holds no reconstructed product, so
each landing was judged from the immutable objects. Identity: `.project/build/rebase-adoption.json` binds T013's
rebased landing 4420b34 to its original landing afb897c, T014's 76aedd4 to ce734c0 and T015's 3e8b0f8 to 6989c22.
`afb897c^` is 6d82ce8, `ce734c0^` is 6884358 and `6989c22^` is 12f5d6f, each equal to its task file's recorded `base`;
for each pair the `+`/`-` lines of `original^..original` and `rebased^..rebased` are identical outside `.project/` and
`package-lock.json`, and both diffs change the same files with the same line counts. Verify evidence: the
orchestrator's isolated Verify in each task's Log (exit 0) and `.project/build/verify-ledger.jsonl` lines 23 (T013,
commit afb897c), 24 (T014, ce734c0) and 25 (T015, 6989c22), each `exit_code` 0 and `result` pass. No Verify was re-run.
CI, re-checked with `gh run view`: check run 47536272971 at 6884358 (afb897c plus its ledger commit), 47537834019 at
12f5d6f (ce734c0 plus its ledger commit) and 47541544119 at 7107473 (6989c22 plus its ledger commit), each completed,
success, every job success, each running `typecheck`, `lint`, `test` and `test-browser` per project. For the repair
check at the review base: `git diff --stat 82652c8 9ef0500 -- packages` is empty, and check run 50550002029 at 82652c8
completed success with `src/loops.test.ts` (50 tests) passing in node and chromium. No repair-evidence receipt was
supplied, so the landed repairs T044 (0ce619a, original f78c11c) and T045 (2d66d93, original b692463) were not used as
evidence for T014 (reviewer-wave, Re-review after a proven repair).

## T013 — Add the residue and the tagged simplifier to calculus: pass

- ✅ T013/AC1 — `packages/calculus/src/residue.test.ts` (afb897c): `residue(assign(['x'], [x - y]), x > 0 and y > 0)`
  is exactly `x - y > 0`, the guard the invariant does not give; `residue(skip(), ...)` and the residue of the swap
  `x, y := y, x` (the invariant's conjuncts in another order) are `bool(true)`. `residue` (`packages/calculus/src/index.ts`
  at afb897c, the hunk after `wlp`) keeps the conjuncts of `wp(step, invariant)` that are not conjuncts of the
  invariant, so invariant and residue imply every conjunct of the wp. 3 tests passed in node and chromium (run
  47536272971).
- ✅ T013/AC2 — `packages/calculus/src/simplify.test.ts` runs `it.each(lawCases)` once per published law, checking the
  law's `tag` is `general`, its rewrite, `simplify` of the example, and that `evaluate` agrees before and after in a
  true, a false and an undefined state (division by 0); a further test pins `laws` to exactly the tested names and
  tags, so no untested law is published. `Law` carries `tag: LawTag` (`'general' | 'deterministic only' |
  'continuity only'`). E8 is the test `returns an already simplified predicate unchanged`
  (`simplify(simplify(p))` strictly equals `simplify(p)`). 22 tests passed in node and chromium (run 47536272971).
- ✅ T013/AC3 — the describe `on a statement with two true guards` simplifies `wp` and `wlp` of
  `if true -> x := 1 [] true -> x := 2 fi` for six postconditions and compares `evaluate` in three states, and pins
  that the wp of `x = 1 or x = 2` stays true where neither disjunct's wp holds (no distribution over a disjunction).
  The twelve laws rewrite predicates only; none merges or drops a guarded command, and the `cand`/`cor` laws keep a
  decisive right operand (test `keeps a cand whose right operand alone would decide it`).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: afb897c changes `packages/calculus/src/index.ts`, `residue.test.ts`, `simplify.test.ts` and its task file; the
  task file diff touches only `status`, `agent`, `base` and appends Log entries.

## T014 — Report loop obligations, refinement steps and logical constants from check: fail

- ✅ T014/AC1 — `packages/check/src/loops.test.ts` at ce734c0: `are named, the five loop obligations after the
  postcondition` (exact list); `refutes an off-by-one step that adds zero to i` strictly equal to `counterexample
  { i: 0n, n: 1n }`, `after { i: 0n, n: 1n }`, `variantBefore 1n`, `variantAfter 1n`; E9 is the pair `meets the bound
  when the variant is 0` (proved over a domain) and `refutes the bound when the variant is -1 ..., reporting that
  value` (`variant: -1n`); the partly refined program checked step by step (`proved by rule` for the specification
  statement and the code replacing it) and refuted when the specification statement does not give the postcondition;
  the increment specified with `entry` proved by rule and the swap proved over a domain; E21 is `is read for every
  value of the constant`, refuted with `counterexample: { X: 1n }`. 18 tests passed in node and chromium (run
  47537834019).
- ✅ T014/AC2 — titles `required test 6` (two: x := 2 proves and x := 3 refutes the entry obligation), `required test
  10` (two: adding one proved, taking one refuted, so a reversed comparison fails a test), `required test 11` (partial
  correctness gives the three non-variant loop obligations) and `required test 16` (goal refuted at `i = 1, n = 0`
  when the invariant does not carry the precondition's `i = 0`), each matching items 6, 10, 11 and 16 of
  `tracker/first-slice/spec.md` Required tests; all pass (run 47537834019).
- ✅ T014/AC3 — `required test 11` expects exactly `postcondition`, `invariant on entry`, `step keeps the invariant`,
  `invariant and negated guards give the goal` under `correctness: 'partial'`.
- ✅ T014/IF1 — `check` reads `obligations(program, options.correctness)` and each obligation's `loop` index to find
  its repetition through `loopsIn` (`packages/check/src/index.ts` at ce734c0, `check`), in the order calculus numbers
  them; no change to the program value or obligation shapes.
- ✅ T014/IF2 — the statement forms are used as T010 sets them (`repetition`, `guard`, `specificationStatement`,
  `entry` in a postcondition) in `loops.test.ts`; `loopsIn` (`loops.ts`) walks `compose`, `alternative`, `repetition`
  and `local`.
- ❌ `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec. — found: at ce734c0 a refuted `'step lowers the variant'` carries `after`, `variantBefore` and `variantAfter` only when the loop body is a single `assign`. `run` (`packages/check/src/run.ts:3-7` at ce734c0, commented "shortcut: runs only an assignment") returns `undefined` for every other statement kind, so `failedStep` (`packages/check/src/loops.ts:47-70`) returns `undefined` and `withLoopValues` (`packages/check/src/index.ts:135-138`) spreads nothing. A body that does reach a state, such as `compose(i := i + 1, i := i - 2)` or an alternative, is refuted with `counterexample` alone, and `loops.test.ts:165` at ce734c0 pins that shape (no `variantBefore` either) for a specification-statement body. The task's own Approach repeats the contract's requirement.
  fix: already carried by the landed repairs T044 (0ce619a, original f78c11c: `run` covers `skip`, `assertion`, `compose`, `alternative`, `local` and nested `repetition`, returning every after-state) and T045 (2d66d93, original b692463: a nested loop follows every open guard). At review base 9ef0500 the tests `come from running a body that is a sequence of two assignments in order` (`packages/check/src/loops.test.ts:208`) and `come from every guard of a loop nested in the body, when its first guard leads to a state that lowers the variant` (`:391`) strictly expect `after: { i: -1n, n: 1n }`, `variantBefore: 1n`, `variantAfter: 2n`, and passed in node and chromium in check run 50550002029, whose packages equal the review base's (measured). Supply `review_findings.py repair-evidence` receipts for T044 and T045 and re-review against them; no new product fix is needed for the reachable-state case. See the warning below on the no-state shape.

Warnings (non-blocking):
- The repaired product leaves `after` and `variantAfter` out for a body that reaches no state (`abort`, a
  specification statement, a nested loop that never ends or passes the step bound, an undefined guard) and for a body
  whose reachable states all lower the variant (`packages/check/src/loops.test.ts:473-572` at 9ef0500). T044's and
  T045's Logs and Review findings quote Lars's rulings for this ("1-2: OK", and "1: OK" on 2026-12-05), but the review
  base records neither in `.project/SYNTHESIS.md` (its `## Settled` and `## User rulings` hold no such entry) nor as an
  INTENT.md correction, while the interface line as written still requires the three fields on every refuted step.
  The receipt re-review will need that ruling in its home record to accept those cases.
- Finding 13 of the first milestone review (the one-point rule in `packages/check/src/one-point.ts`, added here,
  proving obligations z3 refutes in their own form) bears on N2 through the solver route, which T016 adds in wave 6;
  in this wave's product the rewrite applies only where `definedness` of the point value is `true`, and the rule,
  domain and sampling deciders read the same three-valued `evaluate` (inferred from the diff). T051 (pending) carries
  the fix.

Contract violations (blocking):
- none: ce734c0 changes `packages/check/src/index.ts`, `loops.test.ts`, `loops.ts`, `one-point.ts`, `parts.ts`,
  `run.ts` and its task file, all under `packages/check/src`; the task file diff touches only `status`, `agent`,
  `base` and appends Log entries.

## T015 — Run program values in the interpreter under seeded strategies: pass

- ✅ T015/AC1 — run 47541544119 job `Check interpreter` logs `Running targets typecheck, lint, test, test-browser for
  project interpreter` (lint inferred by `@nx/eslint`), and the orchestrator Verify's `nx show project interpreter
  --json | rg -q '"test-browser"'` exited 0. `packages/interpreter/project.json` at 6989c22 has `"tags":
  ["pkg:interpreter"]`; `packages/interpreter/package.json` has `dependencies` `{ "@nuenen/calculus": "0.0.0" }` alone.
- ✅ T015/AC2 — `packages/interpreter/src/strategies.test.ts`: two true guards run under `uniform`, `many seeds` and
  `adversarial`, each report expected with `bounded: true`; E12 is `gives the same run for the same seed` (final state
  pinned) and the uniform and many-seed runs carry `seed` in every result; the generator is a seeded integer mix
  (`index.ts:333-337`), no `Math.random`. `constants.test.ts`: E22 is `refuses to start, naming the constant, when it
  has neither an equation nor a value from the caller` (and one for a constant named only inside the body); E23 is
  `puts the caller's value in place of the equation, so a contradicting value fails the precondition at the start`
  (`failure: { kind: 'precondition', position: 'precondition' }`), with the caller-only case beside it. 8 and 5 tests
  passed in node and chromium (run 47541544119).
- ✅ T015/AC3 — `packages/interpreter/src/failures.test.ts`: a false assertion (`loopDepth: 0`, `callDepth: 0`,
  position `body`), an invariant that stops holding (`position: 'body.statements[1]'`, `loopDepth: 1`, `callDepth:
  0`), a step that does not lower the variant and a variant negative while a guard holds (`loopDepth: 1`), and an
  abort (`position: 'body'`, `loopDepth: 0`, `callDepth: 0`) each come back with a `failure` giving the three fields;
  the abort's outcome is `aborted`, the contract's own outcome for it, with the same `failure`. 17 tests passed in
  node and chromium (run 47541544119).
- ✅ T015/IF1 — package layout as the recipe gives it: name `@nuenen/interpreter`, version 0.0.0, `"type": "module"`,
  `"license": "MIT"`, `engines.node` `>=26.0.0`, the three keywords, `exports` `.` to `./src/index.ts`; `project.json`
  with one tag and `typecheck`, `test`, `test-browser`; `tsconfig.json`; `vitest.config.ts` naming the node and browser
  projects, each in its own config; README's first line names Edsger W. Dijkstra.
- ✅ T015/IF2 — `index.ts` imports `evaluate` and the types `Expression`, `GuardedCommand`, `Program`, `State` and
  `Statement` from `@nuenen/calculus`; constants are read from the start state by name, as `State` holds them.
- ✅ T015/IF3 — statement forms consumed as T010 sets them: the run covers `skip`, assignment, `compose`,
  `alternative`, `repetition` (invariant and variant checked), `local`, `assertion` and `abort`, and stops at a
  specification statement with kind `specification statement` (`failures.test.ts:230`).
- ✅ T015/IF4 — `run(program, options): RunReport` with `RunOptions`, `RunReport` (`bounded: true` as a literal
  type), `Run`, `Failure` and `ExhaustiveSummary` declared exactly as the contract gives them (`index.ts:10-48` at
  6989c22); `exhaustive` throws `run: the exhaustive strategy is not available yet` before any run, as the Approach
  asks until T017.

Warnings (non-blocking):
- `maxSteps: NaN` removes the step bound while the report still reads `bounded: true` (first milestone review, cited
  by T054). N4 forbids a bounded run reading as exhaustive, which this does not do, so no criterion of this task
  fails; T054 (pending) carries the fix.

Contract violations (blocking):
- none: 6989c22 changes files under `packages/interpreter`, `package-lock.json` (the new workspace link, and npm's
  re-sync of `packages/check`'s existing `fast-check` dependency) and its task file; the task file diff touches only
  `status`, `agent`, `base` and appends Log entries.

## Intent coverage

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share (T015/AC1): `interpreter` lists the four targets with the one tag `pkg:interpreter` (run
  47541544119 and the orchestrator Verify). `calculus` belongs to T002, `check` and the throwaway import to T007, and
  `smt` to T009. E3 and N8 are dismissed.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ This wave's share (T013/AC1, T013/AC2): the residue test and one tagged, tested law per published law (above);
  held-out E8 is `returns an already simplified predicate unchanged`, recorded passing in run 47536272971
  (`simplify.test.ts`, 22 tests, node and chromium) and in the orchestrator Verify. The narrowing and evaluator
  clauses and E7 belong to T008. N10 is dismissed.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ This wave's share (T014/AC1): tests show the five loop obligations named, the off-by-one step refuted with both
  states and both variant values, the bound refuted with `variant: -1n`, the partly refined program, the swap and the
  increment proved, and the unpinned constant refuted with `X` in the counterexample (run 47537834019). Held-out E9
  (`meets the bound when the variant is 0` and `refutes the bound when the variant is -1`) and E21 (`is read for every
  value of the constant`) recorded passing in that run. The general-body gap of the same report is T014's interface
  failure above, not a missing test this criterion names. The seven results and `smt` not loaded belong to T012 and
  T016, the walking skeleton to T007, E10 to T018.
- ✅ N2 (judgment): at ce734c0 `decide` (`packages/check/src/index.ts`) returns `proved by rule` only when
  `provesByRule` holds, `proved over a domain` only from `enumerate` over every value of a declared finite domain, and
  `checked by sampling`, `refused` otherwise; T014 adds no new result kind and no path from a sampled or refused
  result to a proved one. Both proved kinds carry `provedPremises` (premises 1 and 2, typed as a non-empty tuple). The
  one-point rewrite applies only where the point value's `definedness` is `true` (`one-point.ts`), and the test `is
  refused, never proved, when the specification statement gives the frame a value that is not defined everywhere`
  pins the guard.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ This wave's share (T014/AC2): required tests 6, 10, 11 and 16 exist in `packages/check/src/loops.test.ts` and
  pass (run 47537834019; orchestrator Verify). Tests 1 to 5, 7 and 9 belong to T012, 8 and 12 to later tasks. E11 and
  N11 are dismissed.

### SC8 — At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.: pass
- ✅ This wave's share (T015/AC2): the uniform, many-seed and adversarial strategies run a program with two true
  guards and every report reads `bounded: true`; held-out E12, E22 and E23 recorded passing in run 47541544119
  (`strategies.test.ts`, `constants.test.ts`, node and chromium). N4 holds for this product: no report carries an
  `exhaustive` summary, and `exhaustive` throws before running. The exhaustive mode belongs to T017.

## Summary for orchestrator

- blocked findings: one, in `packages/check/src` (T014/IF3, the `check` API line): at ce734c0 a refuted `step lowers
  the variant` gives `after`, `variantBefore` and `variantAfter` only for a single-assignment body. The landed repairs
  T044 (0ce619a) and T045 (2d66d93) carry the fix, and at review base 9ef0500 the reachable-state cases pass
  (measured through check run 50550002029). Supply `review_findings.py repair-evidence` receipts for T044 and T045 and
  re-review against them rather than planning a new fix task. No pending task T050 to T060 or T025 is needed for it.
- repeat offenders: the same T014 interface line failed historically in wave 5 cycles 1 and 2; it is repaired in the
  product.
- warnings worth a human eye: Lars's rulings on the no-state shape of a refuted step (quoted in T044's and T045's
  task files) have no home record at the review base, neither in `.project/SYNTHESIS.md` nor as an INTENT.md
  correction; the receipt re-review needs one to accept those cases. Finding 13 (T051) and `maxSteps: NaN` (T054)
  touch this wave's code and stay with their pending fix tasks.
