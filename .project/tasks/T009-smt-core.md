---
id: T009
title: Stand up smt with its core emitter and the z3 adapter's lifecycle
wave: 3
deps: [T007]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/smt
  - packages/smt/src/emit.test.ts
  - packages/smt/src/z3-adapter.test.ts
  - package-lock.json
---

# T009 — Stand up smt with its core emitter and the z3 adapter's lifecycle

## Context

`@nuenen/smt` emits an obligation's negation as SMT-LIB and decides it through z3, read so that unsat is proved, sat is refuted with the solver's model, and unknown stays unknown (`tracker/first-slice/spec.md`, The solver). The decided lifecycle: one z3 instance per process or Worker, created on the first obligation that needs it and reused; one solver object per obligation; each decision awaited before the next; z3's own timeout set from the time budget on every call, its `unknown` with reason `timeout` becoming unknown with that budget; a watchdog at the budget plus a margin that calls `killThreads`; and a dispose function that calls `killThreads` and is safe to call twice (`.project/SYNTHESIS.md`, The z3 lifecycle in the smt package). Which API style the adapter uses comes from T001's record `docs/records/z3-spike.md`. Each test file pays z3's start-up, about 175 ms, so solver tests stay in one file, run by the Node.js project only.

## Approach

- Add `packages/smt` by the package recipe, tagged `pkg:smt`, depending on `@nuenen/calculus` and naming `z3-solver` as an optional peer dependency with a caret range from 5.4.1; the root pin installs it for the workspace's tests.
- Keep `packages/smt/src/emit.test.ts` to emitted text, so it runs in both Vitest projects; put every test that starts z3 in `packages/smt/src/z3-adapter.test.ts` and name that file, with its reason, as Node.js-only in the package's Vitest config.
- Load `z3-solver` with a dynamic import inside the adapter, so importing the package costs no Wasm.
- Never mix the low-level and high-level APIs in one process; use one style, as the spike record decides.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser` and is the first run of z3 on Linux x64; a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Package layout (T002 sets it): each package is `packages/<name>/`, holding package.json (name `@nuenen/<name>`, version 0.0.0, `"type": "module"`, `"license": "MIT"`, `engines.node` set to `>=26.0.0`, keywords `dijkstra`, `weakest-precondition` and `predicate-transformer`, and `exports` mapping `.` to its entry point), project.json (one tag `pkg:<name>`, targets `typecheck`, `test` and `test-browser`, with `lint` inferred by `@nx/eslint`), tsconfig.json, vitest.config.ts holding the Node.js project and the Browser Mode project, vitest.node.config.ts and vitest.browser.config.ts with one project each, README.md whose first line names Edsger W. Dijkstra, and its sources and `*.test.ts` files under src, with src/index.ts as the only entry point.
- Program values and obligations (T007 sets them): `program({ variables, precondition, body, postcondition })` returns an immutable `Program`, where `variables` is `Readonly<Record<string, VariableType>>` and `VariableType` is `'integer' | 'boolean'` until T008 adds subrange types. `obligations(program: Program, correctness?: 'total' | 'partial'): readonly Obligation[]` returns the obligations in a fixed order, total correctness by default, where `Obligation` is `{ readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }`. `ObligationName` starts as `'postcondition'`; T008 adds `'subrange narrowing'`, and T010 adds `'invariant on entry'`, `'step keeps the invariant'`, `'invariant and negated guards give the goal'`, `'variant positive while a guard holds'` and `'step lowers the variant'`, the last two left out under `'partial'`.
- `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module.
- z3 spike record: `docs/records/z3-spike.md` states, one line each, whether SMT-LIB text loaded into a high-level z3 solver gave unsat (`- unsat: yes|no`), sat with a model (`- sat with a model: yes|no`), unknown with reason timeout (`- unknown with reason timeout: yes|no`), and whether the process exited cleanly after `killThreads` (`- clean exit after killThreads: yes|no`); when any of them reads `no`, a `- fallback: ` line names the fallback taken, and when it records that the high-level text route failed, the smt adapter uses the low-level `eval_smtlib2_string` call alone.

## Intent coverage

- SC1
- SC3

## Acceptance criteria

1. (SC3) `npm exec -- nx show project smt` lists `typecheck`, `lint`, `test` and `test-browser`, the project carries the one tag `pkg:smt`, and its package.json names `@nuenen/calculus` as a dependency and `z3-solver` as an optional peer.
2. `packages/smt/src/emit.test.ts` shows `toSmtLib` declaring each variable and logical constant as an `Int` or `Bool` symbol and asserting the negation of the obligation for the core expression forms.
3. `packages/smt/src/z3-adapter.test.ts` shows two decisions requested together both settling, a model read back as a `State` of `bigint` and `boolean` values under the program's names, and z3's timeout set on every call.
4. (SC1) The adapter follows the spike record's route, and `packages/smt/src/z3-adapter.test.ts` shows unsat, sat with a model, and unknown with reason timeout from the adapter; calling `dispose` twice returns without error the second time and starts no solver work (E1), and the test process exits by itself.

## Verify

```bash
ls packages/smt/src/emit.test.ts packages/smt/src/z3-adapter.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p smt && npm exec -- nx show project smt --json | rg -q '"test-browser"'
```

Heavy: no

## Log

- 2026-11-30 — created by planner
