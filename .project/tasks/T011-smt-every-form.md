---
id: T011
title: Emit every expression form with its definedness conditions
wave: 4
deps: [T008, T009]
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

# T011 — Emit every expression form with its definedness conditions

## Context

Every partial term carries its definedness condition into SMT-LIB, and there is no floating point (`tracker/first-slice/spec.md`, Implementation Decisions). T008 added quantifiers, `cand` and `cor`, the five division operators, logical constants and subrange types to the calculus; this task makes `toSmtLib` emit all of them. SMT-LIB's own integer `div` and `mod` are Euclidean, so truncating `quot` and `rem` and exact division need their own encodings. A logical constant is an unconstrained symbol, so the solver reads an obligation naming one for every value of it.

## Approach

- Keep `packages/smt/src/definedness.test.ts` to emitted text, so it runs in both Vitest projects; add every solver-backed case to `packages/smt/src/z3-adapter.test.ts`, the one Node.js-only solver file.
- Solver-backed tests compare z3's answer with `evaluate` from `@nuenen/calculus` on the four sign cases and at divisor 0, so the emitter and the evaluator agree.
- Every decision sets z3's timeout from its budget.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Program values and obligations (T007 sets them): `program({ variables, precondition, body, postcondition })` returns an immutable `Program`, where `variables` is `Readonly<Record<string, VariableType>>` and `VariableType` is `'integer' | 'boolean'` until T008 adds subrange types. `obligations(program: Program, correctness?: 'total' | 'partial'): readonly Obligation[]` returns the obligations in a fixed order, total correctness by default, where `Obligation` is `{ readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }`. `ObligationName` starts as `'postcondition'`; T008 adds `'subrange narrowing'`, and T010 adds `'invariant on entry'`, `'step keeps the invariant'`, `'invariant and negated guards give the goal'`, `'variant positive while a guard holds'` and `'step lowers the variant'`, the last two left out under `'partial'`.
- Expression forms (T008 sets them): `forall(dummy: string, range: Expression, term: Expression)` and `exists(dummy, range, term)`, `cand(left, right)` and `cor(left, right)`, the integer operators `div`, `mod`, `quot`, `rem` and `exactDivide(left, right)`, `constant(name: string)` for a logical constant, `entry(name: string)` for a variable's starting value, `subrange(min: bigint, max: bigint)` as a `VariableType`, `definedness(expression: Expression): Expression` for the condition under which an expression is defined, and `evaluate(expression: Expression, state: State): bigint | boolean | undefined`, which returns `undefined` where the expression is not defined. `State` is `Readonly<Record<string, bigint | boolean>>` and holds logical constants by name.
- `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module.

## Intent coverage

- None

## Acceptance criteria

1. `packages/smt/src/definedness.test.ts` shows `toSmtLib` emitting each expression form, with the definedness condition of every partial term asserted alongside the negated obligation and each constant declared as an unconstrained symbol.
2. `packages/smt/src/z3-adapter.test.ts` shows z3's decisions agreeing with `evaluate` on `div`, `mod`, `quot`, `rem` and exact division for the four sign cases, and an obligation whose divisor may be 0 coming back sat with a model where the divisor is 0.
3. A quantified obligation over a bounded range and one naming a logical constant are each decided, the second with the constant's value in the model.

## Verify

```bash
ls packages/smt/src/definedness.test.ts packages/smt/src/z3-adapter.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p smt
```

Heavy: no

## Log

- 2026-11-30 — created by planner
