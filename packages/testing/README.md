# @layzee/dijkstra-testing

Turn a contract into a test that runs, and that says honestly how much it established.

## What it provides

- `harness(contract, statement, options)` — enumerate a declared domain or sample a seeded budget, and report what it
  found.
- `generateTest(contract, statement, options)` — a `node:test` file as text, with its own basis in the header.

## The bridge is a declared domain

A contract gives a predicate; a test framework wants values. What closes the gap is a **declared domain**:

| The contract declares | The harness            | What the generated file may claim     |
| --------------------- | ---------------------- | ------------------------------------- |
| `domain`              | enumerates every state | `proved`, by enumeration              |
| no `domain`           | draws seeded samples   | `noCounterexample`, **never** a proof |

This is the whole point of the package, and it is a measured difference rather than a preference. For a contract whose
`ensures` is `n != 1000` over `0..2000`, enumeration finds the one violating state immediately; a bounded sample
usually misses it entirely. A generator that reported both as "passed" would make the two indistinguishable, which is
the quietest way a tool of this kind lies.

## What a generated file does

It calls the harness and asserts what the harness found. **A violated contract produces a test that fails**, naming the
offending state — not a test that passes because it agrees with itself. A generated test that merely asserts its own
basis would be vacuous, and vacuous is the failure mode this package exists to avoid.

```ts
const generated = generateTest(contract, statement, {
  importFrom: './contract.ts',
  exportName: 'theContract',
  statementFrom: './statement.ts',
});

writeFileSync('contract.test.ts', generated.source);
```

Regenerating from the same seed produces a byte-identical file, so a diff in a generated test means the contract
changed rather than the generator wandering.

## Vocabulary

_Harness_, _basis_ and _generation_ are defined in [`GLOSSARY.md`](./GLOSSARY.md).

## Status

Slice 3. The generator emits `node:test` files only; a framework adapter would be its own package.
