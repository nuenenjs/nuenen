# `@nuenen/check` gives each obligation one of seven results, and only the three proved kinds are proofs

`@nuenen/check` reports every obligation as exactly one of a closed set of seven results: proved by rule, proved by
the solver, proved over a domain, refuted, checked by sampling, unknown and refused. Every proved result lists the
premises its proof rests on, and no path turns a sampled, unknown or refused result into a proof, so that a developer
never mistakes a sample for a proof and always sees what a proof trusts (`tracker/first-slice/spec.md`, user stories
14 and 15 and Implementation Decisions; `tracker/composition/spec.md`, Results and their premises). Packages that come
later read the same set (`testing` and `cli` depend on `check` in the design spec's Dependencies table), so adding,
merging or weakening a kind changes all of them.

## Considered Options

- **Refuse a nonlinear obligation before asking the solver.** An earlier prototype did this. It lost to sending
  nonlinear terms to z3 within a time budget and keeping z3's `unknown` as an `unknown` result, after z3 proved simple
  nonlinear facts in 11 to 114 ms and answered `unknown` on a hard one only at the full timeout; the maintainer approved
  that on 2026-11-23 (`tracker/composition/spec.md`, `smt`;
  `tracker/composition/issues/15-compare-with-the-command-code-branch.md`). So `unknown` means a spent budget, and `refused` means the
  decider does not support what the obligation needs.

## Consequences

- A proved over a domain result is a proof for the declared domain only, and every report of it has to say so.
- Two premises go with every proved result today: the calculus's transformers, the SMT-LIB emitter and the solver are
  right, each tested rather than proved; and integers are `bigint`, so the proof is about a machine without limits. A
  result on TypeScript source will add the premises the design spec lists for it.
