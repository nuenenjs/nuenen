---
id: T016
title: Decide obligations through z3 with smt loaded only when needed
wave: 6
deps: [T011, T014]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/package.json
  - packages/check/vitest.config.ts
  - packages/check/vitest.browser.config.ts
  - packages/check/src/solver.test.ts
  - package-lock.json
---

# T016 — Decide obligations through z3 with smt loaded only when needed

## Context

`check` loads `@nuenen/smt` only when an obligation needs the solver, so rule and domain proofs cost no Wasm (`tracker/first-slice/spec.md`, Programs as values). The solver's answer is never rounded up: unsat is "proved by the solver" with its premises, sat is refuted with the model as the counterexample, and unknown stays unknown with its budget. With this decider every one of the seven results is reachable, and required test 8 asks that every refusal reason the result type declares has a code path producing it and every produced reason is declared. The charter keeps the z3 adapter out of browsers, so in the Browser Mode project an obligation that needs the solver comes back refused with a declared reason; that reading is Claude's inference from the charter's veto.

## Approach

- `loadSolver` defaults to a dynamic import of `@nuenen/smt`; tests pass their own `loadSolver` to observe whether it was called.
- Add `@nuenen/smt` to `packages/check/package.json` dependencies; `z3-solver` stays an optional peer of `smt`.
- Name `packages/check/src/solver.test.ts` as Node.js-only in `packages/check/vitest.config.ts` and `packages/check/vitest.browser.config.ts` with its reason (it starts z3); a browser-capable test with a `loadSolver` that fails shows the refusal path.
- Title the harvested test "required test 8".
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or skipped. The reviewer checks that no code path turns a sampled, bounded, unknown or refused result into proved, and that every proved result carries its premises.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Program values and obligations (T007 sets them): `program({ variables, precondition, body, postcondition })` returns an immutable `Program`, where `variables` is `Readonly<Record<string, VariableType>>` and `VariableType` is `'integer' | 'boolean'` until T008 adds subrange types. `obligations(program: Program, correctness?: 'total' | 'partial'): readonly Obligation[]` returns the obligations in a fixed order, total correctness by default, where `Obligation` is `{ readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }`. `ObligationName` starts as `'postcondition'`; T008 adds `'subrange narrowing'`, and T010 adds `'invariant on entry'`, `'step keeps the invariant'`, `'invariant and negated guards give the goal'`, `'variant positive while a guard holds'` and `'step lowers the variant'`, the last two left out under `'partial'`.
- `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module.
- `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec.

## Intent coverage

- SC6
- SC7

## Acceptance criteria

1. An obligation the rule and domain deciders cannot settle reaches z3: unsat comes back `proved by the solver` with premises 1 and 2, sat comes back `refuted` with the model as its counterexample, and unknown comes back `unknown` with `budgetMs` and the reason.
2. Rule proofs and domain proofs never call `loadSolver`.
3. (SC6) `packages/check/src/solver.test.ts` and the earlier test files show each of the seven results reachable, one test per kind, and that `smt` is not loaded for rule and domain proofs.
4. (SC7) `packages/check/src/solver.test.ts` holds a test titled "required test 8" showing every declared refusal reason produced by some program and every produced reason declared, and it passes.
5. `packages/check/vitest.config.ts` names `packages/check/src/solver.test.ts` as Node.js-only with its reason.

## Verify

```bash
ls packages/check/src/solver.test.ts && rg -q 'solver\.test\.ts' packages/check/vitest.config.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-11-30 — created by planner
