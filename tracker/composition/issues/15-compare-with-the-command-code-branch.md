# Compare with the Command Code branch

Type: research
Status: resolved
Blocked by: 08, 09, 10, 12, 13, 14

## Question

How do this map's proposals, designs and spikes compare with the Command Code session's arena synthesis and its
packages on the branch `design/arena-proposals`: where they agree, where they differ, which choice is better
supported by the oracle answers and the measurements, and what each should take from the other? Lars, 2026-11-22:
"When you're done, compare your proposals, designs, and implementations to Command Code's from the
`design/arena-proposals` branch."

## Answer

Compared on 2026-11-22 by Claude against the branch at `24e853c` (12 commits on `main`'s `5853e05`), read with
`git show` without checking it out; notes in `.scratch/research/command-code-branch-notes.md`. "This map" means the
tickets' proposals and the two spikes; "the branch" means the Command Code session's arena synthesis and its packages.

**What each has.** The branch has working, tested packages (`calculus`, `check`, `contracts`, `lint`, `smt`,
`testing`), per-package glossaries, `GLOSSARY-MAP.md` and ADR 0001. This map has sourced decisions (oracle consults on
four entries, three research reports, two spikes) and no package code. The branch was designed without oracle access;
this map's proposals were prepared with it.

**Where they agree** (independently reached):

- Programs and predicates as data; the same value read by checks, tests and lint rules; no annotation comments.
- `bigint` as the integer; `number` admitted through one checked door with named refusals (not an integer, negative
  zero, beyond the safe range).
- A loop yields obligations (invariant established, kept, bound positive and falling, postcondition at exit) rather
  than a computed precondition. The oracle reports the manuscripts define the loop's precondition as a limit over
  iteration counts and make the user invent the invariant and variant (EWD418, EWD472), which supports the branch's
  ADR 0001.
- Results that say how far they go: proved, refuted with a replayable counterexample, not refuted after sampling,
  unknown; never a sampled pass reported as proof.
- The solver optional, behind SMT-LIB text; structure rules and semantic rules in separate lint packages.

**Where they differ**, and which is better supported:

| Topic                           | The branch                                                         | This map                                                                                                        | Better supported, and why                                                                                                                                                                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Division and modulo             | Absent from the expression language                                | Both conventions under distinct names; division by zero as an obligation                                        | This map: the spike measured that SMT-LIB's Euclidean `div` and `mod` disagree with `bigint`'s truncating `/` and `%` on negative operands; any later addition must pick a side, so naming both avoids a silent mismatch                                                                          |
| Nonlinear terms in the solver   | Refused before asking the solver                                   | Passed to the solver; `unknown` stays unknown                                                                   | Open, for Lars: the branch's refusal is sound and simple. Measured later (see the update below): z3 proved simple nonlinear facts in 11 to 114 ms and answered `unknown` on a hard one only after the full timeout. Recommendation: allow them with a time budget, mapping `unknown` to `unknown` |
| Contracts on ordinary functions | Predicates as data objects only                                    | Data for the calculus, plus call-shaped contracts with thunk predicates, reported as checked                    | This map for ordinary code: the research measured thunks erasing completely in bundlers; data-only predicates are verbose for everyday guards. The branch's form stays the one that can be proved                                                                                                 |
| Notation                        | None                                                               | A `gcl` tagged template desugaring to the data, holes validated by Standard Schema, an ESLint rule for its text | This map, on Lars's request and the measured parse-once and Zod-hole probes                                                                                                                                                                                                                       |
| Lint defaults                   | Structured rules off by default (`recommended`), on in `strict`    | Strict by default with named opt-outs                                                                           | Open, for Lars: the branch argues that mainstream presets push early returns and a default-on rule would be switched off at once; this map follows JSLint's default-strict design and Lars's openness (2026-11-22) to lint rules enforcing a subset "similar to `'use strict';`"                  |
| Nondeterminism                  | Not addressed in what was read                                     | Seeded choice among true guards; optional exhaustive exploration                                                | This map: the oracle's inference is that a run relying on hidden order should be exposed                                                                                                                                                                                                          |
| Sampling                        | A sampler slot (`noSamplerInstalled`)                              | fast-check as the sampler, guarded commands as its model commands                                               | Compatible: fast-check fills the branch's slot                                                                                                                                                                                                                                                    |
| Sandboxing                      | Not addressed                                                      | QuickJS in Wasm as an optional sandbox; Workers for parallel checks                                             | This map, measured                                                                                                                                                                                                                                                                                |
| Partial and total correctness   | Both transformers (`wp` and `wlp`); passive single-assignment form | Only total correctness in the spike                                                                             | The branch: the manuscripts distinguish the partial-correctness companion of the loop theorem (EWD418, as reported by the oracle)                                                                                                                                                                 |

**Recommendation** (Claude's): take the branch's packages as the base, because they exist, are tested and agree with
this map on every core decision; graft in this map's division operators, the `gcl` notation with Standard Schema
holes, thunk contracts for ordinary functions, the seeded interpreter with exhaustive exploration, fast-check as the
sampler, and QuickJS as an optional sandbox. Before any of the branch's documents is published, run `oracle-reviewer`
on its READMEs and ADR against the manuscripts entry, since they were written without oracle access, and decide the
lint default and the nonlinear-term question. Merging the branch is Lars's call.

This answer builds on tickets that are `proposed` (08, 09, 10, 12, 13, 14), so it is provisional until Lars confirms
them.

## Update at `37b0907` (2026-11-22)

Lars, 2026-11-22: "The Command Code branch has completed its planned work". The branch moved from `24e853c` to
`37b0907` (16 commits, read with `git log` and the commit messages, not checked out). What changed against the table:

- **Parallel checking**: an `Executor` seam with a sequential default and a `node:worker_threads` implementation that
  must give identical verdicts and the same counterexample; closures cannot cross the worker boundary, so work goes
  by name. This covers the "Workers for parallel checks" half of the Sandboxing row in Node.js; the browser and the
  QuickJS sandbox are still not addressed.
- **Division** stays absent; a declared `division` refusal code that nothing emitted was removed.
- **Nonlinear terms** stay refused before the solver. Measured since (`.scratch/spikes/07-wp-solver/nonlinear.ts`,
  recorded in ticket 07, "Spike: a weakest-precondition calculator and a solver"): z3 proved four simple nonlinear facts in 11 to
  114 ms, refuted a false one in 19 ms, and answered `unknown` on cubes only after its 10 s budget. So the refusal
  costs proofs that are cheap, and allowing them costs time on hard ones, never soundness.
- **Soundness fixes** from its own review: the harness now checks the statement's weakest precondition instead of the
  postcondition at the input state; substitution respects a binder that shadows the name; booleans are sampled by
  sort. ADRs 0002 to 0004 record passive form, a loop checked at the state it is reached in, and `unknown` against
  refusal. 290 tests across seven projects.
- **Publishable workspaces**: each package has a `package.json` whose `exports` point at `src/index.ts`, relying on
  Node.js type stripping; all stay `private`.

**Trial merge** (measured, 2026-11-22, in a throwaway detached worktree `.claude/worktrees/trial-merge`; neither
branch changed): `git merge --no-commit design/arena-proposals` into this map's `main` merged with no conflicts. On
Node.js 26.13.0, with typescript-eslint's tsgo backend and TypeScript 7.1 beta as the `tsc` the packages call, 20 of
21 tasks passed: typecheck, lint, test and test-mods for all seven projects. The one failure is `tooling:test`, whose
hand-back test reads the oracle store, absent in a worktree (`ENOENT` on the store folder); it needs a run in the main
checkout.

The recommendation stands, and the merge is mechanically easy; deciding it is still Lars's.

Lars, 2026-11-22, on the two open rows: "2: OK" (lint: structured rules on by default with named opt-outs) and
"3: OK" (nonlinear terms go to the solver with a time budget; a solver `unknown` stays `unknown`). Both reverse the
branch's choice, so its `lint` presets and its `smt` emitter change when the branch is taken as the base.

## Superseded: the branch is inspiration only (2026-11-23)

Lars, 2026-11-23: "The Command Code branch should only serve as inspiration. The wayfinder map will steer our
direction." The recommendation to take the branch's packages as the base and the trial merge above no longer apply:
the branch is not merged, and the packages are built from [`spec.md`](../spec.md). The comparison table stays as a
record of where the branch's ideas are worth borrowing.
