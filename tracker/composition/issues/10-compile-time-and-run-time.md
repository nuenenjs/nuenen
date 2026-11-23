# Compile time and run time

Type: grilling
Status: resolved
Resolved: Lars, 2026-11-23: "I don't know much about the domain so use the oracle's recommendations for the interview
round." The answer as revised after the oracle reviews stands.
Blocked by: 03, 05, 06

## Question

What is checked before the program runs and what while it runs, and by what: TypeScript's type system, an ESLint
rule, a Babel or Vite plugin, a check command or Nx target, run-time contracts, or a custom runtime (`node:vm`, `srt`,
Workers)? Which of these work in both Node.js and the browser, and which depend on compiler internals?

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor, from ticket 03, "Verification and testing prior art", ticket 04, "Runtime AI and execution
platforms", the two spikes and the oracle consults.

| Stage                    | What runs                                                                                         | Checks                                                                                                                                                                     | Node.js and browser                                               |
| ------------------------ | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Type checking            | TypeScript on the builder API and contract calls                                                  | Sorts of expressions (`bigint` versus boolean), names of program parts; never correctness                                                                                  | Both (types erase)                                                |
| Linting                  | ESLint rules                                                                                      | The structured subset, a loop spec without a bound, a contract nothing references, the text of a `gcl` tag                                                                 | Editor and CI                                                     |
| Checking (a command)     | The calculator and checker over program values; an Nx target or CLI                               | Obligations: proved (by rule, by enumeration of a declared domain, or by an optional solver), refuted with a counterexample, not refuted after N samples, unknown, refused | Both; the solver add-on needs cross-origin isolation in a browser |
| Tests                    | The test API over contracts and program values, on `node:test` or another runner                  | Sampled and enumerated checks; counterexamples as failing tests                                                                                                            | Both                                                              |
| Run time                 | Contract guards and the program interpreter                                                       | Preconditions, postconditions, invariants and bounds on the runs that happen; never a proof                                                                                | Both; erasable by a `define`d flag or thunks                      |
| Sandboxed run (optional) | QuickJS in Wasm for untrusted or possibly non-terminating predicates; Workers for parallel checks | Time and memory limits                                                                                                                                                     | Both                                                              |

Decisions in it:

1. **No compiler plugin and no custom runtime in the core.** A Babel or Vite plugin is not needed: bundlers erase
   contract checks with stable features (measured). TypeScript 7.0.2's compiler API is `unstable/*`, Babel 8 and
   Vite 8's move to Rolldown changed the ground under existing plugins (measured), so a plugin would tie the packages
   to compiler internals. A runtime on `node:vm` is ruled out by the measured escape. A static tool that must read
   TypeScript source goes behind one parser module.
2. **The type system checks shapes, not truths.** It cannot prove runtime properties: type-level evaluation stops at
   about 1,000 steps and silently returns wrong answers on non-literal inputs (measured). Branded types may record
   that a check passed.
3. **Run-time checking is labelled as checking.** Stated: testing reveals errors, never their absence (Notes on
   Structured Programming §3; EWD340; EWD361). The manuscripts say nothing on checking assertions at run time; that
   run-time contracts are a form of testing is the oracle's inference. So the reports never call a run-time or sampled
   result a proof.
4. **The solver is an optional package**, and the core decides what it can without one (rules and enumeration).

What changes for a consumer: correctness claims come from the check command or the test API; a build gets nothing
but optional erasable guards.

## Revised after the oracle review (2026-11-23)

The oracle's review on Notes on Structured Programming (confidence 85/100; condensed in
`.scratch/research/oracle-review-10-compile-and-run-time.md`) supports decisions 1 to 4 (1 and 4 by inference; the
monograph says nothing on compilers, solvers or run-time assertions) and changes the proposal as follows.

- **Checking goes with each refinement step, not after the program.** Each step carries its own short argument, and an
  upper level's correctness is settled against only the specifications of the parts below it, before those exist
  (§9, §12, §14, stated). So the check command discharges the obligations of a partly refined program, taking each
  unrefined part's contract as given. The stage table's "a command after writing" reading is dropped.
- **"Proved by enumeration" is renamed.** In §4, enumeration is case-by-case reasoning over statements; running every
  input is §3's exhaustive testing, valid only over the declared domain (§2, §3). The result becomes "proved
  exhaustively over a declared domain" (the name is settled with the glossary) and states that limit.
- **Every proved result lists its premises:** the assumed properties of the primitive operations, such as exact
  integers over a range (§6, stated: a proof holds only relative to them).
- **Run-time guards sit only where a relation is claimed** (loop entry, after the body, exit, pre- and postconditions),
  because a relation holds only at certain points (§7, the oracle's inference), and a failure reports its text
  position plus loop and call depth (§7's coordinate model).
- **Branded types record only facts that cannot change** or name the point where the check held; a brand for a
  passed check can go stale after a later state change (the oracle's inference from §7).
