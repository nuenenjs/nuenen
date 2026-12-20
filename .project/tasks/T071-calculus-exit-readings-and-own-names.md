---
id: T071
title: Pin calculus's exit readings, make the loop reading explicit and read only a program's own names
wave: 20
deps: [T050]
status: pending
agent: null
base: null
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
