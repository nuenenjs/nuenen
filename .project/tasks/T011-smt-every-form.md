---
id: T011
title: Emit every expression form with its definedness conditions
wave: 4
deps: [T008, T009]
status: done
agent: build_T011
base: 1e1a739a21269ec577d6e40413b33eb2fd043e8b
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
- 2026-12-05T08:51Z — build_T011 implementation notes:
  - `toSmtLib` now emits every expression form: `div`, `mod` and exact division as SMT-LIB `div` and `mod`
    (Euclidean in both), `quot` and `rem` as `div` and `mod` of the dividend's magnitude carrying the dividend's sign
    (an `ite` on the dividend), `cand` and `cor` as `and` and `or`, `forall` and `exists` as SMT-LIB quantifiers whose
    dummy is bound as an `Int` and never declared. `entry(x)` throws a `TypeError`, since obligations never hold one.
  - Definedness: the emitted assertion is `(not (and D P))`, where `D` is the condition under which every partial term
    of `P` is defined, so a state where a term is undefined is a counterexample (`D` is left out when it is `true`).
    `D` follows the calculus's `definedness` (nonzero divisor; for exact division also `mod` equal to 0; quantifier
    range and term over every value of the dummy; `cand`/`cor` read left to right), with one departure: an
    implication asks for its consequent to be defined only where its antecedent holds, as `cand` does. Without it
    every obligation `pre => wp` whose `wp` holds a division is refuted at divisor 0 even when `pre` excludes it,
    because the calculus joins definedness strictly (the brief's note on T008). `and` and `or` stay strict, as in the
    calculus. Consequence for later deciders: where an obligation's antecedent excludes an undefined state, z3 can
    answer unsat while `evaluate` of the whole predicate is `undefined` there.
  - The z3 table runs every case through one adapter: one adapter per case (45 z3 instances) failed with
    `RangeError: WebAssembly.Memory(): could not allocate memory`. The adapter's lifecycle is unchanged and the
    watchdog test stays last.
  - Seen, not changed (outside `files`): `packages/smt/README.md` may need a line on the definedness reading above.
- 2026-12-05T08:51Z — lz-tdd cycle log (12 cycles, 7 test-after; each red ran `vitest run --config
  vitest.node.config.ts src/definedness.test.ts`, summaries are Vitest's `Tests` line):
  - 1 | writes div as SMT-LIB div and asks for a nonzero divisor inside the negated obligation | red: `Tests  1 failed (1)` / Error: toSmtLib does not emit div yet | green: (case) div, (expression -> function) wellDefined conjoined into the negation | refactor: none
  - 2 | writes mod as SMT-LIB mod and asks for a nonzero divisor | red: `Tests  1 failed | 1 passed (2)` / the error line was filtered out of that run's output | green: (case) | refactor: declined a shared program fixture in the spec (each test reads whole)
  - 3 | writes quot with the dividend's sign | red: `Tests  1 failed | 2 passed (3)` / Error: toSmtLib does not emit quot yet | green: (case) | refactor: none
  - 4 | writes rem with the dividend's sign | red: `Tests  1 failed | 3 passed (4)` / Error: toSmtLib does not emit rem yet | green: (constant -> scalar) div or mod by kind | refactor: none
  - 5 | writes exact division as div and asks for a divisor that divides | red: `Tests  1 failed | 4 passed (5)` / Error: toSmtLib does not emit exactDivide yet | green: (unconditional -> if) | refactor: none
  - 6 | writes cand as and, right operand defined only where the left holds | red: `Tests  1 failed | 5 passed (6)` / Error: toSmtLib does not emit cand yet | green: (case), binary default conjoins both sides' definedness | refactor: none
  - 7 | writes cor as or, right operand defined only where the left fails | red: `Tests  1 failed | 6 passed (7)` / Error: toSmtLib does not emit cor yet | green: (unconditional -> if) or for cor | refactor: none
  - 8 | writes a bounded universal quantifier as forall, dummy bound as Int and not declared | red: `Tests  1 failed | 7 passed (8)` / Error: toSmtLib does not emit forall yet | green: (case) with a scoped sort map | refactor: none
  - 9 | writes an existential quantifier as exists | red: `Tests  1 failed | 8 passed (9)` / Error: toSmtLib does not emit exists yet | green: (unconditional -> if) | refactor: none
  - 10 | asks for a quantifier's term to be defined over the range | red: `Tests  1 failed | 9 passed (10)` / AssertionError: expected '(declare-const n Int) ...' to be '(declare-const n Int) ...' // Object.is equality | green: (constant -> expression) | refactor: none
  - 11 | asks for a quantifier's range to be defined for every value | red: `Tests  1 failed | 10 passed (11)` / AssertionError: expected '(declare-const x Int) ...' to be '(declare-const n Int) ...' // Object.is equality | green: (unconditional -> if) definedness of range cand term | refactor: none
  - test-after | the consequent of an implication is asked to be defined only where its antecedent holds | pins the implication reading (driven in cycle 1)
  - test-after | a logical constant used as a divisor is declared unconstrained and asked to be nonzero | acceptance 1's constant clause
  - 12 | refuses an entry value | red: `Tests  1 failed | 13 passed (14)` / AssertionError: expected [Function] to throw error including 'toSmtLib cannot emit entry(x): ...' but got 'toSmtLib does not emit entry yet' | green: (case) replaces the not-yet default | refactor: rewrote the definedness comment to name the implication reading
  - test-after | a subrange narrowing obligation emits over an Int symbol | pins T008's obligation form
  - test-after | z3 agrees with evaluate on div, mod, quot, rem and exact division for 7 and 6 against 2 in the four sign cases, and divisor 0 | acceptance 2 (first run failed only on Wasm memory, see above)
  - test-after | sat with the divisor at 0 for x = (x div y) * y + x mod y | acceptance 2
  - test-after | a bounded existential obligation is decided unsat | acceptance 3
  - test-after | an obligation naming a logical constant is refuted with the constant in the model | acceptance 3
- 2026-12-05T08:50Z — Verify (Git Bash, worktree root, `NX_ISOLATE_PLUGINS=false`): exit 0; `nx run-many -t typecheck lint test -p smt`: 3 tasks succeeded. `node tools/source-overlap.ts` on `packages/smt/src/index.ts` and `packages/smt/src/definedness.test.ts`: OK; `node tools/public-paths.ts`: exit 0.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t011-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      49ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
- 2026-12-05 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t011-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run npx
  npm notice run nx show project smt --json
  ```
