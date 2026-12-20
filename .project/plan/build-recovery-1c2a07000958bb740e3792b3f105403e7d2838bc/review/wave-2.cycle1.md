# Review — wave 2, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 1

Inspection mode: immutable patch. The review sidecar is at review base 82652c8 and holds no reconstructed product, so
the landing was judged from the immutable objects. Identity: `.project/build/rebase-adoption.json` binds T007's
rebased landing 2159822 to its original landing 61d6f5e, whose parent is the task file's recorded `base` 48a17cc; the
patches `61d6f5e^..61d6f5e` and `2159822^..2159822` are identical outside `package-lock.json` and `.project/`
(`diff` of the two patches empty), and `git diff 2159822 61d6f5e -- packages` is empty. Files judged from the sidecar
(`docs/records/ci/walking-skeleton.md`, the CI record filled after landing) were read at the review base, as the brief
directs. Verify evidence: the orchestrator's isolated Verify in the task Log (exit 0, 6 tasks succeeded) and
`.project/build/verify-ledger.jsonl` line 13 (commit 61d6f5e, base 48a17cc). No Verify was re-run.

## T007 — Prove the walking skeleton's single assignment through check: pass

- ✅ T007/AC1 — `packages/check/project.json` at 2159822 has `"tags": ["pkg:check"]` (one tag) and targets
  `typecheck`, `test` and `test-browser`, with `lint` inferred by `@nx/eslint`; the build agent's Log records
  `nx show project check` listing typecheck, lint, test, test-browser (plus the inferred `nx-release-publish`), and
  run 47455846808's `Check check` job log reads "Successfully ran targets typecheck, lint, test, test-browser for
  project check" (re-checked with `gh run view --log`). `packages/check/package.json` `dependencies` is
  `{"@nuenen/calculus": "0.0.0"}` alone, matched by the lockfile's `packages/check` entry.
- ✅ T007/AC2 — `packages/calculus/src/assignment.test.ts` tests `wlp` and `wp` of a single assignment, of the
  concurrent swap `x, y := y, x` (both give the postcondition with both names replaced at once), and of a composition
  of two assignments; the `substitute` tests pin simultaneous replacement (never inside a value it put in) and leave
  free names outside the mapping and the values' free names as written. `substitute` (`packages/calculus/src/index.ts`)
  never renames; with no binding forms in the core yet, no free name can be captured. Passing in `calculus:test`
  (orchestrator Verify; CI run 47455846808, `calculus:test` 36 tests in 4 files).
- ✅ T007/AC3 — `packages/check/src/skeleton.test.ts` builds precondition `x = 0`, body `x := x + 1`, postcondition
  `x = 1` and expects exactly one result `{ kind: 'proved by rule', obligation: 'postcondition', premises: [{ number: 1 }, { number: 2 }] }`
  (`toMatchObject` holds the array lengths); passes in `check:test` (orchestrator Verify, and the CI log line
  "✓ node src/skeleton.test.ts (2 tests)").
- ✅ T007/AC4 — `docs/records/boundary-refusal.md` holds `npm exec -- nx lint calculus --output-style=static` and the
  `@nx/enforce-module-boundaries` error for the probe import of `@nuenen/check` into `calculus`; the error is the
  rule's circular-dependency report, which the record explains (every import of `check` from `calculus` is also a
  cycle). `git ls-tree -r 2159822 packages/calculus/src` lists no `boundary-probe.ts`.
- ✅ T007/AC5 — `docs/records/ci/walking-skeleton.md` at the review base names run 47455846808, commit b419d55,
  result success, with `- skeleton.test.ts: ` quoting `check:test` "✓ node src/skeleton.test.ts (2 tests) 6ms" and
  `check:test-browser` "✓ browser (chromium) src/skeleton.test.ts (2 tests) 4ms", and `- jobs: ` naming the four
  targets for `Check calculus` and `Check check`. Re-checked: `gh run view 47455846808 --repo nuenenjs/nuenen` reports
  completed/success at head b419d55, all five jobs success; both quoted lines and both "Successfully ran targets"
  lines appear in the log. b419d55 is 61d6f5e plus one ledger commit, so the run tested this landing's packages.
- ✅ T007/IF1 — `packages/check` follows the package layout: package.json (`@nuenen/check`, 0.0.0, `"type": "module"`,
  MIT, `engines.node` `>=26.0.0`, the three keywords, `exports` `.` to `./src/index.ts`), project.json with the one
  tag, tsconfig.json over the root options, `vitest.config.ts` holding both projects, one-project node and browser
  configs, README.md whose first line names Edsger W. Dijkstra, sources and tests under `src/`.
- ✅ T007/IF2 — `packages/calculus/src/index.ts` exports `variable`, `integer`, `bool`, the eleven binary builders,
  `negate`, `not`, `implies`, `skip`, `assign(targets, values)` (concurrent, refusing mismatched lengths and a
  repeated target), `compose(...statements)`, `wlp` and `wp` for skip, assignment and composition, and `substitute`
  with the `ReadonlyMap` signature; every value is frozen.
- ✅ T007/IF3 — `program({ variables, precondition, body, postcondition })` returns a frozen `Program`;
  `VariableType` is `'integer' | 'boolean'`; `obligations(program, correctness = 'total')` returns the one
  `postcondition` obligation, `precondition implies wp(body, post)` (wlp under `'partial'`); `Obligation` has `name`,
  `predicate` and optional `loop`; `ObligationName` is `'postcondition'` (`packages/calculus/src/program.test.ts`).
- ✅ T007/IF4 — `packages/check/src/index.ts` declares `check(program, options?): Promise<readonly ObligationResult[]>`
  mapping `obligations` in order; `CheckOptions` has every listed field but `loadSolver`, which the contract assigns
  to T016; the `ObligationResult` union has all seven kinds with the listed fields, every one carrying `obligation`,
  proved kinds carrying a non-empty `readonly [Premise, ...Premise[]]`; `Premise` is `{ number; statement }`;
  `RefusalReason` is `'not reducible by rule'`, which the refused branch produces.
- ✅ T007/IF5 — the CI record was created with `- run: pending` and `- result: pending` (diff of 2159822) and at the
  review base carries `- run:`, `- commit:` (full SHA), `- result: success` and `- longest job:` plus the two lines
  AC5 names.

Warnings (non-blocking):
- Premise 2's `statement` in `packages/check/src/index.ts` carries the first two sentences of the design spec's
  premise 2 (`tracker/composition/spec.md`, Results and their premises) and leaves out the capacity-error and
  termination sentences; the contract names the premises by number, and the test checks numbers only.
- `Refuted`'s loop fields (`after`, `variantBefore`, `variantAfter`, `variant`) are optional until T010 adds the loop
  obligations.

Contract violations (blocking):
- none. The landing changes only paths under its `files` plus its task file, whose diff touches only `status`, `agent`,
  `base` and appended Log entries.

## Intent coverage

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share (PLAN.md Intent coverage: T007/AC1 and T007/AC4): `check` has the four targets and the one tag
  (T007/AC1 above), and lint refused the throwaway `calculus` to `check` import, recorded in
  `docs/records/boundary-refusal.md` with the probe file absent from the tree (T007/AC4 above). `calculus` belongs to
  T002 (wave 1), `smt` to T009 and `interpreter` to T015. Edge E3 and prohibition N8 are dismissed in INTENT.md.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ This wave's share (PLAN.md Intent coverage: T007/AC3): the walking skeleton is proved by rule with premises 1
  and 2, passing in `check:test` (orchestrator Verify) and in `check:test-browser` on the runner (run 47455846808,
  re-checked). The remaining clauses and the held-out edges E9, E10 and E21 belong to T014 and later tasks.
- ✅ N2 (judgment): at 2159822 `check` has exactly two outcomes, `proved by rule` when `provesByRule` returns true and
  `refused` otherwise; no sampled, bounded or unknown result is produced, so none can be turned into proved.
  `provesByRule` (`packages/check/src/rule.ts`) is true only when the reduced predicate is the boolean constant
  `true`. Its reductions are sound: folding integer `+` and `=`, and replacing an implication whose antecedent is
  `x = c` (c a constant) by its consequent with `c` for `x`, which is at least as strong as the implication; any other
  implication stays an `implies` node and is refused (the second skeleton test). Every proved result carries the
  frozen `provedPremises` tuple, numbers 1 and 2.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none
- warnings worth a human eye: premise 2's statement is a shortened form of the design spec's premise 2; the boundary
  record shows the rule's cycle error rather than its tag-constraint message (no forbidden non-cyclic pair existed at
  T007); `Refuted`'s loop fields are optional until T010.
