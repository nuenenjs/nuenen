---
id: T078
title: Keep calculus's saved names apart from every name in use, prune facts by one rule, and pin its survivors
wave: 20
deps: [T071, T073]
status: in-progress
agent: build_T078
base: 3e1261fd9b96b147087254a9acaeae66c71c1251
worktree: .
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/shadowed-names.test.ts
  - packages/calculus/src/exit-readings.test.ts
  - packages/calculus/README.md
  - packages/calculus/docs
  - packages/check/src
---

# T078 — Keep calculus's saved names apart from every name in use, prune facts by one rule, and pin its survivors

## Context

T025's closing review of fa9edc8..e341dc4 (2026-12-21) found a calculus path that makes a wrong program come back
proved, against prohibition N2 under SC6 (owned in PLAN.md's Intent coverage by T020 and T025), and four related
defects. The code at the recovery base ecc579d is unchanged since e341dc4. Finding 101 (blocker): `localScope`
(`packages/calculus/src/index.ts`) picks the fresh name that keeps a shadowed outer value apart from the goal's and the
block's names only, not from `place.taken`, so it can pick a name the program already uses; T071's facts carried into
the block then contradict the precondition and every obligation holds. Re-run at ecc579d: variables `x` and `x1`,
precondition `x = 5 and x1 = 7`, body `local x := 0` around a loop that counts `x` up to 3, postcondition `x = 6` (and
`x = 7`): all six obligations come back `proved by the solver`, and every obligation holds on an evaluated grid, while
the outer `x` is 5 after the block; without `x1` in the precondition the exit obligation is refuted. Finding 104
(major): the rule for the precondition's facts that still hold has two copies, in the local-block case of
`obligationsWithin` and in `loopObligations`; the local copy must test `assigned` before it renames, and a copy that
drifts lets an incorrect program prove. Finding 105 (minor, incompleteness): finding 60 still fails when the outer value
comes from an assignment: precondition `true`, body `x := 5` then the same shadowing block, postcondition `x = 5`, a
correct program, gives a false exit obligation (re-run: `invariant and negated guards give the goal` fails on the grid).
Finding 106 (minor): in `exit-readings.test.ts`'s positivity test (`the predicate given to a weakest precondition`), the
repetition and abort rows find no marker position, so `not.toContain(false)` asserts nothing for them. Finding 94
(major): mutation run 50696882398 left five calculus survivors with no killing test (`docs/records/mutation/calculus.md`,
"After the closing review fixes", in the parked record at `<scratchpad>/t025-park-3/`): the local-block fact filter at
`index.ts` 1118:19 (`every` against `some`, 2 mutants), `changedNames`' local case at 1368:9, `sameExpression`'s
`boolean` case label at 1709:10, and the `'exit'` loop reading against an empty mode string at 1743:16. Lars,
2026-12-21, "1-2: OK" on "(a) finish the review first, then repair once" and the fix of the blockers, the majors and
the correctness minors.

## Approach

- Finding 101: a saved name is fresh against every name in scope where the block stands: `place.taken`, the
  precondition's and assumption's names, the goal's and the block's. Fix it where the name is chosen, once.
- Finding 104: one rule decides which facts of the precondition still hold at a point, used by both the local block and
  the loop: a fact that names a name written before that point (or by the loop) is dropped, and only then are shadowed
  names renamed. Its home is one module-private function in `index.ts`,
  `factsStillHolding(precondition: Expression, written: ReadonlySet<string>): readonly Expression[]`; the local-block
  case of `obligationsWithin` and `loopObligations` both call it, and neither filters `conjuncts(place.precondition)`
  on its own. It stays out of the package's exports (no new public API); `shadowed-names.test.ts` exercises it through
  both callers in one test titled
  `drops a precondition fact that names a written name, in a local block and in a loop alike`.
- Finding 105: a correct program whose outer value comes from an assignment before the block must not get a false
  obligation. The fix must not carry in a fact that 101's probe or 104's test turns into a wrong proof; incompleteness
  is acceptable, a wrong proof is not.
- Finding 106: every row of the positivity test asserts a non-empty list of marker positions (give the abort and
  repetition rows a predicate shape that keeps the marker, or assert the empty list for a row where none can exist and
  say why in the test title).
- Finding 94: kill each of the five survivors with a test of behaviour, or remove its code; the fix above may move or
  remove the lines. Record each position at e341dc4 in the Log as a top-level line of its own, in exactly this form:
  `- survivor index.ts:<line>: killed by <test title>` or `- survivor index.ts:<line>: removed`, for lines 1118, 1368,
  1709 and 1743 (the Verify counts them).
- The regression test of 101 is the reviewer's probe as calculus can decide it: evaluate each obligation with
  `evaluate` over a grid of states that satisfy the precondition. The solver and domain tests of the same probe belong
  to T079, in `check`.
- `check` reads the obligations: T050's Verify (`-p calculus check`) runs at this landing. Restate a `check` test only
  where this change breaks it (a fresh name in a counterexample, say), with the reason in the Log; change no `check`
  source file. `loops.test.ts` must stay fast enough for T046's Verify.
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`). Never run
  StrykerJS, `test-browser` or `npm run check` locally: the orchestrator dispatches `mutate.yml` after this repair's
  fix tasks land and T025 records the run. Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`.
  No drive-letter or home-folder path in the Log or any committed file. Everything committed is public (AGENTS.md).
  Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 101) `packages/calculus/src/shadowed-names.test.ts` shows, for the Context's program, at least one
   obligation false in a state of the grid that satisfies the precondition for the postcondition `x = 6` and for
   `x = 7`, and every obligation true on the grid for the correct postcondition `x = 5`.
2. (Finding 104) `index.ts` defines `factsStillHolding` once and calls it from the local-block case and from
   `loopObligations`, no `conjuncts(place.precondition)` filter remains in `index.ts`, and the same test file holds the
   test `drops a precondition fact that names a written name, in a local block and in a loop alike`, showing such a fact
   carried neither into a shadowing block nor past a loop.
3. (Finding 105) The same file shows the program `x := 5`, then the shadowing block, postcondition `x = 5`, with every
   obligation true on the grid.
4. (Finding 106) Every row of the positivity test in `exit-readings.test.ts` asserts a non-empty list of marker
   positions, or the row's title says why the list is empty and the test asserts that.
5. (Finding 94) The Log holds one `- survivor index.ts:<line>: killed by <test title>` or `- survivor index.ts:<line>:
   removed` line for each of lines 1118, 1368, 1709 and 1743 (the five mutants at four positions).
6. `calculus` and `check` pass `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/calculus/src/shadowed-names.test.ts && test "$(rg -o 'factsStillHolding\(' packages/calculus/src/index.ts | wc -l)" -ge 3 && ! rg -q 'conjuncts\(place\.precondition\)' packages/calculus/src/index.ts && rg -q -F 'drops a precondition fact that names a written name, in a local block and in a loop alike' packages/calculus/src/shadowed-names.test.ts && test "$(rg -I -o '^- survivor index\.ts:(1118|1368|1709|1743): (killed by |removed)' -g 'T078-*.md' .project/tasks | rg -o 'index\.ts:[0-9]+' | sort -u | wc -l)" -eq 4 && npm exec -- nx run-many -t typecheck lint test -p calculus,check
```

Heavy: no

## Log

- 2026-12-21 — created by planner (sixth build repair at recovery base ecc579d; findings 101, 104, 105, 106 and 94 of
  T025's closing review of fa9edc8..e341dc4)
- 2026-12-21 — revised by planner for plan panel F1 and F5 (Lars, 2026-12-21: "1: OK"): finding 104's one function is
  named `factsStillHolding`, both callers use it and a named test covers it; the survivor Log lines get a fixed form;
  acceptance 2 and 5 and the Verify check both
