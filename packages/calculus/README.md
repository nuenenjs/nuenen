# @nuenen/calculus: Edsger W. Dijkstra's weakest preconditions for JavaScript and TypeScript

Build a program as a value, pair it with a postcondition, and read back the predicate that must hold before the
program runs for the postcondition to hold after it.

This package is at its start. It builds three kinds of expression (`variable`, `integer` and `equal`) and one
statement, `skip`, the statement that does nothing.

## Use

```ts
import { equal, integer, skip, variable, wlp, wp } from '@nuenen/calculus';

const postcondition = equal(variable('x'), integer(0n));

wp(skip(), postcondition); // the postcondition itself
wlp(skip(), postcondition); // the postcondition itself
```

- `wp(statement, predicate)` gives the weakest precondition: the states from which the statement is sure to finish
  in a state where the predicate holds.
- `wlp(statement, predicate)` gives the weakest liberal precondition: the same, except that a run which never
  finishes also counts.

`skip` changes nothing and always finishes, so both return the predicate they were given.

## Requirements

Node.js 26.0.0 or later, or a current browser. The package ships TypeScript sources that Node.js runs by type
stripping.

## License

MIT
