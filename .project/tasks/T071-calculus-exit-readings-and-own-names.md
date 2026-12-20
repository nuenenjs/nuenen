---
id: T071
title: Pin calculus's exit readings, make the loop reading explicit and read only a program's own names
wave: 20
deps: [T050]
status: done
agent: build_T071
base: ead98f1b554d7a9ac0df63ab7ac6a3a82f36d5d5
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/exit-readings.test.ts
  - packages/calculus/src/prototype-names.test.ts
  - packages/calculus/README.md
  - packages/calculus/docs
---

# T071 — Pin calculus's exit readings, make the loop reading explicit and read only a program's own names

## Context

T025's second milestone review (2026-12-20, over e564abb...44c707a) left five `calculus` findings open; the code at the
recovery base 1c2a070 is unchanged since. Finding 48 (major): 66 mutants of `mutate.yml` run 50624361324 have no
killing test in the code T050 added (`docs/records/mutation/calculus.md`, "After the milestone review fixes", in the
parked record T025 re-applies): the reading of a loop at its exit (`atExit`, `packages/calculus/src/index.ts` lines
1312 to 1325), where a mutant that returns the predicate unchanged survives, so the fix of finding 2 is unpinned;
`changedNames`' local, compose and repetition cases (lines 1334 to 1349); `sameExpression`'s cases (lines 1659 to 1681);
a local block's saved names kept out of the fresh names (lines 1109 to 1111); the specification statement's taken
names and entry starts in its frame narrowing (lines 1150 and 1164); the inner loop's total reading (line 1275); a
constant at or below a subrange's bounds (line 1374); and a quantifier range whose bounds sum below the limit while
their difference passes it (line 856). Finding 57 (major): `weakest`'s optional `exits` set (line 1696 on) switches how
a repetition is read, by its invariant or at its exit, by whether the argument is passed at all, which has nothing to
do with what the set holds. Finding 60 (minor): a loop inside a local block that shadows an outer name gets an exit
obligation that cannot be proved (around lines 1093 to 1123 and 1231 to 1257); re-run at 1c2a070: precondition
`x = 5`, a local `x` counted from 0 up to 3, postcondition `x = 5`, and check refutes "invariant and negated guards give
the goal" for this correct program. Finding 61 (minor): a name such as `__proto__` reads `Object.prototype` through
`place.variables[...]` (lines 1055, 1169, 1377); re-run at 1c2a070: assigning to an undeclared `__proto__` yields a
"subrange narrowing" obligation whose bounds are integers with no value. Finding 62 (minor): `atExit` and
`frameNarrowing` write "for every value" as fresh free names, which is sound only while every `weakest` case keeps the
predicate in a positive position, and nothing states or tests that. These obligations feed check's proved results
(SC6, prohibition N2), which INTENT's Intent coverage assigns to other tasks. Lars, 2026-12-20, "1: OK".

## Approach

- Finding 48: a test kills each listed survivor group, or T025 records an equivalence with its reason; never exclude
  code from `mutate`, add a disable comment or lower a threshold to close one. Positions are in run 50624361324's
  sources, which are the sources at 1c2a070.
- Finding 57: make the repetition's reading an explicit choice that `weakest`'s callers name, not the presence of an
  optional set; `wp`, `wlp` and `obligations` keep their results.
- Finding 60: tie the renamed outer name to its value outside the block, so the exit obligation of a correct program
  holds; the obligation must stay false in every bad state T050's `obligation-coverage.test.ts` builds.
- Finding 61: read every name lookup on a program's or a block's declarations as an own property, in each place that
  indexes a declarations or variables record by a name.
- Finding 62: state the positivity rule beside `atExit` and `frameNarrowing` in one line, and add a test that fails
  when a `weakest` case puts the predicate in a negative position.
- check reads these obligations; T072 runs after this task and owns check's tests. Keep the exported API and the
  obligation names as they are; update the README and docs only where a stated rule changes.
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`); start findings
  60 and 61 from the probes above as failing tests. Never run StrykerJS, `test-browser` or `npm run check` locally:
  the orchestrator dispatches `mutate.yml` after this wave's fix tasks land and T025 records the run. Leave
  `packages/calculus/vitest.browser.config.ts` and `tsconfig.json` alone: the control skill's proof hashes them. Run
  Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md).
  Oracle firewall: never read, list, glob or search the git-ignored store; a law or semantic rule is stated in this
  repository's own words (AGENTS.md, What you write).

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 48) `packages/calculus/src/exit-readings.test.ts` holds tests that tell apart each survivor group the
   Context lists, among them a loop read at its exit whose obligation changes when `atExit` returns the predicate
   unchanged.
2. (Finding 57) No exported function's result changes, and `weakest` no longer picks the repetition's reading from
   whether an optional argument is present.
3. (Finding 60) A test shows the shadowing-loop program of the Context giving an exit obligation that holds in every
   state, while each bad state of `obligation-coverage.test.ts` still makes its obligation false.
4. (Finding 61) `packages/calculus/src/prototype-names.test.ts` shows names such as `__proto__`, `toString` and
   `constructor` read as undeclared names wherever the program does not declare them, with no obligation carrying a
   bound without a value.
5. (Finding 62) A test fails when a `weakest` case puts the predicate in a negative position, and the rule is stated
   beside `atExit` and `frameNarrowing`.
6. `calculus` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/calculus/src/exit-readings.test.ts packages/calculus/src/prototype-names.test.ts && npm exec -- nx run-many -t typecheck lint test -p calculus
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; findings 48, 57, 60, 61, 62 of T025's
  second milestone review)
- 2026-12-20 — coder build_T071. Measured at HEAD ead98f1 (no `packages/calculus` commit since 1c2a070, so the run's
  positions hold): the finding 60 probe as a test gives an exit obligation false in some state (RED, AssertionError
  false vs true); the finding 61 probes as tests give a `subrange narrowing` for an undeclared `__proto__` as an
  assignment target and as a frame name (RED, 2 of 10 cases); `toString` and `constructor` gave none, and a value
  named `__proto__` given to a subrange variable already gave a narrowing with both bounds written (the line 1377
  lookup cannot change a result), so those cases pin. Survivor list read from the run's report
  (`<scratchpad>/t025-review-2/mut-50624361324`): 66 open, as the Context lists.
- tddux cycles (functional core, assert by value; one test per cycle):
  - RED `a loop inside a local block that shadows an outer name > asks an exit obligation that holds in every state
    ...` fails: AssertionError. GREEN: the local case adds to the block's `precondition` each precondition conjunct
    that names a shadowed outer name and nothing assigned before the block, written with the saved name (a saved
    name keeps the outer value, so the fact holds of it). REFACTOR: none. `obligation-coverage.test.ts` passes
    unchanged, so each of its bad states still makes its obligation false.
  - RED `a name that only an object prototype holds > reads an assignment to an undeclared __proto__ ...` and
    `... in a specification statement's frame ...` fail: AssertionError (extra `subrange narrowing`). GREEN:
    `declaredType` reads a variables record only through `Object.hasOwn`, used at all three name lookups (assignment
    target, frame name, `staysInRange`'s source). REFACTOR: none. PIN: `toString`, `constructor`, the value case,
    and a program that declares `__proto__` as an own name still asks its narrowing.
  - Finding 57, refactor on a green bar: `weakest` takes a required `LoopReading` (`byInvariant` or
    `atExitOf(taken)`) in place of the optional `exits` set; every caller names it (`wp`, `wlp`, the postcondition
    obligation, a composition's goal and the step-keeps obligation read by invariant; a composition's `before` and
    the step-lowers obligation at the exit, as before). The suite stayed green, so no exported result changed.
  - Finding 62: one line beside `atExit` and `frameNarrowing` states that the reading is sound only while every
    `weakest` case keeps its predicate in a positive position. PIN `the predicate given to a weakest precondition >
    stays in a positive position through %s` (wp and wlp over each of the nine statement forms) and `... where an
    obligation reads it at a loop's exit`: a walker tracks the polarity of the logical constant `marker`; a case
    that put the predicate under `not`, left of `implies`, in a universal range or in a comparison would yield a
    negative position and fail the test.
  - Finding 48, PINs in `exit-readings.test.ts`, each reasoned from its mutants' diffs:
    - `a narrowing after a loop > reads the value the loop leaves ...` (pre x = 0, loop to 3 writing x and z, then a
      0..0 narrowing of x; false at x1 = 3): kills 1312:7 (true returns the predicate, read at x = 0: holds),
      1312:8 ArrayDeclaration and 1312:26 (no name read, same), 1312:8 MethodExpression (`every` is false as z is
      unread, same), 1321:5 and 1325:5 (no renaming, exit read at x = 0 is false, holds).
    - `... gives the value the loop leaves a name that no other name of the program holds` (declared x1 pinned to 0):
      kills 1322:13 (fresh name x1 collides with the precondition's x1, whose exit then cannot hold, so true).
    - `... leaves a name that a block in the loop declares for itself ...` (loop body compose > alternative > local u;
      holds in every grid state): kills 1334:5/10/19 (local falls into compose and throws, or to the default, which
      counts u), 1338:9 both, 1338:50, 1338:60 (u renamed or x not renamed: false at a grid state), 1341:5/10/21 and
      1343 (compose case lost: throws, or counts u, or no name), 1346:10, 1347:5/10/24 and 1349 (the default counts
      u, or no name). The outer loop itself takes the repetition case, so 1347 needs no nested loop.
    - `a specification statement's narrowing > reads the value the statement leaves inside a block ...`: kills
      1109:26, 1111:16, 1111:45, 1111:56 (saved x1 reused as the fresh name, which `before` writes as the outer x = 9:
      false).
    - `... gives the value the statement leaves a name that no program variable holds`: kills 1150:13 (fresh x1 reads
      the declared x1 = 50: false).
    - `... reads entry(x) as the value at the start`: kills 1164:7 (entry left unread: evaluates to undefined) and
      1164:42 (`new Map` of undefined throws).
    - `the step obligation of a loop whose body may abort > ...`: kills 1275:52 (`''` reads the inner alternative
      without its guard disjunction, so true at x = 1).
    - `a whole number given to a subrange variable > %d asks %j` (2..5): 1n kills 1374:12, 5n kills 1374:34.
    - `a quantifier range too wide to read one by one > ...` (-500001 to 500000): kills 856:5 (the sum is -1, so the
      mutant reads a million values and gives true).
    - `P and P is P > collapses ...` and `... keeps ... apart` through `simplify`: kill 1659:7 and 1659:33 (variable
      and constant x collapse), 1665:10, 1666:10, 1670:10, 1673:10, 1674:5/10/17, 1675:14 false and `''`, 1677:10,
      1678:5/10/20, 1680:9 false and `''`, 1681:9 EqualityOperator (a part joined with itself no longer collapses),
      1667:14 both, 1667:33, 1675:14 true and `||` (two names or negations collapse), 1680:9 true and each `||`
      form, 1681:9 true (quantifiers differing only in dummy, range or term collapse).
- Checks: `node tools/source-overlap.ts` on `index.ts`, `exit-readings.test.ts` and `prototype-names.test.ts`: [OK]
  each, exit 0; no README or docs change (no stated rule changed). `node tools/public-paths.ts` with the two new
  files intent-to-add: exit 0, then reset. `nx format:write --projects=calculus` applied.
- Verify (without `npm ci`): both `ls` paths exist; `npm exec -- nx run-many -t typecheck lint test -p calculus`
  exit 0, 20 files, 369 tests passed.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/calculus/src/exit-readings.test.ts
  packages/calculus/src/prototype-names.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      6.2s
    Cache:             4/6 hit (67%)
    Critical path:     6.1s (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T008 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T010 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T013 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      43ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T019 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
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
  ```
- 2026-12-20 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      64ms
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
- 2026-12-20 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-20 — orchestrator regression Verify of T038, T039 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 7 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      9.4s
    Cache:             7/9 hit (78%)
    Critical path:     9.4s (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
- 2026-12-20 — orchestrator regression Verify of T042 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      46ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
    Run duration:      5.5s
    Cache:             1/3 hit (33%)
    Critical path:     5.5s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T050 (sidecar gsd-path-verify/task-t071-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/calculus/src/obligation-coverage.test.ts
  packages/check/src/obligation-coverage.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      54ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T002 retired: superseded by T037
