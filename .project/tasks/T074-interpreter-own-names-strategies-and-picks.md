---
id: T074
title: Make the interpreter read only own names, refuse an unknown strategy, fail loudly on a bad pick and pin its survivors
wave: 20
deps: [T069]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/interpreter/src
  - packages/interpreter/src/prototype-names.test.ts
  - packages/interpreter/README.md
  - packages/interpreter/docs
---

# T074 — Make the interpreter read only own names, refuse an unknown strategy, fail loudly on a bad pick and pin its survivors

## Context

T025's second milestone review (2026-12-20, over e564abb...44c707a) left four `interpreter` findings open; the code at
the recovery base 1c2a070 is unchanged since. Finding 72 (minor): states and declarations are plain objects indexed by
name (`packages/interpreter/src/index.ts`, `startState` around lines 175 and 193, the local block's `shadowed` lookup
around line 562), so a name such as `toString` or `valueOf` reads an `Object.prototype` member. Re-run at 1c2a070: a
postcondition naming the logical constant `toString`, with no equation and no caller value, does not refuse the run by
name as INTENT's E22 and E23 rule for a constant with no value; the run fails with "the postcondition is not defined
in this state". Finding 80 (minor): `run` reads any `strategy` it does not know as the uniform one (re-run at 1c2a070:
`strategy: 'bogus'` runs and reports `strategy: 'bogus'`), though the numeric options are checked. Finding 76 (minor):
the alternative detects "no guard holds" by indexing an empty array, and the repetition turns an out-of-range pick
into a clean termination (`chosen === undefined` then `break`, around line 631), so a faulty pick would pass as a
terminated run. Finding 51 (minor): 3 mutants of `mutate.yml` run 50658379886 have no killing test
(`docs/records/mutation/interpreter.md`, in the parked record T025 re-applies): `seeds: 1` is never run, so a mutant
that refuses it survives (line 146, column 46), and no test ends a loop with no open guard exactly when the step
budget is spent, where the mutant reports a step limit (line 620). Lars, 2026-12-20, "1: OK".

## Approach

- Finding 72: read every name as an own property of the state or declarations it is looked up in, everywhere the
  interpreter indexes one by a name (null-prototype records or `Object.hasOwn`, as the surrounding code suits).
- Finding 80: validate `strategy` with the numeric options and throw for a value `RunOptions` does not list.
- Finding 76: test for "no guard holds" by the open commands' count, and treat a pick outside the open commands as a
  defect that throws, in both the alternative and the repetition; no run may end as terminated because of a bad pick.
  Do not export internals only to test this.
  The parked record calls the mutants at line 631 equivalent; this change replaces that code, and T025 records the new
  run.
- Finding 51: a test kills each survivor, or T025 records an equivalence with its reason; never exclude code from
  `mutate`, add a disable comment or lower a threshold.
- Keep `limits.test.ts`'s `timeout` and its "more than 131072 runs" test as they are (T068's and T069's Verify read
  them) and keep `packages/interpreter/stryker.config.json` unchanged. Update the README and docs where they describe
  strategies or a refused run.
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`); start findings
  72 and 80 from the probes above as failing tests. Never run StrykerJS, `test-browser` or `npm run check` locally:
  the orchestrator dispatches `mutate.yml` after this wave's fix tasks land and T025 records the run. Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle
  firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 72) `packages/interpreter/src/prototype-names.test.ts` shows a logical constant named `toString` with no
   equation and no caller value refusing the run with an error naming it, and variables and local names such as
   `toString`, `valueOf` and `constructor` read and written as ordinary names.
2. (Finding 80) A test shows `run` throwing for a `strategy` that `RunOptions` does not list, before any run.
3. (Finding 76) The alternative and the repetition decide "no guard holds" from the open commands' count, and neither
   turns a pick outside the open commands into a terminated run: it throws. A test shows an alternative with no open
   guard still aborting, and a repetition with no open guard still terminating. No public input reaches a bad pick, so
   the Log says whether the throw has a test through an existing seam or is unreachable, for T025's mutation record.
4. (Finding 51) Tests run `seeds: 1` under `many seeds` and end a loop with no open guard exactly when the step budget
   is spent, reporting it terminated.
5. `interpreter` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/interpreter/src/prototype-names.test.ts && rg -q 'more than 131072 runs' packages/interpreter/src/limits.test.ts && npm exec -- nx run-many -t typecheck lint test -p interpreter
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; findings 51, 72, 76, 80 of T025's
  second milestone review)
