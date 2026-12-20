---
id: T065
title: Fix wave 4 cycle 1 review findings in T011
wave: 22
deps: [T011]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/smt/src
  - packages/smt/src/definedness.test.ts
  - packages/smt/src/z3-adapter.test.ts
---

# T065 — Fix wave 4 cycle 1 review findings in T011

## Context

Repair task created from the wave 4 cycle 1 review of T011.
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

1. `packages/smt/src/definedness.test.ts` shows `toSmtLib` emitting each expression form, with the definedness condition of every partial term asserted alongside the negated obligation and each constant declared as an unconstrained symbol.
2. `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module.

## Verify

```bash
set -e
(
ls packages/smt/src/definedness.test.ts packages/smt/src/z3-adapter.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p smt
)
```

Heavy: no

## Review findings

### t011_ac1
Criterion: `packages/smt/src/definedness.test.ts` shows `toSmtLib` emitting each expression form, with the definedness condition of every partial term asserted alongside the negated obligation and each constant declared as an unconstrained symbol.
- `packages/smt/src/definedness.test.ts` shows `toSmtLib` emitting each expression form, with the definedness condition of every partial term asserted alongside the negated obligation and each constant declared as an unconstrained symbol. — found: `wellDefined` gives `implies` the reading of `cand` (`packages/smt/src/index.ts:104-111` at 857665c), and `definedness.test.ts:262` pins it ("asks for the consequent of an implication to be defined only where its antecedent holds"). So the definedness condition of a partial term in an implication's consequent is not asserted: measured with the landing's sources, `toSmtLib` of `y != 0 => (x div y) = 1` asserts `(not (and (=> (distinct y 0) (distinct y 0)) ...))`, a condition that is always true, while calculus `definedness` of the same predicate is `y != 0`. T011's Log records the consequence: z3 can answer unsat where `evaluate` of the predicate is `undefined`. The other forms hold (`div`, `mod`, `quot`, `rem`, exact division, `cand`, `cor`, `forall`, `exists`, `entry` refused, a constant used as a divisor declared unconstrained and asked to be nonzero), passing in run 47501605913. fix: already carried by the landed repair T041 (495e087, original ccd400f), which drops `implies` from the `cand`/`cor` case so it falls to the strict default (`packages/smt/src/index.ts:75-110` at the review base) and replaces the test with "asks for both operands of an implication to be defined, whatever its antecedent" (`definedness.test.ts:262`). Measured at the review base: the same predicate now asserts `(not (and (distinct y 0) (=> (distinct y 0) (= (div x y) 1))))`, and `z3-adapter.test.ts:398` ("answers unsat for a division under a precondition that rules out a zero divisor") keeps the guarded division provable through the `cand` in `wp`. Check run 47534113420 at 8fdbd3e (ccd400f plus `.project/` only) and 50550002029 at 82652c8 are success. Supply a `review_findings.py repair-evidence` receipt for T041; no new product fix is needed. The pending duplicate T043 (wave 13) is not needed.

### t011_interface_contract
Criterion: `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module.
- `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module. — found: the same defect as the finding above: for an implication the emitted condition is not the obligation's definedness condition as the contract's one definition, calculus `definedness` (T011/IF2), states it (`packages/smt/src/index.ts:104-111` at 857665c; measured `y != 0 => y != 0` against `y != 0`). Declarations, unconstrained constants, `createZ3Adapter`, `SolverAnswer` and `SolverSeam` are unchanged from T009 and hold. fix: the same repair, T041 (495e087), measured at the review base above.

## Log

- 2026-12-20 — created by dispatch_driver.py fix-tasks from wave 4 cycle 1
