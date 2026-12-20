---
id: T010
title: Cover every statement form and the loop obligations in calculus
wave: 4
deps: [T008]
status: done
agent: build_T010
base: 57a6c95f2a868726b6917d0cb291b6bf2f592acc
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/statements.test.ts
  - packages/calculus/src/loops.test.ts
  - packages/calculus/src/entry.test.ts
---

# T010 — Cover every statement form and the loop obligations in calculus

## Context

The builder covers the guarded command language: skip, abort, concurrent assignment, composition, alternative and repetition over guarded commands, local declarations, assertion points and specification statements, with an empty alternative aborting and an empty repetition skipping (`tracker/first-slice/spec.md`, Programs as values). A repetition has no computed transformer; it contributes five named obligations from its invariant and variant, with termination separate, and a loop obligation assumes only the precondition facts about names the loop body never assigns, while facts about logical constants may always be assumed. A specification statement's postcondition may name a changed variable's starting value as `entry(x)`; its weakest precondition is P conjoined with, for all values of the frame, Q implying A, with `entry(x)` then replaced by `x` (first-slice spec, Implementation Decisions). The builder refuses `entry` anywhere else, a logical constant in a statement or guard, and a constant and a variable sharing a name.

## Approach

- `wp` of every form equals `wp(S, true)` conjoined with `wlp(S, Q)`; test that identity per form.
- `obligations` returns the five loop obligations in a fixed order per loop, numbered by `loop`, and leaves out the two variant obligations under `'partial'`.
- Every builder refusal is an error naming the place: the statement or predicate where `entry` or a constant appeared, and both names for a clash, compared as exact case-sensitive strings.
- `entry(x)` for a variable outside the statement's frame is allowed and means `x`, since the statement leaves `x` unchanged.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Program values and obligations (T007 sets them): `program({ variables, precondition, body, postcondition })` returns an immutable `Program`, where `variables` is `Readonly<Record<string, VariableType>>` and `VariableType` is `'integer' | 'boolean'` until T008 adds subrange types. `obligations(program: Program, correctness?: 'total' | 'partial'): readonly Obligation[]` returns the obligations in a fixed order, total correctness by default, where `Obligation` is `{ readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }`. `ObligationName` starts as `'postcondition'`; T008 adds `'subrange narrowing'`, and T010 adds `'invariant on entry'`, `'step keeps the invariant'`, `'invariant and negated guards give the goal'`, `'variant positive while a guard holds'` and `'step lowers the variant'`, the last two left out under `'partial'`.
- Expression forms (T008 sets them): `forall(dummy: string, range: Expression, term: Expression)` and `exists(dummy, range, term)`, `cand(left, right)` and `cor(left, right)`, the integer operators `div`, `mod`, `quot`, `rem` and `exactDivide(left, right)`, `constant(name: string)` for a logical constant, `entry(name: string)` for a variable's starting value, `subrange(min: bigint, max: bigint)` as a `VariableType`, `definedness(expression: Expression): Expression` for the condition under which an expression is defined, and `evaluate(expression: Expression, state: State): bigint | boolean | undefined`, which returns `undefined` where the expression is not defined. `State` is `Readonly<Record<string, bigint | boolean>>` and holds logical constants by name.
- Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.

## Intent coverage

- SC4

## Acceptance criteria

1. (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20).
2. `packages/calculus/src/loops.test.ts` shows the five loop obligations by name in their fixed order, the two variant obligations left out under partial correctness, and a loop obligation that does not assume a precondition fact about a name the body assigns.
3. For every statement form a test shows `wp(S, Q)` equal to `wp(S, true)` conjoined with `wlp(S, Q)`.

## Verify

```bash
ls packages/calculus/src/statements.test.ts packages/calculus/src/loops.test.ts packages/calculus/src/entry.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-12-05T08:30Z — build_T010 implementation (coder, serial round, base 57a6c95). `packages/calculus/src/index.ts`
  adds `abort`, `guard` (`GuardedCommand`), `alternative`, `repetition`, `local` (`Declarations`), `assertion` and
  `specificationStatement`; `wlp` and `wp` share one transformer with a correctness argument and cover every form; the
  five loop obligation names join `ObligationName`, and `obligations` walks the body with what holds on the way in, how
  a predicate there reads at the start, the names assigned so far and the goal after each statement (this replaces
  `narrowingAssignments`, so a subrange narrowing inside a guarded command, a local block or a loop body is now stated
  too). New tests: `statements.test.ts`, `entry.test.ts`, `loops.test.ts`; two narrowing tests added to
  `subrange.test.ts`. Choices the contract left open, for the reviewer:
  - A non-empty repetition's `wlp` and `wp` are its invariant, made sufficient by its loop obligations; an empty one is
    skip, and yields no loop obligations.
  - The loop obligations, in order: precondition implies the invariant through the statements before the loop; facts
    and invariant imply every guard defined and each guard implying its step's precondition of the invariant; facts,
    invariant and every guard false imply the goal after the loop; facts, invariant and some guard imply the variant at
    least 0 (E9 has a variant of 0 meeting the bound); facts, invariant and variant equal to a fresh logical constant
    imply each guarded step's `wp` of the variant below that constant. "Facts" are the precondition's conjuncts whose
    free variables nothing before the loop and nothing in it assigns: stricter than "names the loop body never
    assigns", because a fact about a name assigned before the loop no longer holds there. Constants are never free
    names, so facts about them alone are always kept.
  - An alternative and a loop need every guard defined; a local block needs each declared value defined. An assertion
    is `P and Q` under `wp` and `P implies Q` under `wlp`; a specification statement's `wlp` is P implying the
    quantified part. A local block keeps an outer variable it shadows under a fresh name, so the predicate after the
    block still means the outer one.
  - `entry(x)` is replaced by a fresh variable before the frame is bound and substituted back by `x` afterwards, so
    `substitute` renames any frame dummy or inner dummy that would capture it (a swap reads back with dummies `x2` and
    `y2`). The variant's constant is fresh against every name in the program, constants and dummies included.
  - The builder refuses a logical constant as an assignment target (existing) and in a guard, but still accepts one in
    an assigned value: `constants.test.ts` and the capture probe both assign constants, and the criterion names target
    and guard only. Entry is refused in the program's precondition and postcondition, an invariant, a variant, a guard,
    an assigned value, a local declaration's value, an assertion and a specification statement's precondition. A
    constant clashing with a variable (declared, assigned, free in any predicate) or with a quantifier dummy is refused
    by `program`.
  - `evaluate` is unchanged. The identity test (AC3) runs over 25 states, so the specification statement there has an
    empty frame: `evaluate` cannot decide the frame's unbounded quantifier.
  - Seen, not changed: `wp(x := x div y, Q)` evaluates to `undefined`, not `false`, where `y = 0`, because `conjoin`
    joins definedness with `and`, not `cand` (behaviour from T008).
- 2026-12-05T08:30Z — lz-tdd cycle log (34 cycles, 10 test-after; summaries are Vitest's `Tests` line):
  - 1 | abort wlp true | red: Tests  1 failed (1) / Error: abort: not implemented | green: ({} -> nil) | refactor: none
  - 2 | abort wp false | red: Tests  1 failed, 1 passed (2) / AssertionError: value true, expected false | green: (unconditional -> if) one transformer with a correctness argument | refactor: none
  - 3 | alternative wlp | red: Tests  1 failed, 2 passed (3) / Error: guard: not implemented | green: (scalar -> array) | refactor: none
  - 4 | alternative wp | red: Tests  1 failed, 3 passed (4) / AssertionError on the missing disjunction | green: (unconditional -> if) | refactor: declined merging conjoin and disjoin
  - test-after | empty alternative aborts (E6)
  - 5 | alternative needs each guard defined | red: Tests  1 failed, 5 passed (6) / AssertionError | green: (statement -> statements) | refactor: none
  - 6 | guard refuses a logical constant | red: Tests  1 failed, 6 passed (7) / expected build to throw | green: (unconditional -> if) | refactor: none
  - 7 | repetition wlp is its invariant | red: Tests  1 failed, 7 passed (8) / Error: repetition: not implemented | green: ({} -> nil) | refactor: none
  - 8 | empty repetition skips (E6) | red: Tests  1 failed, 8 passed (9) / AssertionError | green: (unconditional -> if) | refactor: none
  - 9 | local replaces declared names by values | red: Tests  1 failed, 9 passed (10) / Error: local: not implemented | green: (expression -> function) | refactor: none
  - 10 | local keeps a shadowed outer variable | red: Tests  1 failed, 10 passed (11) / AssertionError | green: (variable -> assignment) fresh saved names | refactor: Substitute Algorithm (constantNames over subexpressions)
  - 11 | local needs each value defined | red: Tests  1 failed, 11 passed (12) / AssertionError | green: (statement -> statements) | refactor: none
  - 12 | assertion wlp | red: Tests  1 failed, 12 passed (13) / Error: assertion: not implemented | green: ({} -> nil) | refactor: none
  - 13 | assertion wp | red: Tests  1 failed, 13 passed (14) / AssertionError | green: (unconditional -> if) | refactor: none
  - 14 | specification statement wp | red: Tests  1 failed, 14 passed (15) / Error: specificationStatement: not implemented | green: (scalar -> array) | refactor: none
  - 15 | specification statement wlp | red: Tests  1 failed, 15 passed (16) / AssertionError | green: (unconditional -> if) | refactor: Extract Function (demand)
  - 16 | entry(x) in a postcondition read back | red: Tests  1 failed (1) / AssertionError: dummy x, expected x2 | green: (expression -> function) | refactor: Extract Function (freshNames)
  - test-after | swap without capture; E20 entry outside the frame
  - 17-25 | entry refused in program precondition, program postcondition, invariant, variant, guard, assigned value, local value, assertion, specification precondition | red: one per cycle, Tests  1 failed, k passed / expected build to throw | green: (statement -> statements) one refuseEntry each | refactor: none
  - 26 | constant and variable share a name (E19) | red: Tests  1 failed, 12 passed (13) / expected build to throw | green: (unconditional -> if) | refactor: Simplify
  - test-after | names compared case-sensitively (E19)
  - 27 | constant and quantifier dummy share a name | red: Tests  1 failed, 14 passed (15) / message named the variable, expected the dummy | green: (unconditional -> if) | refactor: none
  - 28 | five loop obligations by name and number | red: Tests  1 failed (1) / only the postcondition obligation | green: (statement -> statements) obligationsWithin | refactor: none
  - 29 | partial leaves out the variant obligations | red: Tests  1 failed, 1 passed (2) / AssertionError | green: (unconditional -> if) | refactor: none
  - 30-34 | the predicates of invariant on entry, step keeps the invariant, goal, variant bound, variant step | red: one per cycle, placeholder true / expected implies | green: (constant -> scalar) | refactor: declined extracting the shared antecedent
  - test-after | no precondition fact about an assigned name; constant facts kept; loops numbered in order; wp identity per form (9 cases); narrowing under a guard and in a local block
- 2026-12-05T08:30Z — checks: Verify (as written, from the worktree root in Git Bash, `NX_ISOLATE_PLUGINS=false`)
  exit 0, `npm ci` then 3 tasks succeeded, 0/3 from cache; Node.js Vitest project 193 tests passed;
  `<scratchpad>/capture-matrix.ts` reports `cases 608, failing cases 0`; `node tools/source-overlap.ts` OK on
  `index.ts`, `statements.test.ts`, `loops.test.ts`, `entry.test.ts`; `node tools/public-paths.ts` exit 0; Prettier
  run on the five changed files. Not run (CI): `test-browser`, `mutate`.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t010-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t010-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      1.6s
    Cache:             4/6 hit (67%)
    Critical path:     1.5s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T008 (sidecar gsd-path-verify/task-t010-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-05 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t010-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      25ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t010-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      29ms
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
