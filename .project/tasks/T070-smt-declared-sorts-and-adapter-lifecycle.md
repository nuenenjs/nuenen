---
id: T070
title: Let smt take declared sorts, pin its sort inference and settle the adapter's dispose and load failure
wave: 20
deps: [T053]
status: pending
agent: null
base: null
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
