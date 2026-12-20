---
id: T043
title: Fix wave 4 cycle 1 review findings in T011
wave: 13
deps: [T011]
status: done
agent: build_T043
base: d3fe66cbe2dbd0c8dc38b8769ed288ba7d63245c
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
- 2026-12-20 — build_T043 (confirmation-only, Lars 2026-12-05 "1-2: OK"): measured t011_interface_contract at HEAD
  d3fe66c. Defect gone: in `packages/smt/src/index.ts` `wellDefined`, the `cand`/`cor` arm no longer lists
  `implies`; an implication falls to the `default` arm, which conjoins both operands' definedness. Pinned by
  `packages/smt/src/definedness.test.ts` "asks for a division in the consequent of an implication to have a nonzero
  divisor even where the antecedent rules zero out" (emits `(distinct |y| 0)` unconditionally, the strict reading)
  and "asks for both operands of an implication to be defined, whatever its antecedent" (the rewritten former pin);
  the z3 case the finding asks for is pinned by `packages/smt/src/z3-adapter.test.ts` "answers unsat for a division
  under a precondition that rules out a zero divisor" (`x := x div y` under `y != 0`, postcondition `x = x`, unsat).
  Agrees with fix task T065 and the passing wave 4 cycle 2 review. No product or test code changed.
- 2026-12-20 — Verify (without `npm ci`): both files present; `nx run-many -t typecheck lint test -p smt` 3/3
  succeeded (cache replay, no inputs changed). pass
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t043-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      41ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
- 2026-12-20 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t043-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      56ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run npx
  npm notice run nx show project smt --json
  ```
- 2026-12-20 — orchestrator regression Verify of T021 (sidecar gsd-path-verify/task-t043-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      43ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t043-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      38ms
    Cache:             9/9 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
- 2026-12-20 — orchestrator regression Verify of T041 (sidecar gsd-path-verify/task-t043-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      42ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
