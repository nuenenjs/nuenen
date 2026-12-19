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
  - survivor: 346:34 ArrayDeclaration (N): equivalent: the length check above leaves a value at every index
  - survivor: 346:12 ConditionalExpression (S): equivalent: as 346:34
  - survivor: 359:5 LogicalOperator (S): killed by a test in T048 [A]
  - survivor: 359:5 ConditionalExpression (S): killed by a test in T048 [A]
  - survivor: 359:5 LogicalOperator (S): killed by a test in T048 [A]
  - survivor: 359:5 ConditionalExpression (S): killed by a test in T048 [A]
  - survivor: 360:5 ConditionalExpression (S): killed by a test in T048 [A]
  - survivor: 362:5 ConditionalExpression (S): killed by a test in T048 [A]
  - survivor: 364:5 ConditionalExpression (S): killed by a test in T048 [A]
  - survivor: 390:10 StringLiteral (S): killed by a test in T048 [B]
  - survivor: 392:23 MethodExpression (S): killed by a test in T048 [C]
  - survivor: 392:55 ConditionalExpression (S): killed by a test in T048 [C]
  - survivor: 413:10 StringLiteral (S): killed by a test in T048 [D]
  - survivor: 451:10 StringLiteral (S): killed by a test in T048 [E]
  - survivor: 496:10 ConditionalExpression (S): killed by a test in T048 [F], an integer where a truth value belongs
  - survivor: 528:10 StringLiteral (S): killed by a test in T048 [G]
  - survivor: 529:5 ConditionalExpression (N): killed by a test in T048 [H], free under a not
  - survivor: 529:17 BlockStatement (N): killed by a test in T048 [H], free under a not
  - survivor: 529:10 StringLiteral (S): killed by a test in T048 [H], free under a not
  - survivor: 533:10 StringLiteral (S): killed by a test in T048 [H], free inside an existential quantifier
  - survivor: 578:14 ConditionalExpression (S): equivalent: every caller names a start for each entry value in the
    expression
  - survivor: 581:10 StringLiteral (S): killed by a test in T048 [I]
  - survivor: 583:10 StringLiteral (S): killed by a test in T048 [I]
  - survivor: 586:10 StringLiteral (S): killed by a test in T048 [I]
  - survivor: 587:5 ConditionalExpression (N): killed by a test in T048 [I]
  - survivor: 587:17 BlockStatement (N): killed by a test in T048 [I]
  - survivor: 587:10 StringLiteral (S): killed by a test in T048 [I]
  - survivor: 590:10 StringLiteral (S): killed by a test in T048 [I]
  - survivor: 591:5 ConditionalExpression (N): killed by a test in T048 [I]
  - survivor: 591:20 BlockStatement (N): killed by a test in T048 [I]
  - survivor: 591:10 StringLiteral (S): killed by a test in T048 [I]
  - survivor: 627:10 StringLiteral (S): killed by a test in T048 [J], under a not
  - survivor: 628:14 ArrayDeclaration (S): killed by a test in T048 [J], under a not
  - survivor: 631:10 StringLiteral (S): killed by a test in T048 [J], inside an existential quantifier
  - survivor: 651:50 BlockStatement (S): killed by a test in T048 [K], a variable
  - survivor: 653:14 StringLiteral (S): killed by a test in T048 [K], a variable
  - survivor: 654:14 StringLiteral (S): killed by a test in T048 [K], a logical constant
  - survivor: 655:9 ConditionalExpression (S): killed by a test in T048 [L]
  - survivor: 655:14 StringLiteral (S): killed by a test in T048 [L]
  - survivor: 655:23 BlockStatement (S): killed by a test in T048 [L]
  - survivor: 656:18 ArrayDeclaration (S): killed by a test in T048 [K], a variable
  - survivor: 658:14 StringLiteral (S): killed by a test in T048 [M], a universal
  - survivor: 659:9 ConditionalExpression (N): killed by a test in T048 [M], an existential
  - survivor: 659:24 BlockStatement (N): killed by a test in T048 [M], an existential
  - survivor: 659:14 StringLiteral (S): killed by a test in T048 [M], an existential
  - survivor: 660:18 ArrayDeclaration (N): killed by a test in T048 [M]
  - survivor: 662:9 ConditionalExpression (S): equivalent: these names only keep fresh names apart, and a fresh name
    is never undefined
  - survivor: 662:18 BlockStatement (S): equivalent: as 662:9
  - survivor: 663:18 ArrayDeclaration (S): equivalent: these names only keep fresh names apart, and a fresh name
    always ends in a digit
  - survivor: 693:40 ArrayDeclaration (S): killed by a test in T048 [K], a variable
  - survivor: 717:14 ConditionalExpression (S): killed by a test in T048 [N], negate on a boolean
  - survivor: 757:14 ConditionalExpression (S): killed by a test in T048 [N], cand reaching an integer right operand
  - survivor: 765:40 ConditionalExpression (S): killed by a test in T048 [N], a connective on an integer right operand
  - survivor: 776:11 ConditionalExpression (S): killed by a test in T048 [N], equality of two names the state does
    not hold
  - survivor: 807:9 ConditionalExpression (S): killed by a test in T048 [N], a division of a boolean
  - survivor: 807:9 LogicalOperator (S): killed by a test in T048 [N], a division of a boolean
  - survivor: 807:9 ConditionalExpression (S): killed by a test in T048 [N], a division of a boolean
  - survivor: 808:9 ConditionalExpression (S): killed by a test in T048 [N], a division by a boolean
  - survivor: 816:5 ConditionalExpression (N): equivalent: leaving the switch also returns undefined
  - survivor: 816:14 BlockStatement (N): equivalent: as 816:5
  - survivor: 829:5 LogicalOperator (S): killed by a test in T048 [O], the range joins its bounds with or
  - survivor: 829:5 ConditionalExpression (S): killed by a test in T048 [O], the range joins its bounds with or
  - survivor: 829:5 LogicalOperator (S): killed by a test in T048 [O], the range joins its bounds with or
  - survivor: 829:5 ConditionalExpression (S): killed by a test in T048 [O], the range joins its bounds with or
  - survivor: 830:5 ConditionalExpression (S): killed by a test in T048 [O], the lower bound is strict
  - survivor: 831:5 ConditionalExpression (S): killed by a test in T048 [O], the upper bound is not strict
  - survivor: 843:36 ConditionalExpression (S): killed by a test in T048 [O], the state holds no upper bound
  - survivor: 848:15 ConditionalExpression (S): equivalent: `Array.from` reads a length of zero or below as zero
  - survivor: 848:15 EqualityOperator (S): equivalent: as 848:15 ConditionalExpression
  - survivor: 848:38 ArithmeticOperator (S): killed by a test in T048 [P]
  - survivor: 854:10 ConditionalExpression (S): killed by a test in T048 [O], the range bounds a logical constant
    named like the dummy
  - survivor: 854:10 LogicalOperator (S): killed by a test in T048 [O], the range bounds another variable
  - survivor: 854:10 ConditionalExpression (S): killed by a test in T048 [O], the range bounds another variable
  - survivor: 854:44 ConditionalExpression (S): killed by a test in T048 [O], the range bounds another variable
  - survivor: 863:45 ConditionalExpression (S): killed by a test in T048 [Q], greater below
  - survivor: 863:45 EqualityOperator (S): killed by a test in T048 [Q], greater at equality
  - survivor: 864:45 EqualityOperator (S): killed by a test in T048 [Q], atLeast at equality
  - survivor: 880:10 EqualityOperator (S): killed by a test in T048 [R], mod with no remainder
  - survivor: 880:40 EqualityOperator (S): equivalent: the divisor is never zero there, because `left % right` on the
    line above already throws for zero
  - survivor: 943:44 ArrayDeclaration (S): killed by a test in T048 [H], free in the precondition only
  - survivor: 943:28 ArrowFunction (S): killed by a test in T048 [H], free in the precondition only
  - survivor: 947:7 ConditionalExpression (S): equivalent: it only adds undefined to the set of dummies, which is
    asked only about constant names, and those are strings
  - survivor: 947:33 ConditionalExpression (S): killed by a test in T048 [S]
  - survivor: 947:33 EqualityOperator (S): killed by a test in T048 [S]
  - survivor: 947:47 StringLiteral (S): killed by a test in T048 [S]
  - survivor: 947:73 ArrayDeclaration (S): killed by a test in T048 [T]
  - survivor: 985:20 ArrayDeclaration (S): killed by a test in T048 [U], a declared variable
  - survivor: 993:18 MethodExpression (S): killed by a test in T048 [V]
  - survivor: 1068:36 MethodExpression (S): killed by a test in T048 [W]
  - survivor: 1074:29 ArrayDeclaration (S): killed by a test in T048 [X], a statement before the loop assigns
  - survivor: 1095:14 ConditionalExpression (S): killed by a test in T048 [Y]
  - survivor: 1096:11 ArrayDeclaration (N): killed by a test in T048 [Y]
  - survivor: 1105:27 ArrayDeclaration (S): killed by a test in T048 [X], a local block around the loop declares
  - survivor: 1113:78 ArrayDeclaration (S): killed by a test in T048 [Z]
  - survivor: 1122:10 StringLiteral (S): killed by a test in T048 [AA]
  - survivor: 1123:10 StringLiteral (S): killed by a test in T048 [AA]
  - survivor: 1202:17 ArrowFunction (S): killed by a test in T048 [AB]
  - survivor: 1215:31 ArrayDeclaration (N): killed by a test in T048 [AC]
  - survivor: 1225:18 ConditionalExpression (S): killed by a test in T048 [AD], a logical constant named like a
    subrange variable
  - survivor: 1227:10 ConditionalExpression (S): killed by a test in T048 [AD], an undeclared variable
  - survivor: 1271:25 ArrayDeclaration (S): killed by a test in T048 [AE]
  - survivor: 1273:5 MethodExpression (S): killed by a test in T048 [AF]
  - survivor: 1296:10 StringLiteral (S): killed by a test in T048 [T]
  - survivor: 1297:35 ArrayDeclaration (S): killed by a test in T048 [T]
  - survivor: 1313:18 ArrayDeclaration (S): killed by a test in T048 [H], free in a loop invariant
  - survivor: 1313:68 ArrayDeclaration (S): killed by a test in T048 [T]
  - survivor: 1320:24 ArrayDeclaration (S): killed by a test in T048 [H], declared by a local block
  - survivor: 1323:32 ArrowFunction (S): killed by a test in T048 [H], declared by a local block
  - survivor: 1328:5 ConditionalExpression (N): killed by a test in T048 [H], free in an assertion
  - survivor: 1328:23 BlockStatement (N): killed by a test in T048 [H], free in an assertion
  - survivor: 1328:10 StringLiteral (S): killed by a test in T048 [T]
  - survivor: 1329:14 ObjectLiteral (N): killed by a test in T048 [T]
  - survivor: 1329:23 ArrayDeclaration (N): killed by a test in T048 [H], free in an assertion
  - survivor: 1329:54 ArrayDeclaration (N): killed by a test in T048 [T]
  - survivor: 1333:16 ArrayDeclaration (S): killed by a test in T048 [H], free in a specification statement
  - survivor: 1344:30 ArrayDeclaration (S): killed by a test in T048 [H], read by a guard
  - survivor: 1344:51 ArrayDeclaration (S): killed by a test in T048 [T]
  - survivor: 1357:18 ArrayDeclaration (S): killed by a test in T048 [U], a name the loop body reads
  - survivor: 1357:47 ArrowFunction (S): killed by a test in T048 [U], a name the loop body reads
  - survivor: 1357:57 ArrayDeclaration (S): killed by a test in T048 [U], a name the loop body reads
  - survivor: 1410:33 ConditionalExpression (S): killed by a test in T048 [F], not over an arithmetic negation
  - survivor: 1464:10 ConditionalExpression (S): equivalent: only a truth value holds a value equal to true or false
  - survivor: 1480:10 StringLiteral (S): killed by a test in T048 [AG]
  - survivor: 1481:10 StringLiteral (S): killed by a test in T048 [AG]
  - survivor: 1486:10 StringLiteral (S): killed by a test in T048 [AG]
  - survivor: 1574:29 ArrayDeclaration (S): killed by a test in T048 [K], a variable
  - survivor: 1576:12 ArrayDeclaration (S): killed by a test in T048 [K], a variable
  - survivor: 1576:61 ArrowFunction (S): killed by a test in T048 [K], a variable
  - survivor: 1576:71 ArrayDeclaration (S): killed by a test in T048 [K], a variable
