---
id: T051
title: Make check's deciders honour subranges, validated options and the one-point guard
wave: 18
deps: [T050, T053]
status: done
agent: build_T051
base: ab24b9286810f494ec306706a11b08ee97c48fd2
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/options.test.ts
  - packages/check/src/one-point.test.ts
  - packages/check/src/subrange-domains.test.ts
  - packages/check/README.md
  - packages/check/docs
---

# T051 — Make check's deciders honour subranges, validated options and the one-point guard

## Context

T025's first milestone review (2026-12-19, findings by number as T025's record numbers them) found these `@nuenen/check` defects: the solver and domain routes leave out subrange types, so a refutation can
name a state outside the declared range (finding 7, `decide.ts:119`, `:143-172`); a time budget of 0, above about 24.8
days, fractional or NaN breaks the solver for every later obligation or reads as `solver not available` (finding 8,
`decide.ts:94`, `:119`); options select the decider by silent precedence, and `correctness: 'Total'` drops the variant
obligations (finding 12, `results.ts:20-28`, `decide.ts:48`, `:109-121`); the one-point rule proves obligations z3
refutes in their own form (finding 13, `one-point.ts:22-40`); sampling draws names declared in a `local` block as
unbounded integers (finding 33, `decide.ts:58`, `:195`); and a synchronous throw in `toSmtLib` rejects the whole
`check()` while every solver failure reads as `solver not available` (finding 34). The security audit of the milestone
range (2026-12-19) gated on the SMT-LIB name injection that T053 closes in `smt`; this task shows it closed at the
`check` seam. Lars, 2026-12-19, "1-3: OK", item 2 of which reads, for finding 13: tighten the one-point rule's guard so
"proved by the solver" holds as documented; premise 1 is not widened.

## Approach

- Test-first per finding (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`); reproduce each finding's probe
  (Context and the acceptance criteria give them) first.
- Finding 7 and 33: the solver, domain and sampling routes read each name's declared type, a `local` block's
  declarations included, so no counterexample or sample lies outside a subrange.
- Finding 12: an option combination either runs as the README documents or rejects `check()` with an error naming the
  options; an unrecognised `correctness` value rejects. Required test 7 (a sample budget of zero comes back `refused`)
  keeps its behaviour.
- Finding 13: apply the one-point rewrite only where the rewritten obligation and the obligation as written have the same
  answer in z3's reading, so `x = 1 and 10 div x >= 0` (the finding's probe) is never proved by the solver through the
  rewrite. Premise 1's text does not change.
- Finding 34: a throw from `toSmtLib` refuses that obligation with a declared reason, and a solver that loaded but
  failed refuses with a reason other than `solver not available`; add each reason to `refusalReasons` and to
  `packages/check/docs/results.md`.
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or
  skipped; every proved result carries its premises.
- Findings 14, 15 and 16 (copied name functions, the guessed obligation layout, the hand-written Worker transfer) are
  deferred to the next milestone; T052 takes finding 35 and the cosmetic items.
- Update the check README's options table and `docs/` in this change; run `node tools/source-overlap.ts` on every
  edited document. Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is
  public (AGENTS.md). Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- `@nuenen/calculus` exports `type Correctness = 'total' | 'partial'`; `ObligationName` and
  `Obligation = { readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }` keep their
  current members and shape.
- `@nuenen/smt` `toSmtLib(obligation)` throws a `TypeError` naming the name when a variable, constant, `entry` or
  quantifier dummy name in the obligation contains `|` or `\`, and emits every other name as before.
- `createZ3Adapter().decide(smtLib, budgetMs)`: `budgetMs` 0 means no time limit and no watchdog; a whole number from 1
  to 2147482647 sets z3's timeout and a watchdog at the budget plus 1000 ms; any other value (negative, fractional,
  NaN, above 2147482647) rejects the returned promise with a `RangeError` naming `budgetMs` and leaves the adapter
  usable for later calls. `@nuenen/check` accepts the same `budgetMs` values and rejects `check()` with a `RangeError`
  naming `budgetMs` for any other, before loading the solver.

## Intent coverage

- None

## Acceptance criteria

1. (Findings 7, 33) `packages/check/src/subrange-domains.test.ts` shows `y: 0..1` with a false obligation refuted with a
   counterexample inside `0..1` through the solver and over a domain wider than the subrange, and sampling of a program
   with a subrange `local` declaration drawing only values inside it.
2. (Findings 8, 12) `packages/check/src/options.test.ts` shows `budgetMs` of 0 and a whole number accepted, and -1, 1.5,
   NaN and 2147482648 rejecting `check()` with a `RangeError` naming `budgetMs`; `domain` with `samples`, and
   `correctness: 'Total'`, each rejecting with an error naming the option; and each other combination the README's
   options table lists running as it states.
3. (Finding 13) `packages/check/src/one-point.test.ts` shows the finding's probe not proved by the solver, and an
   obligation the one-point rule still rewrites coming back proved with premises 1 and 2.
4. (Finding 34, security audit) A test shows an obligation over a variable whose name contains `|` refused with a
   declared reason while the other obligations of the same `check()` call are still decided, and no `check()` result
   for that program reads `proved by the solver` for a false obligation; a solver failure after loading refuses with a
   reason other than `solver not available`.
5. `check` passes `typecheck`, `lint` and `test`; the README's options table and `packages/check/docs/results.md` list every refusal
   reason in `refusalReasons`.

## Verify

```bash
npm ci && ls packages/check/src/options.test.ts packages/check/src/one-point.test.ts packages/check/src/subrange-domains.test.ts && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 7, 8 (check side), 12,
  13, 33, 34)
- 2026-12-20 — build_T051 (coder). Measured at HEAD ab24b92 before any edit, each finding still open: budgets -1,
  1.5, NaN, 2147482648 resolved `check()` (no rejection); `domain` with `samples`, `seed` alone and
  `correctness: 'Total'` resolved; `y: 0..1` over domain -3..3 refuted `y >= 1` at `y = -3` and refuted `y <= 1`;
  through z3 `y <= 1` came back `refuted`; sampling a local `k: 0..1` refuted `variant positive while a guard holds`;
  the finding 13 probe came back `proved by the solver`; a variable named `a|b` made the whole `check()` reject with
  smt's TypeError (T053's refusal reached the seam as a rejection); a loaded solver that rejected read
  `solver not available`.
  tddux cycles (one RED per test, then GREEN, refactor none unless noted):
  options.test.ts: RED budget rejects -1 / 1.5 / NaN / 2147482648 ("promise resolved instead of rejecting"); RED
  domain with samples; RED seed without samples; RED correctness 'Total'. GREEN: new `src/options.ts`
  `refuseInvalidOptions`, called first in `check()` (the workers check moved there unchanged). PIN: budgets 0, 1 and
  2147482647 reach the solver; total correctness refutes the non-moving step; loadSolver with workers stays in the
  calling thread; a domain under budget 1 enumerates.
  subrange-domains.test.ts: RED domain counterexample (got `y: -3n`); RED domain proof (got refuted); RED local
  subrange sampling (got refuted); RED z3 proof of `y <= 1` (got refuted); PIN z3 refutation of `y > 0` at `y = 0`.
  GREEN: new `src/declared.ts` (`declaredTypes`: program and local-block types, a name declared with two types left
  untyped; `withinSubranges`: `not ranges cor predicate` for the solver), `decide.ts` clamps domain entries to the
  subrange (an empty cut refuses `empty or inverted domain`) and samples from the merged types. The two z3 tests skip
  where `window` exists, since the browser project includes this file and z3 is not offered there.
  solver.test.ts: RED `a|b` obligation refused while the narrowing of `x` is still proved; RED loaded-solver failure
  reads `solver failed` (this test's old expectation `solver not available` changed, as the Approach for finding 34
  asks); RED required test 8 with the two new reasons. GREEN: `solver.ts` returns a refusal reason
  (`solver not available`, `obligation not expressible in SMT-LIB` from a throw in `toSmtLib`, `solver failed` from a
  rejected decide); both reasons added to `refusalReasons`.
  one-point.test.ts: PIN the spec-statement increment still proved by rule with premises 1 and 2; RED the finding 13
  probe (got `proved by the solver`). GREEN: `withoutQuantifier` rewrites only when calculus `definedness` of the
  quantified term is literally true. The probe now comes back `refused`, `quantifier range not declared` (the
  as-written quantifier has range `true`), so it never reaches z3; premise 1's text is unchanged.
  Docs: README options table added (every option, its values, what it does, and the rejected combinations) plus the
  refusal reason list; `docs/results.md` lists eight reasons and the subrange reading. `node tools/source-overlap.ts`
  on README.md and docs/results.md: `[OK] no run of 8+ words shared with the store` for each (after the last edit).
  No mutant is claimed killed by T051.
  Verify (without `npm ci`): `ls` of the three test files OK; `npm exec -- nx run-many -t typecheck lint test -p check`
  passed, 13 files, 189 tests.
  Caveat for the reviewer: with the tighter guard, a frame quantifier whose term holds a partial operator (for example
  a program postcondition `10 div x = 10` after a statement that sets `x` to 1) is no longer rewritten, so it is
  refused rather than proved; this is the z3 reading the Approach names.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
  ```
  a different dependency.
  
  Run `npm audit` for details.
  packages/check/src/one-point.test.ts
  packages/check/src/options.test.ts
  packages/check/src/subrange-domains.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      33ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T016 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T018 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      33ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T020 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      33ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
  ```
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             9/9 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  ```
- 2026-12-20 — orchestrator regression Verify of T044, T045 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T046 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
  ```
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  
  [7m[1m[32m NX [39m[22m[27m  [32m1 task: 1 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      917ms
    Cache:             0/1 hit (0%)
    Critical path:     890ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run npx
  npm notice run nx run check:test -- loops.test --testTimeout=1000
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t051-verify): pass, exit 0; output tail:
  ```
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
