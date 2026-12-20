---
id: T016
title: Decide obligations through z3 with smt loaded only when needed
wave: 6
deps: [T011, T014]
status: done
agent: build_T016
base: 10ad9c56b65bcc99528fe184584d304786439449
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
- 2026-12-05 — build_T016 implementation: `check` gains `loadSolver` (default: a dynamic import of `@nuenen/smt`)
  and a solver path in the new `packages/check/src/solver.ts`. The solver loads on the first obligation that
  needs it, once per `check` call, and its adapter is disposed when the check ends. The order is rule, then the
  undeclared-range refusal, then the declared domain, then sampling, then z3: an explicit `domain` or `samples`
  picks that decider, and the solver is the default for whatever is left. unsat gives `proved by the solver` with
  premises 1 and 2, sat gives `refuted` with the model as the counterexample (through `failedStep` for a step of
  the variant), and unknown gives `unknown` with `budgetMs` and the solver's reason. The default budget is
  10 000 ms. `@nuenen/smt` added to `packages/check/package.json`, and `package-lock.json` written by
  `npm install`. Semantic choices the spec did not settle: `RefusalReason` loses `'not reducible by rule'` (no
  path produces it now that the solver takes whatever the rules leave) and gains `'solver not available'`,
  which comes back when `loadSolver` rejects or the adapter's `decide` rejects (z3-solver missing, a browser).
  The walking skeleton's refusal test now passes a `loadSolver` that fails and expects `'solver not available'`.
  It is the browser-capable refusal test. `vitest.browser.config.ts` excludes `src/solver.test.ts`, and both
  that file and `vitest.config.ts` give the reason.
- 2026-12-05 — build_T016 cycle log (test | red | green | refactor):
  1. unsat stand-in -> proved by the solver | red: 1 failed / received refused | green: (unconditional -> if) on
     `answer.status === 'unsat'` | refactor: none
  2. sat stand-in -> refuted with model | red: 1 failed / received refused | green: (unconditional -> if) on
     `sat` | refactor: none
  3. skeleton refusal with a failing `loadSolver` -> `solver not available` | red: 1 failed / `Error: no solver
     here` from the loader | green: (constant -> scalar) a rejected load gives no answer, refused with the new
     reason | refactor: none
  4. unknown stand-in -> unknown with budgetMs and reason | red: 1 failed / received refused | green: (if ->
     switch/case) on the answer's status | refactor: Extract Function `resultOfAnswer`
  5. adapter disposed once the check is done | red: 1 failed / `expected [] to strictly equal ['disposed']`
     (and the load-once test failed on the same count) | green: (nil -> constant) `dispose` awaits the started
     adapter and disposes it | refactor: none
  6. decide rejects -> `solver not available` | red: 1 failed / `Error: z3-solver is not installed` | green:
     (unconditional -> if) a rejected decision gives no answer | refactor: Move Statement for the `SolverAnswer`
     import
  - test-after (green on the first run, pin wanted behaviour): no load for a rule proof, no load for a domain
    proof, one load for six solver obligations, a solver model's failing variant step reported with `after`,
    `variantBefore` and `variantAfter`, the two real-z3 tests through the default `loadSolver` (unsat proved; a
    step taking one from `i` refuted, with the model run through the step), and "required test 8" (a
    `Record<RefusalReason, ...>` of programs, so the type check fails on an undeclared or unproduced reason).
- 2026-12-05 — build_T016 Verify: `ls ... && rg -q ... && npm ci && npm exec -- nx run-many -t typecheck lint
  test -p check` exit 0 (3 tasks succeeded; 66 tests in the Node.js project). `node tools/source-overlap.ts` on
  `solver.ts`, `solver.test.ts` and `index.ts`, and `node tools/public-paths.ts`: exit 0. Not run: `test-browser`
  (CI).
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t016-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T001 (sidecar gsd-path-verify/task-t016-verify): pass, exit 0; output tail:
  ```
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t016-verify
  +-- @nuenen/smt@0.0.0 -> .\packages\smt
  | `-- z3-solver@5.4.1 deduped
  `-- z3-solver@5.4.1
  
  31:- unsat: yes
  32:- sat with a model: yes (x = 7, y = 3)
  33:- unknown with reason timeout: yes
  34:- clean exit after killThreads: yes
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-05 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t016-verify): pass, exit 0; output tail:
  ```
  
  115 packages are looking for funding
    run `npm fund` for details
  
  14 vulnerabilities (13 moderate, 1 critical)
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t016-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      41ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t016-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      28ms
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
- 2026-12-05 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t016-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t016-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      40ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t016-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  npm notice run npx
  npm notice run nx show project interpreter --json
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t016-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-05 — orchestrator regression Verify of T002 retired: superseded by T037
