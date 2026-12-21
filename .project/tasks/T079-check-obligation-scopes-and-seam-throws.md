---
id: T079
title: Give check's obligations their own scope from one walk, answer a seam that throws, and pin check's survivors
wave: 20
deps: [T073, T078, T080]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/shadowed-scopes.test.ts
  - packages/check/src/solver.test.ts
  - packages/check/src/seam-failures.test.ts
  - packages/check/vitest.browser.config.ts
  - packages/check/README.md
  - packages/check/docs
---

# T079 — Give check's obligations their own scope from one walk, answer a seam that throws, and pin check's survivors

## Context

T025's closing review of fa9edc8..e341dc4 (2026-12-21) found `check` turning false obligations into proved results,
against prohibition N2 under SC6 (owned in PLAN.md's Intent coverage by T020 and T025), and related defects; the code at
the recovery base ecc579d is unchanged since e341dc4. Finding 102 (blocker, a T072 regression), with G2-1 and G2-2 of
the same root: `scopedTypes` (`packages/check/src/declared.ts`) gives the program's types to every obligation that is
not a loop's own and to every `invariant on entry`, but inside a loop body calculus keeps the local block's names, so the
program's subrange or kind is applied to the block's variable. Re-run at ecc579d: program `k: 50..100`, a local block
declaring `k: 0..3 := 0` around an outer loop whose body holds an inner loop with entry invariant `49 < k`: the inner
`invariant on entry` comes back `proved by the solver` with the premise "subrange assumption", and `proved over a
domain`; program `x: 0..3`, a local `x: integer := 5`, an outer loop guarded by `x = 5` around an inner loop with
invariant `x <= 3`: the inner entry is proved by the solver and over a domain (G2's open-code-review probe); a narrowing
`m := k` inside such a loop body (both `50..100` in the program) is proved where the local `k` is `0..3` (G2-1); and
local booleans `b`, `c` with integer domain entries prove an inner entry `b = c` over a domain that boolean entries
refute, so finding 55 is not closed in that position (G2-2). Finding 96 (major; Lars, 2026-12-21: "Finding 96: fix it in
this milestone"): `loopScopes` (`declared.ts`) repeats the walk of `loopsIn` (`loops.ts`), and `decideObligations`
(`decide.ts`) indexes both by `loop - 1`, so a mismatch gives one loop another loop's subrange. Finding 97 (minor): a
seam whose `loadSolver`, `adapter.decide` or `dispose` throws synchronously still rejects `check()` (`solver.ts`;
`dispose` measured, the other two read), the rest of finding 68. Finding 93 (major): mutation run 50696882398 left 17
`check` survivors with no killing test (the parked record at `<scratchpad>/t025-park-3/`): `isOfAnotherKind` at
`decide.ts` 250-251 (4 mutants), the entry-obligation side of `scopedTypes` at `declared.ts` 64 (5), the `budgetMs` and
`seed` range wording at `options.ts` 43 and 64 (2), the `null` and non-bigint `min` domain-entry checks at `options.ts`
104-105 (2), the quantifier rebuild at `parts.ts` 30:12, the one-point and subrange-assumption premise wording at
`results.ts` 110 and 116 (2), and the premise-number match at `transfer.ts` 387:7. This task also holds the `check`-level
regression tests of findings 101 (fixed in calculus by T078), 103 and 113 (fixed in smt by T080), each the reviewer's
probe through `check`.

## Approach

- Findings 102, G2-1, G2-2: an obligation's names are read in the scope its predicate speaks in. Where check cannot
  establish that scope for an obligation, it assumes no subrange for a name whose declarations differ across the
  program's scopes, and it refuses an obligation whose domain entry's kind differs from any declaration of that name,
  with the declared reason T072 added. Reading fewer types may make check refute or refuse where it proved before; that
  is the safe direction. Change no `calculus` file.
- Finding 96: whatever check needs per loop comes from one walk. `loops.ts` exports
  `loopsOf(program: Program): readonly Loop[]`, with
  `type Loop = { readonly repetition: Repetition; readonly types: ReadonlyMap<string, VariableType> }` (the loop's
  statement and the declared types of the scope it stands in, in the order calculus numbers loops), and
  `loopOf(loops: readonly Loop[], obligation: Obligation): Loop | undefined`, the one place that turns an obligation's
  `loop` number into an entry. `loopsIn` and `loopScopes` go; `decideObligations` (the repetition for the loop values)
  and the scope rule (the types) both read the same `loopsOf` result through `loopOf`, and no other source line indexes
  by `loop - 1`. A test titled `gives each loop its own repetition and scope from one walk` in
  `shadowed-scopes.test.ts` calls `loopsOf` on nested loops inside local blocks and checks each entry pairs a loop with
  its own scope.
- Finding 97: a synchronous throw from `loadSolver` answers `solver not available`, from `adapter.decide` answers
  `solver failed`, and from `dispose` leaves the results as they are, the same answers T073 pinned for a rejection.
- Finding 93: kill each survivor with a test of behaviour, or remove its code. Record each position at e341dc4 in the
  Log as a top-level line of its own, in exactly this form: `- survivor <file>:<line>: killed by <test title>` or
  `- survivor <file>:<line>: removed`, for the 11 positions `decide.ts:250`, `decide.ts:251`, `declared.ts:64`,
  `options.ts:43`, `options.ts:64`, `options.ts:104`, `options.ts:105`, `parts.ts:30`, `results.ts:110`,
  `results.ts:116` and `transfer.ts:387` (the Verify counts them).
- Regression tests: each probe below, through the solver and over a domain. The solver cases go in the Node.js-only
  `solver.test.ts` (z3 is not offered in a browser); the domain and sampling cases in `shadowed-scopes.test.ts`. A new
  Node.js-only file must be added to the `exclude` list of `packages/check/vitest.browser.config.ts`. The reviewers
  cross-checked 103 with the interpreter; `check` may depend only on `calculus` and `smt` (`eslint.config.ts`), so the
  cross-check in these tests is `calculus`'s `evaluate` in the same state.
- Update the README and docs where they describe how types and domain entries apply to obligations.
- T078 and T080 land first. `loops.test.ts` must stay fast enough for T046's Verify
  (`nx run check:test -- loops.test --testTimeout=1000`).
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`). Never run
  StrykerJS, `test-browser` or `npm run check` locally. Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or
  `NX_DAEMON=false`. No drive-letter or home-folder path in the Log or any committed file. Everything committed is
  public (AGENTS.md). Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- `@nuenen/smt`'s `toSmtLib(obligation, declared?)` throws a `TypeError` when the two sides of an equality or
  inequality both have a known sort and the sorts differ (a declared name, an undeclared name already used with one sort,
  a quantifier dummy, which is `Int`, a literal or a compound term), and when a free name or a dummy is spelled `true`
  or `false`. `check` answers each such obligation from the solver as refused with the reason
  `obligation not expressible in SMT-LIB`.

## Intent coverage

- None

## Acceptance criteria

1. (Finding 102) The two inner-entry programs of the Context come back, for the inner `invariant on entry`, refuted or
   refused by the solver and over a domain (`k` in `-5..120`; `x` in `0..10`), never proved.
2. (G2-1) The narrowing program's `subrange narrowing` obligations come back refuted or refused by the solver and over
   a domain, never proved.
3. (G2-2) Local booleans `b`, `c` with integer domain entries give the inner entry `b = c` refused with the declared
   reason for a wrong-kind entry; with boolean entries it is refuted.
4. (Finding 96) `loopsIn` and `loopScopes` are gone; `loops.ts` exports `loopsOf` and `loopOf` as the Approach gives
   them; both the loop values and the scope rule read one `loopsOf` result through `loopOf`; at most one non-test source
   line in `packages/check/src` holds `loop - 1`; and `shadowed-scopes.test.ts` holds the test
   `gives each loop its own repetition and scope from one walk`.
5. (Finding 101, check side) For T078's program, at least one obligation is refuted by the solver and over a domain
   (`x` and `x1` in `0..8`) for the postcondition `x = 6`; for `x = 5` none is refuted.
6. (Finding 103, check side) Each of: `b` boolean, body `skip`, postcondition `not (K = b) or K < 2`; nothing declared,
   `K or K < 2`; `0 = false`; `forall d: 0 <= d < 1: d = false` comes back refused by the solver, never proved, refused
   or refuted over a domain, and `evaluate` gives no truth value in a state the test names.
7. (Finding 113, check side) The postcondition with nested dummies named `true` and `false` comes back refused by the
   solver, and refuted over a domain and by sampling, never proved.
8. (Finding 97) `seam-failures.test.ts` shows each of the three synchronous throws answered as the Approach says.
9. (Finding 93) The Log holds one `- survivor <file>:<line>: killed by <test title>` or `- survivor <file>:<line>:
   removed` line for each of the 11 positions the Approach lists (the 17 mutants).
10. `check` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/check/src/shadowed-scopes.test.ts && ! rg -q 'loopScopes|loopsIn' packages/check/src && rg -q 'export function loopsOf\(' packages/check/src/loops.ts && rg -q 'export function loopOf\(' packages/check/src/loops.ts && test "$(rg -o 'loop - 1' packages/check/src -g '!*.test.ts' | wc -l)" -le 1 && rg -q -F 'gives each loop its own repetition and scope from one walk' packages/check/src/shadowed-scopes.test.ts && test "$(rg -I -o '^- survivor (decide\.ts:25[01]|declared\.ts:64|options\.ts:(43|64|104|105)|parts\.ts:30|results\.ts:(110|116)|transfer\.ts:387): (killed by |removed)' -g 'T079-*.md' .project/tasks | rg -o '^- survivor [a-z]+\.ts:[0-9]+' | sort -u | wc -l)" -eq 11 && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-12-21 — created by planner (sixth build repair at recovery base ecc579d; findings 102 with G2-1 and G2-2, 96,
  97 and 93 of T025's closing review of fa9edc8..e341dc4, and the check-level tests of 101, 103 and 113)
- 2026-12-21 — revised by planner for plan panel F2 and F5 (Lars, 2026-12-21: "1: OK"): finding 96's one walk is
  `loopsOf` with `loopOf` as the only lookup by loop number, read by both consumers and covered by a named test; the
  survivor Log lines get a fixed form; acceptance 4 and 9 and the Verify check both
