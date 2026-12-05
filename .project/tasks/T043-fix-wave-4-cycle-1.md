---
id: T043
title: Fix wave 4 cycle 1 review findings in T011
wave: 13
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

# T043 — Fix wave 4 cycle 1 review findings in T011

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

1. `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module.

## Verify

```bash
set -e
(
ls packages/smt/src/definedness.test.ts packages/smt/src/z3-adapter.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p smt
)
```

Heavy: no

## Review findings

### t011_interface_contract
Criterion: `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module.
- `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module. — found: `wellDefined` gives `implies` the reading of `cand` (`packages/smt/src/index.ts:74-75` comment, `:104-111`), so the consequent's definedness is asserted only where the antecedent holds; `definedness.test.ts:262-277` pins it, emitting `(=> (> |y| 0) (and (distinct |y| 0) (>= (div |x| |y|) 0)))`. `calculus` `definedness`, the interface's definition of definedness (T011/IF2), conjoins both operands of an implication through its default arm (`packages/calculus/src/index.ts:477-482`), so for an implication the emitted condition is weaker than the obligation's definedness condition. Lars's ruling, verbatim "2: OK" on "Align `calculus` `wp` with Gries §9.1 (`cand`), and drop T011's special implication rule after that.", requires this rule removed once `wp` joins with `cand`; no z3 verdict is claimed here. The rest of the bullet holds: every program variable and constant is declared as an `Int` or `Bool` symbol, constants unconstrained (`definedness.test.ts:279`; z3 model holds `X` in `z3-adapter.test.ts`); `createZ3Adapter`, `Z3Adapter`, `SolverAnswer` and `SolverSeam` are T009's and unchanged by this patch. fix: after T040's `cand` join lands, remove `implies` from the `cand`/`cor` arm of `wellDefined` in `packages/smt/src/index.ts` so an implication's definedness is both operands' definedness, rewrite `definedness.test.ts:262` to pin the strict reading, and add a z3 test that `x := x div y` under precondition `y != 0` with a postcondition true wherever defined (such as `x = x`) comes back unsat, as T041 acceptance 2 and 3 state.

## Log

- 2026-12-05 — created by dispatch_driver.py fix-tasks from wave 4 cycle 1
