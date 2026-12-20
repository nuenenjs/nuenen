# Review — wave 18, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 5

Inspection mode: reconstructed product. The verify sidecar sits at review base c3e4794, which holds the five landings in
order; each landing's parent equals its task file's recorded `base` (be85273^ = 89fd50c, ce6d875^ = ab24b92,
639f44c^ = 7a8438a, 37b5ae5^ = b5ba918, a3c3202^ = b5bbb46), and each landing was read as `git show` of
`commit^..commit`. Verify evidence is the orchestrator's isolated Verify in each task's Log. CI: the Check run at
c3e4794 (run 50624170260) concluded success. Each landing changes only paths inside its task's `files` plus its task
file, and in the task file only `status`, `agent`, `base` and appended Log entries.

## T050 — Close calculus's obligation gaps and evaluator defects from the milestone review: pass

- ✅ T050/AC1 — `packages/calculus/src/obligation-coverage.test.ts` "asks a narrowing after the loop that the loop's invariant does not give": `x: 0..10`, invariant `true`, then `x := 100`, and `falseSomewhere` returns `['subrange narrowing']` at `{ x: 0, n: 0 }`; the fix is `atExit` in `packages/calculus/src/index.ts` (the compose `before` chain passes `place.taken` to `weakest`); orchestrator Verify exit 0.
- ✅ T050/AC2 — same file, "the step obligation of a loop around another loop": an outer loop whose body is only an inner loop gets `step lowers the variant` false at `{ n: 1, m: 0, variant1: 1 }`; `loopObligations` now uses `weakest(body, less(variant, before), 'total', place.taken)`.
- ✅ T050/AC3 — same file: a local block `t: 0..3` starting at 5 and a specification statement leaving `x: 0..10` at 100 each yield `['subrange narrowing']` false in a state (`narrowing` on local starts, `frameNarrowing` on the frame).
- ✅ T050/AC4 — `packages/check/src/obligation-coverage.test.ts` runs the four programs through `check()` over a domain and expects `refuted` among the kinds for each; no program comes back with every obligation proved (N2).
- ✅ T050/AC5 — `evaluate` reads names through `Object.hasOwn` (`index.ts:715`), tested for `toString` and `constructor`; a range above `largestRange = 1_000_000n` (`index.ts:868`) gives `undefined`, tested at three billion and pinned at 1,000,000 (true) and 1,000,001 (undefined); the README states the limit.
- ✅ T050/AC6 — `Correctness`, `BinaryOperator`, `DivisionOperator`, `UnaryOperator` and `Quantifier` are exported and imported in the test; `repetition([])` returns `skip()` (`index.ts:260`) and the empty checks in `obligationsWithin`, `weakest` and check's `loopsIn` are gone; `rg JSON.stringify` over `packages/calculus/src/index.ts` and `packages/check/src` (non-test) finds nothing; `sameExpression` replaces `expressionKey`.
- ✅ T050/AC7 — orchestrator Verify ran `nx run-many -t typecheck lint test -p calculus check`, exit 0; the restated tests (six check `loops.test.ts` step-report tests given an `exitDomain` entry for the fresh `i1`, one renamed for its new counterexample, and `entry.test.ts`'s `repetition([])` case) each carry their reason in the coder's Log entry.
- ✅ T050/AC8 — `docs/records/mutation/calculus.md` ends with `## After the milestone review fixes` and the pending date, run, commit, result, longest job, score, counts and survivors lines.
- ✅ T050/IF1 — `export type Correctness = 'total' | 'partial'` (`index.ts:1382`); `ObligationName` and `Obligation` are unchanged in the diff.
- ✅ T050/IF2 — the appended block carries `- run: pending` and `- result: pending` as the CI record contract asks.
- ✅ T050/IF3 — the block gives the dispatch command, config and Nx configuration, versions and shard count, with score, counts and survivors pending for T025.

Warnings (non-blocking):
- The fresh end names the exit reading introduces (`i1`, `x1`) need domain entries for a `domain` check; without them the obligation is refused (`name without a finite domain`), never proved. Check's `docs/results.md` says so.
- Mutation run 50624361324 (dispatched at c3e4794) was still running for `calculus` when this review was written; T025 owns the block.

Contract violations (blocking):
- none

## T051 — Make check's deciders honour subranges, validated options and the one-point guard: pass

- ✅ T051/AC1 — `packages/check/src/subrange-domains.test.ts` covers the domain route (a counterexample inside `0..1` over a wider domain, and a proof inside it), the solver route through z3 (`describe.skipIf('window' in globalThis)`, so it runs in the Node.js project) and sampling of a subrange `local` declaration; `declared.ts` (`declaredTypes`, `withinSubranges`) and `withinType` in `decide.ts` implement it.
- ✅ T051/AC2 — `packages/check/src/options.test.ts`: budgets 0, 1 and 2147482647 accepted; -1, 1.5, NaN and 2147482648 reject with a `RangeError` before any load (`loads` stays empty); `domain` with `samples`, `seed` without `samples` and `correctness: 'Total'` reject naming the options; the README options table's other rows are pinned (total correctness refutes a non-moving step, `loadSolver` with `workers` stays in the calling thread, a domain under any budget enumerates).
- ✅ T051/AC3 — `packages/check/src/one-point.test.ts`: the probe `x = 1 and 10 div x >= 0` comes back `refused` (`quantifier range not declared`), not proved by the solver; the increment frame is still `proved by rule` with premises 1 and 2. The guard in `one-point.ts` rewrites only when `definedness(term)` is literally true; premise 1's text is unchanged.
- ✅ T051/AC4 — `packages/check/src/solver.test.ts`: an obligation over `a|b` is refused with `obligation not expressible in SMT-LIB` while the narrowing of `x` in the same call is still decided (two results); a loaded solver whose `decide` rejects refuses with `solver failed`; required test 8 produces both new reasons.
- ✅ T051/AC5 — orchestrator Verify `nx run-many -t typecheck lint test -p check`, exit 0; `refusalReasons` holds eight reasons, and `packages/check/README.md:78-80` (beside the new options table) and `packages/check/docs/results.md:63-75` list all eight.
- ✅ T051/IF1 — check's `results.ts` and `transfer.ts` import `Correctness` from `@nuenen/calculus` (landed in T050); its shape is unchanged.
- ✅ T051/IF2 — at the check seam a `toSmtLib` `TypeError` becomes a per-obligation refusal (`solver.ts` try/catch), as AC4's test shows; the `smt` side is T053/IF3.
- ✅ T051/IF3 — `refuseInvalidOptions` in `packages/check/src/options.ts` accepts 0 to 2147482647 whole numbers and throws a `RangeError` naming `budgetMs` otherwise, called first in `check()`, before the solver loads (AC2's test asserts no load).

Warnings (non-blocking):
- The two z3 tests in `subrange-domains.test.ts` skip in the browser project, where z3 is not offered; they run in the Node.js project.
- `docs/results.md` describes `empty or inverted domain` as `min` above `max`; a domain entry cut down to nothing by its subrange now also gives that reason.
- The coder's caveat holds: a frame quantifier whose term holds a partial operator is now refused instead of proved by rule; that is the tightening Lars ruled for finding 13, and refused is not a proof (N2).

Contract violations (blocking):
- none

## T052 — Give check's results and Worker replies one typed shape each: pass

- ✅ T052/AC1 — `packages/check/src/result-shapes.test.ts` expects `domain: { x: { min: -3n, max: 3n } }` on the `proved over a domain` result in the calling thread and with `workers: 2`, and the subrange-cut entry `{ min: 0n, max: 2n }`; `transfer.ts` `resultFrom` reads `domain` with `domainFrom`.
- ✅ T052/AC2 — `WorkerReply` is declared in `packages/check/src/transfer.ts`; `resultsFrom` there parses the reply with the one `field` reader; `workers.ts` lost its own reader and only sorts by position.
- ✅ T052/AC3 — `Refuted` has `variantBefore` and `variantAfter` and no `variant` (`results.ts`); the README bound example shows `variantBefore: 1n` and `docs/results.md:49-52` names `variantBefore`, `after` and `variantAfter`.
- ✅ T052/AC4 — `packages/check/README.md:249-252` now says results equal the sequential run's except with `samples` and no `seed`.
- ✅ T052/AC5 — orchestrator Verify `nx run-many -t typecheck lint test -p check`, exit 0; the reply tests of `workers.test.ts` are unchanged and pass.
- ✅ T052/AC6 — `docs/records/mutation/check.md` ends with `## After the milestone review fixes` and its pending lines.
- ✅ T052/IF1 — the block carries `- run: pending` and `- result: pending`.
- ✅ T052/IF2 — the block names the dispatch, config, Nx configuration, versions (StrykerJS 10.1.1) and 19 shards, with score, counts and survivors pending.

Warnings (non-blocking):
- The pending dispatch line in `docs/records/mutation/check.md` joins the 19 files with commas, but `tools/mutate-shards.ts:30` splits `files` on spaces; run as written it would name one nonexistent file. The orchestrator's actual dispatch (run 50624361324) listed each check file as its own shard, so T025 should record the command as it was run.
- `transfer.ts`'s binary kinds still repeat calculus's operators and obligations are still computed n + 1 times with n Workers; both are cosmetic items the task allowed to stay open.

Contract violations (blocking):
- none

## T053 — Refuse SMT-LIB names that break quoting and bound the z3 adapter's budget: pass

- ✅ T053/AC1 — `packages/smt/src/names.test.ts` covers a variable, a constant and a quantifier dummy holding `|`, a variable holding `\`, `entry` of a `|` name, and the audit's injection probe throwing before any text exists; `symbol` (`packages/smt/src/index.ts:287-295`) is the one place names become symbols (`:64`, `:323`, `:379-380`).
- ✅ T053/AC2 — `packages/smt/src/z3-adapter.test.ts`: `it.each([-1, 1.5, NaN, Infinity, 2147482648])` rejects with a `RangeError` naming `budgetMs`; a 2147482647 decision is answered after a rejection; budget 0 sets no watchdog timer while 2000 sets 3000; `decide` validates before queueing and `largestBudgetMs = 2 ** 31 - 1 - watchdogMarginMs`.
- ✅ T053/AC3 — "keeps the model values of variables named div0 and mod0" sends raw SMT-LIB; `readModel` keeps arity-0 declarations only.
- ✅ T053/AC4 — `sortsOf` works out sorts in one walk before printing; `settle` and the reprint loop are gone; `emit.test.ts` and `definedness.test.ts` are absent from the landing's diff and pass in Verify.
- ✅ T053/AC5 — orchestrator Verify `nx run-many -t typecheck lint test -p smt`, exit 0; the README states the name rule and the `budgetMs` range.
- ✅ T053/AC6 — `docs/records/mutation/smt.md` ends with `## After the milestone review fixes` and its pending lines.
- ✅ T053/IF1 — the block carries `- run: pending` and `- result: pending`.
- ✅ T053/IF2 — the block names dispatch, config, Nx configuration, versions and two shards, the rest pending.
- ✅ T053/IF3 — `toSmtLib` throws a `TypeError` naming the name for `|` or `\` in a variable, constant or dummy, and `entry` of such a name throws its existing `TypeError` naming it; other punctuation is emitted as before (names test).
- ✅ T053/IF4 — budget 0 awaits `solver.check()` with no watchdog; 1 to 2147482647 sets z3's timeout and the watchdog at budget plus 1000 ms; other values reject with a `RangeError` naming `budgetMs` and the adapter answers the next call (AC2's tests).

Warnings (non-blocking):
- The orchestrator Verify output for T053 ends with "Nx detected a flaky task smt:test"; the coder's Log records one hang of about 4 minutes in about 11 runs, inferred to be the known process hang after a watchdog stop. Exit was 0.
- A `Stryker disable ConditionalExpression,LogicalOperator` range covers `join`'s name check in `packages/smt/src/index.ts`, with its reason.

Contract violations (blocking):
- none

## T054 — Keep the interpreter's run limits honest and its failure types exact: pass

- ✅ T054/AC1 — `packages/interpreter/src/limits.test.ts`: an exhaustive search of 262144 runs reports `longestPath` through `runs.reduce` with `Math.max` over two values; a cut choice point yields one `step limit` run (the budget is checked before the pick); `maxSteps` of NaN, -1, 1.5 and Infinity throw a `RangeError` starting `run: maxSteps`.
- ✅ T054/AC2 — `RunReport.bounded` is typed `true` for every strategy; `refuseInvalidNumbers` rejects any `maxSteps` that is not a safe whole number of 0 or more, so no option value removes the bound; `seed` and `seeds` are checked too.
- ✅ T054/AC3 — `FailureKind` is an exported string-literal union (`failures.test.ts` asserts it with `expectTypeOf`); the failing state is the run's one `final` field, the internal `Reached` now uses `final` so `run` no longer renames it; `evaluateEach` returns `{ defined: true, values } | { defined: false, name }`; the README's failure paragraph names `FailureKind` and the `final` state.
- ✅ T054/AC4 — orchestrator Verify `nx run-many -t typecheck lint test -p interpreter`, exit 0; the Check run at c3e4794 succeeded.
- ✅ T054/AC5 — `docs/records/mutation/interpreter.md` ends with `## After the milestone review fixes` and its pending lines.
- ✅ T054/IF1 — the block carries `- run: pending` and `- result: pending`.
- ✅ T054/IF2 — the block names dispatch, config, Nx configuration, versions and one shard, the rest pending.

Warnings (non-blocking):
- Worth a human eye before T025: in mutation run 50624361324 the job "Mutate interpreter packages/interpreter/src/index.ts" (job 156209146089) failed. StrykerJS's initial test run reported `the run limits > reports the longest path of an exhaustive search with more than 131072 runs` as "Test timed out in 5000ms" under perTest coverage instrumentation, then stopped with "There were failed tests in the initial test run." The same test passes in the plain Check run, and the coder measured about 2 s locally. No wave 18 criterion covers the mutation run (T025 fills the block), so this does not block; the fix belongs to T025's fix-task path: give that test an explicit timeout or a smaller search above 131072 runs, then redispatch `mutate.yml` for `interpreter`.
- `callDepth` stays 0, as the README says; the task allowed keeping it.

Contract violations (blocking):
- none

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none (cycle 1)
- warnings worth a human eye: the interpreter shard of mutation run 50624361324 failed its initial test run on T054's 262144-run test timing out at 5000 ms under instrumentation, so T025 cannot fill `docs/records/mutation/interpreter.md` from that run without a fix and a redispatch; the comma-joined dispatch line in `docs/records/mutation/check.md` does not match `tools/mutate-shards.ts`'s space split; T053's Verify flagged `smt:test` as flaky.
