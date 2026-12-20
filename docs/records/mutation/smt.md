# Mutation record: smt

StrykerJS runs of `smt` through the on-demand `.github/workflows/mutate.yml`, one shard per file its
`stryker.config.json` selects. The run on the Node.js config is the package's mutation gate. `smt` has no Browser Mode
config for StrykerJS: the z3 adapter runs in Node.js only, and the browser project leaves out `src/z3-adapter.test.ts`,
the one test file that starts z3.

## Known locally

- StrykerJS: `@stryker-mutator/core` 10.1.1 and `@stryker-mutator/vitest-runner` 10.1.1, pinned exactly in the root
  `package.json`; default mutators, no TypeScript checker, Vitest's `isolate` at its default.
- `mutate` globs, in `stryker.config.json`: `src/**/*.ts`, `!src/**/*.test.ts`, relative to `packages/smt/`. They
  select 2 source files, each its own shard (listed by `node tools/mutate-shards.ts`): `index.ts` and `z3-adapter.ts`,
  both under `packages/smt/src/`.
- Timeout: `timeoutMS` is 15 000, added to each test's time from the initial test run. Every test in
  `src/z3-adapter.test.ts` starts its own z3 instance, which took about 0.2 s to load and about 0.25 s more for its first
  check, warm-up included, in the z3 spike (`docs/records/z3-spike.md`), so the margin covers z3's start-up many times
  over on a slower runner; a mutant
  that makes z3 or the watchdog hang counts as timed out.
- Reports and the temporary sandbox: `reports/mutation/smt/` at the workspace root (git-ignored).
- The `mutate` target runs StrykerJS with `packages/smt/` as its working directory and passes the shard's repository
  path as `--mutate ../../<file>`.
- Open runner issues to rule out before a score is recorded: 6272 (debug logging), 6329 (Vitest `isolate`, and
  `NoCoverage` on covered code), 6335 (a survivor after a bail).

## Node.js config, last checkpoint (T021)

The gate on the finished package: the Node.js config over every file its `stryker.config.json` selects, after the
README, the docs and their tests landed.

- date: 2026-12-19
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=44a3ee71c40fa9eb1b7f47b41413f8de7983be48 -f files="packages/smt/src/index.ts packages/smt/src/z3-adapter.ts"`,
  with the default configuration
- config: `packages/smt/stryker.config.json`, Nx configuration: none (`smt:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50415591556
- commit: 44a3ee71c40fa9eb1b7f47b41413f8de7983be48
- result: success
- longest job: Mutate smt packages/smt/src/index.ts, 2.7 minutes
- shards: 2, one per file above; both succeeded with the 15-second `timeoutMS`
- score: 88.35 (covered: 88.68)
- killed, survived, timed out, no coverage: 234, 30, 1, 1, summed over both shards
- survivors: 30 survived (23 in `index.ts`, 7 in `z3-adapter.ts`) and 1 with no coverage (`index.ts`), read from the
  shards' report artifacts; each one's disposition below, by its position in that run's sources under
  `packages/smt/src/` (N = no coverage, S = survived). An equivalent mutant carries a `Stryker disable next-line`
  comment with its reason
  - survivor: StringLiteral at index.ts line 67, column 67 (N): killed by a test in T048 (`emit.test.ts`, "declares a name compared
    only with names of unknown sort as an Int")
  - survivor: LogicalOperator at index.ts line 138, column 10 (S): equivalent: `isTrue` sees only `wellDefined`'s results and their
    conjuncts, which are never false and never a term with a value
  - survivor: ConditionalExpression at index.ts line 138, column 10 (S): equivalent: as 138:10 LogicalOperator
  - survivor: StringLiteral at index.ts line 152, column 35 (S): killed by a test in T048 (`emit.test.ts`, "declares a name that is
    the whole obligation as a Bool")
  - survivor: StringLiteral at index.ts line 173, column 10 (S): killed by a test in T048 (`emit.test.ts`, "gives a name compared
    with a %s term the sort Int", subtract)
  - survivor: StringLiteral at index.ts line 172, column 10 (S): killed by the same test in T048 (add)
  - survivor: StringLiteral at index.ts line 175, column 10 (S): killed by the same test in T048 (div)
  - survivor: StringLiteral at index.ts line 176, column 10 (S): killed by the same test in T048 (mod)
  - survivor: MethodExpression at index.ts line 158, column 10 (S): killed by a test in T048 (`emit.test.ts`, "passes a sort along a
    chain of equalities, one link per emission")
  - survivor: StringLiteral at index.ts line 177, column 10 (S): killed by the same test in T048 as 172:10 (quot)
  - survivor: StringLiteral at index.ts line 180, column 10 (S): killed by the same test in T048 as 172:10 (negate)
  - survivor: StringLiteral at index.ts line 178, column 10 (S): killed by the same test in T048 as 172:10 (rem)
  - survivor: ConditionalExpression at index.ts line 183, column 5 (S): killed by a test in T048 (`emit.test.ts`, "gives a name
    compared with a comparison the sort Bool")
  - survivor: BlockStatement at index.ts line 183, column 14 (S): killed by the same test in T048
  - survivor: StringLiteral at index.ts line 184, column 14 (S): killed by the same test in T048
  - survivor: StringLiteral at index.ts line 179, column 10 (S): killed by the same test in T048 as 172:10 (exactDivide)
  - survivor: ConditionalExpression at index.ts line 198, column 11 (S): killed by a test in T048 (`emit.test.ts`, "keeps the sort of
    a name's first use when a later use asks for another")
  - survivor: StringLiteral at index.ts line 227, column 44 (S): equivalent: the definedness conjunct `right ≠ 0`, emitted before the
    predicate, has already given every name of the divisor its sort, and a name keeps its first sort
  - survivor: StringLiteral at index.ts line 237, column 118 (S): killed by a test in T048 (`emit.test.ts`, "declares the operands of
    an implication and of a negation as Bools")
  - survivor: StringLiteral at index.ts line 250, column 47 (S): killed by the same test in T048
  - survivor: ArrayDeclaration at index.ts line 256, column 37 (S): killed by a test in T048 (`emit.test.ts`, "keeps inside a
    quantifier the sort a name has outside it")
  - survivor: StringLiteral at index.ts line 256, column 56 (S): killed by a test in T048 (`emit.test.ts`, "gives a name compared
    with a quantifier's dummy the sort Int")
  - survivor: StringLiteral at index.ts line 257, column 44 (S): killed by a test in T048 (`emit.test.ts`, "declares a name that is a
    quantifier's range or term as a Bool")
  - survivor: StringLiteral at index.ts line 258, column 42 (S): killed by the same test in T048
  - survivor: ArrowFunction at z3-adapter.ts line 25, column 18 (S): killed by a test in T048 (`z3-adapter.test.ts`, "stops z3's
    threads when disposed after a decision")
  - survivor: StringLiteral at z3-adapter.ts line 24, column 26 (S): equivalent: z3-solver keeps a context's name as a label, and the
    adapter never reads it (a context named "" decides as one named "main"; measured in a probe)
  - survivor: BlockStatement at z3-adapter.ts line 118, column 13 (S): killed by a test in T048 (`z3-adapter.test.ts`, "leaves no
    timer pending once a decision is answered")
  - survivor: CallExpression at z3-adapter.ts line 119, column 5 (S): killed by the same test in T048
  - survivor: BlockStatement at z3-adapter.ts line 80, column 40 (S): killed by a test in T048 (`z3-adapter.test.ts`, "stops z3's
    threads when disposed after a decision")
  - survivor: ConditionalExpression at z3-adapter.ts line 84, column 9 (S): killed by the same test in T048
  - survivor: BlockStatement at z3-adapter.ts line 84, column 32 (S): killed by the same test in T048

## Node.js config, last checkpoint after T048

The gate rerun after T048 gave every survivor of the run above a disposition, dispatched once T048 landed.

- date: 2026-12-19
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f ref=7defc445b35a4c3bb65cf4cc2eb6b5be8da050ce -f
  files="packages/smt/src/index.ts packages/smt/src/z3-adapter.ts"` (one dispatch for the four packages' shards), with the default configuration
- config: `packages/smt/stryker.config.json`, Nx configuration: none (`smt:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: https://github.com/nuenenjs/nuenen/actions/runs/50437349798
- commit: 7defc445b35a4c3bb65cf4cc2eb6b5be8da050ce
- result: success
- longest job: Mutate smt packages/smt/src/index.ts, 2.0 minutes
- shards: 2
- score: 100.00 (covered: 100.00)
- killed, survived, timed out, no coverage: 259, 0, 1, 0
- survivors: none; every mutant was killed or timed out

## After the milestone review fixes

The gate rerun after T053 refused names that break quoting, bounded the adapter's budget, kept z3's own functions out
of the model and worked out sorts before printing, dispatched once wave 18 lands.

- date: pending
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f ref=<the landed commit> -f
  files="packages/smt/src/index.ts packages/smt/src/z3-adapter.ts"` (one dispatch for the four packages' shards), with
  the default configuration
- config: `packages/smt/stryker.config.json`, Nx configuration: none (`smt:mutate`)
- versions: StrykerJS 10.1.1, `@stryker-mutator/vitest-runner` 10.1.1
- run: pending
- commit: pending
- result: pending
- longest job: pending
- shards: 2
- score: pending
- killed, survived, timed out, no coverage: pending
- survivors: pending
