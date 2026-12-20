---
id: T072
title: Stop check proving over a misread scope, a malformed or wrong-kind domain entry, and unnamed premises
wave: 20
deps: [T052, T070, T071]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/local-scope.test.ts
  - packages/check/src/domain-entries.test.ts
  - packages/check/src/premises.test.ts
  - packages/check/README.md
  - packages/check/docs
---

# T072 — Stop check proving over a misread scope, a malformed or wrong-kind domain entry, and unnamed premises

## Context

T025's second milestone review (2026-12-20, over e564abb...44c707a) found two code paths in `check` that turn an
unproved obligation into a proved result, against prohibition N2 under SC6 (both owned in PLAN.md's Intent coverage by
T020 and T025), and three related defects; the code at the recovery base 1c2a070 is unchanged since. Finding 53
(blocker): `declaredTypes` (`packages/check/src/declared.ts`) gives a local block's subrange type to a free name the
program does not declare, and `withinSubranges` and `withinType` (`decide.ts`) then assume it. Re-run at 1c2a070:
precondition `k = 7`, body `local({ k: 0..3 := 0 }, skip)`, postcondition `k = 0`; the obligation `k = 7 => k = 0` is
false at `k = 7`, yet `check` returns `proved by the solver`, and with `domain: { k: 0..10 }` it returns
`proved over a domain` over `0..3`. Finding 54 (blocker): `refuseInvalidOptions` (`options.ts`) never checks `domain`;
`isEmptyEntry` (`domain.ts`) reads a comparison with `undefined` or `NaN` as not empty, and `decideOverDomain`
enumerates no state and answers `holds`. Re-run at 1c2a070: with the entry `'integer'`, `{ min: 0n }`,
`{ min: 0n, max: NaN }` or `{}`, the false postcondition `x < 0` comes back `proved over a domain`; with `workers: 1`
the same call throws "not a bigint: undefined" from the Worker. TypeScript refuses these entries; a JavaScript caller
does not. Finding 55 (major): a domain entry of the wrong kind proves over states the program never reaches
(`withinType` returns an integer entry for a boolean name). Re-run at 1c2a070: booleans `b`, `c`, postcondition
`b = c`, domain `b: 0..0, c: 0..0` gives `proved over a domain`; with boolean entries it is `refuted`. Finding 56
(major, check side): `decide` hands the solver only the predicate, so `smt` sorts boolean names compared only with
each other as integers and refutes a true obligation; T070 adds the declared types to `toSmtLib`. Finding 65 (minor):
`provedPremises` (`results.ts`) names neither check's own rewrites (`withOnePointRule`, `withVariantPinned`,
`provesByRule`) nor, for a solver result, the assumption that each subrange name lies in its subrange. Lars,
2026-12-20, "1: OK".

## Approach

- Finding 53: a subrange type applies only where the obligation's name is the declared variable; a free name the
  program does not declare is read for every value, and a name a local block declares with a type the obligation
  cannot tie to that block gives no assumption. Remove or correct the `shortcut:` comment in `declared.ts` to match.
  Reading fewer types may make check refute or refuse where it proved before; that is the safe direction, and every
  existing test must keep passing or be restated in this diff with the reason in the Log.
- Finding 54: validate `domain` at the boundary: each entry is `'boolean'` or `{ min, max }` with two bigints, and
  anything else throws the same way the other invalid options do, before any decider or Worker runs.
- Finding 55: a domain entry whose kind differs from the name's declared type is refused per obligation with a declared
  reason, never enumerated.
- Finding 56: pass the program's declared types to `toSmtLib` through the solver session, per the interface contract
  below; put the solver-backed case in the Node.js-only `solver.test.ts`.
- Finding 65: the premises of every proved result name each rewrite check applied to reach it, and a solver result's
  premises name the subrange assumption it used. Update the README and docs where they list the premises.
- T071 lands first and may change the obligations check reads; restate any check test its change breaks.
  `loops.test.ts` must stay fast enough for T046's Verify (`nx run check:test -- loops.test --testTimeout=1000`).
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`). The tests of
  blockers 53 and 54 are the reviewers' probes above as regression tests, one per entry form for 54, run with and
  without `workers`. Never run StrykerJS, `test-browser` or `npm run check` locally: the orchestrator dispatches
  `mutate.yml` after this wave's fix tasks land and T025 records the run. Run Nx as `npm exec -- nx`; never
  `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle firewall: never read,
  list, glob or search the git-ignored store.

## Interface contract

- `@nuenen/smt` exports `toSmtLib(obligation: Obligation, declared?: ReadonlyMap<string, VariableType>): string`, with
  `Obligation` and `VariableType` from `@nuenen/calculus`. A name `declared` maps to `'boolean'` is declared `Bool`; one
  it maps to `'integer'` or to a subrange is declared `Int`; a name it does not hold keeps the sort `toSmtLib` infers
  without it. `toSmtLib` throws when a declared sort contradicts the name's use in the predicate. `SolverSeam`'s
  `toSmtLib` member stays `typeof toSmtLib`, so a seam passed to check's `loadSolver` takes the same second argument.

## Intent coverage

- None

## Acceptance criteria

1. (Finding 53) `packages/check/src/local-scope.test.ts` shows the Context's program refuted at `k = 7` by the solver,
   never proved, and with `domain: { k: 0..10 }` either refuted with that counterexample or refused, never proved.
2. (Finding 54) `packages/check/src/domain-entries.test.ts` shows each of the entries `'integer'`, `{ min: 0n }`,
   `{ min: 0n, max: NaN }` and `{}` making `check` throw a `TypeError` or `RangeError` that names `domain`, with
   `workers` absent and with `workers: 1`.
3. (Finding 55) The same file shows integer entries for boolean names, and a boolean entry for an integer name, coming
   back refused per obligation with a declared reason.
4. (Finding 56) `solver.test.ts` shows booleans `a`, `b`, `d` with the postcondition `a = b or b = d or a = d` coming
   back `proved by the solver`.
5. (Finding 65) `packages/check/src/premises.test.ts` shows a result proved through the one-point rule, through the
   pinned variant and by rule each naming that rewrite in its premises, and a solver result over a subrange name
   naming the subrange assumption; the README lists the premises as they now are.
6. No result reads proved where its obligation is false in a state the program can reach; `check` passes
   `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/check/src/local-scope.test.ts packages/check/src/domain-entries.test.ts packages/check/src/premises.test.ts && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; findings 53, 54, 55, 56 (check side)
  and 65 of T025's second milestone review)
