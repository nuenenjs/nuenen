# Review — wave 5, cycle 2

Wave verdict: blocked
Cycle: 2
Depth: full
Tasks reviewed: 3

Inspection mode: re-review after a proven repair, in the verify sidecar at the recorded review base 5b12dee61cb206df2837b35605c579dd286b7036. Receipt: `review_findings.py repair-evidence` for wave 5 cycle 1, status `ok`, one group `t014_interface_contract`, repair T044 with base eefe277 and commit f78c11c, no `earlier_repairs` or `later_repairs`. Identity: `git rev-parse f78c11c^` gives eefe277ef73cc733b3ef726623d3a61a4508ca98 (T044 `base`); `git diff --stat ce734c0 eefe277 -- packages` touches only `packages/interpreter` (T015), so the repair base holds T014's landed `packages/check`; f78c11c changes only `packages/check/src/loops.test.ts`, `loops.ts`, `run.ts` (inside T044's `files`) and its task file (only `status`, `agent`, `base` and appended Log entries); 5b12dee touches only `.project/build/verify-ledger.jsonl` and `.project/research/SYNTHESIS.md`, so every product file judged here has its repair-landing blob at the review base. f78c11c, eefe277 and 5b12dee carry the public gmail address as author and committer. Verify evidence: the receipt's `verification` (T044's Verify, exit 0, a full cache replay 3/3) and T044's Log `orchestrator Verify` and regression Verify entries (T007, T012, T040; all exit 0). CI run 47544191566 (head 5b12dee) completed with success on every job; its log shows `src/loops.test.ts (29 tests)` passing in node and in chromium for `check`, and "Successfully ran targets typecheck, lint, test, test-browser for project check". Nothing was re-run. One throwaway `node` probe (Node.js v26.13.1) called `check` from the primary checkout, whose HEAD is 5b12dee with a clean working tree, so its `packages/calculus` and `packages/check` blobs are the review base's (the sidecar has no installed packages). T013's and T015's verdicts are kept from cycle 1: T044 changed no file of theirs.

## T013 — Add the residue and the tagged simplifier to calculus: pass

- ✅ T013/AC1 — kept from cycle 1 (`residue.test.ts`, CI 47536272971); T044 changed no `packages/calculus` file, and CI 47544191566 passed calculus's typecheck, lint, test and test-browser.
- ✅ T013/AC2 — kept from cycle 1 (`simplify.test.ts`, one test per published law, each tagged `general`; held-out E8); unaffected by T044.
- ✅ T013/AC3 — kept from cycle 1 (the published laws are identities checked against `evaluate`; no distribution over disjunction); unaffected by T044.
- T013/IF1 — the task's Interface contract is "None"; nothing to check.

Warnings (non-blocking):
- Carried from cycle 1: the composition spec's "forbidden laws published" is not delivered and no criterion requires it.

Contract violations (blocking):
- none

## T014 — Report loop obligations, refinement steps and logical constants from check: fail

- ✅ T014/AC1 — affected by T044's changes to `failedStep` and `run`, so re-checked: the tests cited in cycle 1 are still present and unchanged by f78c11c, now at `loops.test.ts:445` (five loop obligations named), `:99` (off-by-one step with `after`, `variantBefore 1n`, `variantAfter 1n`), `:114` and `:125` (held-out E9), `:612` and `:656` (partly refined program), `:540` and `:563` (increment and swap with `entry`), `:668` (held-out E21); 29 tests passed in node and chromium in CI 47544191566.
- ✅ T014/AC2 — "required test 6" (`:496`, `:504`), "required test 10" (`:77`, `:88`), "required test 11" (`:458`) and "required test 16" (`:514`) are present and passed in CI 47544191566.
- ✅ T014/AC3 — required test 11 (`:458`) still checks that partial correctness gives the three non-variant loop obligations; T044 did not change obligation selection.
- ✅ T014/IF1 — unaffected: `check` (`packages/check/src/index.ts`) is unchanged by f78c11c and still consumes `program`, `obligations` and the `loop` index unchanged.
- ✅ T014/IF2 — the statement forms are consumed unchanged; `run` (`packages/check/src/run.ts`) now has a branch for every `Statement` kind (`skip`, `assertion`, `compose`, `alternative`, `repetition`, `local`, `assign`, `abort`, `specification`) and builds none.
- ❌ `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec. — found: the cycle 1 failure is fixed for bodies built from `skip`, `assertion`, `compose`, `alternative`, `local` and assignments (`loops.test.ts:204` to `:317`), and the no-state shape follows Lars's ruling ("1-2: OK", recorded in SYNTHESIS `## Settled`: a body that reaches no state leaves out `after` and `variantAfter`, "a body that reaches a state reports all of them"). The same criterion still fails for a different reason: a body holding a nested loop. `repeated` (`packages/check/src/run.ts`, the `for` loop) follows only the first open guard (`const [first] = open`), and `failedStep` (`packages/check/src/loops.ts`) falls back to `{ variantBefore }` when the one state it gets lowers the variant. Measured with the probe: an outer loop `do i < n -> (nested loop) od` with variant `n - i`, checked at `i = 0, n = 1`, whose nested loop has the guards `i = 0 -> i := 1` and `i = 0 -> i := -1` and an invariant (`i = 1 or i = -1`) that does not hold on entry, so the outer `'step lowers the variant'` is refuted. With the `i := 1` guard first, `check` returns `{ kind: 'refuted', counterexample: { n: 1n, i: 0n }, variantBefore: 1n }` with no `after` or `variantAfter`, although the body reaches `i = -1` from that state, where `n - i` is 2. With the two guards swapped, the same program gives `after: { n: 1n, i: -1n }`, `variantAfter: 2n`. The body reaches a state from the counterexample, so neither the contract nor the ruling allows leaving the two fields out, and the report depends on the order the guards are written in.
  fix: in `packages/check/src/run.ts`, make `repeated` return every state the nested loop can end in, following every open guard at each step as `alternative` already does (keep a bound on the total work, for example the existing `stepBound` counted over all branches, and give no state only when that bound is passed), so `failedStep` sees a failing after-state whenever one is reachable. Add a `loops.test.ts` case with the nested loop above (lowering guard first) expecting `after: { i: -1n, n: 1n }`, `variantBefore: 1n`, `variantAfter: 2n`. The remaining case, a nested loop whose refuted step is caused by its invariant not holding while every reachable state lowers the variant, still reaches a state, and the ruling's text says such a body "reports all of them"; the orchestrator should confirm with Lars whether that case reports the first reached state (with a `variantAfter` below `variantBefore`) or joins the no-state shape, and record the answer in SYNTHESIS `## Settled`.

Recorded choices, judged against the contract and the ruling:
- `run` returns every state a statement can end in: required by the ruling's "a body that reaches a state reports all of them", and `failedStep` keeps the first after-state that fails to lower the variant (`loops.test.ts:225` shows the failing branch reported when another true branch lowers the variant).
- An alternative with an undefined guard gives no state: the ruling's "meets an undefined value" case; pinned at `:422`.
- An abort body and a nested loop passing the step bound of 1000 give `counterexample` and `variantBefore` only: the ruling's cases; pinned at `:390` and `:403`, and the specification-statement body at `:184`.
- The nested loop is iterative (a `for` loop); the test at `:346` passed under the earlier recursive version too, so it is a characterization test, as T044's Log says. Not a finding.
- The first-open-guard choice for a nested loop is the finding above.
- N2 still holds: T044 changed no decider, and `failedStep` only adds fields to a result that is already `refuted`.

Warnings (non-blocking):
- The tests at `loops.test.ts:184` and the describe at `:389` are titled `pending ruling: ...`, and the comment above `:389` says the shape is "pending Lars's ruling"; Lars has ruled ("1-2: OK"), so the titles and the comment are out of date.
- T044's orchestrator Verify was a full cache replay (3/3); CI 47544191566 is the independent evidence.

Contract violations (blocking):
- none (f78c11c changed only `packages/check/src` paths and T044's task file)

## T015 — Run program values in the interpreter under seeded strategies: pass

- ✅ T015/AC1 — kept from cycle 1 (`project.json` targets and tag, CI 47541544119); T044 changed no `packages/interpreter` file, and CI 47544191566 ran typecheck, lint, test and test-browser for `interpreter`.
- ✅ T015/AC2 — kept from cycle 1 (`strategies.test.ts`, `constants.test.ts`; held-out E12, E22, E23); unaffected by T044.
- ✅ T015/AC3 — kept from cycle 1 (`failures.test.ts`); unaffected by T044.
- ✅ T015/IF1 — kept from cycle 1 (package layout); unaffected by T044.
- ✅ T015/IF2 — kept from cycle 1 (`evaluate` from `@nuenen/calculus` only); unaffected by T044.
- ✅ T015/IF3 — kept from cycle 1 (every statement form has a runner branch); unaffected by T044.
- ✅ T015/IF4 — kept from cycle 1 (`RunOptions`, `Failure`, `Run`, `ExhaustiveSummary`, `RunReport` match field for field); unaffected by T044.

Warnings (non-blocking):
- Carried from cycle 1: T015/AC3's "a failed run" read as admitting outcome `aborted`; `steps` may pass `maxSteps` by one loop body, to be read against T017.

Contract violations (blocking):
- none

## Intent coverage

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ Kept from cycle 1 (T015/AC1); T044 added no dependency (`run.ts` imports only `@nuenen/calculus`), and CI 47544191566 ran all four targets for `calculus`, `check`, `smt` and `interpreter`.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ Kept from cycle 1 (T013/AC1, T013/AC2, held-out E8); unaffected by T044.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ This wave's share holds as tests show it, re-checked after T044: five loop obligations named (`loops.test.ts:445`), a refuted variant step with both states and both variant values (`:99`, and now also `:204` to `:317` for other body shapes), a refuted bound with the value that went negative (`:125`, held-out E9 with `:114`), a partly refined program (`:612`, `:656`), swap and increment with `entry` proved (`:563`, `:540`), and the constant in the counterexample (`:668`, held-out E21); 29 tests passed in node and chromium in CI 47544191566. Judgment N2 holds (T044 changed no decider). The seven results, `smt` not loaded and E10 belong to T016 and T018. As in cycle 1, the nested-loop shortfall is T014's interface finding; the SC's own clause is shown by the test, and Lars's ruling records that SC6 holds unchanged.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ Required tests 6, 10, 11 and 16 are present in `packages/check/src/loops.test.ts` (`:496`, `:504`, `:77`, `:88`, `:458`, `:514`) and passed in node and chromium in CI 47544191566 (T014/AC2). The others are settled in wave 4 or belong to T016 and T018.

### SC8 — At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.: pass
- ✅ Kept from cycle 1 (T015/AC2, held-out E12, E22, E23, N4); unaffected by T044.

## Fixed since last cycle

- T014/IF3, the `check` API bullet — partly fixed: a refuted `'step lowers the variant'` now carries `after`, `variantBefore` and `variantAfter` for bodies that are a sequence, an alternative, a local block (shadowing included), `skip` or a holding assertion (`loops.test.ts:204` to `:317`), and bodies that reach no state follow Lars's ruling (`:184`, `:390`, `:403`, `:422`); still failing, for a different reason, on a body holding a nested loop with more than one open guard (see T014).
- Regressions: none found; the cycle 1 evidence for T014/AC1 to AC3, IF1 and IF2 holds at the repaired product.

## Summary for orchestrator

- blocked findings: one, scope `packages/check/src` (`run.ts`, `loops.test.ts`): T014 interface contract (`check` API bullet, T014/IF3), a refuted `'step lowers the variant'` without `after` and `variantAfter` when the body holds a nested loop whose first open guard lowers the variant but another open guard reaches a state that does not (measured; the report depends on guard order). Part of the fix needs Lars's answer on a nested loop refuted only by its invariant while every reached state lowers the variant.
- repeat offenders: T014/IF3, failed in cycle 1 and cycle 2, for a different reason this cycle (nested loops, not body kinds).
- warnings worth a human eye: the `pending ruling:` test titles and comment in `loops.test.ts` are out of date after Lars's ruling; the cycle 1 warnings on T013 and T015 still stand; every orchestrator Verify in this wave and in T044 was a full cache replay, with CI as the independent evidence.
