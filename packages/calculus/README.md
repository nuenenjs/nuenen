# @nuenen/calculus: Edsger W. Dijkstra's weakest preconditions for JavaScript and TypeScript

Build a program as a value, pair it with a postcondition, and read back the predicate that must hold before the
program runs for the postcondition to hold after it. Programs, predicates and specifications are immutable data, and
every integer is a `bigint`.

`@nuenen/calculus` builds program values and computes with them: weakest preconditions, loop obligations, subrange
obligations, the residue of a candidate step, a simplifier and an evaluator. It decides nothing; `@nuenen/check`
decides the obligations it yields.

## Requirements

Node.js 26.0.0 or later, or a current browser. The package ships TypeScript sources that Node.js runs by type
stripping.

## Derive first

Write the specification, then the invariant and the variant, and only then the body. Each step tells you what the
next one must do, and the obligations of the finished program are the ones the derivation already argued.
[`docs/derivation.md`](docs/derivation.md) walks through a whole derivation with this package. Checking a program
written without that order stays possible, but it is the weaker route.

## The two transformers

- `wp(statement, predicate)` gives the weakest precondition: the states from which the statement is sure to finish
  in a state where the predicate holds.
- `wlp(statement, predicate)` gives the weakest liberal precondition: the same, except that a run which never
  finishes also counts.

The examples below share these imports and names:

```ts
import {
  abort, add, alternative, and, assertion, assign, atLeast, atMost, bool, compose, constant, div, entry, equal,
  evaluate, exactDivide, exists, forall, guard, implies, integer, laws, less, local, mod, obligations, program, quot,
  rem, repetition, residue, simplify, skip, specificationStatement, subrange, subtract, variable, wlp, wp,
  type Expression,
} from '@nuenen/calculus';

const x = variable('x');
const y = variable('y');
const n = variable('n');
const i = variable('i');
const goal = less(x, n);
```

## Statements

### `skip` and `abort`

`skip` changes nothing and always finishes. `abort` may do anything, never finishing included, so no state is sure to
reach the postcondition, while under the liberal reading every state qualifies.

```ts
wp(skip(), goal); // goal
wlp(skip(), goal); // goal
wp(abort(), goal); // bool(false)
wlp(abort(), goal); // bool(true)
```

### Assignment

`assign(targets, values)` assigns every target at once, so a swap needs no temporary. Its precondition is the
postcondition with each value written in place of its target.

```ts
wp(assign(['x'], [add(x, integer(1n))]), goal); // less(add(x, integer(1n)), n)
wp(assign(['x', 'y'], [y, x]), less(x, y)); // less(y, x)
```

### Composition

`compose(first, second, ...)` runs its statements in order; the precondition is computed from the last one back.

```ts
const increment = assign(['x'], [add(x, integer(1n))]);

wp(compose(increment, increment), goal);
// less(add(add(x, integer(1n)), integer(1n)), n)
```

### Alternative

`alternative(commands)` runs the body of one guarded command whose guard holds, `guard(condition, body)`. Under
`wp` at least one guard must hold; under `wlp` a state where none holds counts.

```ts
const step = alternative([
  guard(less(x, n), increment),
  guard(atLeast(x, n), skip()),
]);

wp(step, atMost(x, n));
// and(
//   and(or(less(x, n), atLeast(x, n)), implies(less(x, n), atMost(add(x, integer(1n)), n))),
//   implies(atLeast(x, n), atMost(x, n)),
// )
wlp(step, atMost(x, n));
// and(implies(less(x, n), atMost(add(x, integer(1n)), n)), implies(atLeast(x, n), atMost(x, n)))
```

An alternative with no guarded commands aborts:

```ts
wp(alternative([]), goal); // bool(false)
wlp(alternative([]), goal); // bool(true)
```

### Repetition

`repetition(commands, { invariant, variant })` repeats while a guard holds. It carries its invariant and its variant,
so its precondition is the invariant, and `obligations` (see [Loops](#loops)) yields what makes the invariant enough.
A repetition with no guarded commands does nothing: `repetition([], bounds)` builds `skip()`.

```ts
const bounds = { invariant: atMost(x, n), variant: subtract(n, x) };
const loop = repetition([guard(less(x, n), increment)], bounds);

wp(loop, goal); // atMost(x, n), the invariant
wp(repetition([], bounds), goal); // goal
wlp(repetition([], bounds), goal); // goal
```

_The Science of Programming_ Ch.10 and Ch.11 allow zero guarded commands and leave both cases as exercises; the two
results above follow from the weakest preconditions those chapters give.

### Local declaration

`local(declarations, body)` declares variables with a type and a starting value for the body alone.

```ts
const block = local(
  { t: { type: 'integer', value: add(x, integer(1n)) } },
  assign(['x'], [variable('t')]),
);

wp(block, goal); // less(add(x, integer(1n)), n)
```

### Assertion

`assertion(predicate)` states a fact at a point in the program. Under `wp` it must hold; under `wlp` it is assumed.

```ts
const nonNegative = atLeast(x, integer(0n));

wp(assertion(nonNegative), goal); // and(atLeast(x, integer(0n)), less(x, n))
wlp(assertion(nonNegative), goal); // implies(atLeast(x, integer(0n)), less(x, n))
```

### Specification statement

`specificationStatement({ frame, precondition, postcondition })` stands for a part not yet refined: it may change the
variables in its frame, and promises the postcondition when started where the precondition holds. Its postcondition
may write `entry(x)` for the value `x` had when the statement started.

```ts
const grow = specificationStatement({
  frame: ['x'],
  precondition: bool(true),
  postcondition: equal(x, add(entry('x'), integer(1n))),
});

wp(grow, goal);
// forall('x2', bool(true), implies(equal(variable('x2'), add(x, integer(1n))), less(variable('x2'), n)))
```

The result reads: every value the statement may leave in `x`, one more than `x` at the start, is below `n`. The
bound name `x2` is fresh, chosen so that it captures no other name. `entry` is refused everywhere else, with an error
naming the place.

The weakest precondition is the specification's precondition conjoined with "for every value of the frame, the
postcondition implies the predicate", with `entry(x)` then read as `x`, as in _Programming from Specifications_ Ch.8
§8.2 and Ch.23 §23.3.2. This package departs from that book
in one place: the book binds the starting value with a block whose meaning is existential, while here `entry(x)` is a
logical constant read for every value and pinned by the equation `x = X`, which gives the same weakest precondition.
There is no block that declares a constant partway through a program; a local declared with its value and never
assigned again names such a value.

## Logical constants

`constant('X')` names a value that no statement changes. Use it in preconditions, postconditions and invariants to
relate a final value to a starting one. The builder refuses it anywhere in a statement or a guard, and each error
names the place:

```ts
const start = constant('X');

assign(['x'], [start]);
// TypeError: assign: value 1 uses the logical constant X, and a logical constant cannot appear in a statement
local({ t: { type: 'integer', value: start } }, skip());
// TypeError: local: the value of t uses the logical constant X, and a logical constant cannot appear in a statement
guard(equal(x, start), skip());
// TypeError: guard: the condition uses the logical constant X, and a logical constant cannot appear in a guard
```

TypeScript already rejects a constant as an assignment target, and the builder throws when an untyped caller passes
one:

```js
assign([constant('X')], [integer(0n)]);
// TypeError: assign: target 1 is the logical constant X, and a logical constant cannot be assigned
```

## Division

Five operators divide: Euclidean `div` and `mod`, truncating `quot` and `rem`, and `exactDivide`, defined only when
the divisor divides. None is defined for a divisor of zero, and `wp` asks for that before it reads the result:

```ts
const pair = { x: -7n, y: 2n };

evaluate(quot(x, y), pair); // -3n
evaluate(rem(x, y), pair); // -1n
evaluate(div(x, y), pair); // -4n
evaluate(mod(x, y), pair); // 1n
evaluate(exactDivide(x, y), pair); // undefined, 2 does not divide -7
evaluate(exactDivide(x, y), { x: -8n, y: 2n }); // -4n

wp(assign(['x'], [div(x, y)]), goal);
// cand(notEqual(y, integer(0n)), less(div(x, y), n))
```

## Quantifiers

`forall(dummy, range, term)` and `exists(dummy, range, term)` bind a dummy over a range. Assignment rewrites the
range and the term and leaves the dummy alone.

```ts
const below = (bound: Expression) => and(atMost(integer(0n), i), less(i, bound));
const allAtMostX = forall('i', below(n), atMost(i, x));

wp(increment, allAtMostX); // forall('i', below(n), atMost(i, add(x, integer(1n))))
evaluate(allAtMostX, { n: 3n, x: 2n }); // true
evaluate(allAtMostX, { n: 0n, x: -1n }); // true, the range is empty
evaluate(exists('i', below(n), equal(i, x)), { n: 0n, x: 0n }); // false, the range is empty
```

`evaluate` reads a range of the form `lower <= dummy and dummy < upper` that holds at most a million values. It gives
`undefined` for a wider range rather than read each value.

## Obligations

`program({ variables, precondition, body, postcondition })` holds a whole program, and `obligations(program)` lists
what must hold for it to be correct, each with a name. Building a program refuses a logical constant that shares a
name with a variable or a quantifier's dummy.

### Subranges

A variable typed `subrange(min, max)` takes any value from a subrange inside its own freely. An assignment that may
narrow yields a `subrange narrowing` obligation:

```ts
const narrowing = program({
  variables: { x: subrange(0n, 10n), n: 'integer' },
  precondition: atLeast(n, integer(0n)),
  body: assign(['x'], [n]),
  postcondition: bool(true),
});

const [, narrow] = obligations(narrowing);

narrow.name; // 'subrange narrowing'
narrow.predicate;
// implies(atLeast(n, integer(0n)), and(atMost(integer(0n), n), atMost(n, integer(10n))))
evaluate(narrow.predicate, { n: 11n }); // false
```

A whole number inside the subrange needs no obligation. A local block's starting value is checked against its declared
subrange in the same way. A specification statement whose frame holds a subrange variable yields one obligation for
it: in every state the postcondition allows, the variable lies in its subrange. The value the statement leaves takes a
fresh name, such as `x1` for `x`, and the obligation holds only if it holds for every value of that name.

### Loops

Each repetition in a program yields five obligations, numbered by its `loop`: `invariant on entry`, `step keeps the
invariant`, `invariant and negated guards give the goal`, `variant positive while a guard holds` and `step lowers the
variant`. The five follow _The Science of Programming_ Ch.11.
`obligations(program, 'partial')` leaves out the two about the variant. The
[derivation guide](docs/derivation.md) shows them for a whole program.

The loop obligations make the invariant enough for what must hold after the loop, and for nothing else. So when an
obligation of a later statement, or the variant step of a loop around this one, needs a predicate across the loop, it
is read at the loop's exit. A predicate that names nothing the loop changes holds after the loop as it did before.
Otherwise the obligation asks that the invariant and the negated guards give the predicate, with each name the loop
changes standing for the value the loop leaves in it: a fresh name such as `i1` for `i`, read for every value.

## Residue

`residue(step, invariant)` is the part of the step's weakest precondition that the invariant does not already give,
compared conjunct by conjunct. It is where a guard comes from:

```ts
const invariant = and(atLeast(n, integer(0n)), atMost(i, n));

residue(assign(['i'], [add(i, integer(1n))]), invariant); // atMost(add(i, integer(1n)), n)
```

The step keeps the invariant where `i + 1 <= n`, so the guard is `i < n`. The comparison is by form, not by meaning:
`@nuenen/check` confirms that a guard implies the residue.

## Simplifier

`simplify(predicate)` rewrites a predicate with the published laws in `laws`. Each law has a name and a tag that says
which statements it is sound for: `general`, `deterministic only` or `continuity only`. Every law published today is
`general`:

```ts
laws.map(({ name, tag }) => `${tag}: ${name}`);
// [
//   'general: true is the unit of and',
//   'general: false is the unit of or',
//   'general: true is the unit of cand',
//   'general: false is the unit of cor',
//   'general: false cand anything is false',
//   'general: true cor anything is true',
//   'general: true implies P is P',
//   'general: P implies false is not P',
//   'general: not of a truth value is the other one',
//   'general: not not P is P',
//   'general: P and P is P',
//   'general: P or P is P',
// ]

simplify(and(bool(true), implies(bool(true), goal))); // less(x, n)
```

## Evaluator

`evaluate(predicate, state)` gives a predicate's value in a state, a record of `bigint` and `boolean` values. It
gives `undefined` where the value is undefined: a division by zero, a missing variable, or a range it cannot read. A
variable counts as missing unless the state holds it as its own property, so `toString` reads as `undefined` in `{}`.

```ts
evaluate(and(less(x, n), atLeast(x, integer(0n))), { x: 2n, n: 5n }); // true
evaluate(less(div(n, x), integer(1n)), { x: 0n, n: 5n }); // undefined
```

## For AI coding agents

- Build every value through the exported functions; never write the objects by hand. They are frozen.
- Integers are `bigint` literals (`0n`), never `number`.
- Derive in the order of [`docs/derivation.md`](docs/derivation.md): specification, invariant, variant, then the
  body, using `residue` for guards.
- `obligations` returns predicates, not verdicts. Hand them to `@nuenen/check`; `evaluate` in a few states is a spot
  check, never a proof.

## Sources

[`ATTRIBUTION.md`](ATTRIBUTION.md) credits the works this package draws on.

## License

MIT
