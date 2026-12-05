# Review — wave 2, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 1

Inspection mode: immutable patch. The brief supplies one sidecar at the review base 0e1cdebf2e06266d54517c08edf6dcdbe7ee1319, of which the landing commit 61d6f5ef5c54a79dfc01250aabc3784ab06fc0d3 is an ancestor. Identity: `git rev-parse 61d6f5e^` is 48a17cc2358b6677b235cf9bad2b854c3fb16fe1, the task file's recorded `base`. `git diff --stat 61d6f5e 0e1cdeb` touches only `.project/build/verify-ledger.jsonl` (b419d55) and `docs/records/ci/walking-skeleton.md` (0e1cdeb, the orchestrator's `build:` fill of the pending run lines), so every other file judged here has the landing commit's blob at the review base. The landing changes 18 paths, all under the task's `files` or its own task file; in the task file only `status`, `agent` and `base` change, plus appended Log entries. All three commits in `48a17cc..0e1cdeb` carry the public gmail address as author and committer.

## T007 — Prove the walking skeleton's single assignment through check: pass

- ✅ T007/AC1 — `packages/check/project.json` holds `"tags": ["pkg:check"]` and the targets `typecheck`, `test`, `test-browser`; `lint` is inferred, and CI run 47455846808's `Check check` job logs "Successfully ran targets typecheck, lint, test, test-browser for project check"; `packages/check/package.json` `dependencies` is `{ "@nuenen/calculus": "0.0.0" }` alone. build_T007's Log records `nx show project check` listing the four targets.
- ✅ T007/AC2 — `packages/calculus/src/assignment.test.ts` covers single-assignment `wlp` and `wp`, the swap `assign(['x', 'y'], [variable('y'), variable('x')])` under both, `compose` under both, simultaneous substitution (x and y exchanged without re-substituting), and a test that free names outside the mapping and the values' free names stay as written. `substitute` in `packages/calculus/src/index.ts` maps variables and recurses structurally with no binder, so nothing is renamed and no free name can be captured. Orchestrator Verify (sidecar task-t007-verify, exit 0) ran `calculus:test`.
- ✅ T007/AC3 — `packages/check/src/skeleton.test.ts` builds precondition `x = 0`, body `assign(['x'], [add(variable('x'), integer(1n))])`, postcondition `x = 1`, and asserts with `toMatchObject` on an array (exact length) one result `{ kind: 'proved by rule', obligation: 'postcondition', premises: [{ number: 1 }, { number: 2 }] }`. Orchestrator Verify exit 0 with `check:test` among the 6 succeeded tasks; the CI log shows "✓ node src/skeleton.test.ts (2 tests)".
- ✅ T007/AC4 — `docs/records/boundary-refusal.md` holds `npm exec -- nx lint calculus --output-style=static` and the `@nx/enforce-module-boundaries` error for `packages/calculus/src/boundary-probe.ts` importing `@nuenen/check`; `ls packages/calculus/src` at the review base lists no probe file.
- ✅ T007/AC5 — `docs/records/ci/walking-skeleton.md` at the review base: `- run:` 47455846808, `- commit:` b419d55 (whose product equals the landing; `git diff --stat 61d6f5e b419d55` is the ledger line only), `- result: success`, `- skeleton.test.ts:` quoting both the node and the `browser (chromium)` lines, and `- jobs:` naming typecheck, lint, test, test-browser for `calculus` and `check`. Checked against `gh run view 47455846808 --log`: head SHA b419d55, conclusion success, and both quoted skeleton lines and both "Successfully ran targets" lines are in the log.
- ✅ T007/IF1 — `packages/check/` has package.json (`@nuenen/check`, 0.0.0, `"type": "module"`, MIT, `engines.node` `>=26.0.0`, the three keywords, `exports` `.` to `./src/index.ts`), project.json (one tag, three targets, `lint` inferred), tsconfig.json, `vitest.config.ts` listing the node and browser projects, the two one-project configs, README.md whose first line names Edsger W. Dijkstra, and `src/` with `index.ts` as the only entry point.
- ✅ T007/IF2 — `packages/calculus/src/index.ts` exports `variable`, `integer`, `bool`, the eleven binary and two unary builders, `skip`, `assign(targets, values)`, `compose(...statements)`, `wlp`, `wp` and `substitute(expression, mapping: ReadonlyMap)`; every node is `Object.freeze`d.
- ✅ T007/IF3 — `program(parts: Program)` freezes the value and its `variables`; `VariableType` is `'integer' | 'boolean'`; `ObligationName` is `'postcondition'`; `Obligation` has `name`, `predicate`, optional `loop`; `obligations(program, correctness = 'total')` uses `wp` for total and `wlp` for partial (`program.test.ts` pins the one obligation).
- ✅ T007/IF4 — `check(program, options = {})` returns `Promise<readonly ObligationResult[]>`, one per obligation in `obligations` order; `CheckOptions` has every field but `loadSolver`, which the contract assigns to T016; the union has all seven kinds, proved kinds typed `readonly [Premise, ...Premise[]]` (never empty), `refused` with `RefusalReason = 'not reducible by rule'`, which the refusal branch produces (second skeleton test); `Premise` is `{ number, statement }`; every result carries `obligation`.
- ✅ T007/IF5 — the record landed with `- run: pending` and `- result: pending` (`git show 61d6f5e:docs/records/ci/walking-skeleton.md` lines 19 and 20) and the fill in 0e1cdeb replaced them with run, commit, result and longest-job lines plus the two lines AC5 names, quoted from the run's log.

Warnings (non-blocking):
- Premise 2's `statement` in `packages/check/src/index.ts` keeps the first two sentences of the design spec's premise 2 and drops the rest (capacity errors, termination); the contract asks only that proved results carry premises 1 and 2.
- The recorded refusal is the rule's circular-dependency error, not its tag-constraint message, because `calculus` importing `check` is also a cycle; the import is still one the dependency table forbids (`eslint.config.ts`: `pkg:calculus` may depend on no tag).
- `Refuted`'s `after`, `variantBefore`, `variantAfter` and `variant` are optional for every obligation rather than required on the two loop obligations; no loop obligation exists until T010, which can narrow it.

Contract violations (blocking):
- none

## Intent coverage

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share: `check` has the four targets (T007/AC1, CI log for project check) and lint refused the throwaway `calculus` to `check` import, recorded in `docs/records/boundary-refusal.md` with the probe file gone (T007/AC4). `calculus` was settled in wave 1; `smt` and `interpreter` belong to T009 and T015. E3 and N8 dismissed.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ This wave's share, the walking skeleton proved by rule with premises 1 and 2: T007/AC3, passing in `check:test` (orchestrator Verify) and in `check:test-browser` on the runner (run 47455846808). The remaining clauses, and held-out edges E9, E10 and E21, belong to T014, T016, T018, T020 and T025.
- ✅ N2 (judgment): `check` in `packages/check/src/index.ts` has exactly two outcomes, `proved by rule` when `provesByRule` returns true and `refused` otherwise; no sampled, bounded or unknown result is produced yet, so none can become proved. `provesByRule` (`packages/check/src/rule.ts`) is true only when the reduced predicate is the boolean constant true, and its reductions are sound: integer folding of `+` and `=`, and substituting `c` for `x` in the consequent under an antecedent `x = c`; any other shape stays non-constant and is refused (second skeleton test). Every proved result carries the frozen `provedPremises` tuple, numbers 1 and 2.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none
- warnings worth a human eye: premise 2's statement is a shortened form of the design spec's premise 2; the boundary record shows the cycle error rather than the tag-constraint message; `Refuted`'s loop fields are optional until T010.
