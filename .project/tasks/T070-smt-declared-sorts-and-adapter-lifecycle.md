---
id: T070
title: Let smt take declared sorts, pin its sort inference and settle the adapter's dispose and load failure
wave: 20
deps: [T053]
status: done
agent: build_T070
base: f548ef9f23adf141aa213f54b2e468bb32d0fe28
worktree: null
task_branch: null
files:
  - packages/smt/src
  - packages/smt/src/declared-sorts.test.ts
  - packages/smt/README.md
  - packages/smt/docs
---

# T070 — Let smt take declared sorts, pin its sort inference and settle the adapter's dispose and load failure

## Context

T025's second milestone review (2026-12-20, over e564abb...44c707a) left four `smt` findings open; the code at the
recovery base 1c2a070 is unchanged since. Finding 56 (major): `toSmtLib` gives a name that is only ever compared with
other names the sort `Int` (`packages/smt/src/index.ts`, the `declare-const` line in `toSmtLib`, "read as an
integer"), and check hands it only the predicate, so boolean program variables get false refutations. Re-run at
1c2a070: booleans `a`, `b`, `d` with the postcondition `a = b or b = d or a = d`, which holds in every state, come back
`refuted` with integer values. Finding 50 (minor): 11 mutants of `mutate.yml` run 50624361324 survive in the sort
inference T053 rewrote (`visit` and `join` in `index.ts`): the arithmetic operand labels around lines 204 to 211, the
logical operators' operands at line 225, joining two names whose sort is already known at line 240, and joining a
constant with a name of unknown sort at lines 271 and 272; the tests T048 added for those labels no longer kill them.
Finding 78 (minor): `dispose` (`z3-adapter.ts`, `dispose: stop`) is not queued behind the pending decisions that
`settled` chains, so it can stop z3's threads during a check, which the adapter's own comment says can block the
process for good. Finding 79 (minor): a failed `import('z3-solver')` or `init()` stays cached in `z3` and every later
decision rejects with the raw module error, with no word that `z3-solver` is an optional peer. Lars, 2026-12-20, "1:
OK" on fixing the majors and the correctness minors before T025 reruns.

## Approach

- Finding 56: `toSmtLib` takes the names' declared types as an optional second argument, per the interface contract
  below; a declared name gets its declared sort whatever it is compared with, and an undeclared name keeps today's
  inference. A declared sort its use contradicts makes `toSmtLib` throw, which check already reads as `obligation not
  expressible in SMT-LIB`. T072 passes the types from check.
- Finding 50: a test kills each listed survivor or the record gets an equivalence with its reason at T025; never
  exclude code from `mutate` or add a disable comment to close one. The positions are in run 50624361324's sources,
  which are the sources at 1c2a070.
- Finding 78: `dispose` waits for the decisions already queued, then stops z3; a decision asked for after `dispose`
  starts a fresh load, as today.
- Finding 79: a failed load is not cached, so the next decision tries again, and the rejection names `z3-solver` as
  the optional peer to install. Check reads any rejection as `solver failed` or `solver not available`, so its results
  keep their shape.
- Put cases that need z3 in the Node.js-only `z3-adapter.test.ts` or another file the package's Vitest configs
  already keep out of the browser project; `declared-sorts.test.ts` checks the SMT-LIB text only and runs in both.
- Update the README and docs where they state the sort rule or `toSmtLib`'s signature.
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`); start each fix
  from the probe above as a failing test. Never run StrykerJS, `test-browser` or `npm run check` locally: the
  orchestrator dispatches `mutate.yml` after this wave's fix tasks land and T025 records the run. Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle
  firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- `@nuenen/smt` exports `toSmtLib(obligation: Obligation, declared?: ReadonlyMap<string, VariableType>): string`, with
  `Obligation` and `VariableType` from `@nuenen/calculus`. A name `declared` maps to `'boolean'` is declared `Bool`; one
  it maps to `'integer'` or to a subrange is declared `Int`; a name it does not hold keeps the sort `toSmtLib` infers
  without it. `toSmtLib` throws when a declared sort contradicts the name's use in the predicate. `SolverSeam`'s
  `toSmtLib` member stays `typeof toSmtLib`, so a seam passed to check's `loadSolver` takes the same second argument.

## Intent coverage

- None

## Acceptance criteria

1. (Finding 56) `packages/smt/src/declared-sorts.test.ts` shows `toSmtLib` declaring `a`, `b` and `d` as `Bool` when
   they are declared boolean and compared only with each other, and a z3-backed test shows the obligation
   `a = b or b = d or a = d` over those declared booleans answered `unsat`.
2. (Finding 56) A test shows a name absent from `declared` sorted as it is today, and a declared sort that contradicts
   the name's use making `toSmtLib` throw.
3. (Finding 50) Tests that tell apart each survivor group the Context lists: an arithmetic operand visited as an
   integer, the logical operators' operands visited as truth values, two names of known sort joined, and a constant
   joined with a name of unknown sort.
4. (Finding 78) A test shows `dispose` called while a decision is pending resolving only after that decision settles,
   and the decision answering as it would without `dispose`.
5. (Finding 79) A test with a failing load shows the rejection naming `z3-solver`, and a later decision trying the load
   again.
6. `smt` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/smt/src/declared-sorts.test.ts && npm exec -- nx run-many -t typecheck lint test -p smt
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; findings 50, 56 (smt side), 78, 79 of
  T025's second milestone review)
- 2026-12-20 — coder (build_T070): ready.
  - Measured at HEAD (f548ef9, `packages/smt` unchanged since 1c2a070): finding 56: with three booleans compared only
    with each other `toSmtLib` declares all three `Int` (the first red below). Finding 78: `dispose` called right after
    a `decide` resolves before the decision and stops nothing (`order` came back `['disposed', 'decided']`). Finding 79:
    with a failing `init` the next decision rejects with the same raw error (the load stays cached). Finding 50: read
    from run 50624361324's smt report artifact: 14 survivors, 11 open, all in `index.ts`: StringLiteral on the case
    labels `add`, `subtract`, `multiply` and `exactDivide` (lines 204, 205, 206, 211; 4 mutants, not the 7 the record
    states), ConditionalExpression and BlockStatement on the `cor` case at 225, ConditionalExpression `true` at 240, and
    EqualityOperator and StringLiteral on `left.kind === 'constant'` (271, no coverage) and `right.kind === 'constant'`
    (272). Also measured: `z3-adapter.test.ts` failed at the HEAD sources on this machine with `WebAssembly.Memory():
    could not allocate memory` in its last test(s), the instance limit T053 recorded, before any z3 test was added.
  - tddux cycles (one test each):
    - RED "declares names declared boolean as Bools when they are compared only with each other" (received `Int` x3) ->
      GREEN: `toSmtLib(obligation, declared = new Map())`; `sortsOf` seeds each declared name's sort (`'boolean'` to
      `Bool`, `'integer'` or a subrange to `Int`) -> REFACTOR none.
    - PIN "sorts a name absent from the declared types as it would without them".
    - RED "throws when a name declared boolean is an operand of an integer comparison" (no throw) -> GREEN: visiting a
      declared name with another expected sort throws `TypeError` "toSmtLib cannot declare <name> as <sort>: the
      obligation uses it as <sort>" -> REFACTOR: message wording.
    - RED "throws when a name declared boolean is compared with an integer on its right" (no throw) -> GREEN: an
      equality visits each side with the other side's sort and joins only when both are unknown; for undeclared names
      this is the old result, since a name of known sort or a compound side ignores the expected sort -> REFACTOR none.
    - PINs added after green, for branches of the new code: "declares names declared integer or a subrange as Ints",
      "gives a name absent from the declared types the sort of a declared name it is compared with".
    - Finding 50 PINs in `emit.test.ts` (each passes at HEAD; why each kills its mutants): "declares a name read only as
      an operand of add/subtract/multiply as an Int" (an emptied label leaves the operator in no case, so `x` is never
      visited and never declared); "declares the operands of a conjunction of two names as Bools" (both 225 mutants send
      `and` into the equality case, which joins `p` and `q` with no sort, so both come out `Int`); "declares no dummy
      when a name of known sort / of unknown sort is compared with a dummy on its right" (with the join condition forced
      true, or `||` in the new code, `join(n, i)` makes the dummy `i` a key of `parents` and an extra `(declare-const |i|
      Int)` appears); "passes a sort learnt later for a logical constant to the name it was compared with" and the
      reverse order (the 272 and 271 mutants stop the join, so the name left out of the group stays `Int`).
      `exactDivide` (line 211) is equivalent: `wellDefined` always adds `(left mod right) = 0` to the definedness
      conjunct, which comes first and visits both operands as `Int` in the same order, so leaving the label out changes
      neither the sorts nor the declaration order. That one is for T025 to record as equivalent.
    - PIN (z3) "answers unsat for a law of three names declared boolean, two of which must be equal" (written after the
      first cycle's green).
    - RED (z3) "disposes only after a pending decision settles, which answers as it would without dispose" (order
      `['disposed', 'decided']`, 0 thread stops) -> GREEN: a `queue` function chains both `decide` and `dispose` on
      `settled` -> REFACTOR none.
    - RED (z3) "rejects a decision whose z3 load fails naming z3-solver, and loads z3 again for the next decision" (the
      later decision rejected with the cached error) -> GREEN: a failed load resets `z3` and rejects with an `Error`
      naming `z3-solver` as the optional peer to install, the load error as `cause` -> REFACTOR none. The test asserts
      the `cause` too.
  - Test-file change for the memory limit: the stateless z3 tests now share one file-scoped adapter (a Vitest
    `it.extend('adapter', { scope: 'file' }, ...)` fixture) instead of one adapter each. Tests that need a fresh adapter
    (dispose twice, thread stops, the new dispose and load-failure tests, the watchdog test, still last) keep
    their own. After that change the file passes (27, then 30 tests).
  - README: the declared-types argument and its rule, the load-failure rejection and its retry, `dispose` waiting for
    earlier decisions. `docs/deciding-a-derivation.md` states neither the sort rule nor the signature and is unchanged.
    `node tools/source-overlap.ts packages/smt/README.md`: `[OK]`. Prettier clean on the changed files. With the new
    test file added as intent-to-add, `node tools/public-paths.ts` exited 0. `check:typecheck` also passes with the new
    signature.
  - Verify (without `npm ci`): pass, exit 0. `smt` typecheck, lint and test all passed, 93 tests.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t070-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/smt/src/declared-sorts.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
- 2026-12-20 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t070-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run npx
  npm notice run nx show project smt --json
  ```
- 2026-12-20 — orchestrator regression Verify of T011 (sidecar gsd-path-verify/task-t070-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      47ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
- 2026-12-20 — orchestrator regression Verify of T021 (sidecar gsd-path-verify/task-t070-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t070-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 8 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      2.6s
    Cache:             8/9 hit (89%)
    Critical path:     2.5s (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
- 2026-12-20 — orchestrator regression Verify of T041 (sidecar gsd-path-verify/task-t070-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      40ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
- 2026-12-20 — orchestrator regression Verify of T043 (sidecar gsd-path-verify/task-t070-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t070-verify): pass, exit 0; output tail:
  ```
    Run duration:      38ms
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
- 2026-12-20 — orchestrator regression Verify of T053 (sidecar gsd-path-verify/task-t070-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/smt/src/names.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
