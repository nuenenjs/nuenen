---
id: T007
title: Prove the walking skeleton's single assignment through check
wave: 2
deps: [T002, T005]
status: done
agent: build_T007
base: 48a17cc2358b6677b235cf9bad2b854c3fb16fe1
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/assignment.test.ts
  - packages/check
  - packages/check/src/skeleton.test.ts
  - package-lock.json
  - docs/records/boundary-refusal.md
  - docs/records/ci/walking-skeleton.md
---

# T007 — Prove the walking skeleton's single assignment through check

## Context

The walking skeleton is one program value, a single assignment with its specification, built through the `calculus` builder, its obligation computed, and `@nuenen/check` returning "proved by rule" with its premises, in one test file that passes in the Node.js project and the Browser Mode project, with `calculus` and `check` tagged and the boundary rule shown refusing a forbidden import (`.project/research/SYNTHESIS.md`, For the planner). The weakest liberal precondition is the primary transformer, and wp(S, Q) is wp(S, true) conjoined with wlp(S, Q); for an assignment both are the postcondition with the targets replaced by the values. Every proved result carries premises 1 and 2 of the design spec (`tracker/composition/spec.md`, Results and their premises): the transformers, emitter and solver are tested and not proved, and integers are `bigint`. With only one package the boundary rule cannot fail, so adding `check` is the first time it can be shown refusing.

## Approach

- Complete the core contract in `packages/calculus/src`: concurrent assignment, composition and capture-free substitution, with `wlp` and `wp` for both.
- Add `packages/check` by T002's package recipe, tagged `pkg:check`, depending on `@nuenen/calculus` only; declare the whole result union and options now so later tasks fill in deciders without changing the shapes.
- The rule decider proves an obligation when the calculus's laws reduce it to true; anything it cannot reduce it leaves to later deciders, and until they exist `check` returns `refused` with a declared reason, never a proved result.
- Show the boundary rule once: add a throwaway file in `packages/calculus/src` that imports `@nuenen/check`, run `calculus:lint`, copy the command and the rule's error into `docs/records/boundary-refusal.md`, then delete the file.
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or skipped. The reviewer checks that no code path turns a sampled, bounded, unknown or refused result into proved, and that every proved result carries its premises.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally.
- Create `docs/records/ci/walking-skeleton.md` as a CI record with its run lines reading `pending`. After landing, the orchestrator pushes the working branch, and the check run's `calculus` and `check` jobs are the walking skeleton's Browser Mode result on the runner (PLAN.md, CI evidence); a red run comes back as a fix task.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Package layout (T002 sets it): each package is `packages/<name>/`, holding package.json (name `@nuenen/<name>`, version 0.0.0, `"type": "module"`, `"license": "MIT"`, `engines.node` set to `>=26.0.0`, keywords `dijkstra`, `weakest-precondition` and `predicate-transformer`, and `exports` mapping `.` to its entry point), project.json (one tag `pkg:<name>`, targets `typecheck`, `test` and `test-browser`, with `lint` inferred by `@nx/eslint`), tsconfig.json, vitest.config.ts holding the Node.js project and the Browser Mode project, vitest.node.config.ts and vitest.browser.config.ts with one project each, README.md whose first line names Edsger W. Dijkstra, and its sources and `*.test.ts` files under src, with src/index.ts as the only entry point.
- `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007).
- Program values and obligations (T007 sets them): `program({ variables, precondition, body, postcondition })` returns an immutable `Program`, where `variables` is `Readonly<Record<string, VariableType>>` and `VariableType` is `'integer' | 'boolean'` until T008 adds subrange types. `obligations(program: Program, correctness?: 'total' | 'partial'): readonly Obligation[]` returns the obligations in a fixed order, total correctness by default, where `Obligation` is `{ readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }`. `ObligationName` starts as `'postcondition'`; T008 adds `'subrange narrowing'`, and T010 adds `'invariant on entry'`, `'step keeps the invariant'`, `'invariant and negated guards give the goal'`, `'variant positive while a guard holds'` and `'step lowers the variant'`, the last two left out under `'partial'`.
- `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.

## Intent coverage

- SC3
- SC6

## Acceptance criteria

1. (SC3) `npm exec -- nx show project check` lists `typecheck`, `lint`, `test` and `test-browser`, the project carries the one tag `pkg:check`, and its package.json depends on `@nuenen/calculus` alone.
2. `packages/calculus/src/assignment.test.ts` shows `wlp` and `wp` of single and concurrent assignment (a swap) and of composition, and substitution renaming nothing it does not have to and capturing no free name.
3. (SC6) `packages/check/src/skeleton.test.ts` checks the program with precondition `x = 0`, body `x := x + 1` and postcondition `x = 1`, and gets exactly one result, `proved by rule`, for the obligation `postcondition`, carrying premises 1 and 2; the file passes in `check:test`.
4. (SC3) `docs/records/boundary-refusal.md` holds the lint command and the `@nx/enforce-module-boundaries` error for the throwaway import, and the throwaway file is not in the tree.
5. `docs/records/ci/walking-skeleton.md` is a CI record for the check run pushed after this task lands, with the line `- skeleton.test.ts: ` naming its result in `check:test` and `check:test-browser` on the runner, and the line `- jobs: ` listing the `calculus` and `check` jobs' four targets each.

## Verify

```bash
ls packages/calculus/src/assignment.test.ts packages/check/src/skeleton.test.ts docs/records/boundary-refusal.md docs/records/ci/walking-skeleton.md && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus check
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the Browser Mode result and the full check move to the pushed check run and its CI record; AC4 is SC3's lint-refusal evidence (plan panel F8)
- 2026-12-05 — build_T007 implementation: `calculus` gains `bool`, the eleven binary and two unary builders, `assign` (concurrent; refuses mismatched lengths and a repeated target), `compose`, exported `substitute` (simultaneous, no renaming), `wlp`/`wp` for assignment and composition, `program`, `obligations` and the types `VariableType`, `Program`, `ObligationName`, `Obligation`. New package `packages/check` (`@nuenen/check`, tag `pkg:check`, depends on `@nuenen/calculus` alone) declares `State`, `Premise`, `RefusalReason` (`'not reducible by rule'`), `CheckOptions` (without `loadSolver`, which T016 adds with `SolverSeam`) and the whole `ObligationResult` union; `check` proves an obligation by rule (constant folding of `+` and `=` on integers, and replacing `x` by a constant `c` under an antecedent `x = c`) and otherwise returns `refused`, so nothing it cannot reduce is reported proved. Boundary refusal recorded in `docs/records/boundary-refusal.md`; the probe file is deleted. CI record `docs/records/ci/walking-skeleton.md` written with run lines `pending`.
- 2026-12-05 — build_T007 lz-tdd cycle log (Vitest summary / first failure line):
  - 1 | calculus: a single assignment's wlp replaces the target by the value | red: Tests  1 failed, 10 passed (11) / Error: not implemented | green: (nil -> constant) stub replaced by (unconditional -> if) case analysis in substitute | refactor: none
  - 2 | calculus: a single assignment's wp | red: Tests  1 failed, 11 passed (12) / AssertionError: expected { kind: 'equal', ... } to strictly equal { kind: 'equal', ... } | green: (expression -> function) wp delegates to wlp (every statement form so far terminates) | refactor: none
  - 3 | calculus: the eleven binary builders (one it.each table, 11 rows) | red: Tests  11 failed, 12 passed (23) / Error: not implemented | green: one binary node constructor, equal folded into it | refactor: none
  - 4 | calculus: negate and not (it.each, 2 rows) | red: Tests  2 failed, 23 passed (25) / Error: not implemented | green: unary node constructor; substitute's unary case left throwing for cycle 6 | refactor: none
  - 5 | calculus: bool builds a boolean constant | red: Tests  1 failed, 25 passed (26) / Error: not implemented | green: (nil -> constant) frozen boolean node | refactor: none
  - 6 | calculus: substitute under a unary operator | red: Tests  1 failed, 26 passed (27) / Error: not implemented | green: (unconditional -> if) recursion through the unary case | refactor: substitute exported before red
  - test-after | substitute replaces every name of the mapping at once | pins simultaneous substitution
  - test-after | substitute leaves other names and the values' free names as written | pins no renaming and no capture
  - test-after | swap wlp and swap wp (two tests) | pin concurrent assignment
  - 7 | calculus: composition wlp | red: Tests  1 failed, 31 passed (32) / Error: not implemented | green: compose node and (expression -> function) reduceRight | refactor: none
  - test-after | composition wp | pins wp = wlp for composition
  - 8 | calculus: assign refuses a different number of targets and values | red: Tests  1 failed, 33 passed (34) / AssertionError: expected [Function build] to throw an error | green: (unconditional -> if) length guard | refactor: none
  - 9 | calculus: assign refuses a target named twice | red: Tests  1 failed, 34 passed (35) / AssertionError: expected [Function build] to throw an error | green: (unconditional -> if) repeated-target guard | refactor: none
  - 10 | calculus: obligations gives one postcondition obligation, pre implies wp(body, post) | red: Tests  1 failed, 35 passed (36) / Error: not implemented | green: (nil -> constant) one-element list from the program | refactor: Extract Module declined (adds 3 files, removes no duplication)
  - 11 | check: the walking skeleton is proved by rule with premises 1 and 2 | red: Tests  1 failed (1) / Error: not implemented | green: (nil -> constant) every obligation proved by rule | refactor: none
  - 12 | check: an obligation no rule reduces is refused, never proved | red: Tests  1 failed, 1 passed (2) / AssertionError: expected [ { kind: 'proved by rule', ... } ] to strictly equal [ { kind: 'refused', ... } ] | green: (unconditional -> if) rule decider in `src/rule.ts` | refactor: Substitute Algorithm, hand-written nodes replaced by calculus builders
- 2026-12-05 — build_T007 Verify (from the root in Git Bash, `NX_ISOLATE_PLUGINS=false` in the environment): exit 0; `npm ci` added 573 packages; `nx run-many -t typecheck lint test -p calculus check`: 6 tasks succeeded. Also `node tools/public-paths.ts` exit 0, `node tools/source-overlap.ts` clean on both packages' `index.ts`, `check/src/rule.ts`, `check/README.md` and `calculus/src/assignment.test.ts`, Prettier clean on the changed files. `nx show project check` lists typecheck, lint, test, test-browser (plus the inferred `nx-release-publish`, as `calculus` has); project.json's one tag is `pkg:check`. Not run locally: `test-browser`, `mutate` (CI).
- 2026-12-05 — build_T007 notes for the orchestrator: (a) the boundary rule's refusal message is its circular-dependency error, because any import of `check` from `calculus` is also a cycle; no forbidden non-cyclic pair exists yet. (b) `packages/calculus/README.md` still says the package builds three expressions and `skip`; it is outside this task's `files`, so it needs an update in a follow-up. (c) `check` has no `mutate` target or Stryker config; the task did not ask for one.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t007-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      45ms
    Cache:             6/6 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T001 (sidecar gsd-path-verify/task-t007-verify): pass, exit 0; output tail:
  ```
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t007-verify
  `-- z3-solver@5.4.1
  
  31:- unsat: yes
  32:- sat with a model: yes (x = 7, y = 3)
  33:- unknown with reason timeout: yes
  34:- clean exit after killThreads: yes
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-05 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t007-verify): pass, exit 0; output tail:
  ```
  
  113 packages are looking for funding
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
- 2026-12-05 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t007-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t007-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      45ms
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
