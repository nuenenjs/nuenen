# Mutation record: interpreter

StrykerJS runs of `interpreter` through the on-demand `.github/workflows/mutate.yml`, one shard per file its
`stryker.config.json` selects. The run on the Node.js config is the package's mutation gate. `interpreter` has no
Browser Mode config for StrykerJS: its one source file is plain TypeScript with no browser-only path, and its browser
project runs the same test files as its Node.js project.

## Known locally

- StrykerJS: `@stryker-mutator/core` 10.1.1 and `@stryker-mutator/vitest-runner` 10.1.1, pinned exactly in the root
  `package.json`; default mutators, no TypeScript checker, Vitest's `isolate` at its default.
- `mutate` globs, in `stryker.config.json`: `src/**/*.ts`, `!src/**/*.test.ts`, relative to `packages/interpreter/`.
  They select 1 source file, its own shard (listed by `node tools/mutate-shards.ts`): `packages/interpreter/src/index.ts`.
- Vitest's `related` option stays at its default: no source file of the package is started only as a Worker by URL, so
  every mutated file has related tests.
- Reports and the temporary sandbox: `reports/mutation/interpreter/` at the workspace root (git-ignored).
- The `mutate` target runs StrykerJS with `packages/interpreter/` as its working directory and passes the shard's
  repository path as `--mutate ../../<file>`.
- Open runner issues to rule out before a score is recorded: 6272 (debug logging), 6329 (Vitest `isolate`, and
  `NoCoverage` on covered code), 6335 (a survivor after a bail).

## Node.js config, last checkpoint (T022)

The gate on the finished package: the Node.js config over every file its `stryker.config.json` selects, after the
README, the docs and their tests landed.

- date: 2026-12-19
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=2054897819cce6455663d264ede46ee074a27745 -f files="packages/interpreter/src/index.ts"`, with the default
  configuration
- config: `packages/interpreter/stryker.config.json`, Nx configuration: none (`interpreter:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50417117078
- commit: 2054897819cce6455663d264ede46ee074a27745
- result: success
- longest job: Mutate interpreter packages/interpreter/src/index.ts, 1.5 minutes
- shards: 1, the file above
- score: 88.99 (covered: 91.07)
- killed, survived, timed out, no coverage: 452, 46, 17, 12
- survivors: 46 survived and 12 with no coverage, read from the shard's report artifact; each one's disposition
  below, by its position in that run's `packages/interpreter/src/index.ts` (N = no coverage, S = survived). An
  equivalent mutant carries a `Stryker disable next-line` comment with its reason, except where that comment would
  also hide a mutant a test kills (lines 215, 260, 304 and 730), which stays a survivor with this disposition
  - survivor: 236:5 ConditionalExpression (N): killed by a test in T048 (`constants.test.ts`, "refuses to start for
    an unpinned constant inside %s", a logical not)
  - survivor: 236:17 BlockStatement (N): killed by the same test in T048 (a logical not)
  - survivor: 240:5 ConditionalExpression (N): killed by the same test in T048 (an existential quantifier's term)
  - survivor: 240:20 BlockStatement (N): killed by the same test in T048 (an existential quantifier's term)
  - survivor: 241:14 ArrayDeclaration (N): killed by the same test in T048 (an existential quantifier's term)
  - survivor: 304:38 ObjectLiteral (N): killed by a test in T048 (`strategies.test.ts`, "still makes one run, taking
    the first true guard, when maxSteps allows no tries")
  - survivor: 304:59 ArrayDeclaration (N): killed by the same test in T048
  - survivor: 304:63 ArrayDeclaration (N): equivalent: the script is empty, so every pick falls back to the first
    command whatever the record holds
  - survivor: 465:45 BlockStatement (N): killed by a test in T048 (`failures.test.ts`, "stops a composition at its
    first failing statement")
  - survivor: 523:44 ArrayDeclaration (N): killed by a test in T048 (`failures.test.ts`, "leaves a local block with
    the outer variables as they were before it, and without its own")
  - survivor: 619:38 BlockStatement (N): killed by a test in T048 (`failures.test.ts`, "reports a variant that a step
    leaves undefined as a failed run")
  - survivor: 730:33 ArrayDeclaration (N): equivalent: that branch runs only when no value is undefined
  - survivor: 98:15 ConditionalExpression (S): killed by a test in T048 (`strategies.test.ts`, "the count of seeds is
    ignored by the uniform strategy, which runs once")
  - survivor: 136:9 ArrayDeclaration (S): equivalent: the string entry reads as the name `S` and an expression that
    evaluates to nothing, so it never pins a value
  - survivor: 141:10 EqualityOperator (S): equivalent: with no name missing the loop finds nothing and stops at once
  - survivor: 156:28 ArrowFunction (S): killed by a test in T048 (`constants.test.ts`, "takes a constant's value from
    an equation that needs another constant's value first")
  - survivor: 156:38 ConditionalExpression (S): killed by the same test in T048
  - survivor: 193:14 ArrayDeclaration (S): killed by a test in T048 (`constants.test.ts`, "refuses to start for an
    unpinned constant named only in %s", the body of a local block)
  - survivor: 186:14 ArrayDeclaration (S): killed by the same test in T048 (the invariant of a repetition)
  - survivor: 202:14 ArrayDeclaration (S): killed by the same test in T048 (a specification statement)
  - survivor: 215:10 ConditionalExpression (S): equivalent for every program `program()` builds: the other side has
    no name or a variable's name, and `program()` refuses a constant that shares a variable's name (a hand-built
    `Program` literal that skips `program()` could tell them apart; inferred, not run)
  - survivor: 208:10 ArrayDeclaration (S): killed by a test in T048 (`constants.test.ts`, "refuses to start for an
    unpinned constant named only in %s", the command of an alternative)
  - survivor: 215:60 ArrayDeclaration (S): equivalent: as 136:9, a string entry never pins a value
  - survivor: 219:39 ConditionalExpression (S): killed by a test in T048 (`constants.test.ts`, "takes a constant's
    value from an equation inside a conditional conjunction")
  - survivor: 219:59 StringLiteral (S): killed by the same test in T048
  - survivor: 230:10 StringLiteral (S): killed by a test in T048 (`constants.test.ts`, "refuses to start for an
    unpinned constant named only in %s", a specification statement with an entry value)
  - survivor: 235:10 StringLiteral (S): killed by a test in T048 (`constants.test.ts`, "refuses to start for an
    unpinned constant inside %s", a negation)
  - survivor: 236:10 StringLiteral (S): killed by the same test in T048 (a logical not)
  - survivor: 239:10 StringLiteral (S): killed by the same test in T048 (a universal quantifier's range)
  - survivor: 240:10 StringLiteral (S): killed by the same test in T048 (an existential quantifier's term)
  - survivor: 260:20 BlockStatement (S): equivalent: recording a choice among fewer than two commands changes no
    replay, because every script is built from the same positions in the record
  - survivor: 260:9 ConditionalExpression (S): equivalent: as 260:20
  - survivor: 280:45 AssignmentOperator (S): killed by a test in T048 (`strategies.test.ts`, "tries at most as many
    runs as maxSteps allows before it settles on the first run")
  - survivor: 280:25 EqualityOperator (S): killed by the same test in T048
  - survivor: 281:30 ArrayDeclaration (S): equivalent: the extra first entry is in the record and in every script
    built from it, so replays stay aligned
  - survivor: 288:5 AssignmentOperator (S): equivalent: `first` stays undefined, and the fallback then replays the
    empty script, which gives the same run as the first attempt
  - survivor: 304:5 LogicalOperator (S): killed by a test in T048 (`strategies.test.ts`, "still makes one run, taking
    the first true guard, when maxSteps allows no tries")
  - survivor: 325:30 ArrayDeclaration (S): equivalent: as 281:30
  - survivor: 368:11 StringLiteral (S): killed by a test in T048 (`exhaustive.test.ts`, "counts two states apart even
    when their names and values would run together")
  - survivor: 465:13 ConditionalExpression (S): killed by a test in T048 (`failures.test.ts`, "stops a composition at
    its first failing statement")
  - survivor: 473:11 ArithmeticOperator (S): killed by a test in T048 (`failures.test.ts`, "counts the steps of
    earlier statements against the step limit of a later loop")
  - survivor: 514:21 StringLiteral (S): killed by a test in T048 (`failures.test.ts`, "names a failure inside a local
    block by its path through the block")
  - survivor: 523:14 ConditionalExpression to true (S): killed by a test in T048 (`failures.test.ts`, "leaves a local
    block with the outer variables as they were before it, and without its own")
  - survivor: 523:14 ConditionalExpression to false (S): killed by the same test in T048
  - survivor: 523:14 EqualityOperator (S): killed by the same test in T048
  - survivor: 561:27 ArrayDeclaration (S): equivalent: the extra first entry never matches a state and only shifts
    the index the cycle is sliced from
  - survivor: 613:45 BlockStatement (S): killed by a test in T048 (`failures.test.ts`, "reports the failure of a loop
    body as it is, not as a variant that did not go down")
  - survivor: 608:9 ArithmeticOperator (S): killed by a test in T048 (`failures.test.ts`, "counts the steps of
    earlier rounds against the step limit of a loop nested in a loop")
  - survivor: 613:11 ConditionalExpression (S): killed by a test in T048 (`failures.test.ts`, "reports the failure of
    a loop body as it is, not as a variant that did not go down")
  - survivor: 619:11 ConditionalExpression (S): killed by a test in T048 (`failures.test.ts`, "reports a variant that
    a step leaves undefined as a failed run")
  - survivor: 629:26 MethodExpression (S): killed by a test in T048 (`exhaustive.test.ts`, "reports a cycle from the
    state the loop returns to, leaving out the states before it")
  - survivor: 649:29 ObjectLiteral (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports a guard
    that is not defined as a failed run, never as false", now asserting `final` and `steps`)
  - survivor: 657:9 ObjectLiteral (S): killed by a test made stricter in T048 (`failures.test.ts`, "aborts an
    alternative in which no guard holds", now asserting `final` and `steps`)
  - survivor: 713:9 StringLiteral (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports an
    assertion that is not defined as a failed run of its own kind", now asserting the message)
  - survivor: 742:5 StringLiteral (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports an
    assigned value that is not defined as a failed run, leaving the state as it was", now asserting the message)
  - survivor: 752:5 StringLiteral (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports a variant
    that is not defined as a failed run of its own kind", now asserting the message)
  - survivor: 762:5 StringLiteral (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports a guard
    that is not defined as a failed run, never as false", now asserting the message)
  - survivor: 730:11 ConditionalExpression (S): equivalent: as 730:33
