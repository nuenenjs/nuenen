---
id: T015
title: Run program values in the interpreter under seeded strategies
wave: 5
deps: [T010]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/interpreter
  - packages/interpreter/src/strategies.test.ts
  - packages/interpreter/src/constants.test.ts
  - package-lock.json
---

# T015 — Run program values in the interpreter under seeded strategies

## Context

`@nuenen/interpreter` runs a program value with a chosen strategy for true guards: seeded uniform with the seed printed, many seeds, adversarial, and exhaustive, which T017 adds (`tracker/first-slice/spec.md`, The interpreter). Its results read as bounded, never as proof, and a failure reports its position, loop depth and call depth. A logical constant takes its value from the precondition's equations or from the caller; with neither, the interpreter refuses to start and names the constant, and a caller value that contradicts the equation fails the precondition at the start. It uses `evaluate` from `@nuenen/calculus`, so it agrees with the deciders on what a predicate means.

## Approach

- Add `packages/interpreter` by the package recipe, tagged `pkg:interpreter`, depending on `@nuenen/calculus` alone.
- The seeded strategy draws from a seeded generator of its own, so the same seed gives the same run on every platform; `Math.random` is not used.
- Until T017 lands, `run` with the `exhaustive` strategy throws an error saying it is not available, never a partial report.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Package layout (T002 sets it): each package is `packages/<name>/`, holding package.json (name `@nuenen/<name>`, version 0.0.0, `"type": "module"`, `"license": "MIT"`, `engines.node` set to `>=26.0.0`, keywords `dijkstra`, `weakest-precondition` and `predicate-transformer`, and `exports` mapping `.` to its entry point), project.json (one tag `pkg:<name>`, targets `typecheck`, `test` and `test-browser`, with `lint` inferred by `@nx/eslint`), tsconfig.json, vitest.config.ts holding the Node.js project and the Browser Mode project, vitest.node.config.ts and vitest.browser.config.ts with one project each, README.md whose first line names Edsger W. Dijkstra, and its sources and `*.test.ts` files under src, with src/index.ts as the only entry point.
- Expression forms (T008 sets them): `forall(dummy: string, range: Expression, term: Expression)` and `exists(dummy, range, term)`, `cand(left, right)` and `cor(left, right)`, the integer operators `div`, `mod`, `quot`, `rem` and `exactDivide(left, right)`, `constant(name: string)` for a logical constant, `entry(name: string)` for a variable's starting value, `subrange(min: bigint, max: bigint)` as a `VariableType`, `definedness(expression: Expression): Expression` for the condition under which an expression is defined, and `evaluate(expression: Expression, state: State): bigint | boolean | undefined`, which returns `undefined` where the expression is not defined. `State` is `Readonly<Record<string, bigint | boolean>>` and holds logical constants by name.
- Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.
- `@nuenen/interpreter` API (T015 sets it): `run(program: Program, options: RunOptions): RunReport`. `RunOptions` is `{ strategy: 'uniform' | 'many seeds' | 'adversarial' | 'exhaustive'; seed?: number; seeds?: number; maxSteps: number; start?: State; constants?: State }`. `RunReport` is `{ readonly bounded: true; readonly strategy: RunOptions['strategy']; readonly seeds: readonly number[]; readonly runs: readonly Run[]; readonly exhaustive?: ExhaustiveSummary }`, where `Run` is `{ readonly seed?: number; readonly outcome: 'terminated' | 'aborted' | 'failed' | 'step limit'; readonly final?: State; readonly steps: number; readonly failure?: Failure }`, `Failure` is `{ readonly kind: string; readonly position: string; readonly loopDepth: number; readonly callDepth: number; readonly message: string }`, and T017 fills `ExhaustiveSummary` as `{ readonly reachedStates: number; readonly cycles: readonly (readonly State[])[]; readonly aborts: readonly (readonly State[])[]; readonly longestPath: number }`.

## Intent coverage

- SC3
- SC8

## Acceptance criteria

1. (SC3) `npm exec -- nx show project interpreter` lists `typecheck`, `lint`, `test` and `test-browser`, the project carries the one tag `pkg:interpreter`, and its package.json depends on `@nuenen/calculus` alone.
2. (SC8) `packages/interpreter/src/strategies.test.ts` runs a program with two true guards under the uniform, many-seed and adversarial strategies, every report reads `bounded: true`, and the seeded uniform strategy with the same seed gives the same run and prints the seed in every result (E12); `packages/interpreter/src/constants.test.ts` shows the interpreter refusing to start and naming a constant that has neither an equation nor a caller value (E22), and a caller value replacing the equation, with a contradicting caller value failing the precondition at the start and reported as such (E23).
3. A failed assertion, invariant or variant and an abort each come back as a failed run whose `failure` gives its position, loop depth and call depth.

## Verify

```bash
ls packages/interpreter/src/strategies.test.ts packages/interpreter/src/constants.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter && npm exec -- nx show project interpreter --json | rg -q '"test-browser"'
```

Heavy: no

## Log

- 2026-11-30 — created by planner
