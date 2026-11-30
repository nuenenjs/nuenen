---
id: T012
title: Decide obligations over declared domains and by sampling
wave: 4
deps: [T008]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/package.json
  - packages/check/src/domain-and-sampling.test.ts
  - package.json
  - package-lock.json
---

# T012 — Decide obligations over declared domains and by sampling

## Context

`check` proves an obligation over a declared finite domain by enumeration, without a solver, and otherwise samples it with fast-check, reporting "checked by sampling" with the sample count and seed, never as proved (`tracker/composition/spec.md`, Results and their premises). Seven required tests harvested from an earlier branch land here, each a defect that branch made (`tracker/first-slice/spec.md`, Required tests): 1 and 2 on substitution under binders, 3 an empty or inverted domain refused, 4 a quantifier whose range is not declared refused, 5 a boolean sampled and enumerated as a boolean, 7 a sample budget of zero refused, and 9 a nonlinear obligation over a finite domain decided by enumeration with only the solver path applying the time budget. Domain checks and sampling generate values for logical constants, so a counterexample includes them.

## Approach

- Add `fast-check` to the root devDependencies at exactly 4.11.0 and to `packages/check/package.json` dependencies with a caret range from 4.11.0.
- Title each harvested test "required test" with its number, so the set can be found by name.
- A boolean variable is enumerated as `false` and `true`; an empty or inverted domain, an undeclared quantifier range and a zero sample budget each come back `refused` with a declared reason.
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or skipped. The reviewer checks that no code path turns a sampled, bounded, unknown or refused result into proved, and that every proved result carries its premises.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Program values and obligations (T007 sets them): `program({ variables, precondition, body, postcondition })` returns an immutable `Program`, where `variables` is `Readonly<Record<string, VariableType>>` and `VariableType` is `'integer' | 'boolean'` until T008 adds subrange types. `obligations(program: Program, correctness?: 'total' | 'partial'): readonly Obligation[]` returns the obligations in a fixed order, total correctness by default, where `Obligation` is `{ readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }`. `ObligationName` starts as `'postcondition'`; T008 adds `'subrange narrowing'`, and T010 adds `'invariant on entry'`, `'step keeps the invariant'`, `'invariant and negated guards give the goal'`, `'variant positive while a guard holds'` and `'step lowers the variant'`, the last two left out under `'partial'`.
- Expression forms (T008 sets them): `forall(dummy: string, range: Expression, term: Expression)` and `exists(dummy, range, term)`, `cand(left, right)` and `cor(left, right)`, the integer operators `div`, `mod`, `quot`, `rem` and `exactDivide(left, right)`, `constant(name: string)` for a logical constant, `entry(name: string)` for a variable's starting value, `subrange(min: bigint, max: bigint)` as a `VariableType`, `definedness(expression: Expression): Expression` for the condition under which an expression is defined, and `evaluate(expression: Expression, state: State): bigint | boolean | undefined`, which returns `undefined` where the expression is not defined. `State` is `Readonly<Record<string, bigint | boolean>>` and holds logical constants by name.
- `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec.

## Intent coverage

- SC7

## Acceptance criteria

1. (SC7) `packages/check/src/domain-and-sampling.test.ts` holds tests titled "required test 1", "required test 2", "required test 3", "required test 4", "required test 5", "required test 7" and "required test 9", each asserting the first-slice spec's case at the `check` seam, and all pass.
2. An obligation over a declared domain comes back `proved over a domain` with premises 1 and 2, or `refuted` with a counterexample in the domain; a sampled one comes back `checked by sampling` with its sample count and seed, or `refuted`.
3. Root package.json pins `fast-check` at exactly 4.11.0, and `packages/check/package.json` depends on it with a caret range.
4. A refuted obligation that names a logical constant, decided over a domain and by sampling, reports a counterexample holding the constant's value.

## Verify

```bash
ls packages/check/src/domain-and-sampling.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-11-30 — created by planner
