# @layzee/dijkstra-contracts

One contract, used more than once.

A contract here is a **value**, not a comment. That single decision is what makes the rest possible: a value is
typechecked before anything runs, importable, comparable, rename-safe, and readable by a runtime guard, a test
generator and a lint rule at the same time. An annotation comment is none of those things, and it drifts from the code
silently.

## What it provides

- `contract`, `requires`, `ensures`, `named` — constructors that return data.
- `implementsContract(contract, statement, body)` — a runtime guard. It checks `requires` before the call, `ensures`
  after, and throws a `ContractViolation` that carries the values and the formula so the failure can be replayed.
- `normalize(contract, statement)` — the one normal form every consumer reads.
- `Int53` — the only door a JavaScript `number` may come through, and it names why it refuses.

## The boundary, stated

The calculus has one arithmetic sort: `Int`, carried by `bigint`. A `number` is not converted; it is narrowed, once,
by `Int53.fromNumber`, which refuses with a reason:

| Input                                  | Verdict                                                              |
| -------------------------------------- | -------------------------------------------------------------------- |
| `NaN`, `±Infinity`, a non-integer      | `notAnInteger`                                                       |
| `-0`                                   | `negativeZero`, because `-0 === 0` while `Object.is(-0, 0)` is false |
| an integer outside ±`MAX_SAFE_INTEGER` | `int53Overflow`                                                      |

`-0` is refused rather than folded into `0` because accepting it would make the boundary depend on which equality the
caller happened to use.

## Example

```ts
import { contract, implementsContract } from '@layzee/dijkstra-contracts';

const positive = contract({
  name: 'positive',
  requires: { kind: 'lt', left: { kind: 'int-lit', value: 0n }, right: { kind: 'int-var', name: 'n' } },
});

const body = implementsContract(positive, statement, (n: bigint) => n - 1n);

body(5n); // 4n
body(0n); // throws ContractViolation: positive requires failed with n = 0
```

`statement` is not optional and is not derived from `body`: three of the five loop obligations quantify over a branch
body, so a contract with a `loop` cannot be normalized without the program it describes, and no slice turns a
JavaScript function into a `Statement`.

## Vocabulary

_Contract_, _condition_, _snapshot_, _violation_, _normal form_ and _boundary narrowing_ are defined in
[`GLOSSARY.md`](./GLOSSARY.md).

## Status

Slice 2. The runtime guard and the normal form are here; the generated test surface and the lint rules are their own
packages, so each stays optional.
