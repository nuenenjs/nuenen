# @layzee/dijkstra-lint

The structural rules a derivation needs, and which no mainstream preset provides.

Core ESLint and the popular shareable configs enforce formatting and some correctness. They do not enforce the shapes a
proof obligation depends on. This package adds those, and only those: it reimplements nothing that already exists, so
enable core ESLint through a shareable config of your own. `recommended` here registers the two rules and turns neither
on, because the rules below name why a default `error` would be wrong.

## The two structured rules

| Rule                       | Reports                                            |
| -------------------------- | -------------------------------------------------- |
| `single-exit-per-function` | a `return` beyond the function's one exit          |
| `single-exit-per-loop`     | a `break` that leaves a loop body before its guard |

Both exist because a control flow that jumps out mid-body makes what a function or loop establishes depend on _where_
the jump sits rather than on its text. That is exactly the thing a derivation cannot afford.

## Off by default, deliberately

This is the package's most important design decision, and it is a non-regression test:

```ts
import { recommended, strict } from '@layzee/dijkstra-lint';

// recommended rejects nothing ordinary. Adopting the package changes no existing build.
export default recommended;

// strict adds the two structured rules.
export default strict;
```

The reason is concrete: `prefer-early-return` is in every mainstream preset and it pushes the opposite way. A
single-exit rule enabled by default would be turned off by every user on their first run, and the package would be
judged by that instead of by what it does.

## A contract nothing implements

`unused-contract` reports an exported contract value that nothing refers to. This is the rule an annotation comment
makes structurally impossible: a comment cannot be enumerated, so a comment nothing reads is invisible. A contract is
an ordinary exported value, so an unused one is an unused export.

It is lexical by design — resolving an import across modules needs type information, and a rule that silently did
nothing without a type-aware parser would be worse than one with a stated limit.

## Vocabulary

_Structured rule_, _recommended config_, _strict config_ and _contract-shaped value_ are defined in
[`GLOSSARY.md`](./GLOSSARY.md).

## Status

Slice 4. The rules are here; the `recommended` config enables none of them yet, because the repository it will serve
has not opted in.
