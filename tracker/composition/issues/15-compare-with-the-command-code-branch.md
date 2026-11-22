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
four entries, two research reports, two spikes) and no package code. The branch was designed without oracle access;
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

| Topic                           | The branch                                                         | This map                                                                                                        | Better supported, and why                                                                                                                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Division and modulo             | Absent from the expression language                                | Both conventions under distinct names; division by zero as an obligation                                        | This map: the spike measured that SMT-LIB's Euclidean `div` and `mod` disagree with `bigint`'s truncating `/` and `%` on negative operands; any later addition must pick a side, so naming both avoids a silent mismatch   |
| Nonlinear terms in the solver   | Refused before asking the solver                                   | Passed to the solver; `unknown` stays unknown                                                                   | Open: the branch's refusal is sound and simple; the spike measured z3 proving nonlinear `div`/`mod` obligations in tens of milliseconds. Recommendation: allow them, mapping a solver `unknown` to `unknown`               |
| Contracts on ordinary functions | Predicates as data objects only                                    | Data for the calculus, plus call-shaped contracts with thunk predicates, reported as checked                    | This map for ordinary code: the research measured thunks erasing completely in bundlers; data-only predicates are verbose for everyday guards. The branch's form stays the one that can be proved                          |
| Notation                        | None                                                               | A `gcl` tagged template desugaring to the data, holes validated by Standard Schema, an ESLint rule for its text | This map, on Lars's request and the measured parse-once and Zod-hole probes                                                                                                                                                |
| Lint defaults                   | Structured rules off by default (`recommended`), on in `strict`    | Strict by default with named opt-outs                                                                           | Open, for Lars: the branch argues that mainstream presets push early returns and a default-on rule would be switched off at once; this map follows JSLint's default-strict design and Lars's "`'use strict';`"-like subset |
| Nondeterminism                  | Not addressed in what was read                                     | Seeded choice among true guards; optional exhaustive exploration                                                | This map: the oracle's reading of EWD418 is that a run relying on hidden order should be exposed                                                                                                                           |
| Sampling                        | A sampler slot (`noSamplerInstalled`)                              | fast-check as the sampler, guarded commands as its model commands                                               | Compatible: fast-check fills the branch's slot                                                                                                                                                                             |
| Sandboxing                      | Not addressed                                                      | QuickJS in Wasm as an optional sandbox; Workers for parallel checks                                             | This map, measured                                                                                                                                                                                                         |
| Partial and total correctness   | Both transformers (`wp` and `wlp`); passive single-assignment form | Only total correctness in the spike                                                                             | The branch: the manuscripts distinguish the partial-correctness companion of the loop theorem (EWD418, as reported by the oracle)                                                                                          |

**Recommendation** (Claude's): take the branch's packages as the base, because they exist, are tested and agree with
this map on every core decision; graft in this map's division operators, the `gcl` notation with Standard Schema
holes, thunk contracts for ordinary functions, the seeded interpreter with exhaustive exploration, fast-check as the
sampler, and QuickJS as an optional sandbox. Before any of the branch's documents is published, run `oracle-reviewer`
on its READMEs and ADR against the manuscripts entry, since they were written without oracle access, and decide the
lint default and the nonlinear-term question. Merging the branch is Lars's call.
