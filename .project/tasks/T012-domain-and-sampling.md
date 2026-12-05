---
id: T012
title: Decide obligations over declared domains and by sampling
wave: 4
deps: [T008]
status: done
agent: build_T012
base: 0f26ee3055413b8907f0d95919ee45c4bc98d87f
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
- 2026-12-05 — build_T012 implementation. `fast-check` pinned at 4.11.0 in the root devDependencies and `^4.11.0` in
  `packages/check/package.json`. `check` now decides an obligation no rule proves, in this order: a quantifier whose
  range is not `lower <= dummy and dummy < upper` is refused (`quantifier range not declared`); with `domain` it
  enumerates every state over the obligation's free names (variables and logical constants): an empty or inverted
  entry is refused (`empty or inverted domain`), a free name the domain leaves out is refused (`name without a finite
  domain`), otherwise `proved over a domain` with premises 1 and 2, or `refuted` with the first false state in
  ascending order; without `domain` but with `samples` it samples with fast-check (booleans as booleans, subranges in
  their bounds, integers and logical constants as unbounded bigints), refusing a budget that is not a positive integer
  (`sample budget not a positive integer`), otherwise `checked by sampling` with the count and the seed used (the
  caller's, or the one fast-check chose), or `refuted` with the shrunk counterexample. With neither option the result
  stays `refused` / `not reducible by rule`. `budgetMs` is not read on either path. No path produces a proved result
  except the rule and a complete enumeration with no false and no undefined state.
- Choice for `undefined` evaluations (for the reviewer): a state where the obligation evaluates to `false` refutes it
  even when another state is undefined; when no state is false and some state evaluates to `undefined` (or a
  non-boolean), the obligation is refused with the new reason `undefined in a checked state`, by enumeration and by
  sampling alike. It is never proved and never reported as checked by sampling. No test depends on how `wp` joins
  definedness: the undefined tests use `skip` bodies, so the obligation is the user's own partial postcondition.
- New refusal reasons, each produced by a code path and a test: `empty or inverted domain`, `name without a finite
  domain`, `quantifier range not declared`, `undefined in a checked state`, `sample budget not a positive integer`.
- lz-tdd cycle log (test | red | green | refactor):
  1. required test 9, x * x >= 0 proved over [-3, 3] | red: 1 failed / kind `refused` received | green: (unconditional
     -> if) plus iteration over the domain's states | refactor: none.
  2. required test 9, x * x = 2 refuted | red: 1 failed / `refused` received | green: (constant -> scalar), the
     boolean becomes the first failing state | refactor: none.
  3. required test 9, budgetMs 0 still enumerates | test-after (passed on first run, pins wanted behaviour).
  4. required test 3, inverted domain | red: 1 failed / `proved over a domain` received (the harvested defect) |
     green: (unconditional -> if) guard | refactor: none.
  5. required test 5, boolean enumerated | test-after.
  6. name without a finite domain | red: 1 failed / `refuted` with a partial state | green: free names of the
     obligation drive the enumeration, (unconditional -> if) refusal | refactor: none.
  7. required test 4, undeclared range | red: 1 failed / `refuted` received | green: (unconditional -> if) on a range
     shape walk | refactor: Extract Function considered for the shared expression walk, declined (two small walkers).
  8. undefined in a domain state | red: 1 failed / `refuted` received | green: (if -> while) scan that keeps going past
     undefined states | refactor: Extract Function `resultOf` (verdict to result).
  9. false beats undefined; required tests 1 and 2 | test-after (calculus already renames binders and stops at them).
  10. required test 5, boolean sampled | red: 1 failed / `not reducible by rule` | green: (unconditional -> if)
      sampling branch through fast-check | refactor: none.
  11. checked by sampling with count and seed; chosen seed reported | test-after.
  12. required test 7, zero budget | red: 1 failed / `checked by sampling` with samples 0 (the harvested defect) |
      green: (unconditional -> if) guard | refactor: Extract Function `enumerate` and `sample` out of `decide`.
  13. undefined in a sampled state; logical constant's value in counterexamples over a domain and by sampling |
      test-after.
- Verify (`ls ... && npm ci && npm exec -- nx run-many -t typecheck lint test -p check`, Git Bash, worktree root,
  `NX_ISOLATE_PLUGINS=false`): exit 0, 3/3 tasks succeeded (cache hits replaying the identical uncached run just
  before, 20 tests passed). `node tools/source-overlap.ts` clean on all five changed sources; `node
  tools/public-paths.ts` exit 0. `test-browser` not run locally (CI).
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t012-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      40ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T001 (sidecar gsd-path-verify/task-t012-verify): pass, exit 0; output tail:
  ```
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t012-verify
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
- 2026-12-05 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t012-verify): pass, exit 0; output tail:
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
- 2026-12-05 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t012-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 571.1875
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      11.1s
    Cache:             0/6 hit (0%)
    Critical path:     10.9s (1 task)
    Recoverable time:  200ms (2% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t012-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             6/6 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t012-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      38ms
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
- 2026-12-05 — orchestrator regression Verify of T030 (sidecar gsd-path-verify/task-t012-verify): pass, exit 0; output tail:
  ```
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
  npm notice run nx show projects
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t012-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-05 — orchestrator regression Verify of T002 retired: superseded by T037
