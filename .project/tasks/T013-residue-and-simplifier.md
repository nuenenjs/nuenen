---
id: T013
title: Add the residue and the tagged simplifier to calculus
wave: 5
deps: [T010]
status: done
agent: build_T013
base: 6d82ce87ab433d618df4a7a5dc8b4da88d3d32b3
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/residue.test.ts
  - packages/calculus/src/simplify.test.ts
---

# T013 — Add the residue and the tagged simplifier to calculus

## Context

Two derivation aids complete the calculus: the residue of a candidate step's precondition that the invariant does not already give, so that a guard can be derived instead of guessed, and a simplifier whose laws are published, tagged and tested per statement kind, so that simplification never changes the meaning of a nondeterministic statement (`tracker/first-slice/spec.md`, Programs as values). Each law's tag names the statement kind it applies to. Simplifying an already simplified predicate must return it unchanged.

## Approach

- The residue is a predicate R such that the invariant conjoined with R implies the step's weakest precondition for the invariant; test it on a step whose residue is a guard.
- Publish the laws as an exported, read-only list, each with its tag and its own test; a law that would merge or drop a guarded command of a nondeterministic statement is not published.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- None

## Intent coverage

- SC5

## Acceptance criteria

1. `packages/calculus/src/residue.test.ts` shows the residue of a candidate step against an invariant as the part the invariant does not give, and an empty residue (`true`) when the invariant already gives the step's precondition.
2. (SC5) `packages/calculus/src/simplify.test.ts` holds one test per published law, each law carries its statement-kind tag, and simplifying an already simplified predicate returns it unchanged (E8).
3. No published law changes the `wlp` or `wp` of a statement with two true guards.

## Verify

```bash
ls packages/calculus/src/residue.test.ts packages/calculus/src/simplify.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-12-05 — build_T013: `@nuenen/calculus` gains `residue(step, invariant)` (the conjuncts of `wp(step, invariant)` that are not, as written, conjuncts of the invariant, conjoined; `true` when none is left), `simplify(predicate)` (applies the published laws bottom-up until none applies), the read-only list `laws` and the types `Law` (`name`, `tag`, `rewrite`) and `LawTag` (`'general' | 'deterministic only' | 'continuity only'`). Twelve laws are published, every one tagged `general`: true is the unit of and; false is the unit of or; true is the unit of cand; false is the unit of cor; false cand anything is false; true cor anything is true; true implies P is P; P implies false is not P; not of a truth value is the other one; not not P is P; P and P is P; P or P is P. No law with a zero on the right of `cand` or `cor`, and none that distributes over a disjunction, is published. Each law's test checks it against `evaluate` on a state where it is true, one where it is false and one where its partial term (a division by zero) is undefined.
- lz-tdd cycle log (test | red summary / first failure line | green | refactor):
  - 1 | residue: is true for a step that keeps the invariant as it is | red: `Tests  1 failed (1)` / `Error: residue: not implemented for skip and` | green: (nil -> constant) return true | refactor: none
  - 2 | residue: keeps only the part of the step's precondition the invariant does not give, which is the guard | red: `Tests  1 failed | 1 passed (2)` / `AssertionError: expected { kind: 'boolean', value: true } to strictly equal { kind: 'greater', …(2) }` | green: (constant -> scalar) the wp's conjuncts less the invariant's | refactor: none
  - test-after | residue: is true for a step whose precondition is the invariant's conjuncts in another order | an empty residue does not depend on conjunct order
  - 3 | simplify: leaves a predicate no law applies to as it is | red: `Tests  1 failed (1)` / `Error: simplify: not implemented for equal` | green: (nil -> constant) return the argument | refactor: none
  - 4 | simplify: publishes the general law "true is the unit of and" | red: `Tests  1 failed | 1 passed (2)` / `AssertionError: expected undefined to be 'general'` | green: (unconditional -> if) the first matching law at the root | refactor: none
  - 5 | simplify: applies the laws inside a predicate | red: `Tests  1 failed | 2 passed (3)` / `AssertionError: expected { kind: 'not', operand: { …(3) } } to strictly equal { kind: 'not', operand: { …(3) } }` | green: (case) simplify every part first, then simplify again after a rewrite; the quantifier branch is pinned by a test-after | refactor: none
  - 6 | simplify: publishes "false is the unit of or" | red: `Tests  1 failed | 3 passed (4)` / `AssertionError: expected undefined to be 'general'` | green: (unconditional -> if) second law | refactor: Extract Function `unitLaw` (Duplicated Code)
  - 7 | simplify: publishes "true is the unit of cand" | red: `Tests  1 failed | 4 passed (5)` / same line | green: (constant -> scalar) `unitLaw` for cand | refactor: none
  - 8 | simplify: publishes "false is the unit of cor" | red: `Tests  1 failed | 5 passed (6)` / same line | green: (constant -> scalar) `unitLaw` for cor | refactor: none
  - 9 | simplify: publishes "false cand anything is false" | red: `Tests  1 failed | 6 passed (7)` / same line | green: (unconditional -> if) | refactor: none
  - 10 | simplify: publishes "true cor anything is true" | red: `Tests  1 failed | 7 passed (8)` / same line | green: (constant -> scalar) | refactor: Extract Function `shortCircuitLaw` (Duplicated Code)
  - test-after | simplify: keeps a cand or cor whose right operand alone would decide it | the order of evaluation: undefined where the left operand is
  - 11 | simplify: publishes "true implies P is P" | red: `Tests  1 failed | 10 passed (11)` / same line | green: (unconditional -> if) | refactor: Extract Function `generalLaw` (three copies of the freeze-and-tag shape)
  - 12 | simplify: publishes "P implies false is not P" | red: `Tests  1 failed | 11 passed (12)` / same line | green: (unconditional -> if) | refactor: none
  - 13 | simplify: publishes "not of a truth value is the other one" | red: `Tests  1 failed | 12 passed (13)` / same line | green: (unconditional -> if) | refactor: none
  - 14 | simplify: publishes "not not P is P" | red: `Tests  1 failed | 13 passed (14)` / same line | green: (unconditional -> if) | refactor: none
  - 15 | simplify: publishes "P and P is P" | red: `Tests  1 failed | 14 passed (15)` / same line | green: (unconditional -> if) | refactor: none
  - 16 | simplify: publishes "P or P is P" | red: `Tests  1 failed | 15 passed (16)` / same line | green: (constant -> scalar) | refactor: Extract Function `idempotenceLaw`; the law table hoisted to `lawCases`
  - test-after | simplify: publishes only the laws tested here, each tagged general | one test per published law, and no untested law
  - test-after | simplify: applies the laws inside a quantifier's range and term | the quantifier branch of cycle 5
  - test-after | simplify: returns an already simplified predicate unchanged | E8
  - test-after | simplify: never changes the wp or the wlp of a statement with two true guards, for six postconditions | acceptance 3
  - test-after | simplify: keeps the wp of a disjunction true where neither disjunct's wp holds | no distribution over disjunction
- Verify (Git Bash, worktree root, `NX_ISOLATE_PLUGINS=false`): exit 0; `npm ci` clean, then `typecheck`, `lint` and `test` of `calculus` succeeded (3 tasks). `node tools/source-overlap.ts` exit 0 on `index.ts`, `simplify.test.ts` and `residue.test.ts`; `node tools/public-paths.ts` exit 0; Prettier clean on the three files.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t013-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t013-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      1.7s
    Cache:             4/6 hit (67%)
    Critical path:     1.6s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T008 (sidecar gsd-path-verify/task-t013-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-05 — orchestrator regression Verify of T010 (sidecar gsd-path-verify/task-t013-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      24ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-05 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t013-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t013-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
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
