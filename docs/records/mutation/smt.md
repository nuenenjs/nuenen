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
  - survivor: index.ts:67:67 StringLiteral (N): killed by a test in T048 (`emit.test.ts`, "declares a name compared
    only with names of unknown sort as an Int")
  - survivor: index.ts:138:10 LogicalOperator (S): equivalent: `isTrue` sees only `wellDefined`'s results and their
    conjuncts, which are never false and never a term with a value
  - survivor: index.ts:138:10 ConditionalExpression (S): equivalent: as 138:10 LogicalOperator
  - survivor: index.ts:152:35 StringLiteral (S): killed by a test in T048 (`emit.test.ts`, "declares a name that is
    the whole obligation as a Bool")
  - survivor: index.ts:173:10 StringLiteral (S): killed by a test in T048 (`emit.test.ts`, "gives a name compared
    with a %s term the sort Int", subtract)
  - survivor: index.ts:172:10 StringLiteral (S): killed by the same test in T048 (add)
  - survivor: index.ts:175:10 StringLiteral (S): killed by the same test in T048 (div)
  - survivor: index.ts:176:10 StringLiteral (S): killed by the same test in T048 (mod)
  - survivor: index.ts:158:10 MethodExpression (S): killed by a test in T048 (`emit.test.ts`, "passes a sort along a
    chain of equalities, one link per emission")
  - survivor: index.ts:177:10 StringLiteral (S): killed by the same test in T048 as 172:10 (quot)
  - survivor: index.ts:180:10 StringLiteral (S): killed by the same test in T048 as 172:10 (negate)
  - survivor: index.ts:178:10 StringLiteral (S): killed by the same test in T048 as 172:10 (rem)
  - survivor: index.ts:183:5 ConditionalExpression (S): killed by a test in T048 (`emit.test.ts`, "gives a name
    compared with a comparison the sort Bool")
  - survivor: index.ts:183:14 BlockStatement (S): killed by the same test in T048
  - survivor: index.ts:184:14 StringLiteral (S): killed by the same test in T048
  - survivor: index.ts:179:10 StringLiteral (S): killed by the same test in T048 as 172:10 (exactDivide)
  - survivor: index.ts:198:11 ConditionalExpression (S): killed by a test in T048 (`emit.test.ts`, "keeps the sort of
    a name's first use when a later use asks for another")
  - survivor: index.ts:227:44 StringLiteral (S): equivalent: the definedness conjunct `right ≠ 0`, emitted before the
    predicate, has already given every name of the divisor its sort, and a name keeps its first sort
  - survivor: index.ts:237:118 StringLiteral (S): killed by a test in T048 (`emit.test.ts`, "declares the operands of
    an implication and of a negation as Bools")
  - survivor: index.ts:250:47 StringLiteral (S): killed by the same test in T048
  - survivor: index.ts:256:37 ArrayDeclaration (S): killed by a test in T048 (`emit.test.ts`, "keeps inside a
    quantifier the sort a name has outside it")
  - survivor: index.ts:256:56 StringLiteral (S): killed by a test in T048 (`emit.test.ts`, "gives a name compared
    with a quantifier's dummy the sort Int")
  - survivor: index.ts:257:44 StringLiteral (S): killed by a test in T048 (`emit.test.ts`, "declares a name that is a
    quantifier's range or term as a Bool")
  - survivor: index.ts:258:42 StringLiteral (S): killed by the same test in T048
  - survivor: z3-adapter.ts:25:18 ArrowFunction (S): killed by a test in T048 (`z3-adapter.test.ts`, "stops z3's
    threads when disposed after a decision")
  - survivor: z3-adapter.ts:24:26 StringLiteral (S): equivalent: z3-solver keeps a context's name as a label, and the
    adapter never reads it (a context named "" decides as one named "main"; measured in a probe)
  - survivor: z3-adapter.ts:118:13 BlockStatement (S): killed by a test in T048 (`z3-adapter.test.ts`, "leaves no
    timer pending once a decision is answered")
  - survivor: z3-adapter.ts:119:5 CallExpression (S): killed by the same test in T048
  - survivor: z3-adapter.ts:80:40 BlockStatement (S): killed by a test in T048 (`z3-adapter.test.ts`, "stops z3's
    threads when disposed after a decision")
  - survivor: z3-adapter.ts:84:9 ConditionalExpression (S): killed by the same test in T048
  - survivor: z3-adapter.ts:84:32 BlockStatement (S): killed by the same test in T048
