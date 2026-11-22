# @layzee/dijkstra-smt

SMT-LIB 2 emission, and the one translation that decides whether this package helps or misleads.

## The convention

A checker wants to know whether an assertion FAILS, so a solver is asked for a model of its **negation**:

| Solver    | Verdict   | Why                                               |
| --------- | --------- | ------------------------------------------------- |
| `unsat`   | `proved`  | the negation had no model, so the assertion holds |
| `sat`     | `refuted` | the model _is_ the counterexample                 |
| `unknown` | `unknown` | a spent budget — a timeout, never a pass          |
| refusal   | `refusal` | the fragment ended, and the reason is carried     |

`unknown` becoming `proved` is the one translation that would make this package harmful, so it is pinned by a mutation
test: flipping it fails two tests.

## What it refuses, and before the round trip

Emission refuses three things by name rather than approximating them:

- **`quantifier`** — a binder domain is not declared here, and a guessed one would produce a solver answer about a
  different formula.
- **`nonlinearTerm`** — a product of two variables leaves the decidable fragment.

Refusing _before_ asking a solver matters: a solver asked for a formula outside its fragment may answer `unknown`
forever, and a caller would learn nothing.

## No solver is required

The package ships no solver. `unavailable` is a solver-shaped value that reports a reason, so a caller who has not
opted in gets a stated answer rather than an exception in the middle of a check. A real adapter is a value the caller
passes, which is why the core keeps no external dependency.

```ts
import { solve, unavailable } from '@layzee/dijkstra-smt';

const verdict = await solve(unavailable, assertion);
// { kind: 'unknown', reason: 'no solver is installed: ...' } — never a proof
```

## Vocabulary

_Emission_, _counterexample query_, _adapter_ and _spent budget_ are defined in [`GLOSSARY.md`](./GLOSSARY.md).

## Status

Slice 6, first half. Emission, the adapter contract and the translation are here. `@layzee/dijkstra-keys`, the agent
surface, is deferred: the owner's ruling was to complete the core Dijkstra APIs before any AI-facing work.
