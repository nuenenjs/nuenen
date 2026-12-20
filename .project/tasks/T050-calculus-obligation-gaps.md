---
id: T050
title: Close calculus's obligation gaps and evaluator defects from the milestone review
wave: 18
deps: [T049]
status: done
agent: build_T050
base: 89fd50c17a27699c1b35bea3fcc4a5847b4b2dc6
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/obligation-coverage.test.ts
  - packages/calculus/README.md
  - packages/calculus/docs
  - packages/check/src
  - packages/check/src/obligation-coverage.test.ts
  - packages/check/README.md
  - packages/check/docs
  - docs/records/mutation/calculus.md
---

# T050 — Close calculus's obligation gaps and evaluator defects from the milestone review

## Context

T025's first milestone review (2026-12-19, findings by number as T025's record numbers them) found four places where `@nuenen/calculus` leaves an obligation out, so a wrong program comes back proved: a
repetition before a statement drops that statement's subrange narrowing obligation (finding 1, `index.ts:1073-1077`,
`:1553-1555`); an inner repetition hides whether the outer one lowers its variant, because `wp` of the inner loop gives
back its invariant (finding 2, `:1183-1192`); a local block's starting value is never checked against its subrange type
(finding 3, `:1102-1123`, `:1223-1231`); and a specification statement can leave a subrange variable of its frame out of
range (finding 5, `:1575-1601`, `:1127`). The same review found `evaluate` reading inherited object properties as
variable values (finding 30, `:708-711`), throwing `RangeError` on a quantifier range of billions (finding 31,
`:850-853`), and three quality defects (finding 32). Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for every
correctness and security finding. `@nuenen/check` reads calculus's obligations by position and shape
(`packages/check/src/loops.ts`, `withVariantPinned`, `loopsIn`), so this task keeps check working with whatever the
fixes change.

## Approach

- Reproduce each finding's probe (the examples in Context and in acceptance 1 to 3) as a failing test before the fix
  (test-first: `tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`).
- Fix the root cause in `obligations` / `weakest` / `loopObligations` / `localScope` rather than patching each probe.
  Each new obligation uses an existing `ObligationName`; the `Obligation` shape stays as it is.
- Change `packages/check/src` only where check's reading of calculus's obligations must follow the fix (for example an
  obligation that carries the fresh variant constant outside a `step lowers the variant` obligation, which check would
  otherwise read as an unpinned constant); check's own review findings belong to T051 and T052.
- Finding 31: an enumerable quantifier range must not allocate one array entry per value; a range too large to
  enumerate gets an outcome the README states, not an uncaught `RangeError`.
- Finding 32: one place reads an empty repetition as `skip`; export `Correctness` and the operator unions from
  `@nuenen/calculus`; compare expressions structurally instead of through `JSON.stringify`.
- Cosmetic items of finding 47 in these files (the nested ternary at `index.ts:958`, a type declared twice) may be fixed
  here; any left stays open as cosmetic.
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or
  skipped. The check-side test of this task shows each of the four programs not proved.
- Update the calculus README and docs, and check's where they describe the obligations, in the same change. Any
  sentence about how a source states a law gets an `oracle-reviewer` gate on the edited document (the coder asks the
  `oracle-reviewer` agent with the draft path and the relevant entry's index path); run `node tools/source-overlap.ts`
  on every edited document.
- Findings 18 and 19 (the file's size and the repeated four-way switch) are deferred to the next milestone; do not
  restructure the file beyond what the fixes need.
- Append `## After the milestone review fixes` to `docs/records/mutation/calculus.md` per the mutation record contract,
  for the Node.js config, with the lines the record's last block has: `- date: pending`, the dispatch command for the
  files `packages/calculus/stryker.config.json` selects, the config and Nx configuration, the versions,
  `- run: pending`, `- commit: pending`, `- result: pending`, `- longest job: pending`, the shard count,
  `- score: pending`, `- killed, survived, timed out, no coverage: pending` and `- survivors: pending`. Once wave 18
  lands, the orchestrator dispatches `mutate.yml` for the four packages (Lars, 2026-12-19: "3: OK"), and T025 writes the
  block from the run; a survivor without a disposition there becomes a fix task (PLAN.md, CI evidence, step 3). Never
  run StrykerJS locally.
- Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md).
  Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- `@nuenen/calculus` exports `type Correctness = 'total' | 'partial'`; `ObligationName` and
  `Obligation = { readonly name: ObligationName; readonly predicate: Expression; readonly loop?: number }` keep their
  current members and shape.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts
  it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes
  the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed
  commit, and the record's lines become `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success`
  or `- result: failure`, and `- longest job: <minutes>`, with each other line the task's acceptance criteria name
  quoted from the run's log or report artifact; since the rebase adoption of 2026-12-19, T025 writes those lines into
  the record. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with
  the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the
  date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions,
  the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards,
  and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, a
  runner defect with the upstream issue number, or removed with its code by a named task). A no-coverage mutant counts
  as a survivor. In `docs/records/mutation/tooling.md` each survivor line of a block after T034's reads
  `  - survivor: <file> <mutator> at <line>:<column>: <disposition>`, or with ` (<n> mutants)` after the column for a
  group at one position, and its disposition starts with `killed by T<id>`, `equivalent`, `runner defect` or
  `removed by T<id>`. A Browser Mode config's block carries the line
  `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until
  the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its
  initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6:
  the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).

## Intent coverage

- None

## Acceptance criteria

1. (Finding 1) `packages/calculus/src/obligation-coverage.test.ts` shows that for `x: 0..10`, a repetition with
   invariant `true` followed by `x := 100`, the obligations include one that `evaluate` makes false in some state.
2. (Finding 2) The same file shows a nested repetition whose outer loop never ends getting at least one obligation that
   is false in some state.
3. (Findings 3 and 5) The same file shows a local block whose starting value lies outside its declared subrange, and a
   specification statement whose postcondition puts a subrange variable of its frame outside its range, each getting a
   `subrange narrowing` obligation that is false in some state.
4. (N2) `packages/check/src/obligation-coverage.test.ts` checks the four programs of acceptance 1 to 3 through
   `check()` and none of them comes back with every obligation proved.
5. (Finding 30) `evaluate` gives `undefined` for a variable named after an inherited object property (`toString`,
   `constructor`) that the state does not hold; (finding 31) evaluating a quantifier over a range of three billion
   values does not throw `RangeError` and gives the outcome the README states.
6. (Finding 32) `Correctness` and the operator unions are importable from `@nuenen/calculus`; an empty repetition is read
   as `skip` in one place; no expression comparison goes through `JSON.stringify`.
7. `calculus` and `check` pass `typecheck`, `lint` and `test`, every test that passed before this task still passing or
   restated in this task's diff with the reason in the Log.
8. `docs/records/mutation/calculus.md` ends with the `## After the milestone review fixes` block and its pending lines.

## Verify

```bash
npm ci && ls packages/calculus/src/obligation-coverage.test.ts packages/check/src/obligation-coverage.test.ts && rg -q '^## After the milestone review fixes$' docs/records/mutation/calculus.md && npm exec -- nx run-many -t typecheck lint test -p calculus check
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 1, 2, 3, 5, 30, 31, 32)
- 2026-12-19 — revised by planner: the pending mutation record block, on Lars's ruling of 2026-12-19 ("3: OK")
- 2026-12-20 — build_T050 (coder): measured at base 89fd50c before any edit: every named finding still open (a test
  per finding failed first, below); none was fixed by a later landing.
  - Design: `weakest` takes an optional set of taken names; given it, a repetition is read at its exit instead of by its
    invariant. A predicate naming nothing the loop changes passes through unchanged; otherwise it becomes
    `invariant and not guards => predicate` with each changed name renamed fresh (`i` to `i1`), which the obligation,
    read for every value of its names, reads for every end value (a universal quantifier opened in a positive place,
    so no `forall` with an unread range and `evaluate` can decide it). Used only where a predicate other than the
    loop's own goal crosses a loop: the compose `before` chain (finding 1) and `step lowers the variant` (finding 2).
    `wp`, `wlp` and the postcondition obligation keep the invariant reading, which the loop's goal obligation backs.
    Local blocks add a `subrange narrowing` per subrange declaration whose starting value may fall outside (finding 3);
    a whole number inside the subrange needs none (also for assignments). A specification statement adds one per
    subrange frame variable, over fresh end names with `entry(x)` read as `x` (finding 5). Changed names leave out
    names a local block declares for itself.
  - Finding 30: `evaluate` reads a name only as the state's own property (`Object.hasOwn`). Finding 31: a range of more
    than 1,000,000 values gives `undefined`, stated in the README. Finding 32: `repetition([], ...)` builds `skip()`,
    the one place; the empty checks in `obligationsWithin`, `weakest` and check's `loopsIn` are gone. `Correctness`,
    `BinaryOperator`, `DivisionOperator`, `UnaryOperator` and `Quantifier` exported; check's `results.ts` and
    `transfer.ts` use `Correctness` instead of their own copy (finding 47's type declared twice). `sameExpression`
    compares part by part, replacing `expressionKey`'s `JSON.stringify`. The nested ternary at old `:958` left open as
    cosmetic.
  - tddux cycles (calculus `obligation-coverage.test.ts`, one test per cycle):
    1. RED: narrowing after a repetition -- AssertionError, expected ['subrange narrowing'], received []. GREEN:
       unconditional -> if (exit reading in `weakest`, compose `before`). REFACTOR: none.
    2. RED: loop around another loop -- expected ['step lowers the variant'], received []. GREEN: constant -> scalar
       (step obligation passes taken names). REFACTOR: none.
    3. RED: local block starting outside its subrange -- expected ['subrange narrowing'], received []. GREEN:
       unconditional -> if (start narrowing, literal-in-range case). REFACTOR: none.
    4. RED: specification statement leaving its frame outside its subrange -- received []. GREEN: constant -> scalar
       (`frameNarrowing`). REFACTOR: Extract Function (`narrowingAt`, `inSubrange`).
    5. RED: `evaluate` of `toString` / `constructor` absent from the state -- received the inherited function. GREEN:
       unconditional -> if. REFACTOR: none.
    6. RED: quantifier over three billion values -- the worker ran out of memory (exit 134). GREEN: unconditional -> if
       (range limit). REFACTOR: none. PIN: the limit's edges, 1,000,000 values read (true), 1,000,001 undefined.
    7. RED: public types -- typecheck TS2459 for the five types. GREEN: constant -> scalar (exports).
    8. RED: empty repetition built as skip -- received { kind: 'repetition' }. GREEN: unconditional -> if.
    9. RED: residue compares a hand-ordered invariant conjunct by parts -- received the conjunct, expected true (a first
       draft through `simplify` was a false green, because `simplify` rebuilds parts first). GREEN: expression ->
       function (`sameExpression`). REFACTOR: none.
  - Check: `packages/check/src/obligation-coverage.test.ts` runs the four programs of acceptance 1 to 3 through `check()`
    over a domain; each has a `refuted` result (N2). Pins at creation: they pass with the fixes.
  - Restated tests (acceptance 7): six check `loops.test.ts` step-report tests whose inner loop changes `i`, the outer
    variant `n - i` reading it: the step obligation now names the inner loop's end value `i1`, which a domain decision
    refused ("name without a finite domain") until the tests' domain gave `i1` an entry (`exitDomain`); their
    counterexamples and after-states now also hold `i1`. One of them ("nested loop's invariant does not hold on entry")
    was refuted at `i = 0, n = 1` only by the old invariant reading, though the body lowers the variant there; it is now
    refuted at `i = 1, n = 2`, where the inner loop ends at once and the variant stays 1, and is renamed for that. In
    `entry.test.ts` the "free in a loop invariant" case used `repetition([])`, now skip, so it uses one guard `false`.
    Check's docs say a domain needs entries for such fresh names.
  - Docs: calculus README (repetition, quantifier range limit, subranges, loops, evaluator) and check
    `docs/results.md`; `node tools/source-overlap.ts`: [OK] for `packages/calculus/README.md`,
    `packages/check/docs/results.md`, `docs/records/mutation/calculus.md`. No sentence about how a source states a law
    was added, so no oracle-reviewer gate. Mutation record: `## After the milestone review fixes` appended with its
    pending lines. StrykerJS not run locally; no mutant is claimed killed here.
  - Measured: `nx run-many -t test -p calculus check interpreter smt`: 323, 168, 82, 61 passed. Prettier check clean on
    both packages and the record.
  - Verify (without `npm ci`): both test files listed, the heading found, `npm exec -- nx run-many -t typecheck lint
    test -p calculus check` exit 0 (323 and 168 tests passed). Pass.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/calculus/src/obligation-coverage.test.ts
  packages/check/src/obligation-coverage.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      43ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
  packages/calculus/stryker.config.json
  
  added 580 packages, and audited 585 packages in 7s
  
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-20 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T008 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      41ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T010 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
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
  ```
- 2026-12-20 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T013 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T016 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      29ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T018 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T019 (supersedes T031) (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T020 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      42ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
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
- 2026-12-20 — orchestrator regression Verify of T036 (supersedes T031) (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-20 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      28ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-20 — orchestrator regression Verify of T038, T039 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 7 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      11.1s
    Cache:             7/9 hit (78%)
    Critical path:     11.0s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
- 2026-12-20 — orchestrator regression Verify of T042 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T044, T045 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T046 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  
  [7m[1m[32m NX [39m[22m[27m  [32m1 task: 1 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      1.0s
    Cache:             0/1 hit (0%)
    Critical path:     1.0s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run npx
  npm notice run nx run check:test -- loops.test --testTimeout=1000
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t050-verify): pass, exit 0; output tail:
  ```
    Run duration:      1.0s
    Cache:             1/3 hit (33%)
    Critical path:     971ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T002 retired: superseded by T037
- 2026-12-20 — orchestrator regression Verify of T031 retired: superseded by T036
