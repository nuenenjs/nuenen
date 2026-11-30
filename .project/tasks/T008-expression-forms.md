---
id: T008
title: Add quantifiers, division, constants, subranges and the evaluator to calculus
wave: 3
deps: [T007]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/quantifiers.test.ts
  - packages/calculus/src/division.test.ts
  - packages/calculus/src/subrange.test.ts
  - packages/calculus/src/constants.test.ts
  - packages/calculus/src/evaluate.test.ts
  - packages/calculus/src/conditional.test.ts
---

# T008 — Add quantifiers, division, constants, subranges and the evaluator to calculus

## Context

The builder's predicates need quantifiers with a dummy, range and term, the conditional operators `cand` and `cor` so that partial terms stay defined, five integer division operators under distinct names (Euclidean `div` and `mod`, truncating `quot` and `rem`, and exact division), each carrying its definedness condition, and subrange types over the unbounded integer that widen freely and narrow with an obligation (`tracker/first-slice/spec.md`, Programs as values). Logical constants are a kind of their own, `constant('X')`: substitution for a program variable leaves them untouched, nothing assigns them, and the builder refuses one as an assignment target (ticket 43). `entry(x)` is declared here as an expression form; where it is accepted is T010's work. The evaluator gives a predicate's value in a state, so that the interpreter, replay and domain enumeration agree on what a predicate means.

## Approach

- Substitution under a quantifier renames a binder that would capture a free name, and does not descend under a binder of the substituted name; these are the calculus side of required tests 1 and 2, which T012 asserts at the `check` seam.
- An assignment's `wlp` and `wp` conjoin the definedness of every partial term in its values; `definedness` of `cand` and `cor` follows their left-to-right reading.
- An assignment to a subrange variable that does not stay in range adds the `subrange narrowing` obligation; one that widens adds none.
- `evaluate` returns `undefined` where an expression is undefined, never a guessed value; a logical constant takes its value from the state by name.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007).
- Program values and obligations (T007 sets them): `program({ variables, precondition, body, postcondition })` returns an immutable `Program`, where `variables` is `Readonly<Record<string, VariableType>>` and `VariableType` is `'integer' | 'boolean'` until T008 adds subrange types. `obligations(program: Program, correctness?: 'total' | 'partial'): readonly Obligation[]` returns the obligations in a fixed order, total correctness by default, where `Obligation` is `{ readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }`. `ObligationName` starts as `'postcondition'`; T008 adds `'subrange narrowing'`, and T010 adds `'invariant on entry'`, `'step keeps the invariant'`, `'invariant and negated guards give the goal'`, `'variant positive while a guard holds'` and `'step lowers the variant'`, the last two left out under `'partial'`.
- Expression forms (T008 sets them): `forall(dummy: string, range: Expression, term: Expression)` and `exists(dummy, range, term)`, `cand(left, right)` and `cor(left, right)`, the integer operators `div`, `mod`, `quot`, `rem` and `exactDivide(left, right)`, `constant(name: string)` for a logical constant, `entry(name: string)` for a variable's starting value, `subrange(min: bigint, max: bigint)` as a `VariableType`, `definedness(expression: Expression): Expression` for the condition under which an expression is defined, and `evaluate(expression: Expression, state: State): bigint | boolean | undefined`, which returns `undefined` where the expression is not defined. `State` is `Readonly<Record<string, bigint | boolean>>` and holds logical constants by name.

## Intent coverage

- SC4
- SC5

## Acceptance criteria

1. `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5).
2. (SC4) `packages/calculus/src/division.test.ts` builds each division operator into an assignment and reads back `wlp` and `wp` with the definedness condition conjoined, and evaluates the four sign cases (E4): for -7 and 2, `quot` -3, `rem` -1, `div` -4, `mod` 1; for 7 and -2, `quot` -3, `rem` 1, `div` -3, `mod` 1; exact division defined only when the divisor divides; every operator undefined at divisor 0.
3. (SC5) `packages/calculus/src/subrange.test.ts` shows a narrowing assignment yielding its `subrange narrowing` obligation and a widening one yielding none, and the narrowing obligation holding at the range's minimum and maximum and false one step outside either end (E7); `packages/calculus/src/evaluate.test.ts` shows `evaluate` giving a predicate's value in a state and `undefined` where it is undefined.
4. `packages/calculus/src/constants.test.ts` shows the builder refusing a logical constant as an assignment target with an error naming the place, and substitution for a program variable leaving a constant of any name untouched.
5. `packages/calculus/src/conditional.test.ts` shows `definedness` following the left-to-right reading of `cand` and `cor`: `cand` with a false left operand and an undefined right operand (an exact division by 0) is defined and `cand` with a true left operand and the same right operand is not; `cor` with a true left operand and that right operand is defined and `cor` with a false left operand is not; and `evaluate` gives `false` and `true` for the two defined cases.

## Verify

```bash
ls packages/calculus/src/quantifiers.test.ts packages/calculus/src/division.test.ts packages/calculus/src/subrange.test.ts packages/calculus/src/constants.test.ts packages/calculus/src/evaluate.test.ts packages/calculus/src/conditional.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by orchestrator for plan panel F4 (second run): `cand` and `cor` definedness gets its own test file and acceptance item
