# Review — wave 7, cycle 1

Wave verdict: blocked
Cycle: 1
Depth: full
Tasks reviewed: 7

Inspection mode: immutable patch. The review sidecar is at review base a598255 and holds no reconstructed product, so
each landing was judged from the immutable objects with `git show`. Identity: `.project/build/rebase-adoption.json`
binds each rebased landing to its original (`context_changed: false` for all seven): T006 5991050 to 11cfc1c, T019
edb757b to 45742f9, T020 83abdd7 to 2b3e82a, T021 fc9f907 to 93f235f, T022 dc132ca to 229df0c, T046 1f2ae57 to c477c00
and T047 4b9b24e to f626c0f. Each original landing's parent equals its task file's recorded `base` (2054897, ae1ef0e,
cb3ca7e, c12a229, 44a3ee7, b4c8f00, c33690e), and for each pair `git patch-id --stable` of the patch outside `.project/`
is identical (T006 c29b9eb2ee24, T019 07ef665e0fa3, T020 8c4e04c88f7e, T021 94928ce0ea44, T022 b81a0028947c, T046
d0b9425d9cd8, T047 6a5024f0ae30). The repair named below binds the same way: T048 7defc44 to fccd6d0 (parent 8006d9e,
its base; patch id aa5ecbcd0f9d both). T049 8f8700e landed after the rewrite and is its own landing. Verify evidence:
the orchestrator's isolated Verify in each task's Log (exit 0) and `.project/build/verify-ledger.jsonl` lines 31 (T046,
c477c00), 32 (T047, f626c0f), 33 (T019, 45742f9), 34 (T020, 2b3e82a), 35 (T021, 93f235f), 36 (T022, 229df0c) and 37
(T006, 11cfc1c), each exit 0; lines 38 (T048) and 39 (T049) exit 0. No Verify was re-run. CI records were read at the
review base and their run lines re-checked with `gh run view`: mutation runs 50409765527 (success), 50411767056
(failure, only the `packages/check/src/worker.ts` shard), 50415591556 (success), 50417117078 (success), 50437349798
(success, all 22 jobs, checkout ref 7defc44) and 47442857239 (success); check run 50550002029 at 82652c8 is success in
every job, ran `typecheck`, `lint`, `test` and `test-browser` for all four packages, and `git diff 82652c8 a598255 --
packages` is empty. No package file changed between 7defc44 and the review base except
`packages/smt/vitest.config.ts` (T023, three added lines), so run 50437349798 mutated the sources as they stand. No
repair-evidence receipt was supplied, so the landed repair T048 is named as the fix and measured at the review base,
not used as evidence for the original criteria.

## T006 — Add the package glossaries, the glossary map and the first ADR: pass

- ✅ T006/AC1 — 5991050 adds `packages/calculus/GLOSSARY.md`, `packages/check/GLOSSARY.md`, `packages/smt/GLOSSARY.md`
  and `packages/interpreter/GLOSSARY.md` in the reference's `**Term**:` / `_Avoid_:` form, defining project words
  (program value, builder, residue, decider, refusal reason, emitter, adapter, strategy, outcome and the rest) and no
  source-named concept; the Log says all four packages introduce project words, so none is left without one, and
  records the avoided-word search with its reasoning for dropping `verdict`.
- ✅ T006/AC2 — `GLOSSARY-MAP.md` (new in the same commit as the four glossaries) lists the root `GLOSSARY.md` and each
  package glossary with its path, and five relationships with the shared types; AGENTS.md's Domain docs line now reads
  "Multi-context: `GLOSSARY-MAP.md` at the root lists ..." and `references/domain.md` names `GLOSSARY-MAP.md`.
- ✅ T006/AC3 — `docs/adr/0001-check-results-are-seven-kinds-and-only-three-are-proofs.md` records the seven-result model
  with premises on every proved kind, citing `tracker/first-slice/spec.md` and `tracker/composition/spec.md` for each
  reason and `tracker/composition/issues/15-compare-with-the-command-code-branch.md` for its one considered option; no
  task id. AGENTS.md's line now reads "`docs/adr/` holds the ADRs, starting with ADR 0001" (docs-audit row 2).
- ✅ T006/AC4 — Log: `node tools/source-overlap.ts` in the primary checkout printed `[OK] no run of 8+ words shared with
  the store` on the four glossaries, `GLOSSARY-MAP.md`, the ADR, AGENTS.md and `references/domain.md`, and
  `tooling:overlap` exit 0; `project.json`'s `overlap` command now lists `GLOSSARY-MAP.md` and `docs`.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: 5991050 changes the four package glossaries, `GLOSSARY-MAP.md`, `docs/adr/`, AGENTS.md, `references/domain.md`,
  `project.json` and the task file, where only `status`, `agent`, `base` and appended Log entries change.

## T019 — Document calculus and record its last-checkpoint mutation run: pass

- ✅ T019/AC1 — `packages/calculus/src/readme.test.ts` at edb757b runs the README's examples: skip and abort, assignment
  and concurrent swap, composition, alternative under `wp` and `wlp`, an empty alternative aborting, a repetition and an
  empty one skipping, local declaration, assertion, a specification statement whose postcondition uses `entry(x)`, a
  logical constant refused (an `it.each` over an assigned value, a local declaration's value, a guard and an
  assignment target, INTENT C7), the five division operators, a division's nonzero-divisor condition and both
  quantifiers. Orchestrator Verify: `typecheck lint test -p calculus` 3 tasks succeeded (Log, ledger line 33); both
  projects pass in check run 50550002029.
- ✅ T019/AC2 — README sections Subranges, Residue, Simplifier and Evaluator, plus `packages/calculus/docs/derivation.md`
  (residue of the step, obligations spot-checked in a state); tests "shows a subrange narrowing yielding its
  obligation", "shows the residue of a candidate step", "lists the simplifier’s laws each with its tag" and "evaluates
  a predicate in a state, and gives undefined where it is undefined" (`readme.test.ts`), and six tests in
  `derivation.test.ts`.
- ✅ T019/AC3 — README line 1 names Edsger W. Dijkstra; ATTRIBUTION.md credits EWD340, EWD361, Gries and Morgan once
  each; the four source claims are listed in Log as `NEEDS-ORCHESTRATOR: oracle-reviewer gate` lines with their oracle
  citations, and the relayed gate's one `revise` (the EWD340 row) was fixed; `package.json` keywords are `dijkstra`,
  `weakest-precondition`, `predicate-transformer`.
- ✅ T019/AC4 — Log: `node tools/source-overlap.ts` in the primary checkout printed `[OK]` on the README, ATTRIBUTION.md,
  `docs/derivation.md` and both test files, and again on ATTRIBUTION.md after the gate fix.
- ✅ T019/AC5 — `docs/records/mutation/calculus.md` at the review base: block "Node.js config, last checkpoint (T019)"
  (run 50409765527, success, `1006, 110, 1, 19`) lists 129 `- survivor:` lines, each with a disposition (killed by a
  named test in fix task T048, or equivalent with its reason); block "Node.js config, last checkpoint after T048" (run
  50437349798 at 7defc44, success, score 99.29, `1122, 7, 1, 1`) lists 8 survivors, each equivalent and already listed
  above. No survivor line lacks a disposition (`rg` count of lines without `equivalent`, `killed by` or `runner
  defect`: 0). Filling dispositions through a fix task is the route PLAN.md, CI evidence, item 3 sets; the T019 landing
  itself added the block reading `pending`, as required.
- ✅ T019/AC6 — the landing's block reads `- run: pending` and `- result: pending` (2 lines); the record still names
  46517044842, 46517052032 and 14.29 and `docs/records/ci/first-run.md` names 731e23d and b382d50, at the landing and at
  the review base.
- ✅ T019/IF1 — `packages/calculus/stryker.config.json` is unchanged by edb757b; its globs `src/**/*.ts`,
  `!src/**/*.test.ts` still select only `src/index.ts`, and both new test files are excluded; the calculus shard of run
  50437349798 succeeded.
- ✅ T019/IF2 — CI record: created with the two `pending` lines, then filled with `- run:`, `- commit:`, `- result:
  success` and `- longest job:` (2.5 minutes), matching run 50409765527 (`gh run view`: success).
- ✅ T019/IF3 — Mutation record: both Node.js blocks give date, dispatch command, config and Nx configuration, StrykerJS
  and runner versions 10.1.1, shard count, score with the four counts, and every survivor with a disposition; no
  Browser Mode block was required of this checkpoint (the task's Approach: T032 owns the browser-config run).

Warnings (non-blocking):
- The README tests restate each example in the test file rather than extracting it from the README, so a README edit
  can drift from its test without failing it.

Contract violations (blocking):
- none: edb757b changes `packages/calculus/README.md`, `ATTRIBUTION.md`, `docs/derivation.md`, two test files under
  `packages/calculus/src`, `docs/records/mutation/calculus.md` and the task file, where only `status`, `agent`, `base`
  and appended Log entries change.

## T020 — Document check and record its last-checkpoint mutation run: fail

- ✅ T020/AC1 — `packages/check/src/readme.test.ts` at 83abdd7: "proves the walking skeleton by rule, with premises 1 and
  2", "reports a step that does not lower the variant with both states and both variant values", "reports a variant
  that goes negative with its value", "proves an increment specified with entry by rule", "proves a swap specified
  with entry over a domain" and "refutes a postcondition naming an unpinned logical constant, with the constant’s
  value"; orchestrator Verify passed (ledger line 34).
- ✅ T020/AC2 — tests titled "required test 1" to "required test 12" and "required test 16" exist under
  `packages/check/src` at 83abdd7 (`git grep`: all thirteen titles), pass in `check:test` (Verify) and in node and
  chromium in check run 50550002029; `packages/check/docs/results.md` section "The required tests" lists them.
- ✅ T020/AC3 — README line 1 names Edsger W. Dijkstra; ATTRIBUTION.md credits _A Discipline of Programming_ and Gries
  once each; `docs/results.md` line 75 and README line 240 state the 2 GB reservation per Worker; both source claims
  are listed in Log as `NEEDS-ORCHESTRATOR: oracle-reviewer gate` lines, and the three relayed gate rounds' fixes are
  recorded; `package.json` carries the three keywords.
- ✅ T020/AC4 — Log: `node tools/source-overlap.ts` in the primary checkout printed `[OK]` on the README, ATTRIBUTION.md,
  `docs/results.md`, `readme.test.ts` and the record, and again on both files after each gate fix.
- ❌ (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: the block "Node.js config, last checkpoint (T020)" (`docs/records/mutation/check.md:26-43`) reads `- result: failure` for run 50411767056 (`gh run view`: failure, job "Mutate check packages/check/src/worker.ts"), caused by the landing's own `packages/check/stryker.config.json` (the T020/IF1 finding below); PLAN.md, CI evidence, item 3: "A criterion counts only from a record that reads `- result: success`." The criterion is met at the review base only through the repair: block "Node.js config, last checkpoint after T048" (`check.md:523-537`, run 50437349798 at 7defc44, success, 17 shards, score 98.39, `1099, 18, 3, 0`) lists 18 survivors, each equivalent, and the T020 block's 402 survivors each carry a disposition (0 lines without one).
  fix: already carried by the landed repairs T048 (7defc44, original fccd6d0), which repairs the config, and T049 (8f8700e), which records run 50437349798. Measured at the review base: the record holds the success block above, the `worker.ts` shard of run 50437349798 succeeded, and no `packages/check` file changed after 7defc44. Supply a `review_findings.py repair-evidence` receipt for T048 (and T049 for the record) and re-review against it; no new product fix is needed.
- ❌ Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally. — found: `packages/check/stryker.config.json` at 83abdd7 sets `"vitest": { "configFile": "vitest.node.config.ts" }` with the runner's default `related: true` while its globs select `src/worker.ts`, which no test file imports (the package starts it as a Worker by URL); so `nx run check:mutate --mutate=packages/check/src/worker.ts` runs no test, and that shard of run 50411767056 failed. The rest holds: Node.js config, default mutators, no checker, test files excluded, uncached `mutate` target added to `packages/check/project.json`, `tempDirName` `../../reports/mutation/check` (git-ignored by `.gitignore:7`).
  fix: already carried by the landed repair T048 (7defc44), which sets `"related": false` in `packages/check/stryker.config.json` (the file at the review base, unchanged since 7defc44). Measured at the review base: the setting is present and the `worker.ts` shard of run 50437349798 succeeded. Supply the T048 repair-evidence receipt; no new product fix is needed.
- ✅ T020/IF2 — CI record: the landing's block reads `- run: pending` and `- result: pending`; the orchestrator filled it with the run's address, commit, `- result: failure` and longest job, matching `gh run view 50411767056`.
- ✅ T020/IF3 — Mutation record: the T020 block gives date, dispatch, config, versions, shards (16, the failed one named), score and counts over the 15 shards that ran, and 402 survivors each with a disposition; the post-T048 block does the same for 17 shards. Whether a criterion counts from it is the T020/AC5 finding above.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: 83abdd7 changes `packages/check/README.md`, `ATTRIBUTION.md`, `docs/results.md`, `project.json`,
  `stryker.config.json`, `src/readme.test.ts`, `docs/records/mutation/check.md` and the task file, where only `status`,
  `agent`, `base` and appended Log entries change.

## T021 — Document smt and record its last-checkpoint mutation run: pass

- ✅ T021/AC1 — README line 1 names Edsger W. Dijkstra; ATTRIBUTION.md states that the docs make no claim about a
  particular work and so list none; the README states the optional peer (line 11), the 2 GB reservation (line 133) and
  `dispose` (section "Call `dispose` before the process exits", lines 136-139); Log: `node tools/source-overlap.ts` in
  the primary checkout printed `[OK]` on the README, ATTRIBUTION.md, `docs/deciding-a-derivation.md`, both test files
  and the record, and again on the guide after the gate fix.
- ✅ T021/AC2 — `docs/records/mutation/smt.md` at the review base: block "Node.js config, last checkpoint (T021)" (run
  50415591556, success, `234, 30, 1, 1`) lists 31 survivors, each dispositioned; block "Node.js config, last checkpoint
  after T048" (run 50437349798, success, score 100.00, `259, 0, 1, 0`) has no survivor. Filled through fix task T048 as
  PLAN.md, CI evidence, item 3 routes it.
- ✅ T021/AC3 — the one claim (Dijkstra's credit in ATTRIBUTION.md and README line 1) is listed in Log for the
  `oracle-reviewer` gate, which passed; `package.json` carries the three keywords.
- ✅ T021/IF1 — `packages/smt/stryker.config.json` at fc9f907: Node.js Vitest config, globs `src/**/*.ts` minus tests,
  `timeoutMS` 15000 for z3's start-up, `tempDirName` `../../reports/mutation/smt`; an uncached `mutate` target added to
  `packages/smt/project.json` with the shared command; both shards of runs 50415591556 and 50437349798 succeeded.
- ✅ T021/IF2 — CI record: created with the two `pending` lines and filled with run, commit, `- result: success` and
  longest job, matching `gh run view 50415591556`.
- ✅ T021/IF3 — Mutation record: both blocks carry every field the contract lists and every survivor's disposition.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: fc9f907 changes `packages/smt/README.md`, `ATTRIBUTION.md`, `docs/deciding-a-derivation.md`, `project.json`,
  `stryker.config.json`, `src/readme.test.ts`, `src/z3-adapter.test.ts`, `docs/records/mutation/smt.md` and the task
  file, where only `status`, `agent`, `base` and appended Log entries change.

## T022 — Document interpreter and record its last-checkpoint mutation run: pass

- ✅ T022/AC1 — `packages/interpreter/src/readme.test.ts` at dc132ca runs the README's six examples: uniform runs with
  seeds 42 and 7, a many-seeds run, an adversarial search, an exhaustive run over the two true guards, and a loop whose
  exhaustive summary reports the cycle, the abort and the longest path; each asserts `bounded: true` (6 hits); Verify
  passed (ledger line 36).
- ✅ T022/AC2 — README line 1 names Edsger W. Dijkstra; ATTRIBUTION.md credits guarded commands to Dijkstra and states
  that no work is listed because no claim about one is made; the claim is listed in Log for the `oracle-reviewer` gate,
  which passed; `package.json` carries the three keywords.
- ✅ T022/AC3 — Log: `node tools/source-overlap.ts` in the primary checkout printed `[OK]` on the README, ATTRIBUTION.md,
  `docs/exploring-a-derivation.md`, both test files and the record.
- ✅ T022/AC4 — `docs/records/mutation/interpreter.md` at the review base: block "Node.js config, last checkpoint
  (T022)" (run 50417117078, success, `452, 46, 17, 12`) lists 58 survivors, each dispositioned; block "Node.js config,
  last checkpoint after T048" (run 50437349798, success, score 98.65, `496, 6, 17, 1`) lists 7, each equivalent. Filled
  through fix task T048 as PLAN.md, CI evidence, item 3 routes it.
- ✅ T022/IF1 — dc132ca changes no source under `packages/interpreter/src` (only two test files), so `run` and its
  types stand as T015 and T017 set them; the README's report shapes (`{ bounded: true, strategy: 'uniform', seeds:
  [42], ... }`) match the contract.
- ✅ T022/IF2 — `packages/interpreter/stryker.config.json`: Node.js Vitest config, globs minus tests, `tempDirName`
  `../../reports/mutation/interpreter`; uncached `mutate` target added; the one shard succeeded in runs 50417117078 and
  50437349798.
- ✅ T022/IF3 — CI record: created with the two `pending` lines and filled, matching `gh run view 50417117078`.
- ✅ T022/IF4 — Mutation record: both blocks carry every field the contract lists and every survivor's disposition.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: dc132ca changes `packages/interpreter/README.md`, `ATTRIBUTION.md`, `docs/exploring-a-derivation.md`,
  `project.json`, `stryker.config.json`, two test files under `src`, `docs/records/mutation/interpreter.md` and the task
  file, where only `status`, `agent`, `base` and appended Log entries change.

## T046 — Make check's nested-loop test cheap and give check's cached targets their z3-solver input: pass

- ✅ T046/AC1 — `packages/check/src/loops.test.ts` at 1f2ae57: the body still nests two count-downs (`j` from 900, `k`
  from 3 at each outer step), both ending within `stepBound`, and the test still expects the refuted `'step lowers the
  variant'` result with `counterexample`, `after`, `variantBefore` and `variantAfter`; the title now says what it runs.
- ✅ T046/AC2 — Log: before 2209 ms, after 14 ms (`--reporter=verbose`); `check:test -- loops.test --testTimeout=1000`
  passed 34 of 34; no per-test timeout added.
- ✅ T046/AC3 — `packages/check/project.json` at 1f2ae57 adds `z3-solver` to the `externalDependencies` of `typecheck`,
  `test` and `test-browser`, and changes nothing else.
- ✅ T046/AC4 — orchestrator Verify exit 0 (ledger line 31), including `nx run-many -t typecheck lint test -p check`;
  `run.ts` unchanged, so T045's tests run as they were.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: 1f2ae57 changes `packages/check/project.json`, `packages/check/src/loops.test.ts` and the task file, where only
  `status`, `agent`, `base` and appended Log entries change.

## T047 — Clear the fixable npm audit findings and migrate Nx to latest: pass

- ✅ T047/AC1 — `package.json` at 4b9b24e pins `nx`, `@nx/eslint` and `@nx/eslint-plugin` at exactly 24.1.1 and
  `eslint` at exactly 10.17.0; the Verify's lockfile check (resolved versions at or above those pins) passed (ledger
  line 32).
- ✅ T047/AC2 — the Verify's lockfile walk over every dependent of `cross-spawn`, `qs`, `semver` and `minimatch`, with
  the stated exceptions only, passed; Log: `cross-spawn` 7.1.2, `semver` 7.8.6, `qs` 6.17.2.
- ✅ T047/AC3 — `migrations.json` is absent at 4b9b24e (`git ls-tree`: none); Log lists
  `nx:24-1-0-replace-powerpack-conformance`, `@nx/eslint:update-24-1-0-add-directive-checks-rule` and
  `@nx/eslint:update-24-1-0-migrate-to-eslint-v10`, each "no change", and the package update `24.1.0-eslint-js`
  (`@eslint/js` removed, with the reason).
- ✅ T047/AC4 — Log: 15 findings (14 moderate, 1 critical) before, 10 (6 low, 4 moderate) after, each remaining
  `minimatch` finding with its reason; no `overrides` key in `package.json` at 4b9b24e, no `--force`, no audit level
  changed. The checkpoint commit b583ee2 the agentic run created was reset by the orchestrator before landing and is
  not in the history.
- ✅ T047/AC5 — orchestrator Verify ran `npm exec -- nx run calculus:lint` with the new packages: 1 task succeeded.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: 4b9b24e changes `package.json`, `package-lock.json` and the task file, where only `status`, `agent`, `base` and
  appended Log entries change.

## Intent coverage

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: pass
- ✅ This wave's share is T019/AC1 (PLAN.md Intent coverage), which passes above: the README examples and their tests in
  `packages/calculus/src/readme.test.ts` cover every statement form, both quantifiers, the five division operators,
  E6 (criterion SC4: empty alternative aborts, empty repetition skips), the constant refused in all four places and the
  `entry(x)` read-back. Held-out: E4 (`packages/calculus/src/division.test.ts`), E5 (`quantifiers.test.ts`), E18, E19
  and E20 (`entry.test.ts`) pass in the calculus job (`calculus:test` and `calculus:test-browser`) of check run
  50550002029, whose package sources equal the review base. N9 is dismissed.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ This wave's share is T019/AC2, which passes above. Held-out: E7 (`packages/calculus/src/subrange.test.ts`) and E8
  (`simplify.test.ts`) pass in the calculus job of check run 50550002029. N10 is dismissed.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ This wave's share is T020/AC1, which passes above. Held-out: E9 and E21 (`packages/check/src/loops.test.ts`) and
  E10 (`workers.test.ts`) pass in the check job (`check:test` and `check:test-browser`) of check run 50550002029. N2
  (judgment): T020 changes no decider code (its only `src` file is `readme.test.ts`); at the review base a proved kind
  is built only in `packages/check/src/decide.ts` (by rule at line 98, from a solver `unsat` at 132, over a domain at
  172 when every state holds), each with `provedPremises`; sampling maps to `checked by sampling`, `unknown` to
  `unknown`, a missing solver to `refused`.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ This wave's share is T020/AC2, which passes above: all thirteen titles exist under `packages/check/src` and pass in
  node and chromium in check run 50550002029. E11 and N11 are dismissed.

### SC8 — At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.: pass
- ✅ This wave's share is T022/AC1, which passes above. Held-out: E12 (`packages/interpreter/src/strategies.test.ts`),
  E22 and E23 (`constants.test.ts`) pass in the interpreter job of check run 50550002029. N4 (criterion SC8): every
  README report reads `bounded: true`, asserted in `readme.test.ts`.

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: fail
- ❌ Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium. — found: this wave's share is T019/AC5, T020/AC5, T021/AC2 and T022/AC4. `check`'s share fails with T020/AC5: its last-checkpoint record from the T020 landing reads `- result: failure` because of the landing's `stryker.config.json` (`docs/records/mutation/check.md:38`), and the record reads `- result: success` only for run 50437349798, which mutated T048's repaired config. The `calculus`, `smt` and `interpreter` shares hold (records above; run 50437349798 success for each, sources unchanged since 7defc44). The browser-config clause holds through run 47442857239 (calculus record, "Browser Mode config, rerun after T036"; `gh run view`: success). `tooling`'s run belongs to T024 in wave 8. E14 and N13 are dismissed.
  fix: already carried by the landed repairs T048 (7defc44) and T049 (8f8700e), measured holding at the review base as in the T020 findings. Supply a T048 repair-evidence receipt; no new product fix is needed.

### SC11 — The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.: pass
- ✅ This wave's share is T019/AC4, T020/AC4, T021/AC1, T022/AC3 and T006/AC4: every new package doc, glossary, the
  map and the ADR got `[OK] no run of 8+ words shared with the store` in the primary checkout (each task's Log), and
  the `overlap` command now scans `GLOSSARY-MAP.md` and `docs`. The Errata clause belongs to T003 (wave 1). N5
  (criterion SC11) holds through the same overlap results and the relayed `oracle-reviewer` gates. E15 is dismissed.

## Summary for orchestrator

- blocked findings: one defect, already repaired in the product. `packages/check/stryker.config.json` at the T020
  landing (83abdd7) leaves the Vitest runner's `related` default on, so the `worker.ts` shard runs no test and run
  50411767056 fails; this fails T020's Mutation setup interface line, T020/AC5 and SC10's `check` share. Repaired by
  T048 (7defc44, original fccd6d0), with the success run 50437349798 recorded by T049 (8f8700e); both measured holding at
  review base a598255. Supply a `review_findings.py repair-evidence` receipt for T048 (and T049 for the record) and
  re-review against it rather than planning a new fix task; no pending task T050 to T060 or T025 is needed for it.
- repeat offenders: the same `check` mutation-setup defect failed wave 7 cycles 1 and 2 historically; it is repaired in
  the product.
- warnings worth a human eye: the four packages' README tests restate each example rather than extracting it from the
  README.
