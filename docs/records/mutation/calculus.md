# Mutation record: calculus

StrykerJS runs of `calculus` through the on-demand `.github/workflows/mutate.yml`, one shard per file its
`stryker.config.json` selects. The run on the Node.js config is the package's mutation gate; the run on the Browser
Mode config is the measurement of StrykerJS under Vitest 5 Browser Mode. A Browser Mode config run
counts when its initial test run passes with a test that passes only in Chromium
(`packages/calculus/src/chromium-only.test.ts`): StrykerJS stops when its initial test run fails, so a run whose
initial test run passed with that test included ran Vitest in Chromium. This rule (Lars, 2026-12-01) replaces the
earlier requirement that the log show the Chromium launch, a line StrykerJS 10.1.1 does not print at the default log
level. Run 46517052032 below does not count under it.

## Known locally

- StrykerJS: `@stryker-mutator/core` 10.1.1 and `@stryker-mutator/vitest-runner` 10.1.1, pinned exactly in the root
  `package.json`; default mutators, no TypeScript checker, Vitest's `isolate` at its default.
- `mutate` globs, in `stryker.config.json` only (the browser config has none; every run passes `--mutate`):
  `src/**/*.ts`, `!src/**/*.test.ts`, relative to `packages/calculus/`.
- Reports and the temporary sandbox: `reports/mutation/calculus/` at the workspace root (git-ignored); the sandbox is
  `reports/mutation/calculus/sandbox-<id>`, four folders deep, so StrykerJS's tsconfig rewrite reaches the root
  tsconfig.
- The `mutate` target runs StrykerJS with `packages/calculus/` as its working directory and passes the shard's
  repository path as `--mutate ../../<file>`.
- Open runner issues to rule out before a score is recorded: 6272 (debug logging), 6329 (Vitest `isolate`, and
  `NoCoverage` on covered code), 6335 (a survivor after a bail).
- The Chromium-only test is left out of the Node.js config (`vitest.node.config.ts`) and included by the browser
  config (`vitest.browser.config.ts`, `src/**/*.test.ts`).

## Node.js config

- date: 2026-11-30
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=889a767710b3ff8b13545b343e228e3d301a2e09 -f files=packages/calculus/src/index.ts -f configuration=node`
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/46517044842
- commit: 889a767710b3ff8b13545b343e228e3d301a2e09, of the lineage before the 2026-11-30 rewrite; its rewritten
  counterpart is 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, with identical product files
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 0.4 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 14.29 (14 mutants)
- killed, survived, timed out, no coverage: 2, 12, 0, 0 (errors: 0)
- survivors: 12, in the bodies of `variable`, `integer`, `equal` and `skip`, which no test at that commit observed
  (`packages/calculus/src/skip.test.ts` checks only that `wp` and `wlp` of `skip()` return the postcondition):
  - survivor: BlockStatement in variable: killed by a test in T032 (`builders.test.ts`, "builds a variable
    expression with its name")
  - survivor: ObjectLiteral in variable: killed by a test in T032 (`builders.test.ts`, "builds a variable
    expression with its name")
  - survivor: StringLiteral in variable: killed by a test in T032 (`builders.test.ts`, "builds a variable
    expression with its name")
  - survivor: BlockStatement in integer: killed by a test in T032 (`builders.test.ts`, "builds an integer
    expression with its value")
  - survivor: ObjectLiteral in integer: killed by a test in T032 (`builders.test.ts`, "builds an integer
    expression with its value")
  - survivor: StringLiteral in integer: killed by a test in T032 (`builders.test.ts`, "builds an integer
    expression with its value")
  - survivor: BlockStatement in equal: killed by a test in T032 (`builders.test.ts`, "builds an equality of its
    two operands")
  - survivor: ObjectLiteral in equal: killed by a test in T032 (`builders.test.ts`, "builds an equality of its
    two operands")
  - survivor: StringLiteral in equal: killed by a test in T032 (`builders.test.ts`, "builds an equality of its
    two operands")
  - survivor: BlockStatement in skip: killed by a test in T032 (`builders.test.ts`, "builds the skip statement")
  - survivor: ObjectLiteral in skip: killed by a test in T032 (`builders.test.ts`, "builds the skip statement")
  - survivor: StringLiteral in skip: killed by a test in T032 (`builders.test.ts`, "builds the skip statement")

## Browser Mode config

- date: 2026-11-30
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=889a767710b3ff8b13545b343e228e3d301a2e09 -f files=packages/calculus/src/index.ts -f configuration=browser`
- config: `packages/calculus/stryker.browser.config.json`, Nx configuration: `browser` (`calculus:mutate:browser`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/46517052032
- commit: 889a767710b3ff8b13545b343e228e3d301a2e09, of the lineage before the 2026-11-30 rewrite; its rewritten
  counterpart is 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, with identical product files
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 1.1 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 14.29 (14 mutants), the same as the Node.js config
- killed, survived, timed out, no coverage: 2, 12, 0, 0 (errors: 0)
- survivors: the same 12 as the Node.js config; their dispositions are the `survivor:` lines of the Node.js config
  block above
- browser launch: not shown; at the default log level the log has no line naming the Chromium launch. The job
  installed Chrome Headless Shell 159.0.8154.6, and StrykerJS's initial test run took 3 s with 3323 ms of overhead
  (the Node.js run: 182 ms)
- counts for SC10: no; under the Chromium-only rule above the run does not count, because no Chromium-only test was
  in its initial test run

## Node.js config, rerun after T032

- date: 2026-12-01
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=0ed67426298454c64fe52ab21e3ba0a947c6a3ab -f files=packages/calculus/src/index.ts -f configuration=node`
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/46603000480
- commit: 0ed67426298454c64fe52ab21e3ba0a947c6a3ab
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 0.5 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 100.00 (14 mutants)
- killed, survived, timed out, no coverage: 14, 0, 0, 0 (errors: 0)
- survivors: none; the initial test run ran 10 tests (`skip.test.ts` and `builders.test.ts`)

## Browser Mode config, rerun after T032

- date: 2026-12-01
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=0ed67426298454c64fe52ab21e3ba0a947c6a3ab -f files=packages/calculus/src/index.ts -f configuration=browser`
- config: `packages/calculus/stryker.browser.config.json`, Nx configuration: `browser` (`calculus:mutate:browser`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/46603004893
- commit: 0ed67426298454c64fe52ab21e3ba0a947c6a3ab
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 0.8 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 100.00 (14 mutants), the same as the Node.js config
- killed, survived, timed out, no coverage: 14, 0, 0, 0 (errors: 0)
- survivors: none
- chromium-only test: not in the initial test run. The run reports 10 tests, the Node.js config's count; the Vitest
  runner's `related` option defaults to true and its dry run passes the mutated files as related files (read from
  the runner's source at v10.1.1), so only test files importing `src/index.ts` ran, and the Chromium-only test
  imports nothing from it
- counts for SC10: no; the Chromium-only test was not in its initial test run

## Browser Mode config, rerun after T036

The browser config now sets the Vitest runner's `related` option to false, so the initial test run runs every test
file `vitest.browser.config.ts` includes, `chromium-only.test.ts` among them, instead of only the files related to the
mutated file.

- date: 2026-12-04
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=f16ce42840d1a73eeb1ac92d425fd6ac58bb771e -f configuration=browser -f files=packages/calculus/src/index.ts`
- config: `packages/calculus/stryker.browser.config.json`, Nx configuration: `browser` (`calculus:mutate:browser`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/47442857239
- commit: f16ce42840d1a73eeb1ac92d425fd6ac58bb771e
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 0.8 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 100.00 (14 mutants), the same as the Node.js config
- killed, survived, timed out, no coverage: 14, 0, 0, 0 (errors: 0)
- survivors: none
- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run
- counts for SC10: yes; the log reads "Initial test run succeeded. Ran 11 tests", one more than the Node.js config's
  10, and lists `chromium-only.test.ts` among the test files; it covers no mutant

## Node.js config, last checkpoint (T019)

The gate on the finished package: the Node.js config over every file its `stryker.config.json` selects, after the
README, the docs and their tests landed. The globs still select one source file, `packages/calculus/src/index.ts`;
every other file under `src/` is a test.

- date: 2026-12-18
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=cb3ca7eeeaaddfca4a133084c7ab11be93d3e786`, with no `files` and the default configuration, so the run mutated
  every package's files; this block reads only its `calculus` shard
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50409765527
- commit: cb3ca7eeeaaddfca4a133084c7ab11be93d3e786
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 2.5 minutes
- shards: one, `packages/calculus/src/index.ts`
- score: 88.64 (covered: 90.15)
- killed, survived, timed out, no coverage: 1006, 110, 1, 19 (errors: 0)
- survivors: 110 survived and 19 with no coverage, read from the run's report artifact
  `mutation-node-calculus-packages-calculus-src-index.ts`; each one's disposition below, in that run's order and by
  its position in that run's `packages/calculus/src/index.ts` (N = no coverage, S = survived). An equivalent mutant
  carries a `Stryker disable next-line` comment with its reason, except where that comment would also hide a mutant a
  test kills (lines 346, 578, 848, 880, 947 and 1464), which stays a survivor with this disposition. The killing tests
  are new in T048, named here once by a letter:
  - [A] `constants.test.ts`, "assign refuses only a logical constant among targets an untyped caller passes"
  - [B] `quantifiers.test.ts`, "an assignment before a quantifier replaces the target under an existential
    quantifier"
  - [C] `quantifiers.test.ts`, "an assignment before a quantifier leaves a quantifier whose dummy is the target
    unchanged when the value names the dummy"
  - [D] `assignment.test.ts`, "substitute replaces a free name under an arithmetic negation"
  - [E] `conditional.test.ts`, "definedness of a negation is its operand's"
  - [F] `simplify.test.ts`, "simplify leaves %s as it is"
  - [G] `quantifiers.test.ts`, "an assignment before a quantifier renames a dummy that would capture a free name under
    a negation in the value"
  - [H] `entry.test.ts`, "a program in which a logical constant and a variable share a name is refused when the
    variable is %s, naming both"
  - [I] `entry.test.ts`, "entry in a specification statement's postcondition for a variable outside the frame is read
    as that variable inside every kind of subexpression"
  - [J] `entry.test.ts`, "entry outside a specification statement's postcondition is refused %s, naming the place"
  - [K] `entry.test.ts`, "entry in a specification statement's postcondition names the starting value apart from %s
    the goal holds"
  - [L] `entry.test.ts`, "entry in a specification statement's postcondition names the starting value apart from
    another entry value in the postcondition"
  - [M] `entry.test.ts`, "entry in a specification statement's postcondition names the starting value apart from the
    dummy of %s quantifier around it in the postcondition"
  - [N] `evaluate.test.ts`, "evaluate is undefined for %s"
  - [O] `quantifiers.test.ts`, "evaluating a quantifier gives no value when %s"
  - [P] `quantifiers.test.ts`, "evaluating a quantifier ranges over the values from a nonzero lower bound up to the
    upper bound"
  - [Q] `evaluate.test.ts`, "evaluate gives the comparison %s its truth value"
  - [R] `evaluate.test.ts`, "evaluate gives %s its integer value"
  - [S] `entry.test.ts`, "a program in which a logical constant and a variable share a name is refused when the
    variable is an existential quantifier's dummy, naming both"
  - [T] `entry.test.ts`, "a program in which a logical constant and a variable share a name accepts a logical constant
    whose name no variable or dummy holds, whatever statements the body holds"
  - [U] `loops.test.ts`, "the obligations of a loop hold the variant's value before the step in a constant named apart
    from %s"
  - [V] `loops.test.ts`, "the obligations of a loop are numbered counting loops only, not the obligations before
    them"
  - [W] `subrange.test.ts`, "an assignment to a subrange variable before a statement that changes its value states its
    obligation about the state before that statement"
  - [X] `loops.test.ts`, "the obligations of a loop assume no precondition fact about a name %s"
  - [Y] `loops.test.ts`, "the obligations of a loop are none for a loop with no guarded commands"
  - [Z] `subrange.test.ts`, "an assignment to a subrange variable to a local variable of a subrange type yields its
    obligation"
  - [AA] `program.test.ts`, "obligations gives abort and an assertion no obligation beyond the postcondition"
  - [AB] `loops.test.ts`, "the obligations of a loop ask a narrowing inside the body under the invariant and the
    guard"
  - [AC] `loops.test.ts`, "the obligations of a loop assume only the invariant under a precondition of true"
  - [AD] `subrange.test.ts`, "an assignment to a subrange variable from %s narrows"
  - [AE] `statements.test.ts`, "local keeps the shadowed outer variable apart from the other names of the predicate"
  - [AF] `statements.test.ts`, "local leaves a quantifier over a declared name in the predicate unchanged"
  - [AG] `simplify.test.ts`, "simplify applies the laws around logical constants, entry values and negations"
  - survivor: ArrayDeclaration at line 346, column 34 (N): equivalent: the length check above leaves a value at every index
  - survivor: ConditionalExpression at line 346, column 12 (S): equivalent: as 346:34
  - survivor: LogicalOperator at line 359, column 5 (S): killed by a test in T048 [A]
  - survivor: ConditionalExpression at line 359, column 5 (S): killed by a test in T048 [A]
  - survivor: LogicalOperator at line 359, column 5 (S): killed by a test in T048 [A]
  - survivor: ConditionalExpression at line 359, column 5 (S): killed by a test in T048 [A]
  - survivor: ConditionalExpression at line 360, column 5 (S): killed by a test in T048 [A]
  - survivor: ConditionalExpression at line 362, column 5 (S): killed by a test in T048 [A]
  - survivor: ConditionalExpression at line 364, column 5 (S): killed by a test in T048 [A]
  - survivor: StringLiteral at line 390, column 10 (S): killed by a test in T048 [B]
  - survivor: MethodExpression at line 392, column 23 (S): killed by a test in T048 [C]
  - survivor: ConditionalExpression at line 392, column 55 (S): killed by a test in T048 [C]
  - survivor: StringLiteral at line 413, column 10 (S): killed by a test in T048 [D]
  - survivor: StringLiteral at line 451, column 10 (S): killed by a test in T048 [E]
  - survivor: ConditionalExpression at line 496, column 10 (S): killed by a test in T048 [F], an integer where a truth value belongs
  - survivor: StringLiteral at line 528, column 10 (S): killed by a test in T048 [G]
  - survivor: ConditionalExpression at line 529, column 5 (N): killed by a test in T048 [H], free under a not
  - survivor: BlockStatement at line 529, column 17 (N): killed by a test in T048 [H], free under a not
  - survivor: StringLiteral at line 529, column 10 (S): killed by a test in T048 [H], free under a not
  - survivor: StringLiteral at line 533, column 10 (S): killed by a test in T048 [H], free inside an existential quantifier
  - survivor: ConditionalExpression at line 578, column 14 (S): equivalent: every caller names a start for each entry value in the
    expression
  - survivor: StringLiteral at line 581, column 10 (S): killed by a test in T048 [I]
  - survivor: StringLiteral at line 583, column 10 (S): killed by a test in T048 [I]
  - survivor: StringLiteral at line 586, column 10 (S): killed by a test in T048 [I]
  - survivor: ConditionalExpression at line 587, column 5 (N): killed by a test in T048 [I]
  - survivor: BlockStatement at line 587, column 17 (N): killed by a test in T048 [I]
  - survivor: StringLiteral at line 587, column 10 (S): killed by a test in T048 [I]
  - survivor: StringLiteral at line 590, column 10 (S): killed by a test in T048 [I]
  - survivor: ConditionalExpression at line 591, column 5 (N): killed by a test in T048 [I]
  - survivor: BlockStatement at line 591, column 20 (N): killed by a test in T048 [I]
  - survivor: StringLiteral at line 591, column 10 (S): killed by a test in T048 [I]
  - survivor: StringLiteral at line 627, column 10 (S): killed by a test in T048 [J], under a not
  - survivor: ArrayDeclaration at line 628, column 14 (S): killed by a test in T048 [J], under a not
  - survivor: StringLiteral at line 631, column 10 (S): killed by a test in T048 [J], inside an existential quantifier
  - survivor: BlockStatement at line 651, column 50 (S): killed by a test in T048 [K], a variable
  - survivor: StringLiteral at line 653, column 14 (S): killed by a test in T048 [K], a variable
  - survivor: StringLiteral at line 654, column 14 (S): killed by a test in T048 [K], a logical constant
  - survivor: ConditionalExpression at line 655, column 9 (S): killed by a test in T048 [L]
  - survivor: StringLiteral at line 655, column 14 (S): killed by a test in T048 [L]
  - survivor: BlockStatement at line 655, column 23 (S): killed by a test in T048 [L]
  - survivor: ArrayDeclaration at line 656, column 18 (S): killed by a test in T048 [K], a variable
  - survivor: StringLiteral at line 658, column 14 (S): killed by a test in T048 [M], a universal
  - survivor: ConditionalExpression at line 659, column 9 (N): killed by a test in T048 [M], an existential
  - survivor: BlockStatement at line 659, column 24 (N): killed by a test in T048 [M], an existential
  - survivor: StringLiteral at line 659, column 14 (S): killed by a test in T048 [M], an existential
  - survivor: ArrayDeclaration at line 660, column 18 (N): killed by a test in T048 [M]
  - survivor: ConditionalExpression at line 662, column 9 (S): equivalent: these names only keep fresh names apart, and a fresh name
    is never undefined
  - survivor: BlockStatement at line 662, column 18 (S): equivalent: as 662:9
  - survivor: ArrayDeclaration at line 663, column 18 (S): equivalent: these names only keep fresh names apart, and a fresh name
    always ends in a digit
  - survivor: ArrayDeclaration at line 693, column 40 (S): killed by a test in T048 [K], a variable
  - survivor: ConditionalExpression at line 717, column 14 (S): killed by a test in T048 [N], negate on a boolean
  - survivor: ConditionalExpression at line 757, column 14 (S): killed by a test in T048 [N], cand reaching an integer right operand
  - survivor: ConditionalExpression at line 765, column 40 (S): killed by a test in T048 [N], a connective on an integer right operand
  - survivor: ConditionalExpression at line 776, column 11 (S): killed by a test in T048 [N], equality of two names the state does
    not hold
  - survivor: ConditionalExpression at line 807, column 9 (S): killed by a test in T048 [N], a division of a boolean
  - survivor: LogicalOperator at line 807, column 9 (S): killed by a test in T048 [N], a division of a boolean
  - survivor: ConditionalExpression at line 807, column 9 (S): killed by a test in T048 [N], a division of a boolean
  - survivor: ConditionalExpression at line 808, column 9 (S): killed by a test in T048 [N], a division by a boolean
  - survivor: ConditionalExpression at line 816, column 5 (N): equivalent: leaving the switch also returns undefined
  - survivor: BlockStatement at line 816, column 14 (N): equivalent: as 816:5
  - survivor: LogicalOperator at line 829, column 5 (S): killed by a test in T048 [O], the range joins its bounds with or
  - survivor: ConditionalExpression at line 829, column 5 (S): killed by a test in T048 [O], the range joins its bounds with or
  - survivor: LogicalOperator at line 829, column 5 (S): killed by a test in T048 [O], the range joins its bounds with or
  - survivor: ConditionalExpression at line 829, column 5 (S): killed by a test in T048 [O], the range joins its bounds with or
  - survivor: ConditionalExpression at line 830, column 5 (S): killed by a test in T048 [O], the lower bound is strict
  - survivor: ConditionalExpression at line 831, column 5 (S): killed by a test in T048 [O], the upper bound is not strict
  - survivor: ConditionalExpression at line 843, column 36 (S): killed by a test in T048 [O], the state holds no upper bound
  - survivor: ConditionalExpression at line 848, column 15 (S): equivalent: `Array.from` reads a length of zero or below as zero
  - survivor: EqualityOperator at line 848, column 15 (S): equivalent: as 848:15 ConditionalExpression
  - survivor: ArithmeticOperator at line 848, column 38 (S): killed by a test in T048 [P]
  - survivor: ConditionalExpression at line 854, column 10 (S): killed by a test in T048 [O], the range bounds a logical constant
    named like the dummy
  - survivor: LogicalOperator at line 854, column 10 (S): killed by a test in T048 [O], the range bounds another variable
  - survivor: ConditionalExpression at line 854, column 10 (S): killed by a test in T048 [O], the range bounds another variable
  - survivor: ConditionalExpression at line 854, column 44 (S): killed by a test in T048 [O], the range bounds another variable
  - survivor: ConditionalExpression at line 863, column 45 (S): killed by a test in T048 [Q], greater below
  - survivor: EqualityOperator at line 863, column 45 (S): killed by a test in T048 [Q], greater at equality
  - survivor: EqualityOperator at line 864, column 45 (S): killed by a test in T048 [Q], atLeast at equality
  - survivor: EqualityOperator at line 880, column 10 (S): killed by a test in T048 [R], mod with no remainder
  - survivor: EqualityOperator at line 880, column 40 (S): equivalent: the divisor is never zero there, because `left % right` on the
    line above already throws for zero
  - survivor: ArrayDeclaration at line 943, column 44 (S): killed by a test in T048 [H], free in the precondition only
  - survivor: ArrowFunction at line 943, column 28 (S): killed by a test in T048 [H], free in the precondition only
  - survivor: ConditionalExpression at line 947, column 7 (S): equivalent: it only adds undefined to the set of dummies, which is
    asked only about constant names, and those are strings
  - survivor: ConditionalExpression at line 947, column 33 (S): killed by a test in T048 [S]
  - survivor: EqualityOperator at line 947, column 33 (S): killed by a test in T048 [S]
  - survivor: StringLiteral at line 947, column 47 (S): killed by a test in T048 [S]
  - survivor: ArrayDeclaration at line 947, column 73 (S): killed by a test in T048 [T]
  - survivor: ArrayDeclaration at line 985, column 20 (S): killed by a test in T048 [U], a declared variable
  - survivor: MethodExpression at line 993, column 18 (S): killed by a test in T048 [V]
  - survivor: MethodExpression at line 1068, column 36 (S): killed by a test in T048 [W]
  - survivor: ArrayDeclaration at line 1074, column 29 (S): killed by a test in T048 [X], a statement before the loop assigns
  - survivor: ConditionalExpression at line 1095, column 14 (S): killed by a test in T048 [Y]
  - survivor: ArrayDeclaration at line 1096, column 11 (N): killed by a test in T048 [Y]
  - survivor: ArrayDeclaration at line 1105, column 27 (S): killed by a test in T048 [X], a local block around the loop declares
  - survivor: ArrayDeclaration at line 1113, column 78 (S): killed by a test in T048 [Z]
  - survivor: StringLiteral at line 1122, column 10 (S): killed by a test in T048 [AA]
  - survivor: StringLiteral at line 1123, column 10 (S): killed by a test in T048 [AA]
  - survivor: ArrowFunction at line 1202, column 17 (S): killed by a test in T048 [AB]
  - survivor: ArrayDeclaration at line 1215, column 31 (N): killed by a test in T048 [AC]
  - survivor: ConditionalExpression at line 1225, column 18 (S): killed by a test in T048 [AD], a logical constant named like a
    subrange variable
  - survivor: ConditionalExpression at line 1227, column 10 (S): killed by a test in T048 [AD], an undeclared variable
  - survivor: ArrayDeclaration at line 1271, column 25 (S): killed by a test in T048 [AE]
  - survivor: MethodExpression at line 1273, column 5 (S): killed by a test in T048 [AF]
  - survivor: StringLiteral at line 1296, column 10 (S): killed by a test in T048 [T]
  - survivor: ArrayDeclaration at line 1297, column 35 (S): killed by a test in T048 [T]
  - survivor: ArrayDeclaration at line 1313, column 18 (S): killed by a test in T048 [H], free in a loop invariant
  - survivor: ArrayDeclaration at line 1313, column 68 (S): killed by a test in T048 [T]
  - survivor: ArrayDeclaration at line 1320, column 24 (S): killed by a test in T048 [H], declared by a local block
  - survivor: ArrowFunction at line 1323, column 32 (S): killed by a test in T048 [H], declared by a local block
  - survivor: ConditionalExpression at line 1328, column 5 (N): killed by a test in T048 [H], free in an assertion
  - survivor: BlockStatement at line 1328, column 23 (N): killed by a test in T048 [H], free in an assertion
  - survivor: StringLiteral at line 1328, column 10 (S): killed by a test in T048 [T]
  - survivor: ObjectLiteral at line 1329, column 14 (N): killed by a test in T048 [T]
  - survivor: ArrayDeclaration at line 1329, column 23 (N): killed by a test in T048 [H], free in an assertion
  - survivor: ArrayDeclaration at line 1329, column 54 (N): killed by a test in T048 [T]
  - survivor: ArrayDeclaration at line 1333, column 16 (S): killed by a test in T048 [H], free in a specification statement
  - survivor: ArrayDeclaration at line 1344, column 30 (S): killed by a test in T048 [H], read by a guard
  - survivor: ArrayDeclaration at line 1344, column 51 (S): killed by a test in T048 [T]
  - survivor: ArrayDeclaration at line 1357, column 18 (S): killed by a test in T048 [U], a name the loop body reads
  - survivor: ArrowFunction at line 1357, column 47 (S): killed by a test in T048 [U], a name the loop body reads
  - survivor: ArrayDeclaration at line 1357, column 57 (S): killed by a test in T048 [U], a name the loop body reads
  - survivor: ConditionalExpression at line 1410, column 33 (S): killed by a test in T048 [F], not over an arithmetic negation
  - survivor: ConditionalExpression at line 1464, column 10 (S): equivalent: only a truth value holds a value equal to true or false
  - survivor: StringLiteral at line 1480, column 10 (S): killed by a test in T048 [AG]
  - survivor: StringLiteral at line 1481, column 10 (S): killed by a test in T048 [AG]
  - survivor: StringLiteral at line 1486, column 10 (S): killed by a test in T048 [AG]
  - survivor: ArrayDeclaration at line 1574, column 29 (S): killed by a test in T048 [K], a variable
  - survivor: ArrayDeclaration at line 1576, column 12 (S): killed by a test in T048 [K], a variable
  - survivor: ArrowFunction at line 1576, column 61 (S): killed by a test in T048 [K], a variable
  - survivor: ArrayDeclaration at line 1576, column 71 (S): killed by a test in T048 [K], a variable

## Node.js config, last checkpoint after T048

The gate rerun after T048 gave every survivor of the run above a disposition, dispatched once T048 landed.

- date: 2026-12-19
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f ref=7defc445b35a4c3bb65cf4cc2eb6b5be8da050ce -f
  files="packages/calculus/src/index.ts"` (one dispatch for the four packages' shards), with the default configuration
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50437349798
- commit: 7defc445b35a4c3bb65cf4cc2eb6b5be8da050ce
- result: success
- longest job: Mutate calculus packages/calculus/src/index.ts, 2.4 minutes
- shards: 1
- score: 99.29 (covered: 99.38)
- killed, survived, timed out, no coverage: 1122, 7, 1, 1
- survivors: 8, read from the shards' report artifacts, each an equivalent mutant already listed under the run above; positions are in this run's sources under `packages/calculus/src/`
  - survivor: ArrayDeclaration at index.ts line 346, column 34 (N): equivalent: the length check above leaves a value at every index (recorded as 346:34)
  - survivor: ConditionalExpression at index.ts line 346, column 12 (S): equivalent: as 346:34 (recorded as 346:12)
  - survivor: ConditionalExpression at index.ts line 578, column 14 (S): equivalent: every caller names a start for each entry value (recorded as 578:14)
  - survivor: ConditionalExpression at index.ts line 851, column 15 (S): equivalent: `Array.from` reads a length of zero or below as zero (recorded as 848:15)
  - survivor: EqualityOperator at index.ts line 851, column 15 (S): equivalent: as 851:15 ConditionalExpression (recorded as 848:15)
  - survivor: EqualityOperator at index.ts line 883, column 40 (S): equivalent: the divisor is never zero there (recorded as 880:40)
  - survivor: ConditionalExpression at index.ts line 950, column 7 (S): equivalent: it only adds undefined to the set of dummies (recorded as 947:7)
  - survivor: ConditionalExpression at index.ts line 1467, column 10 (S): equivalent: only a truth value holds a value equal to true or false (recorded as 1464:10)

## After the milestone review fixes

The run after T050, which closed the obligation gaps and evaluator defects the first milestone review found, dispatched
once wave 18 lands.

- date: pending
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f ref=<the landed commit> -f
  files="packages/calculus/src/index.ts"` (one dispatch for the four packages' shards), with the default configuration
- config: `packages/calculus/stryker.config.json`, Nx configuration: none (`calculus:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: pending
- commit: pending
- result: pending
- longest job: pending
- shards: 1
- score: pending
- killed, survived, timed out, no coverage: pending
- survivors: pending
