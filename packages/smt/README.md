# @nuenen/smt: Edsger W. Dijkstra's proof obligations as SMT-LIB, decided by z3, for JavaScript and TypeScript

Give `toSmtLib` a proof obligation from `@nuenen/calculus` and get back SMT-LIB text that asserts the obligation's
negation. Give that text to the z3 adapter and read its answer: `unsat` means the obligation holds, `sat` means it
fails and comes with a model, and `unknown` stays unknown.

This package is at its start. `toSmtLib` emits integer and boolean variables, logical constants, integer literals,
`+`, `-`, `*`, unary minus, the comparisons, equality and inequality, `and`, `or`, `implies` and `not`. Any other
form throws an error naming it.

## Use

```ts
import {
  atLeast,
  integer,
  obligations,
  program,
  skip,
  variable,
} from '@nuenen/calculus';
import { createZ3Adapter, toSmtLib } from '@nuenen/smt';

const [postcondition] = obligations(
  program({
    variables: { x: 'integer' },
    precondition: atLeast(variable('x'), integer(1n)),
    body: skip(),
    postcondition: atLeast(variable('x'), integer(0n)),
  }),
);

const adapter = createZ3Adapter();

try {
  await adapter.decide(toSmtLib(postcondition), 2000);
  // { status: 'unsat' }
} finally {
  await adapter.dispose();
}
```

## The emitted text

Each name the obligation uses is declared once, in the order it first appears, as an `Int` or a `Bool` symbol, its
sort read from where it is used. A logical constant is declared like a variable and left unconstrained, so the
solver reads the obligation for every value of it. A name compared only with other names of unknown sort is
declared `Int`. Names are written as quoted symbols, `|x|`, so a program name never clashes with an SMT-LIB word.

## The z3 adapter

`createZ3Adapter()` returns `{ decide, dispose }`. `decide(smtLib, budgetMs)` answers one of:

- `{ status: 'unsat' }`
- `{ status: 'sat', model }`, where `model` maps each name in z3's model to a `bigint` or a `boolean`
- `{ status: 'unknown', reason }`, where `reason` is z3's own (`'timeout'` when the budget ran out) or `'watchdog'`

The adapter loads `z3-solver` on its first decision, with a dynamic import, so importing this package loads no
WebAssembly. Each adapter keeps one z3 instance, so create one adapter per process or Worker; it creates one solver
per decision. Decisions run one at a time, in the order
they were requested, and each one's budget starts when it starts. z3's timeout is set to the budget on every call;
a budget of 0 sets none. If z3 has not answered one second past the budget, a watchdog stops z3's threads and the
decision answers `unknown` with reason `'watchdog'`. The adapter then stays stopped, and every later decision answers
the same without starting z3, because z3 work in a process whose z3 threads were stopped mid-check can block the
process.

Call `dispose` when you are done. It stops z3's threads so the Node.js process can exit by itself, and a second
call does nothing. z3 reserves about 2 GB of address space per instance.

## Requirements

Node.js 26.0.0 or later. `toSmtLib` also runs in a current browser. The z3 adapter runs in Node.js only and needs
`z3-solver` 5.4.1 or later, an optional peer dependency: install it when you decide obligations with z3. The package
ships TypeScript sources that Node.js runs by type stripping, and it reads and writes no files.

## License

MIT
