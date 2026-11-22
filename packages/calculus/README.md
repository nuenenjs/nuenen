# @layzee/dijkstra-calculus

The core of the workspace: programs and assertions as data, and the two transformers that relate a program to an
assertion.

Nothing here runs a program. A statement is a value, an assertion is a value, and the transformers compute one value
from another. That is what lets the same assertion be used by a runtime check, by a test generator and by a lint rule
without any of them agreeing with the others by convention: they all read the same tree.

## What it models

- **Statements**: skip, abort, assignment, sequence, alternative, repetition.
- **Assertions**: integer and boolean expressions as plain data, so they can be substituted into, compared, printed
  and emitted.
- **Two transformers**: the total one demands termination, the partial one demands only that a terminating run ends in
  the postcondition. They differ on a non-exhaustive alternative, and that difference is the one place partial and
  total correctness are visible.

## The repetition rule

`weakestPrecondition` **refuses** a repetition. It does not approximate one. The transformer of a loop is the least
fixpoint of the body's equation, and that fixpoint is generally not expressible in this package's expression language;
so a loop contributes its obligations and nothing else.

```
wp(do ... od, R)  causes  LoopUncomputed
```

A loop yields five obligations instead, under TOTAL correctness: that the precondition establishes the invariant, that
the invariant is preserved by every guarded branch, that the bound is non-negative where a guard holds, that the bound
decreases, and that the invariant with every guard false implies the postcondition. Under PARTIAL correctness the two
bound obligations are omitted, so a one-branch loop yields three: five is the total count, and a caller who does not ask
for termination never gets a claim about it.

Reporting the invariant as `wp(do ... od, R)` is the tempting error, and it is wrong twice over: the invariant is a
sufficient precondition rather than the weakest one, and it says nothing about loops that fail to terminate.

The reasoning is recorded in [`docs/adr/0001`](../../docs/adr/0001-a-repetition-has-no-computed-transformer.md).

## Vocabulary

The package's own words — sort, expression, predicate, statement, obligation, refusal — are defined in
[`GLOSSARY.md`](./GLOSSARY.md). Concepts taken from the sources (weakest precondition, predicate transformer, guarded
command) are defined by those sources and are not redefined here.

## Example

Assertions and statements are plain object literals, so nothing has to be constructed through a builder:

```ts
import { weakestPrecondition } from '@layzee/dijkstra-calculus';

const x = { kind: 'int-var', name: 'x' } as const;

// wp(x := x + 1, x > 0) is x + 1 > 0, because the assignment substitutes into the postcondition.
const wp = weakestPrecondition({ kind: 'assign', name: 'x', expr: { kind: 'int-add', left: x, right: { kind: 'int-lit', value: 1n } } }, { kind: 'lt', left: { kind: 'int-lit', value: 0n }, right: x }, { math: 'Int' });
```

A repetition is refused rather than approximated, and the refusal names itself:

```ts
import { LoopUncomputed, weakestPrecondition } from '@layzee/dijkstra-calculus';

// throws LoopUncomputed: a loop contributes obligations, never a transformer
weakestPrecondition(loop, { kind: 'eq', left: x, right: n }, { math: 'Int' });
```

## Status

Slice 1. There is no solver, no runtime contract and no build step; each of those arrives as its own package so that
the dependency graph stays a chain rather than a mesh.
