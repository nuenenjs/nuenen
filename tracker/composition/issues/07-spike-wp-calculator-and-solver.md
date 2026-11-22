# Spike: a weakest-precondition calculator and a solver

Type: prototype
Status: claimed
Blocked by:

## Question

Does a small calculator of weakest preconditions over guarded commands, with `bigint` integers, produce verification
conditions that an SMT solver compiled to Wasm (such as `z3-solver`) proves or refutes, in Node.js and in a browser?
Measure the install size, the load time, the time per condition and whether a counterexample comes back usable as a
test case.

## Spike log

### Node.js half (2026-11-22, measured)

Files: `.scratch/spikes/07-wp-solver/` (git-ignored): `wp.ts` (about 230 lines of erasable TypeScript, no
dependencies) and `run.ts`. Node.js 24.22.0, `z3-solver` 5.4.1 (MIT; the registry reports 40.1 MB unpacked).

- The calculator represents integer expressions over `bigint`, predicates, and statements (skip, simultaneous
  assignment, composition, alternative and repetition with an invariant and a bound) as plain data. It computes the
  weakest precondition by substitution and emits the loop's side conditions as separate obligations: invariant and no
  guard imply the postcondition; invariant and a guard imply a positive bound; each guarded step keeps the invariant
  and lowers the bound. Each obligation becomes SMT-LIB text, `(assert (not P))`, so unsatisfiable means proved.
- Test program (Claude's own): count the multiples of 5 below `n`, with an alternative inside the loop. With the
  correct guard all 5 obligations are proved. With an off-by-one guard 2 of 5 are refuted: the positive-bound
  obligation (counterexample `n = 0, i = 0, c = 0`) and the invariant-preservation obligation (`n = 1, i = 1, c = 1`).
- Each counterexample was replayed through the same representation's run-time evaluator over `bigint`, which
  falsified the obligation too. So one representation serves proof and run-time checking, and a counterexample is a
  concrete state ready to become a test case.
- Timings, one run each (not a benchmark): `init()` 105 ms; the first query 109 ms, later queries 14 to 62 ms. Nonlinear
  `div` and `mod` posed no problem here.
- Pitfall found: SMT-LIB `div` and `mod` are Euclidean (the remainder is never negative), while `bigint` `/` and `%`
  truncate toward zero. The evaluator must implement SMT-LIB's meaning, or run time and proof disagree on negative
  operands. This belongs in the number model ticket.

### Browser half

Not yet run. It needs a page served with cross-origin isolation headers (z3's Wasm build uses threads and
`SharedArrayBuffer`) and a browser slot on the shared machine.
