---
id: T073
title: Validate check's options in one place, answer a failing solver seam, and pin check's survivors
wave: 20
deps: [T072]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/seam-failures.test.ts
  - packages/check/README.md
  - packages/check/docs
---

# T073 — Validate check's options in one place, answer a failing solver seam, and pin check's survivors

## Context

T025's second milestone review (2026-12-20, over e564abb...44c707a) left three more `check` findings open; the code at
the recovery base 1c2a070 is unchanged since, and T072 changes `declared.ts`, `decide.ts`, `options.ts` and
`results.ts` before this task. Finding 49 (major): 46 mutants of `mutate.yml` run 50624361324 have no killing test
(`docs/records/mutation/check.md`, "After the milestone review fixes", in the parked record T025 re-applies): the
one-point guard that refuses a point value naming the dummy or not defined everywhere (`one-point.ts` line 36, the fix
of finding 13); the refusal of a domain entry its subrange narrows to nothing (`decide.ts` lines 185 and 186, never
run); an empty domain entry for a name the obligation does not read (line 168); `withinType` with a subrange name that
has no entry or a boolean entry (line 202) and with an entry narrower than its subrange (lines 207 and 208);
`localDeclarations` inside a composition, alternative or repetition (`declared.ts` lines 19, 22 and 23), a stray
declared name (line 35), and the rule that drops a name declared twice with different types (lines 40 to 43, 61, 62
and 67). Finding 67 (minor): options are validated in three places with two behaviours: `budgetMs: 1.5` throws but
`samples: 1.5` is refused per obligation; `seed` is never checked (`NaN`, `1.5` and `2 ** 40` are accepted, and another
seed is reported); the comment at the top of `refuseInvalidOptions` claims more than the code checks; an entry disjoint
from its subrange is refused as `empty or inverted domain`. Finding 68 (minor): a custom `loadSolver` whose
`createZ3Adapter` throws, or whose `dispose` rejects, rejects `check()` instead of answering `solver not available`
(`solver.ts`, the `started` promise and `dispose`); re-run at 1c2a070 with a throwing `createZ3Adapter`: `check`
rejects with "boom". Lars, 2026-12-20, "1: OK".

## Approach

- Finding 49: a test kills each listed survivor group in the code as T072 leaves it, or T025 records an equivalence
  with its reason; where T072 removed or rewrote the code a group sits in, test the code that replaced it. Never
  exclude code from `mutate`, add a disable comment or lower a threshold to close one.
- Finding 67: one validation of the numeric options with one behaviour, documented in the README; `seed` is checked
  like the other numbers and the reported seed is the one given; an entry disjoint from its subrange gets a reason of
  its own. Make the comment say what the code checks.
- Finding 68: a seam that fails to create its adapter answers `solver not available` for every obligation that needs
  the solver, and a rejecting `dispose` does not reject `check()`.
- Where a change makes an earlier test's expectation wrong on purpose, restate that test in this diff and say so in
  the Log. `loops.test.ts` must stay fast enough for T046's Verify (`nx run check:test -- loops.test
  --testTimeout=1000`).
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`); start finding
  68 from the probe above as a failing test. Never run StrykerJS, `test-browser` or `npm run check` locally: the
  orchestrator dispatches `mutate.yml` after this wave's fix tasks land and T025 records the run. Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle
  firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 49) Tests tell apart each survivor group the Context lists, in the code as it stands after T072, among
   them the one-point guard refusing a point value that names the dummy and one not defined everywhere, and a domain
   entry its subrange narrows to nothing coming back refused, never proved.
2. (Finding 67) A test shows `samples` and `budgetMs` given a fraction handled the same way, `seed` given `NaN`, `1.5`
   or `2 ** 40` refused, and an entry disjoint from its subrange refused with its own reason; the README states the
   rule.
3. (Finding 68) `packages/check/src/seam-failures.test.ts` shows a throwing `createZ3Adapter` answering
   `solver not available` and a rejecting `dispose` leaving `check()` resolved with its results.
4. `check` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/check/src/seam-failures.test.ts && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; findings 49, 67, 68 of T025's second
  milestone review)
