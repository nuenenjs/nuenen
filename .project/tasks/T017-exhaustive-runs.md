---
id: T017
title: Explore small state spaces exhaustively in the interpreter
wave: 6
deps: [T015]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/interpreter/src
  - packages/interpreter/src/exhaustive.test.ts
---

# T017 — Explore small state spaces exhaustively in the interpreter

## Context

The exhaustive strategy explores every choice of true guards from a start state, checks the invariant in every reached state and the variant on every step, and reports cycles, aborts and the longest path, so that small state spaces are explored completely (`tracker/first-slice/spec.md`, The interpreter). Its report still reads as bounded: exploring a finite space from given start states is a run, never a proof (INTENT N4). It stops at `maxSteps` like every strategy.

## Approach

- Fill `ExhaustiveSummary` and return it on the report for the `exhaustive` strategy only.
- Detect a cycle by a repeated state on the current path, and report it as the list of states in it.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.
- `@nuenen/interpreter` API (T015 sets it): `run(program: Program, options: RunOptions): RunReport`. `RunOptions` is `{ strategy: 'uniform' | 'many seeds' | 'adversarial' | 'exhaustive'; seed?: number; seeds?: number; maxSteps: number; start?: State; constants?: State }`. `RunReport` is `{ readonly bounded: true; readonly strategy: RunOptions['strategy']; readonly seeds: readonly number[]; readonly runs: readonly Run[]; readonly exhaustive?: ExhaustiveSummary }`, where `Run` is `{ readonly seed?: number; readonly outcome: 'terminated' | 'aborted' | 'failed' | 'step limit'; readonly final?: State; readonly steps: number; readonly failure?: Failure }`, `Failure` is `{ readonly kind: string; readonly position: string; readonly loopDepth: number; readonly callDepth: number; readonly message: string }`, and T017 fills `ExhaustiveSummary` as `{ readonly reachedStates: number; readonly cycles: readonly (readonly State[])[]; readonly aborts: readonly (readonly State[])[]; readonly longestPath: number }`.

## Intent coverage

- SC8

## Acceptance criteria

1. (SC8) `packages/interpreter/src/exhaustive.test.ts` runs the exhaustive mode on a small program with a cycle and an abort and reads back the cycle, the abort and the longest path; a broken invariant in a reached state and a variant that fails to drop on a step come back as failed runs with their position; and every report reads `bounded: true`.
2. A program with one true guard per state gives the same final state under the exhaustive and uniform strategies.

## Verify

```bash
ls packages/interpreter/src/exhaustive.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter
```

Heavy: no

## Log

- 2026-11-30 — created by planner
