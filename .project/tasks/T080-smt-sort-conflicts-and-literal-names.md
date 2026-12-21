---
id: T080
title: Refuse every sort conflict and the names true and false in smt, map declared types exhaustively, and pin its survivor
wave: 20
deps: [T070]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/smt/src
  - packages/smt/src/sort-conflicts.test.ts
  - packages/smt/README.md
  - packages/smt/docs
---

# T080 — Refuse every sort conflict and the names true and false in smt, map declared types exhaustively, and pin its survivor

## Context

T025's closing review of fa9edc8..e341dc4 (2026-12-21) found two ways `smt` emits SMT-LIB that z3 accepts for an
obligation calculus cannot evaluate or evaluates false, so `check` answers `proved by the solver`, against prohibition
N2 under SC6 (owned in PLAN.md's Intent coverage by T020 and T025); both predate the range, and the code at the recovery
base ecc579d is unchanged since e341dc4. Finding 103 (blocker): `sortsOf` (`packages/smt/src/index.ts`) checks a
sort conflict only for declared names. Re-run at ecc579d: `b` declared boolean, body `skip`, postcondition
`not (K = b) or K < 2`, and with nothing declared `K or K < 2`, are emitted ill-sorted and proved, while the interpreter
fails both with `undefined postcondition`; the security audit widened it: an equality or inequality between an integer
side and a truth-value side where neither side is a declared name (`0 = false` emits `(= 0 false)`; the dummy of
`forall d: 0 <= d < 1: d = false`) is proved too. Finding 113 (blocker, from `/security-review`, confidence 9): a
quantifier dummy named `true` or `false` shadows the boolean literal in its body (`term` writes the literals bare,
binders are quoted, `symbol` refuses only `|` and `\`); re-run: a postcondition with nested dummies `true` and `false`
that evaluates to false comes back `proved by the solver` while the domain and sampling deciders refute it, and the
same shape with dummy `d` is refuted everywhere. Finding 107 (minor): `sortsOf` maps any declared type that is not
`'boolean'` to `Int`, so a malformed type from a JavaScript caller passes silently. Finding 95 (minor): mutation run
50696882398 left the condition that joins an equality's two sides forced true surviving at `index.ts` 265:13 (the
parked record at `<scratchpad>/t025-park-3/`). Finding 112 (minor): the README's `dispose` section does not say that
`dispose` waits as long as an unbounded (budget 0) decision requested before it. Lars, 2026-12-21, "1-2: OK".

## Approach

- Finding 103: when both sides of an equality or inequality have a known sort and the sorts differ, `toSmtLib` throws,
  whatever each side is: a declared name, an undeclared name whose sort an earlier use fixed, a dummy (`Int`), a literal
  or a compound term. A name used with two sorts throws, declared or not.
- Finding 113: `symbol` refuses the names `true` and `false`, for free names and dummies alike, so `check` answers
  `obligation not expressible in SMT-LIB`.
- Finding 107: the mapping from a declared type to a sort names each kind (`'boolean'`, `'integer'`, a subrange) and
  throws for anything else.
- Finding 95: the 103 change rewrites the code at 265; the survivor's position is killed by a test or the code is gone.
  Record it in the Log as a top-level line of its own, in exactly this form: `- survivor index.ts:265: killed by <test
  title>` or `- survivor index.ts:265: removed` (the Verify reads it).
- Finding 112: say it in the README's `dispose` section with the words `a budget of 0`, for example that `dispose`
  waits as long as a decision with a budget of 0 requested before it; update `packages/smt/docs` if it repeats the
  section.
- The regression tests here are the probes at the `toSmtLib` level: the throw, its message naming the name or the two
  sorts. The tests through `check`'s solver and domain deciders belong to T079.
- `check` maps a `toSmtLib` throw to a refusal already; if a `check` test breaks because an obligation is now refused,
  that is T079's to restate, and this task changes no `check` file. T040's Verify runs `check`'s tests at this landing,
  so a break there blocks this landing: name it with `NEEDS-ORCHESTRATOR` rather than working around it.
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

1. (Finding 103) `packages/smt/src/sort-conflicts.test.ts` shows `toSmtLib` throwing a `TypeError` for each of the
   Context's four obligations (`not (K = b) or K < 2` with `b` declared boolean, `K or K < 2`, `0 = false`, and
   `forall d: 0 <= d < 1: d = false`), and still emitting a well-sorted obligation where every side agrees.
2. (Finding 113) The same file shows a dummy, and a free name, spelled `true` or `false` making `toSmtLib` throw.
3. (Finding 107) The same file shows a declared type that is none of the three kinds making `toSmtLib` throw.
4. (Finding 95) The Log holds the line `- survivor index.ts:265: killed by <test title>` or
   `- survivor index.ts:265: removed`.
5. (Finding 112) The README's `dispose` section says, with the words `a budget of 0`, that `dispose` waits as long as an
   unbounded decision requested before it.
6. `smt` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/smt/src/sort-conflicts.test.ts && rg -q -F 'a budget of 0' packages/smt/README.md && rg -q '^- survivor index\.ts:265: (killed by |removed)' -g 'T080-*.md' .project/tasks && npm exec -- nx run-many -t typecheck lint test -p smt
```

Heavy: no

## Log

- 2026-12-21 — created by planner (sixth build repair at recovery base ecc579d; findings 103, 107, 113, 95 and 112 of
  T025's closing review of fa9edc8..e341dc4)
- 2026-12-21 — revised by planner for plan panel F5 (Lars, 2026-12-21: "1: OK"): the README's `dispose` wording and the
  survivor Log line get fixed forms that acceptance 4 and 5 and the Verify check
