# @nuenen/smt: Edsger W. Dijkstra's proof obligations as SMT-LIB, decided by z3, for JavaScript and TypeScript

Give `toSmtLib` a proof obligation from `@nuenen/calculus` and get back SMT-LIB text that asserts the obligation's
negation. Give that text to the z3 adapter and read its answer: `unsat` means the obligation holds, `sat` means it
fails and comes with a model, and `unknown` stays unknown. `@nuenen/check` uses this package for its solver route;
use it directly when you want the SMT-LIB text or z3's raw answer.

## Requirements

Node.js 26.0.0 or later. `toSmtLib` also runs in a current browser. The z3 adapter runs in Node.js only and needs
`z3-solver` 5.4.1 or later, an optional peer dependency that npm does not install for you: add it when you decide
obligations with z3. Without it you can still emit SMT-LIB, and you never download z3's WebAssembly. The package ships
TypeScript sources that Node.js runs by type stripping, and it reads and writes no files.

## Derive first

Write the specification, then the invariant and the variant, and only then the body; the solver then confirms what the
derivation argued. [`docs/deciding-a-derivation.md`](docs/deciding-a-derivation.md) takes one program through that
order and decides each of its obligations with z3. The `@nuenen/calculus` derivation guide explains the order itself.

## Emitting an obligation

```ts
import { atLeast, integer, obligations, program, skip, variable } from '@nuenen/calculus';
import { toSmtLib } from '@nuenen/smt';

const x = variable('x');

const [postcondition] = obligations(
  program({
    variables: { x: 'integer' },
    precondition: atLeast(x, integer(1n)),
    body: skip(),
    postcondition: atLeast(x, integer(0n)),
  }),
);

toSmtLib(postcondition);
// (declare-const |x| Int)
// (assert (not (=> (>= |x| 1) (>= |x| 0))))
```

The text asserts that the obligation is false somewhere. A solver that finds no such state has shown that it is true
everywhere.

## What the text holds

- Each name the obligation reads is declared once, in the order it first appears, as an `Int` or a `Bool`, its sort
  read from where it is used. A name compared only with names of unknown sort is declared `Int`.
- `toSmtLib(obligation, declared)` takes the program's variable types as an optional second argument, a
  `ReadonlyMap<string, VariableType>` from `@nuenen/calculus`. A name it maps to `'boolean'` is declared `Bool`, and one
  it maps to `'integer'` or a subrange is declared `Int`, whatever the name is compared with; a name it leaves out is
  sorted from its use as above. Pass the types whenever you have them: two booleans compared only with each other would
  otherwise be declared `Int`, and z3 would refute a law that holds. `toSmtLib` throws a `TypeError` when the obligation
  uses a declared name as the other sort.
- Names are quoted symbols, `|x|`, so a program name never clashes with an SMT-LIB word. A quoted symbol has no
  escape for `|` or `\`, so `toSmtLib` throws a `TypeError` naming any variable, constant, `entry` or quantifier dummy
  name that holds either character, rather than emit text a solver would read differently.
- A logical constant, `constant('X')`, is declared like a variable and left unconstrained, so the solver reads the
  obligation for every value of it.
- Integers are unbounded, as `bigint` is: a negative literal is written `(- 3)`, and there is no machine word to
  overflow.
- Arithmetic, comparisons, `and`, `or`, `implies` and `not` map to their SMT-LIB forms; inequality is `distinct`.
  `cand` and `cor` are written as `and` and `or`, because they differ only in where their operands must be defined.
- `div` and `mod` are SMT-LIB's Euclidean `div` and `mod`. Truncating `quot` and `rem` are written through them with
  the dividend's sign, and exact division is `div`, defined only where the divisor divides the dividend.
- A quantifier's dummy is declared `Int` inside it; `forall` becomes `(forall ((|i| Int)) (=> range term))` and
  `exists` becomes `(exists ((|i| Int)) (and range term))`.
- `entry(x)` never reaches an obligation, which reads entry values as the variables that hold them. `toSmtLib` throws
  a `TypeError` if it meets one.

### Partial terms

A division is undefined when its divisor is 0. `toSmtLib` conjoins the obligation with the condition under which every
partial term in it is defined, so no answer rests on a value z3 picks for a division by zero:

```ts
import { atLeast, bool, div, integer, obligations, program, skip, variable } from '@nuenen/calculus';
import { toSmtLib } from '@nuenen/smt';

const x = variable('x');
const y = variable('y');

const [postcondition] = obligations(
  program({
    variables: { x: 'integer', y: 'integer' },
    precondition: bool(true),
    body: skip(),
    postcondition: atLeast(div(x, y), integer(0n)),
  }),
);

toSmtLib(postcondition);
// (declare-const |y| Int)
// (declare-const |x| Int)
// (assert (not (and (distinct |y| 0) (=> true (>= (div |x| |y|) 0)))))
```

So `sat` answers a state where the obligation is false or where one of its terms is undefined. An obligation that
holds wherever its division is defined still comes back `sat`, with the divisor at 0, unless its precondition rules
that out. The right operand of `cand` and `cor` needs to be defined only where the left one lets evaluation reach it.

## Deciding with z3

With `postcondition` from the first example:

```ts
import { createZ3Adapter, toSmtLib } from '@nuenen/smt';

const adapter = createZ3Adapter();

try {
  await adapter.decide(toSmtLib(postcondition), 2000);
  // { status: 'unsat' }
} finally {
  await adapter.dispose();
}
```

`createZ3Adapter()` returns `{ decide, dispose }`. `decide(smtLib, budgetMs)` answers one of:

- `{ status: 'unsat' }`: no state makes the assertion true, so the obligation holds and every term in it is defined.
- `{ status: 'sat', model }`: z3 found a state where it fails. `model` maps each name in z3's model to a `bigint` or a
  `boolean`, under the program's own names. It holds only the names the text declared, never the functions z3 adds
  for itself, such as `div0` and `mod0`.
- `{ status: 'unknown', reason }`: z3 decided nothing. `reason` is z3's own (`'timeout'` when the budget ran out) or
  `'watchdog'`.

Read the three as they are: only `unsat` is a proof, and `unknown` is not a weak proof or a weak refutation. A larger
budget, a simpler obligation or a finite domain in `@nuenen/check` may settle it.

`budgetMs` sets z3's timeout on every call. It is a whole number from 0 to 2147482647: 0 means no time limit, so z3
runs until it answers, and any other value outside that range, negative, fractional or `NaN`, rejects the call with a
`RangeError` naming `budgetMs` and leaves the adapter ready for the next one. Decisions run one at a time, in the order
they were requested, and each one's budget starts when it starts. If z3 has not answered one second past a budget
above 0, a watchdog stops z3's threads and the decision answers `unknown` with reason `'watchdog'`. The adapter then stays
stopped, and every later decision answers the same without starting z3, because z3 work in a process whose z3 threads
were stopped mid-check can block the process. Create a new adapter to decide again.

## One z3 per process or Worker

The adapter loads `z3-solver` on its first decision, with a dynamic import, so importing this package loads no
WebAssembly. If the load fails, that decision rejects with an `Error` that names `z3-solver` as the optional peer to
install, with the load's own error as its `cause`, and the next decision tries the load again. From then on the adapter keeps one z3 instance and creates one solver per decision. Each z3 instance
reserves about 2 GB of address space, so create one adapter per process or Worker and send every decision there,
rather than one adapter per obligation.

## Call `dispose` before the process exits

z3 keeps threads running once it has started, and they keep a Node.js process alive. Call `dispose` when you are done,
in a `finally` as above, so the process can exit by itself. `dispose` waits for the decisions requested before it, then
stops z3's threads and lets the next decision start a new instance; a second call does nothing.

## For AI coding agents

- Report z3's answer by its `status`. Only `unsat` means the obligation holds; never round `unknown` up to proved or
  down to refuted.
- A `sat` model is a state to read before changing the invariant, the variant, the guard or the body. With a division
  in the obligation, first check whether the model puts a divisor at 0.
- Call `dispose` in a `finally` for every adapter you create, and keep one adapter per process or Worker.
- Prefer deriving (specification, invariant, variant, then body) over checking finished code; see
  [`docs/deciding-a-derivation.md`](docs/deciding-a-derivation.md).
- Integers are `bigint` literals (`0n`), and a model's integers come back as `bigint`.

## Sources

[`ATTRIBUTION.md`](ATTRIBUTION.md) says what this package draws on.

## License

MIT
