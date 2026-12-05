# Review — wave 5, cycle 3

Wave verdict: pass
Cycle: 3
Depth: full
Tasks reviewed: 3

Inspection mode: re-review after a proven repair, in the verify sidecar at the recorded review base 61fdf39e010528909f25a0600598adbc8a3c596c. Receipt: `review_findings.py repair-evidence` for wave 5 cycle 2, status `ok`, one group `t014_interface_contract` (task T014), repair T045 with base 25dec3b and commit b692463, `earlier_repairs` T044 (eefe277..f78c11c), no `later_repairs`. Identity: `git rev-parse b692463^` gives 25dec3b2645b30af1077efd96359b3c6bf86b129 (T045 `base`); `git merge-base --is-ancestor f78c11c 25dec3b` holds and `git diff --stat f78c11c 25dec3b -- packages` is empty, so the repair base holds T014's and T044's `packages/check`; b692463 changes only `packages/check/src/run.ts` and `packages/check/src/loops.test.ts` (inside T045's `files`) and its task file (only `status`, `agent`, `base` and appended Log entries); 61fdf39 touches only `.project/build/verify-ledger.jsonl` and `.project/research/SYNTHESIS.md`, so every product file judged here has its repair-landing blob at the review base. b692463 and 61fdf39 carry the public gmail address as author and committer. Verify evidence: the receipt's `verification` (T045's Verify, exit 0, a full cache replay 3/3) and T045's Log `orchestrator Verify` and regression Verify entries (T007, T012, T014, T040; all exit 0, all cache replays). CI run 47546240259 (head 61fdf39) had finished when checked: `completed`, conclusion `success` on every job (formatting, calculus, check, interpreter, smt, tooling); its `check` job log shows `src/loops.test.ts (34 tests)` passing in node and in chromium, and "Successfully ran targets typecheck, lint, test, test-browser for project check". Nothing was re-run and no probe was needed: the reviewer's case from cycle 2 is now a test that passed in CI. T013's and T015's verdicts are kept from cycle 1: neither T044 nor T045 changed a file of theirs.

## T013 — Add the residue and the tagged simplifier to calculus: pass

- ✅ T013/AC1 — kept from cycle 1 (`residue.test.ts`); T045 changed no `packages/calculus` file, and CI 47546240259 passed calculus's typecheck, lint, test and test-browser.
- ✅ T013/AC2 — kept from cycle 1 (`simplify.test.ts`, one test per published law, each tagged `general`; held-out E8); unaffected by T045.
- ✅ T013/AC3 — kept from cycle 1 (the published laws are identities checked against `evaluate`; no distribution over disjunction); unaffected by T045.
- T013/IF1 — the task's Interface contract is "None"; nothing to check.

Warnings (non-blocking):
- Carried from cycle 1: the composition spec's "forbidden laws published" is not delivered and no criterion requires it.

Contract violations (blocking):
- none

## T014 — Report loop obligations, refinement steps and logical constants from check: pass

- ✅ T014/AC1 — affected by T045's change to `run`, so re-checked: the tests cited before are present with unchanged assertions, shifted by one import line and the new tests: `loops.test.ts:574` (five loop obligations named), `:100` (off-by-one step with `after`, `variantBefore 1n`, `variantAfter 1n`), `:115` and `:126` (held-out E9), `:741` and `:785` (partly refined program), `:669` and `:692` (increment and swap with `entry`), `:797` (held-out E21); 34 tests passed in node and chromium in CI 47546240259.
- ✅ T014/AC2 — "required test 6" (`:625`, `:633`), "required test 10" (`:78`, `:89`), "required test 11" (`:587`) and "required test 16" (`:643`) are present and passed in CI 47546240259.
- ✅ T014/AC3 — required test 11 (`:587`) still checks that partial correctness gives the three non-variant loop obligations; T045 did not change obligation selection.
- ✅ T014/IF1 — unaffected: `packages/check/src/index.ts` is unchanged by b692463 and still consumes `program`, `obligations` and the `loop` index unchanged.
- ✅ T014/IF2 — the statement forms are consumed unchanged; `run` (`packages/check/src/run.ts`) keeps a branch for every `Statement` kind and builds none; T045 changed only the repetition case's `repeated` and added `keyOf`.
- ✅ T014/IF3 — the `check` API bullet now holds for a refuted `'step lowers the variant'` whose body holds a nested loop. `repeated` (`run.ts:83`) follows every open guard from each reached state, breadth first over a queue, and returns every state where no guard is open; `failedStep` (`loops.ts:47`, unchanged) then reports the first reached after-state whose variant is not lowered. The cycle 2 case is pinned both ways: lowering guard first (`loops.test.ts:388`) and swapped (`:415`) each give `counterexample { i: 0n, n: 1n }`, `after { i: -1n, n: 1n }`, `variantBefore 1n`, `variantAfter 2n`, so the report no longer depends on guard order. A nested loop with one path that never ends and one that ends still reports the end state's values (`:442`). The two no-after-state shapes follow Lars's rulings as quoted in the brief and recorded in SYNTHESIS `## Settled`: a body that reaches no state ("1-2: OK"; abort `:471`, a nested loop that returns to a visited state `:484`, a nested loop that passes the step bound `:503`, an undefined guard `:527`, a specification statement `:185`), and a body whose reached states all lower the variant while the nested loop's invariant fails on entry ("1: OK"; `:548`), each with `counterexample` and `variantBefore` and without `after` and `variantAfter`. All passed in node and chromium in CI 47546240259.

Recorded choices, judged against the contract and the rulings:
- Breadth-first exploration with each distinct state visited once (`seen`, keyed by `keyOf`, `run.ts:125`): the set of end states reachable from a state does not depend on the path that reached it, so exploring a state once loses no end state, and a path back to a visited state can only repeat what is already queued. This gives exactly the end states the ruling's "a nested loop in the body follows every open guard" asks for. `keyOf` joins sorted `name=value` pairs; bigint and boolean values print differently (`1` against `true`), so two distinct states of one program cannot share a key.
- `stepBound` (1000, `run.ts:76`) now counts states visited across all paths, and the end states found by then are returned. The bound keeps the meaning T044's tests and the ruling's wording need: a nested loop that keeps reaching new states and never ends gives no state when it passes the bound (`:503`), and a loop that returns to a visited state gives no state by the visited check (`:484`, renamed from T044's bound test, assertion unchanged). For a deterministic loop the count of visited states equals the count of steps, so the bound behaves as before there. Returning the end states found before the bound follows "a body that reaches a state reports all of them": those states are reached.
- `failedStep` is unchanged; N2 still holds (T045 changed no decider, and only the values attached to an already `refuted` result move).

Warnings (non-blocking):
- T045's orchestrator Verify and regression Verifies were full cache replays; CI 47546240259 is the independent evidence.
- A state queued but not yet visited when the bound is reached is not checked for being an end state; a loop with more than 1000 distinct reachable states can then leave out an end state it would reach. No criterion or ruling asks for more than the bound gives.

Contract violations (blocking):
- none (b692463 changed only `packages/check/src` paths and T045's task file)

## T015 — Run program values in the interpreter under seeded strategies: pass

- ✅ T015/AC1 — kept from cycle 1 (`project.json` targets and tag); T045 changed no `packages/interpreter` file, and CI 47546240259 ran typecheck, lint, test and test-browser for `interpreter`.
- ✅ T015/AC2 — kept from cycle 1 (`strategies.test.ts`, `constants.test.ts`; held-out E12, E22, E23); unaffected by T045.
- ✅ T015/AC3 — kept from cycle 1 (`failures.test.ts`); unaffected by T045.
- ✅ T015/IF1 — kept from cycle 1 (package layout); unaffected by T045.
- ✅ T015/IF2 — kept from cycle 1 (`evaluate` from `@nuenen/calculus` only); unaffected by T045.
- ✅ T015/IF3 — kept from cycle 1 (every statement form has a runner branch); unaffected by T045.
- ✅ T015/IF4 — kept from cycle 1 (`RunOptions`, `Failure`, `Run`, `ExhaustiveSummary`, `RunReport` match field for field); unaffected by T045.

Warnings (non-blocking):
- Carried from cycle 1: T015/AC3's "a failed run" read as admitting outcome `aborted`; `steps` may pass `maxSteps` by one loop body, to be read against T017.

Contract violations (blocking):
- none

## Intent coverage

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ Kept from cycle 1 (T015/AC1); T045 added no import (`run.ts` still imports only `@nuenen/calculus`), and CI 47546240259 ran all four targets for `calculus`, `check`, `smt` and `interpreter`.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ Kept from cycle 1 (T013/AC1, T013/AC2, held-out E8); unaffected by T045.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ This wave's share holds as tests show it, re-checked after T045: five loop obligations named (`loops.test.ts:574`), a refuted variant step with both states and both variant values (`:100`, and for other body shapes `:205` to `:442`, nested loops with several open guards included), a refuted bound with the value that went negative (`:126`, held-out E9 with `:115`), a partly refined program (`:741`, `:785`), swap and increment with `entry` proved (`:692`, `:669`), and the constant in the counterexample (`:797`, held-out E21); 34 tests passed in node and chromium in CI 47546240259. Judgment N2 holds (T045 changed no decider). The seven results, `smt` not loaded and E10 belong to T016 and T018. The no-after-state shapes are Lars's rulings ("1-2: OK", "1: OK"), which leave SC6 unchanged.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ Required tests 6, 10, 11 and 16 are present in `packages/check/src/loops.test.ts` (`:625`, `:633`, `:78`, `:89`, `:587`, `:643`) and passed in node and chromium in CI 47546240259 (T014/AC2). The others are settled in wave 4 or belong to T016 and T018.

### SC8 — At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.: pass
- ✅ Kept from cycle 1 (T015/AC2, held-out E12, E22, E23, N4); unaffected by T045.

## Fixed since last cycle

- T014/IF3, the `check` API bullet — confirmed fixed: a body holding a nested loop with more than one open guard now reports `after`, `variantBefore` and `variantAfter` from the reached state that fails to lower the variant, whatever the guard order (`loops.test.ts:388`, `:415`, `:442`), and the case left open in cycle 2 (every reached state lowers the variant, refuted by the nested loop's invariant) follows Lars's "1: OK" ruling (`:548`); CI 47546240259 passed.
- The cycle 2 warning on `pending ruling:` titles and comment — resolved: the titles state the behaviour and the comment is gone (`:185`, `:470`).
- Regressions: none found; the earlier evidence for T014/AC1 to AC3, IF1 and IF2 holds at the repaired product, and T044's body-shape tests (`:205` to `:347`) are unchanged and pass.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: T014/IF3 failed in cycles 1 and 2 and passes in cycle 3
- warnings worth a human eye: every orchestrator Verify in this wave, T044 and T045 was a full cache replay, with CI as the independent evidence; the step bound can leave out an end state of a nested loop with more than 1000 distinct reachable states (no criterion asks for more); the cycle 1 warnings on T013 and T015 still stand.
