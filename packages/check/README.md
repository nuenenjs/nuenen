# @nuenen/check: Edsger W. Dijkstra's proof obligations, decided, for JavaScript and TypeScript

Give `check` a program value built with `@nuenen/calculus` and get back one result per proof obligation, saying how
the obligation was decided.

This package is at its start. It decides obligations by rule only: an obligation is proved when the laws of the
calculus reduce it to `true`. Anything the rules cannot reduce comes back `refused`, never proved.

## Use

```ts
import { add, assign, equal, integer, program, variable } from '@nuenen/calculus';
import { check } from '@nuenen/check';

const increment = program({
  variables: { x: 'integer' },
  precondition: equal(variable('x'), integer(0n)),
  body: assign(['x'], [add(variable('x'), integer(1n))]),
  postcondition: equal(variable('x'), integer(1n)),
});

await check(increment);
// [{ kind: 'proved by rule', obligation: 'postcondition', premises: [premise 1, premise 2] }]
```

The obligation `postcondition` says that the precondition implies the body's weakest precondition of the
postcondition. Here that is `x = 0` implies `x + 1 = 1`, which the rules reduce to `true`.

## Results

Each result has a `kind` and names its `obligation`:

- `proved by rule`, `proved by the solver` and `proved over a domain` carry the `premises` the proof rests on.
- `refuted` carries a `counterexample` state.
- `checked by sampling` carries the number of `samples` and the `seed`.
- `unknown` carries the time budget and a `reason`.
- `refused` carries a `reason`.

Only `proved by rule` and `refused` are produced so far.

Every proved result lists two premises: the transformers, emitter and solver are right (each is tested, not proved),
and integers are `bigint`, so the proof's arithmetic is the arithmetic that runs.

## Requirements

Node.js 26.0.0 or later, or a current browser. The package ships TypeScript sources that Node.js runs by type
stripping, and it reads and writes no files.

## License

MIT
