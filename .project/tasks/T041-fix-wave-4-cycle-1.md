---
id: T041
title: Fix wave 4 cycle 1 review findings in T011
wave: 12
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

# T041 — Fix wave 4 cycle 1 review findings in T011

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
- `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module. — found: `wellDefined` gives `implies` the same reading as `cand` (`packages/smt/src/index.ts:104-111`, pinned by `definedness.test.ts:262`), so the consequent's definedness is asserted only where the antecedent holds. The interface's one definition of definedness is `calculus` `definedness` (T010/IF2, T011/IF2), which for `implies` is strict (`packages/calculus/src/index.ts:477-482`): measured, `definedness(implies(y != 0, wp(x := x div y, x = 1)))` is `y != 0`. So the emitted condition is not the obligation's definedness condition: z3 answers unsat for `y != 0 => (y != 0 and (x div y) = 1)` while `evaluate` of the predicate at y = 0 is `undefined`, the disagreement T011's Log records. The Approach line "so the emitter and the evaluator agree" therefore no longer holds for implications. Lars's ruling of 2026-12-05 ("2: OK" on "Align `calculus` `wp` with Gries §9.1 (`cand`), and drop T011's special implication rule after that.") requires the rule removed once `wp` joins with `cand`. The rest of the bullet holds: every program variable and constant is declared as an `Int` or `Bool` symbol (`index.ts:64-68`), constants unconstrained (`definedness.test.ts:279`; z3 model holds `X`, `z3-adapter.test.ts:246-264`). fix: after the `calculus` `cand` fix for `wp` (T010's IF3 finding) lands, delete the `implies` arm from `wellDefined` in `packages/smt/src/index.ts:104-111` so an implication's definedness is both operands' definedness, as in `calculus` `definedness` (or emit `definedness` from `@nuenen/calculus` directly), rewrite `definedness.test.ts:262` to pin the strict reading, and add a solver test in `z3-adapter.test.ts` that the postcondition obligation of `x := x div y` under precondition `y != 0` comes back unsat, so the precondition still guards the division through the `cand` in `wp`.

## Log

- 2026-12-05 — created by dispatch_driver.py fix-tasks from wave 4 cycle 1
