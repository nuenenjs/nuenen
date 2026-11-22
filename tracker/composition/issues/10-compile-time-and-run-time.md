# Compile time and run time

Type: grilling
Status: proposed
Blocked by: 03, 05, 06

## Question

What is checked before the program runs and what while it runs, and by what: TypeScript's type system, an ESLint
rule, a Babel or Vite plugin, a check command or Nx target, run-time contracts, or a custom runtime (`node:vm`, `srt`,
Workers)? Which of these work in both Node.js and the browser, and which depend on compiler internals?

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor, from "Verification and testing prior art", "Runtime AI and execution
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
