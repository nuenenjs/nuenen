---
id: T009
title: Stand up smt with its core emitter and the z3 adapter's lifecycle
wave: 3
deps: [T007]
status: done
agent: build_T009
base: 53bd7f34248efad1d3ba3453e0c6eff16f4cbca9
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
- 2026-12-05 — build_T009: added `packages/smt` by the package recipe (tag `pkg:smt`, `@nuenen/calculus` dependency, `z3-solver` `^5.4.1` optional peer, `z3-solver` in each target's `externalDependencies`); `vitest.browser.config.ts` leaves out `src/z3-adapter.test.ts` with its reason. Public API: `toSmtLib`, `createZ3Adapter`, types `SolverAnswer`, `Z3Adapter`, `SolverSeam`. The adapter follows the spike record's route (high-level API only, SMT-LIB text loaded into one solver per decision), loads `z3-solver` by dynamic import on its first decision, chains decisions one after another, sets z3's timeout from the budget on every call, and runs a watchdog at the budget plus 1 s that stops z3's threads.
- 2026-12-05 — build_T009: measured finding: z3 work in a process after its threads were stopped mid-check hung the Vitest worker for good (main thread blocked, so Vitest's own test timeout never fired) in 2 of 27 full runs, both in a test that re-loaded z3 after a watchdog stop; a standalone probe showed the same hang reusing one instance after a mid-check stop, and re-loading z3 about 26 times in one process failed with `WebAssembly.Memory(): could not allocate memory`. So after the watchdog fires the adapter stays stopped (every later decision answers `unknown` with reason `watchdog` without starting z3), and the watchdog test runs last in its file. 20 of 20 full runs then exited by themselves. Each adapter owns its own z3 instance; the README says to create one per process or Worker.
- 2026-12-05 — build_T009 lz-tdd cycle log (test | red | green | refactor):
  - 1 | declares an integer variable as an Int symbol and asserts the negated obligation | `Tests  1 failed (1)` / Error: not implemented: postcondition | (nil -> constant) | none
  - 2 | declares a boolean variable as a Bool symbol and writes a negative integer as a negation | `Tests  1 failed | 1 passed (2)` / AssertionError on the emitted text | (constant -> scalar), (expression -> function): a recursive term with an operator table | Combine Functions (one walk writes the term and records each name's sort)
  - 3 | writes logical and arithmetic negation as SMT-LIB not and unary minus | `Tests  1 failed | 2 passed (3)` / Error: toSmtLib does not emit not yet | (case) | none
  - 4 | declares a logical constant as an unconstrained symbol and gives each side of an equality the sort of the other | `Tests  1 failed | 3 passed (4)` / Error: toSmtLib does not emit equal yet | (case), (statement -> recursion): emission repeats until the sorts settle | Extract Function (knownSorts)
  - 5 | writes an inequality as SMT-LIB distinct | `Tests  1 failed | 4 passed (5)` / Error: toSmtLib does not emit notEqual yet | (unconditional -> if) | none
  - test-after | writes the arithmetic of an assignment obligation with SMT-LIB +, - and * under <= | pins the operator table
  - 6 | answers unsat for an obligation that holds | `Tests  1 failed | 6 passed (7)` / Error: not implemented: decide | (nil -> constant) | none
  - 7 | answers sat with a model of bigint and boolean values under the program names | AssertionError: expected { status: 'unsat' } to deeply equal { status: 'sat', ...(1) } | (constant -> scalar), (unconditional -> if): dynamic import, one solver per decision, model read back; dispose stops z3's threads | Extract Function (readModel), Replace Record with Function (killThreads closure)
  - 8 | answers unknown with reason timeout when z3 runs out of the budget | `Tests  1 failed | 8 passed (9)` / TestTimeoutError | (unconditional -> if), z3 timeout from the budget | none
  - test-after | settles two decisions requested together, each with its own answer | z3-solver's own lock already ordered the checks
  - 9 | answers unknown from the watchdog when z3 does not stop by itself | `Tests  1 failed | 10 passed (11)` / TestTimeoutError | (unconditional -> if): race against a timer that stops z3's threads | none
  - 10 | starts the budget of a decision only when the decision before it has settled | `Tests  1 failed | 11 passed (12)` / Error: Z3 threads were terminated | (variable -> assignment): each decision chained on the one before | Rename Function (decideNow)
  - test-after | returns without error when dispose is called a second time | E1
  - test-after | sets the z3 timeout on every call, so each of two decisions in a row times out by itself | AC3
  - 11 | answers unknown from the watchdog, and for every decision after it | AssertionError: received sat for the decision after the watchdog | (variable -> assignment), (unconditional -> if): a stopped flag | none (replaced the test-after "decides again after the watchdog has stopped z3", which hung)
- 2026-12-05 — build_T009 Verify: pass, exit 0 (typecheck, lint, test for smt; `nx show project smt` lists lint, typecheck, test, test-browser; tags `pkg:smt` plus the `npm:` tags Nx infers from package.json, as for calculus). `node tools/source-overlap.ts` clean on the README, sources and tests; `node tools/public-paths.ts` exit 0. Left for CI: `smt:test-browser` (runs `emit.test.ts` only) has never run; z3 has never run on Linux x64.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t009-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      28ms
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
- 2026-12-05 — orchestrator regression Verify of T001 (sidecar gsd-path-verify/task-t009-verify): pass, exit 0; output tail:
  ```
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t009-verify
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
- 2026-12-05 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t009-verify): pass, exit 0; output tail:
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
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t009-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      27ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t009-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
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
