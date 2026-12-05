# Wave panel

Mode: detected
Wave: 3
Cycle: 2
Families: deepseek
Actionable: 0
Warnings: 0
Conflicts: 0

## Actionable

- none

## Warnings

- none

## Conflicts

- none

## By family

# Panel — wave 3, cycle 2

- Family: deepseek
- Model: opencode/deepseek-v4.1-flash-free
- Depth: full

## Findings

- none

## Summary

T038's change is exactly the repair cycle 1 prescribed: `constantNames` (`packages/calculus/src/index.ts:424-453`) now feeds the `taken` set of `freshName` with every logical constant in the range, the term and the mapped values (`index.ts:275-283`), the pinned test expects the dummy `i2` (`packages/calculus/src/constants.test.ts:112-133`), and the new test compares `evaluate` of the `wlp` with `evaluate` of the predicate after `y := i` in `{ n: 2n, i: 0n, i1: -1n }` (`constants.test.ts:135-151`), so the cycle 1 case is gone; the canonical blocker stands because the rename trigger still reads only `freeNames` of the mapped values (`index.ts:273-274`), so a value holding `constant('i')` is inserted under the binder `i` unrenamed (`index.ts:262-266`) and `evaluate` reads the constant from the dummy's state entry (`index.ts:472-475`), and I found no second capture path: a value's free variables and `entry(x)` already trigger the rename, a renamed dummy avoids every free and constant name of the range, term and values, and a nested binder that meets the fresh name is renamed in turn, while the remaining constant/dummy and constant/variable collisions are in the input and the one-shape range limit are the warnings the review already carries. The T008 items the review passes hold at the files — AC2's division values, exact divide and divisor 0 (`division.test.ts:20-158`; `index.ts:633-647`), AC3's narrowing/widening and E7 at 0, 10, -1 and 11 (`subrange.test.ts:43-131`; `index.ts:686-764`), AC4's `assign` refusal and untouched constants (`constants.test.ts:74-110`; `index.ts:196-206`), AC5's `cand`/`cor` definedness and the two evaluate cases (`conditional.test.ts:47-91`; `index.ts:335-350`), IF2's subrange type, `ObligationName` and fixed order (`index.ts:655-714`), and IF3's exports and constant lookup (`index.ts:52-66, 80-94, 308, 465, 467`) — and so does T009: the `pkg:smt` project with `typecheck`, `test`, `test-browser` and inferred `lint` (`packages/smt/project.json:1-53`), the dependency and optional peer (`packages/smt/package.json:18-28`), the six full-text emission tests (`emit.test.ts:38-147`), two queued decisions, the model `{ x: -3n, done: true }` and the per-call timeout (`z3-adapter.test.ts:61-125`; `z3-adapter.ts:58`), the high-level route with dynamic import, unsat/sat/timeout, idempotent `dispose` and the watchdog test last (`z3-adapter.test.ts:46-148`; `z3-adapter.ts:19-40, 80-87`), and IF1-IF4. SC1, SC3 and SC5's shares hold, and I found no record line the evidence contradicts beyond the two full cache replays the review already warns about.
