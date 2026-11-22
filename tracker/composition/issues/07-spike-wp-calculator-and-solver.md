# Spike: a weakest-precondition calculator and a solver

Type: prototype
Status: resolved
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
- Timings, one run each (not a benchmark): `init()` 105 ms; the first query 109 ms, later queries 14 to 62 ms. This
  program divides only by the constant 5, which is linear arithmetic for a solver.
- Nonlinear terms, measured separately on 2026-11-22 (`.scratch/spikes/07-wp-solver/nonlinear.ts`, Node.js 26.13.0,
  10 s timeout, one run each): z3 proved `x*x >= 0`, `x*y = y*x`, `(x div y)*y + (x mod y) = x` for `0 < y` and
  `0 <= x mod y < y` for `0 < y` in 11 to 114 ms, refuted a false claim about `x*y = 6` in 19 ms, and answered
  `unknown` after the full 10 s on `x^3 + y^3 != z^3` for positive integers.
- Pitfall found: SMT-LIB `div` and `mod` are Euclidean (the remainder is never negative), while `bigint` `/` and `%`
  truncate toward zero. The evaluator must implement SMT-LIB's meaning, or run time and proof disagree on negative
  operands. This belongs in the number model ticket.

### Browser half

Not run. What the package's README (5.4.1) states, read 2026-11-22: the browser build needs threads, so the page must
have `SharedArrayBuffer`, which means serving it with cross-origin isolation headers (COOP and COEP); and its worker
script `z3-built.js` must be loaded as its own script, not bundled. Running it needs a bundler this workspace does not
have and a browser slot on the shared machine, which was held by other sessions at the time.

## Answer

Resolved 2026-11-22. In Node.js, measured: a solver-free representation of programs and predicates as data yields
weakest preconditions and loop obligations that z3 proves or refutes in tens of milliseconds, and each refutation
comes back as a concrete `bigint` state that the same representation's evaluator replays, ready to become a test. The
spike's representation needed no dependency; the solver is a 40 MB optional add-on. In the browser, from the README
and not measured: z3 runs only on a cross-origin-isolated page with its worker script served separately. Claude's
inference: the solver belongs in an optional package with its own browser setup notes, and the core must decide and
refute without it, which is what the Command Code session's solver-free decider on `design/arena-proposals` attempts.
The browser measurement moves to the fog as a follow-up for the toolchain decision.
