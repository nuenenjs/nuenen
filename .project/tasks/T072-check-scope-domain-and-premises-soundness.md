---
id: T072
title: Stop check proving over a misread scope, a malformed or wrong-kind domain entry, and unnamed premises
wave: 20
deps: [T052, T070, T071]
status: done
agent: build_T072
base: edb98f32726cae8929f383ee49a23bd66da9c197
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
- 2026-12-21 — build_T072 (coder). Measured at HEAD edb98f3 with a scratch probe (`<scratchpad>/t072-probe.ts`), before
  any edit: 53 reproduces (precondition `k = 7`, `local({ k: 0..3 := 0 }, skip)`, postcondition `k = 0` came back
  `proved by the solver`, and `proved over a domain` with `domain: { k: 0..10 }`); 54 reproduces (each of `'integer'`,
  `{ min: 0n }`, `{ min: 0n, max: NaN }`, `{}` came back `proved over a domain` for `x < 0`, and with `workers: 1`
  threw `a Worker could not decide its obligations: not a bigint: ...`); 55 reproduces (booleans `b`, `c`, `b = c`,
  integer entries `0..0`: `proved over a domain`); 56 reproduces (booleans `a`, `b`, `d`, `a = b or b = d or a = d`:
  `refuted` with integer values); 65 holds (every proof carried premises 1 and 2 only). After the change the same probe
  gives refuted at `k = 7` both ways, a `TypeError` naming `domain` for all eight calls, `refused` with
  `domain entry of another kind than its name`, and `proved by the solver`.
- Implementation. 53: `declared.ts` replaces `declaredTypes` with `scopedTypes(program)`, which gives each obligation the
  types of the scope it speaks in: a loop's four obligations other than `invariant on entry` read the program's
  variables with every local block around the loop over them (innermost wins); every other obligation reads the
  program's variables alone, so a local block's subrange never bounds a free name of the same spelling. The old
  clash rule is gone (each scope has one type per name) and the `shortcut:` comment now names the remaining limit (an
  obligation inside a loop body loses the loop's local types; safe direction). 54: `options.ts` refuses a `domain` that
  is not an object, and any entry that is not `'boolean'` or `{ min, max }` with two bigints, with a `TypeError` naming
  `domain`, before any decider or Worker runs. 55: `decide.ts` refuses an obligation whose name has an entry of the
  other kind than its declared type, with the new declared reason `domain entry of another kind than its name`
  (added to `refusalReasons`, to required test 8 in `solver.test.ts`, the README and `docs/results.md`). 56: the solver
  session's `decide` takes the obligation's scoped types and passes them as `toSmtLib`'s second argument, per the
  interface contract. 65: `results.ts` adds `rewrites`, `rewriteStatements` and `premisesWith`; every proof carries
  premises 1 and 2, then one per rewrite applied, numbered on from 3 (`pinned variant`, `one-point rule`, `rules` for a
  proof by rule, `subrange assumption` for a solver proof whose obligation `withinSubranges` changed). `parts.ts` now
  hands back the same expression when no part changed, so a rewrite is detected by identity. `transfer.ts` carries the
  premises across the Worker boundary and refuses any premise that is not declared or not in its numbered place.
- Tests restated, with the reason. AC5 asks every proof to name its rewrites, so tests that held a proof to exactly
  premises 1 and 2 where a rewrite applies now expect the longer list: `skeleton.test.ts` (both tests, the full
  statements now include premise 3), `readme.test.ts` (skeleton, increment with `entry`, swap over a domain),
  `loops.test.ts` (required test 10's proved step: pinned variant; increment with `entry`: one-point and rules; swap:
  one-point), `one-point.test.ts` (one-point and rules; title no longer says premises 1 and 2),
  `domain-and-sampling.test.ts` (a boolean put in by rule), `subrange-domains.test.ts` and `solver.test.ts`'s
  narrowing (subrange assumption). `transfer.test.ts`'s three proved readings now send premises, as a Worker now does,
  and four new cases pin the refusals of `premisesFrom`. Reading fewer types (53) broke no existing test.
- Cycle log (one test per cycle; red summary from the Nx-run Vitest output):
  1 | local-scope: is not assumed by the solver, which refutes the obligation at k = 7 | red: Tests 1 failed (1) /
  AssertionError, received `proved by the solver` | green: scope-aware types per obligation (`scopedTypes`) | refactor:
  none
  test-after | local-scope: is not cut into the domain, which refutes the obligation at k = 7 | pins the cycle-1 change
  (at HEAD it was `proved over a domain`)
  2 | domain-entries: throws a TypeError naming domain for each malformed entry, with and without workers (8 cases) |
  red: Test Files 1 failed / AssertionError, expected undefined to be an instance of TypeError (and the Worker error) |
  green: boundary check in `refuseInvalidOptions` | refactor: none
  3 | domain-entries: integer entries for boolean names refused | red: Test Files 1 failed / AssertionError, received
  `proved over a domain` | green: kind check in `enumerate` and new reason | refactor: none
  test-after | domain-entries: a boolean entry for an integer name refused | pins cycle 3 (at HEAD: refused as undefined)
  4 | solver.test: two of three booleans equal, proved by the solver | red: Test Files 1 failed / AssertionError,
  received `refuted` | green: pass scoped types to `toSmtLib` | refactor: none
  5 | premises: name the rules | red: Test Files 1 failed / AssertionError on premises | green: `premisesWith(['rules'])`
  | refactor: none
  6 | premises: name the one-point rule | red: Test Files 1 failed / AssertionError on premises | green: identity-
  preserving `withPartsRewritten`, `rewritten()` in `decide.ts` | refactor: none
  7 | premises: name the pinned variant | red: Test Files 1 failed / AssertionError on premises | green: record the
  pinned rewrite, domain proofs take the rewrites; transfer carries premises (the workers test went red) | refactor:
  `premisesFrom` rebuilt through `premisesWith` and checked item by item
  8 | premises: name the subrange assumption | red: Test Files 1 failed / AssertionError on premises | green: solver
  proofs add the premise when `withinSubranges` changed the predicate | refactor: assertions on `premisesWith(...)`
  instead of `expect.stringMatching` (lint: unsafe any)
  test-after | domain-entries: a domain that is not an object (null, a string) throws | pins the object guard
- Mutants: no StrykerJS run (brief). None claimed `killed by T072`.
- Checks: `node tools/source-overlap.ts` on `packages/check/README.md` and `packages/check/docs/results.md`: OK, no run
  of 8+ words. `node tools/public-paths.ts` with the three new files intent-added: exit 0. `nx format:check` on every
  changed file: clean after `format:write`. `nx run check:test -- loops.test --testTimeout=1000`: passes.
- Verify (without the leading `npm ci`): `ls` of the three test files, then
  `npm exec -- nx run-many -t typecheck lint test -p check`: pass (17 test files).
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
  a different dependency.
  
  Run `npm audit` for details.
  packages/check/src/domain-entries.test.ts
  packages/check/src/local-scope.test.ts
  packages/check/src/premises.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      35ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      42ms
    Cache:             6/6 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      44ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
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
- 2026-12-20 — orchestrator regression Verify of T016 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T018 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T020 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      41ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      55ms
    Cache:             9/9 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
- 2026-12-20 — orchestrator regression Verify of T044, T045 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T046 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  
  [7m[1m[32m NX [39m[22m[27m  [32m1 task: 1 succeeded, 1 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             1/1 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run npx
  npm notice run nx run check:test -- loops.test --testTimeout=1000
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
    Run duration:      48ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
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
- 2026-12-20 — orchestrator regression Verify of T050 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/calculus/src/obligation-coverage.test.ts
  packages/check/src/obligation-coverage.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      41ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T051 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
  a different dependency.
  
  Run `npm audit` for details.
  packages/check/src/one-point.test.ts
  packages/check/src/options.test.ts
  packages/check/src/subrange-domains.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      38ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T052 (sidecar gsd-path-verify/task-t072-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/check/src/result-shapes.test.ts
  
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
