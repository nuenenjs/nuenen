---
id: T051
title: Make check's deciders honour subranges, validated options and the one-point guard
wave: 18
deps: [T050, T053]
status: pending
agent: null
base: null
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
