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
  - survivor: ConditionalExpression at line 236, column 5 (N): killed by a test in T048 (`constants.test.ts`, "refuses to start for
    an unpinned constant inside %s", a logical not)
  - survivor: BlockStatement at line 236, column 17 (N): killed by the same test in T048 (a logical not)
  - survivor: ConditionalExpression at line 240, column 5 (N): killed by the same test in T048 (an existential quantifier's term)
  - survivor: BlockStatement at line 240, column 20 (N): killed by the same test in T048 (an existential quantifier's term)
  - survivor: ArrayDeclaration at line 241, column 14 (N): killed by the same test in T048 (an existential quantifier's term)
  - survivor: ObjectLiteral at line 304, column 38 (N): killed by a test in T048 (`strategies.test.ts`, "still makes one run, taking
    the first true guard, when maxSteps allows no tries")
  - survivor: ArrayDeclaration at line 304, column 59 (N): killed by the same test in T048
  - survivor: ArrayDeclaration at line 304, column 63 (N): equivalent: the script is empty, so every pick falls back to the first
    command whatever the record holds
  - survivor: BlockStatement at line 465, column 45 (N): killed by a test in T048 (`failures.test.ts`, "stops a composition at its
    first failing statement")
  - survivor: ArrayDeclaration at line 523, column 44 (N): killed by a test in T048 (`failures.test.ts`, "leaves a local block with
    the outer variables as they were before it, and without its own")
  - survivor: BlockStatement at line 619, column 38 (N): killed by a test in T048 (`failures.test.ts`, "reports a variant that a step
    leaves undefined as a failed run")
  - survivor: ArrayDeclaration at line 730, column 33 (N): equivalent: that branch runs only when no value is undefined
  - survivor: ConditionalExpression at line 98, column 15 (S): killed by a test in T048 (`strategies.test.ts`, "the count of seeds is
    ignored by the uniform strategy, which runs once")
  - survivor: ArrayDeclaration at line 136, column 9 (S): equivalent: the string entry reads as the name `S` and an expression that
    evaluates to nothing, so it never pins a value
  - survivor: EqualityOperator at line 141, column 10 (S): equivalent: with no name missing the loop finds nothing and stops at once
  - survivor: ArrowFunction at line 156, column 28 (S): killed by a test in T048 (`constants.test.ts`, "takes a constant's value from
    an equation that needs another constant's value first")
  - survivor: ConditionalExpression at line 156, column 38 (S): killed by the same test in T048
  - survivor: ArrayDeclaration at line 193, column 14 (S): killed by a test in T048 (`constants.test.ts`, "refuses to start for an
    unpinned constant named only in %s", the body of a local block)
  - survivor: ArrayDeclaration at line 186, column 14 (S): killed by the same test in T048 (the invariant of a repetition)
  - survivor: ArrayDeclaration at line 202, column 14 (S): killed by the same test in T048 (a specification statement)
  - survivor: ConditionalExpression at line 215, column 10 (S): equivalent for every program `program()` builds: the other side has
    no name or a variable's name, and `program()` refuses a constant that shares a variable's name (a hand-built
    `Program` literal that skips `program()` could tell them apart; inferred, not run)
  - survivor: ArrayDeclaration at line 208, column 10 (S): killed by a test in T048 (`constants.test.ts`, "refuses to start for an
    unpinned constant named only in %s", the command of an alternative)
  - survivor: ArrayDeclaration at line 215, column 60 (S): equivalent: as 136:9, a string entry never pins a value
  - survivor: ConditionalExpression at line 219, column 39 (S): killed by a test in T048 (`constants.test.ts`, "takes a constant's
    value from an equation inside a conditional conjunction")
  - survivor: StringLiteral at line 219, column 59 (S): killed by the same test in T048
  - survivor: StringLiteral at line 230, column 10 (S): killed by a test in T048 (`constants.test.ts`, "refuses to start for an
    unpinned constant named only in %s", a specification statement with an entry value)
  - survivor: StringLiteral at line 235, column 10 (S): killed by a test in T048 (`constants.test.ts`, "refuses to start for an
    unpinned constant inside %s", a negation)
  - survivor: StringLiteral at line 236, column 10 (S): killed by the same test in T048 (a logical not)
  - survivor: StringLiteral at line 239, column 10 (S): killed by the same test in T048 (a universal quantifier's range)
  - survivor: StringLiteral at line 240, column 10 (S): killed by the same test in T048 (an existential quantifier's term)
  - survivor: BlockStatement at line 260, column 20 (S): equivalent: recording a choice among fewer than two commands changes no
    replay, because every script is built from the same positions in the record
  - survivor: ConditionalExpression at line 260, column 9 (S): equivalent: as 260:20
  - survivor: AssignmentOperator at line 280, column 45 (S): killed by a test in T048 (`strategies.test.ts`, "tries at most as many
    runs as maxSteps allows before it settles on the first run")
  - survivor: EqualityOperator at line 280, column 25 (S): killed by the same test in T048
  - survivor: ArrayDeclaration at line 281, column 30 (S): equivalent: the extra first entry is in the record and in every script
    built from it, so replays stay aligned
  - survivor: AssignmentOperator at line 288, column 5 (S): equivalent: `first` stays undefined, and the fallback then replays the
    empty script, which gives the same run as the first attempt
  - survivor: LogicalOperator at line 304, column 5 (S): killed by a test in T048 (`strategies.test.ts`, "still makes one run, taking
    the first true guard, when maxSteps allows no tries")
  - survivor: ArrayDeclaration at line 325, column 30 (S): equivalent: as 281:30
  - survivor: StringLiteral at line 368, column 11 (S): killed by a test in T048 (`exhaustive.test.ts`, "counts two states apart even
    when their names and values would run together")
  - survivor: ConditionalExpression at line 465, column 13 (S): killed by a test in T048 (`failures.test.ts`, "stops a composition at
    its first failing statement")
  - survivor: ArithmeticOperator at line 473, column 11 (S): killed by a test in T048 (`failures.test.ts`, "counts the steps of
    earlier statements against the step limit of a later loop")
  - survivor: StringLiteral at line 514, column 21 (S): killed by a test in T048 (`failures.test.ts`, "names a failure inside a local
    block by its path through the block")
  - survivor: ConditionalExpression to true at line 523, column 14 (S): killed by a test in T048 (`failures.test.ts`, "leaves a local
    block with the outer variables as they were before it, and without its own")
  - survivor: ConditionalExpression to false at line 523, column 14 (S): killed by the same test in T048
  - survivor: EqualityOperator at line 523, column 14 (S): killed by the same test in T048
  - survivor: ArrayDeclaration at line 561, column 27 (S): equivalent: the extra first entry never matches a state and only shifts
    the index the cycle is sliced from
  - survivor: BlockStatement at line 613, column 45 (S): killed by a test in T048 (`failures.test.ts`, "reports the failure of a loop
    body as it is, not as a variant that did not go down")
  - survivor: ArithmeticOperator at line 608, column 9 (S): killed by a test in T048 (`failures.test.ts`, "counts the steps of
    earlier rounds against the step limit of a loop nested in a loop")
  - survivor: ConditionalExpression at line 613, column 11 (S): killed by a test in T048 (`failures.test.ts`, "reports the failure of
    a loop body as it is, not as a variant that did not go down")
  - survivor: ConditionalExpression at line 619, column 11 (S): killed by a test in T048 (`failures.test.ts`, "reports a variant that
    a step leaves undefined as a failed run")
  - survivor: MethodExpression at line 629, column 26 (S): killed by a test in T048 (`exhaustive.test.ts`, "reports a cycle from the
    state the loop returns to, leaving out the states before it")
  - survivor: ObjectLiteral at line 649, column 29 (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports a guard
    that is not defined as a failed run, never as false", now asserting `final` and `steps`)
  - survivor: ObjectLiteral at line 657, column 9 (S): killed by a test made stricter in T048 (`failures.test.ts`, "aborts an
    alternative in which no guard holds", now asserting `final` and `steps`)
  - survivor: StringLiteral at line 713, column 9 (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports an
    assertion that is not defined as a failed run of its own kind", now asserting the message)
  - survivor: StringLiteral at line 742, column 5 (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports an
    assigned value that is not defined as a failed run, leaving the state as it was", now asserting the message)
  - survivor: StringLiteral at line 752, column 5 (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports a variant
    that is not defined as a failed run of its own kind", now asserting the message)
  - survivor: StringLiteral at line 762, column 5 (S): killed by a test made stricter in T048 (`failures.test.ts`, "reports a guard
    that is not defined as a failed run, never as false", now asserting the message)
  - survivor: ConditionalExpression at line 730, column 11 (S): equivalent: as 730:33

## Node.js config, last checkpoint after T048

The gate rerun after T048 gave every survivor of the run above a disposition, dispatched once T048 landed.

- date: 2026-12-19
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f ref=7defc445b35a4c3bb65cf4cc2eb6b5be8da050ce -f
  files="packages/interpreter/src/index.ts"` (one dispatch for the four packages' shards), with the default configuration
- config: `packages/interpreter/stryker.config.json`, Nx configuration: none (`interpreter:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50437349798
- commit: 7defc445b35a4c3bb65cf4cc2eb6b5be8da050ce
- result: success
- longest job: Mutate interpreter packages/interpreter/src/index.ts, 1.2 minutes
- shards: 1
- score: 98.65 (covered: 98.84)
- killed, survived, timed out, no coverage: 496, 6, 17, 1
- survivors: 7, read from the shards' report artifacts, each an equivalent mutant already listed under the run above; positions are in this run's sources under `packages/interpreter/src/`
  - survivor: ArrayDeclaration at index.ts line 736, column 33 (N): equivalent: that branch runs only when no value is undefined (recorded as 730:33)
  - survivor: ConditionalExpression at index.ts line 217, column 10 (S): equivalent for every program `program()` builds (recorded as 215:10)
  - survivor: ArrayDeclaration at index.ts line 217, column 60 (S): equivalent: a string entry never pins a value (recorded as 215:60)
  - survivor: ConditionalExpression at index.ts line 262, column 9 (S): equivalent: recording a choice among fewer than two commands changes no result (recorded as 260:9)
  - survivor: BlockStatement at index.ts line 262, column 20 (S): equivalent: as 262:9 (recorded as 260:20)
  - survivor: ArrayDeclaration at index.ts line 308, column 63 (S): equivalent: the script is empty, so every pick falls back to the first command (recorded as 304:63)
  - survivor: ConditionalExpression at index.ts line 736, column 11 (S): equivalent: as 736:33 (recorded as 730:11)

## After the milestone review fixes

The run after T054, which validated the numeric options, kept the longest path from spreading the runs, cut a limited
choice point to one step limit run and typed the failure kinds, dispatched once wave 18 lands; T025 fills in the
pending lines from the run.

- date: pending
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f ref=<the landed commit> -f
  files="packages/interpreter/src/index.ts"` (the one file `packages/interpreter/stryker.config.json` selects; one
  dispatch for the four packages' shards), with the default configuration
- config: `packages/interpreter/stryker.config.json`, Nx configuration: none (`interpreter:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: pending
- commit: pending
- result: pending
- longest job: pending
- shards: 1
- score: pending
- killed, survived, timed out, no coverage: pending
- survivors: pending
