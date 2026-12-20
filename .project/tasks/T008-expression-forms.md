---
id: T008
title: Add quantifiers, division, constants, subranges and the evaluator to calculus
wave: 3
deps: [T007]
status: done
agent: build_T008
base: 8dba256bf45f8803afcf437d68ce9b7b6af1eca4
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
- 2026-12-05 — build_T008 implementation: `packages/calculus/src/index.ts` adds `forall`, `exists`, `cand`, `cor`, `div`, `mod`, `quot`, `rem`, `exactDivide`, `constant`, `entry`, `subrange`, `definedness`, `evaluate` and the `State` type; `VariableType` gains the subrange type and `ObligationName` gains `'subrange narrowing'`. Substitution renames a capturing dummy (first free `<dummy><n>`) and drops a bound name from the mapping; an assignment's `wlp` and `wp` conjoin the definedness of every partial value; `obligations` adds one narrowing obligation per assignment to a subrange variable whose value is not a variable of a subrange inside the target's, stated about the state before the statements that precede it, after the postcondition obligation. New tests: `quantifiers`, `division`, `subrange`, `constants`, `evaluate` and `conditional` `.test.ts`.
- 2026-12-05 — build_T008 readings for the reviewer: (1) `assign` keeps the contract's `targets: readonly string[]`; a logical constant reaches it only from an untyped caller or text with holes, so `assign` checks each target at run time and throws a `TypeError` naming the target's position and the constant (the test passes the constant under `@ts-expect-error`). (2) `evaluate` decides a quantifier only over a range written `lower <= dummy and dummy < upper` with bounds free of the dummy, and gives `undefined` for any other range (marked `shortcut:` in the code). (3) `evaluate` gives `undefined` for `entry(x)`; T010 decides where it is accepted. (4) `freeNames` counts `entry(x)` as `x`, so substitution renames a dummy `x` rather than capture it once `entry(x)` is read as `x`. (5) The narrowing obligation does not assume the subrange bounds of the variables at the start; the precondition must state them.
- 2026-12-05 — build_T008 lz-tdd cycle log (44 cycles plus test-after pins; the runner's summary line, then the first failure line):

  ```text
  1 | forall builds a frozen universal quantifier with its dummy, range and term | red: Tests  1 failed (1) / Error: forall i and atMost: not implemented | green: ({} -> nil) then (nil -> constant): return the frozen quantifier record | refactor: none
  2 | exists builds a frozen existential quantifier with its dummy, range and term | red: Tests  1 failed | 1 passed (2) / Error: exists i and atMost: not implemented | green: (nil -> constant): return the frozen record | refactor: Extract Function (quantified, shared by forall and exists)
  3 | an assignment leaves a quantifier whose dummy is the target unchanged in its wlp | red: Tests  1 failed | 2 passed (3) / TypeError: Cannot read properties of undefined (reading 'kind') | green: (nil -> constant): a forall/exists case in substitute returning the expression | refactor: none
  4 | an assignment replaces the target under a quantifier whose dummy is another name | red: Tests  1 failed | 3 passed (4) / AssertionError: expected { kind: 'forall', dummy: 'i', …(2) } to strictly equal { kind: 'forall', dummy: 'i', …(2) } | green: (unconditional -> if): substitute into range and term unless the dummy is mapped | refactor: none
  5 | a concurrent assignment replaces its other targets under a binder of one target | red: Tests  1 failed | 4 passed (5) / AssertionError: expected { kind: 'forall', dummy: 'i', …(2) } to strictly equal { kind: 'forall', dummy: 'i', …(2) } | green: (if -> expression): drop the dummy from the mapping instead of branching | refactor: none
  6 | an assignment renames a dummy that would capture a free name of the value in its wlp | red: Tests  1 failed | 5 passed (6) / AssertionError: expected { kind: 'forall', dummy: 'i', …(2) } to strictly equal { kind: 'forall', dummy: 'i1', …(2) } | green: (expression -> function): freeNames and freshName, the dummy mapped to itself or to a fresh name in one simultaneous mapping | refactor: none (Extract Function declined, one caller)
  test-after | renames a capturing dummy to a name free nowhere in the quantifier or the value | pins freshName skipping taken suffixes
  test-after | renames a capturing dummy in the weakest precondition | wp's side of acceptance 1
  7 | evaluate gives a variable its value in the state | red: Tests  1 failed (1) / Error: evaluate variable in 1 names: not implemented | green: (constant -> scalar): the state's value for a variable | refactor: none
  8 | evaluate gives each integer operator its integer value (one it.each table) | red: Tests  5 failed | 1 passed (6) / AssertionError: expected undefined to be 7n // Object.is equality | green: (if -> case): a switch over the kinds, an integer operation table | refactor: none
  9 | evaluate gives each comparison its truth value (one it.each table) | red: Tests  8 failed | 6 passed (14) / AssertionError: expected undefined to be false // Object.is equality | green: (case): equality over same-typed values, order comparisons in the table | refactor: none
  10 | evaluate gives each connective its truth value (one it.each table) | red: Tests  5 failed | 14 passed (19) / AssertionError: expected undefined to be false // Object.is equality | green: (case): not, and a boolean operation table | refactor: none
  11 | quot truncates on both sign cases | red: Tests  2 failed (2) / AssertionError: expected undefined to be -3n // Object.is equality | green: (case): bigint division | refactor: none
  12 | rem leaves the remainder signed as the dividend on both sign cases | red: Tests  2 failed | 2 passed (4) / AssertionError: expected undefined to be -1n // Object.is equality | green: (case): bigint remainder | refactor: none
  13 | mod leaves the never-negative remainder on both sign cases | red: Tests  2 failed | 4 passed (6) / AssertionError: expected undefined to be 1n // Object.is equality | green: (expression -> function): euclideanModulo | refactor: none
  14 | div divides to the quotient that leaves the never-negative remainder | red: Tests  2 failed | 6 passed (8) / AssertionError: expected undefined to be -4n // Object.is equality | green: (case): the dividend less its Euclidean remainder, divided | refactor: none
  test-after | mod of -7 by -2 is 1 | pins the divisor's magnitude in euclideanModulo
  15 | exactDivide divides when the divisor divides | red: Tests  2 failed | 9 passed (11) / AssertionError: expected undefined to be -4n // Object.is equality | green: (case): bigint division | refactor: none
  16 | exactDivide is undefined when the divisor does not divide | red: Tests  1 failed | 11 passed (12) / AssertionError: expected -3n to be undefined | green: (unconditional -> if): undefined unless the remainder is 0 | refactor: none
  17 | every division operator is undefined at divisor 0 (one it.each table) | red: Tests  5 failed | 12 passed (17) / RangeError: Division by zero | green: (unconditional -> if): undefined at divisor 0 | refactor: Split Phase: divisionOperations apart from integerOperations
  18 | an assignment of div conjoins the nonzero divisor in its wlp | red: Tests  1 failed | 17 passed (18) / AssertionError: expected { kind: 'equal', …(2) } to strictly equal { kind: 'and', left: { …(3) }, …(1) } | green: (expression -> function): definedness and conjoin, called from the assignment's wlp | refactor: none
  test-after | div, mod, quot and rem conjoin the nonzero divisor in wlp and wp (it.each) | acceptance 2's transformers
  19 | cand is false without its right operand when its left operand is false | red: Tests  1 failed (1) / AssertionError: expected undefined to be false // Object.is equality | green: (nil -> constant) | refactor: none
  20 | cand takes its right operand's value when its left operand is true | red: Tests  1 failed | 1 passed (2) / AssertionError: expected undefined to be true // Object.is equality | green: (unconditional -> if) | refactor: none
  21 | cor is true without its right operand when its left operand is true | red: Tests  1 failed | 2 passed (3) / AssertionError: expected undefined to be true // Object.is equality | green: (constant -> scalar): one case for both, the deciding value by kind | refactor: none
  test-after | cor takes its right operand's value when its left operand is false | pins cor's right-operand path
  22 | definedness holds for cand with a false left operand and an undefined right operand | red: Tests  1 failed | 4 passed (5) / AssertionError: expected false to be true // Object.is equality | green: (case): left's definedness cand (left implies right's definedness) | refactor: none
  test-after | definedness fails for cand with a true left operand; is true for cand over total operands; asks for the right's definedness only where cand reaches it | landed in the same spec edit as cycle 23's red test; each passed on that run
  23 | definedness holds for cor with a true left operand and an undefined right operand | red: Tests  1 failed | 8 passed (9) / AssertionError: expected false to be true // Object.is equality | green: (constant -> scalar): left or right's definedness for cor | refactor: none
  test-after | definedness fails for cor with a false left operand | acceptance 5's second cor case
  24 | an assignment of exactDivide conjoins the divisor being nonzero and dividing in wlp and wp | red: Tests  1 failed | 22 passed (23) / AssertionError: expected { kind: 'and', left: { …(3) }, …(1) } to strictly equal { kind: 'and', …(2) } | green: (unconditional -> if): nonzero divisor cand remainder 0 | refactor: none
  test-after | evaluate gives a predicate its value in a state; is undefined over an undefined division, a missing name and mixed kinds | acceptance 3's evaluate cases
  25 | a universal quantifier over an empty range is true | red: Tests  1 failed | 8 passed (9) / AssertionError: expected undefined to be true // Object.is equality | green: (nil -> constant) | refactor: none
  26 | an existential quantifier over an empty range is false | red: Tests  1 failed | 9 passed (10) / AssertionError: expected undefined to be false // Object.is equality | green: (constant -> scalar) | refactor: none
  27 | a universal quantifier over 0 <= i < n of i < 3 is true for n 3, false for n 4 | red: Tests  1 failed | 11 passed (12) / AssertionError: expected true to be false // Object.is equality | green: (expression -> function): rangeValues, every or some over the term's values | refactor: none
  28 | a quantifier gives no value when a bound of the range names the dummy | red: Tests  1 failed | 12 passed (13) / AssertionError: expected true to be undefined | green: (unconditional -> if) | refactor: none
  test-after | no value for a lower bound naming the dummy, another range shape, a non-integer bound, a term undefined in the range; existential over a nonempty range | pins rangeValues' refusals and some
  29 | definedness of a quantifier asks the term to be defined over the whole range | red: Tests  1 failed | 19 passed (20) / AssertionError: expected { kind: 'boolean', value: true } to strictly equal { kind: 'forall', dummy: 'i', …(2) } | green: (constant -> expression) | refactor: none
  30 | definedness of a quantifier asks the range to be defined for every value of the dummy | red: Tests  1 failed | 20 passed (21) / AssertionError: expected { kind: 'boolean', value: true } to strictly equal { kind: 'forall', dummy: 'i', …(2) } | green: (unconditional -> if): definedness of range cand term for every value | refactor: none
  31 | constant builds a frozen logical constant with its name | red: Tests  1 failed (1) / Error: constant X: not implemented | green: (nil -> constant) | refactor: none
  32 | substitution for a program variable leaves the logical constants x and X untouched | red: Tests  2 failed | 1 passed (3) / TypeError: Cannot read properties of undefined (reading 'kind') | green: (case) | refactor: none
  33 | a capturing dummy is renamed without counting a logical constant as a variable name | red: Tests  1 failed | 3 passed (4) / TypeError: Cannot read properties of undefined (reading 'kind') | green: (case) | refactor: none
  34 | a logical constant takes its value from the state by name | red: Tests  1 failed | 4 passed (5) / AssertionError: expected undefined to be true // Object.is equality | green: (case) | refactor: none
  35 | a logical constant is always defined | red: Tests  1 failed | 5 passed (6) / TypeError: Cannot read properties of undefined (reading 'kind') | green: (case) | refactor: none
  36 | assign refuses a logical constant as an assignment target, naming the place | red: Tests  1 failed | 6 passed (7) / AssertionError: expected [Function build] to throw an error | green: (unconditional -> if): checked isLogicalConstant over each target | refactor: none
  37 | entry builds a frozen entry value with its variable's name | red: Tests  1 failed | 7 passed (8) / Error: entry x: not implemented | green: (nil -> constant) | refactor: none (Extract Function declined)
  38 | an entry value is left untouched by substitution for its variable | red: Tests  1 failed | 8 passed (9) / TypeError: Cannot read properties of undefined (reading 'kind') | green: (case) | refactor: none
  39 | an entry value is always defined | red: Tests  1 failed | 9 passed (10) / TypeError: Cannot read properties of undefined (reading 'kind') | green: (case) | refactor: none
  40 | an entry value makes a quantifier over its variable's name rename its dummy | red: Tests  1 failed | 10 passed (11) / TypeError: Cannot read properties of undefined (reading 'kind') | green: (case) | refactor: none
  41 | subrange builds a frozen subrange type with its bounds | red: Tests  1 failed (1) / Error: subrange 0 10: not implemented | green: (nil -> constant) | refactor: none
  42 | an assignment that narrows yields its subrange narrowing obligation | red: Tests  1 failed | 1 passed (2) / AssertionError: expected [ { name: 'postcondition', …(1) } ] to strictly equal [ …(2) ] | green: (expression -> function): narrowingAssignments | refactor: none
  43 | an assignment that widens from a subrange inside its own yields no obligation | red: Tests  1 failed | 2 passed (3) / AssertionError: expected [ 'postcondition', …(1) ] to strictly equal [ 'postcondition' ] | green: (unconditional -> if): staysInRange | refactor: none
  test-after | a source subrange reaching below or above the target's narrows, one sharing its bounds does not; an integer target never narrows; the obligation holds at 0 and 10, fails at -1 and 11 | pins staysInRange and acceptance 3's E7
  44 | an assignment after other statements states its narrowing obligation about the state before them | red: Tests  1 failed | 11 passed (12) / AssertionError: expected undefined to strictly equal { name: 'subrange narrowing', …(1) } | green: (case): compose prepends earlier steps to each narrowing's prefix | refactor: none
  ```

- 2026-12-05 — build_T008 Verify (run from the repository root in Git Bash, as written): exit 0. `npm ci` added 573 packages; `nx run-many -t typecheck lint test -p calculus`: 3 tasks succeeded (typecheck and lint replayed from the cache of the identical run just before; `test` ran: 10 files, 138 tests passed). `node tools/source-overlap.ts` exit 0 on `index.ts` and every calculus test file; `node tools/public-paths.ts` exit 0. Not run locally (CI): `test-browser`, `mutate`.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t008-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t008-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      1.8s
    Cache:             4/6 hit (67%)
    Critical path:     1.7s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t008-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      35ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t008-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      33ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-05 — orchestrator regression Verify of T002 retired: superseded by T037
