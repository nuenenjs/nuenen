# @layzee/dijkstra-check

The decider. It answers one assertion, and it says how far the answer goes.

The point of this package is not that it answers questions; it is that the answer carries its own basis. `proved` and
`noCounterexample` are different members of the same type, so "a thousand samples found nothing" cannot be read as a
proof of the assertion, which is the quietest way a tool of this kind lies.

## Deciding an assertion

| Verdict                              | What it means                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------ |
| `proved { by: 'enumeration' }`       | every state of a declared domain was checked, and the assertion holds in all of them |
| `proved { by: 'rule' }`              | the assertion is closed, so its truth does not depend on a state                     |
| `refuted { counterexample }`         | a state was found where the assertion is false, and the state replays                |
| `noCounterexample { samples, seed }` | sampling ran and found nothing. **Not a proof**                                      |
| `unknown { reason }`                 | the budget was spent, or no way to decide was available                              |
| `refusal { code, reason }`           | the tool declined to decide, and says what the caller can do about it                |

A refusal is separate from `unknown` because it is actionable: declare a domain, remove a quantifier, shrink a range.
An `unknown` is a spent budget.

## What it refuses, and why a refusal beats a guess

Each of these was once a false proof, and each is now a refusal:

- **`unboundedQuantifier`**: `forall i. i <= 2` has no declared binder domain. Evaluating it over a guessed
  `{-1, 0, 1}` reports it true, while `i = 3` refutes it over the integers.
- **`emptyDomain`**: an inverted range visits no state at all, so "every state holds" is vacuously true. That is a
  modelling error, not a proof.
- **`noSamplerInstalled`**: nothing was run. Reporting `noCounterexample` here would be a softer claim made without
  doing anything.

## Example

```ts
import { check, allProved } from '@layzee/dijkstra-check';
import { obligations } from '@layzee/dijkstra-calculus';

const results = check(obligations(program, post, 'total', requires), {
  domain: { x: { min: 0n, max: 3n }, n: { min: 0n, max: 3n } },
});

// `allProved` is false if ANY obligation was refuted, unknown, or merely sampled.
allProved(results);
```

## Parallel checking

There is an `Executor` seam, with a sequential implementation as the default and a `node:worker_threads` one behind it.
The threaded one is an **optimisation that must be indistinguishable** from the sequential one: same verdicts, same
order, same counterexample. A threaded checker whose witness depended on which worker finished first would be
unreproducible, and reproducibility is the point of the whole tool.

```ts
const reference = await sequential.run(chunk(obligations), options);
const parallel = await (await threaded(4)).run(chunk(obligations), options);
// identical, including which counterexample is reported
```

Two constraints come from structured cloning rather than from taste. A closure cannot cross a worker boundary in either
runtime, so a chunk carries a work **name** and plain data rather than a function. And a class instance loses its
prototype, so a `Verdict` stays plain data — an "improvement" to a class with getters would surface as `undefined`.

## Vocabulary

_Sort_, _predicate_, _obligation_ and _refusal_ are defined in [`GLOSSARY.md`](./GLOSSARY.md) and in the calculus
package's, which owns them. This package adds no vocabulary of its own beyond the verdict names above.

## Status

Slice 1. The decider is solver-free: it enumerates a declared domain, samples a bounded budget, or refuses. An SMT
backend arrives as its own optional package so that the core keeps no external dependency.
