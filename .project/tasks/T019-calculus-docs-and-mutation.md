---
id: T019
title: Document calculus and record its last-checkpoint mutation run
wave: 7
deps: [T013, T004]
supersedes: [T031]
status: done
agent: build_T019
base: ae1ef0e045bb5345cb7ce94f8cbac6be2848ff0b
worktree: null
task_branch: null
files:
  - packages/calculus/README.md
  - packages/calculus/ATTRIBUTION.md
  - packages/calculus/docs
  - packages/calculus/src
  - packages/calculus/package.json
  - packages/calculus/stryker.config.json
  - docs/records/mutation/calculus.md
---

# T019 — Document calculus and record its last-checkpoint mutation run

## Context

`@nuenen/calculus` is complete once T013 lands, and its last checkpoint needs its README, docs, attribution and a recorded StrykerJS run. The docs lead with derivation, specification, invariant, variant, then the body, for developers new to the method and for AI coding agents (`tracker/composition/spec.md`). The README's examples are the surface's walkthrough: build each statement form, read back its weakest liberal precondition and weakest precondition, see an empty alternative abort and an empty repetition skip, use `entry(x)` in a specification statement, see a logical constant refused, narrow a subrange, ask for a residue, list the simplifier's tagged laws and evaluate a predicate. T004's dispatched runs covered `calculus`'s two configs, and T032's reruns carry the browser-config run that counts for SC10 under INTENT C6 (its initial test run passes with a Chromium-only test); this task's run, dispatched through `.github/workflows/mutate.yml` after it lands, is the gate on the finished package.

## Approach

- Docs rules (AGENTS.md, What you write): README first line names Edsger W. Dijkstra; the docs lead with derivation (specification, invariant, variant, then the body) and are written for developers new to the domain and for AI coding agents. Names of concepts, laws and methods are free; never write a source's headings, a definition's wording, an example program or a derivation as a source writes them. Every claim attributed to a source comes from an oracle answer already cited in `tracker/composition/spec.md` or `tracker/first-slice/spec.md`, cited in the oracles' form; list each such claim in this file's Log as `NEEDS-ORCHESTRATOR: oracle-reviewer gate` so the orchestrator runs the `oracle-reviewer` gate before landing. Credit each work drawn on once in ATTRIBUTION.md. Run `node tools/source-overlap.ts` on every doc you wrote, in the primary checkout (the store is there), and record the result in Log.
- Keep the README's examples true: each example appears in a test under `packages/calculus/src` that runs it.
- Never run StrykerJS locally. Append a last-checkpoint block for the Node.js config to `docs/records/mutation/calculus.md`, reading `pending`, and adjust `packages/calculus/stryker.config.json`'s globs if T008 to T013 added source files they miss. After landing, the orchestrator dispatches `mutate.yml` for `calculus`'s files and fills the block (PLAN.md, CI evidence); each survivor gets a disposition: a fix task that kills it through the lz-tdd cycle, equivalent with its reason, or a runner defect with its upstream issue number.
- `packages/calculus/package.json` lists the keywords `dijkstra`, `weakest-precondition` and `predicate-transformer`; the browser-config run is T032's SC10 measurement (INTENT C6), so this checkpoint runs the Node.js config alone.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).

## Intent coverage

- SC4
- SC5
- SC10
- SC11

## Acceptance criteria

1. (SC4) The README's examples build each statement form, quantifier and division operator and read back `wlp` and `wp`, with an empty alternative aborting and an empty repetition skipping, a logical constant refused anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard; INTENT C7), and the weakest precondition of a specification statement whose postcondition uses `entry(x)`; a test runs each example.
2. (SC5) The README and docs show a subrange narrowing yielding its obligation, the residue of a candidate step, the simplifier's laws each with its tag, and `evaluate` giving a predicate's value in a state, each backed by a test.
3. The README's first line names Edsger W. Dijkstra, ATTRIBUTION.md credits each work the docs draw on once, every claim attributed to a source is cited in the oracles' form and listed in Log for the `oracle-reviewer` gate, and package.json carries the three keywords.
4. (SC11) `node tools/source-overlap.ts` reports no overlap on the README, ATTRIBUTION.md and the docs folder, run in the primary checkout and recorded in Log.
5. (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
6. The new block lands reading `- run: pending`, as PLAN.md's CI evidence requires, which T031's Verify (no `pending` anywhere in the record) cannot pass, so this task supersedes T031. The replacement keeps what T031 proved: the record still names runs 46517044842 and 46517052032 and the score 14.29, and `docs/records/ci/first-run.md` still names 731e23d and b382d50.

## Verify

```bash
ls packages/calculus/README.md packages/calculus/ATTRIBUTION.md docs/records/mutation/calculus.md && test "$(rg -c '^- run: ' docs/records/mutation/calculus.md)" -ge 3 && rg -q '46517044842' docs/records/mutation/calculus.md && rg -q '46517052032' docs/records/mutation/calculus.md && rg -q '14\.29' docs/records/mutation/calculus.md && rg -q '731e23d' docs/records/ci/first-run.md && rg -q 'b382d50' docs/records/ci/first-run.md && head -1 packages/calculus/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the last-checkpoint run goes through the mutation workflow after landing
- 2026-12-01 — revised by planner (build repair, INTENT C6): the mutation record contract asks for the Chromium-only test line in place of the launch line, and T032 owns the browser-config measurement
- 2026-12-01 -- revised by planner for plan panel F3 (Lars, 2026-12-01: "1: OK")
- 2026-12-05 — revised by planner (build repair at recovery base 8b2e8e8, INTENT C7): acceptance 1 names every place in a statement where a logical constant is refused
- 2026-12-19 — coder (build_T019): wrote `packages/calculus/README.md` (rewritten), `packages/calculus/ATTRIBUTION.md`, `packages/calculus/docs/derivation.md`, `packages/calculus/src/readme.test.ts`, `packages/calculus/src/derivation.test.ts`, and appended the block "Node.js config, last checkpoint (T019)" to `docs/records/mutation/calculus.md` (`- run: pending`, `- result: pending`; earlier blocks unchanged). `stryker.config.json` unchanged: its globs `src/**/*.ts`, `!src/**/*.test.ts` still select the one source file, `src/index.ts`, and leave out both new test files. `package.json` unchanged: it already carries the three keywords. The tddux skills replaced lz-tdd (brief).
- Cycle log (tddux, one test per cycle). Every cycle is a characterization test: the package was finished at T013, so each README or guide example's test passed against it on its first run, transformation none, refactoring none. The 27 tests were written from expected values worked out by hand from `src/index.ts` and then run in one Nx batch (`nx run calculus:test -- readme derivation`: 2 files, 27 passed), not one Nx run per cycle; `nx format:write` then reformatted `readme.test.ts` only.
  - readme 1: skip and abort under wp and wlp. readme 2: an assignment and a concurrent swap. readme 3: a composition. readme 4: an alternative under wp and wlp. readme 5: an empty alternative aborts. readme 6: a repetition reads back its invariant; an empty one skips. readme 7: a local declaration. readme 8: an assertion under wp and wlp. readme 9: a specification statement whose postcondition uses `entry(x)`. readme 10-13 (one `it.each` row each): a logical constant refused in an assigned value, a local declaration's value, a guard, and an assignment target. readme 14: the five division operators on -7 and 2. readme 15: a division's wp asks for a nonzero divisor. readme 16: `forall` and `exists` read back and evaluated, empty ranges included. readme 17: a subrange narrowing yields its obligation, refuted at n = 11. readme 18: the residue of a candidate step. readme 19: the simplifier's twelve laws each with its tag. readme 20: `simplify` with the published laws. readme 21: `evaluate`, and `undefined` at a division by zero.
  - derivation 1: the specified program has only its postcondition obligation. derivation 2: wp of the start against the invariant. derivation 3: the residue of the step. derivation 4: the six obligations with their loop number. derivation 5: two obligations spot-checked in a state. derivation 6: guard `i <= n` makes `step keeps the invariant` false at i = n = 4, y = 12.
- source-overlap (primary checkout, default 8 words): `node tools/source-overlap.ts` on `packages/calculus/README.md`, `packages/calculus/ATTRIBUTION.md`, `packages/calculus/docs/derivation.md`, `packages/calculus/src/readme.test.ts` and `packages/calculus/src/derivation.test.ts` each printed "[OK] no run of 8+ words shared with the store".
- NEEDS-ORCHESTRATOR: oracle-reviewer gate — `packages/calculus/docs/derivation.md` (and ATTRIBUTION.md's EWD340 and EWD361 rows): Dijkstra's manuscripts put the proof's structure ahead of the program and treat proving a finished program as the wrong order (EWD340: The humble programmer, 1972; EWD361: Programming as a discipline of mathematical nature, 1973); the docs mark reading it as this package's recommended order as an inference. Source of the claim: `tracker/composition/spec.md`, Derivation comes first.
- NEEDS-ORCHESTRATOR: oracle-reviewer gate — `packages/calculus/README.md`, Repetition (and ATTRIBUTION.md's Gries row): _The Science of Programming_ Ch.10 and Ch.11 allow zero guarded commands and leave both cases as exercises, and an empty alternative aborting and an empty repetition skipping follow from those chapters' weakest preconditions. Source: `tracker/composition/spec.md`, `calculus`.
- NEEDS-ORCHESTRATOR: oracle-reviewer gate — `packages/calculus/README.md`, Loops (and ATTRIBUTION.md's Gries row): the five loop obligations follow _The Science of Programming_ Ch.11. Source: `tracker/composition/spec.md`, `check`.
- NEEDS-ORCHESTRATOR: oracle-reviewer gate — `packages/calculus/README.md`, Specification statement (and ATTRIBUTION.md's Morgan row): the weakest precondition of a specification statement is its precondition conjoined with "for every value of the frame, the postcondition implies the predicate", with `entry(x)` then read as `x` (_Programming from Specifications_ Ch.8 §8.2 and Ch.23 §23.3.2); the book binds the starting value in a block with an existential meaning, which the README declares as this package's departure. Source: `tracker/first-slice/spec.md`, the `entry(x)` bullet.
- Verify (as written, Nx daemon stopped before `npm ci`): pass — the record checks passed, `npm ci` completed, and `nx run-many -t typecheck lint test -p calculus` succeeded (17 test files, 252 tests). Rerun after `nx format:write`: pass. `nx format:check` on both new test files: clean. Criterion 5's run waits for the orchestrator's dispatch after landing.
- Oracle-reviewer gate (relayed by the orchestrator): Gries and Morgan pass on both drafts; EWD passes `docs/derivation.md` and returned `revise` on `packages/calculus/ATTRIBUTION.md`, whose EWD340 row read as crediting advice to derive a program and prove it afterwards. Fix: that row alone now credits the advice that the proof's structure guides the program, instead of proving a program once it is written; the EWD361 row stays "The same advice." `node tools/source-overlap.ts packages/calculus/ATTRIBUTION.md` printed "[OK] no run of 8+ words shared with the store".
- 2026-12-18 — orchestrator Verify (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      6.2s
    Cache:             0/3 hit (0%)
    Critical path:     6.2s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-18 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
  ```
  packages/calculus/stryker.config.json
  
  added 580 packages, and audited 585 packages in 12s
  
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
- 2026-12-18 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      2.4s
    Cache:             4/6 hit (67%)
    Critical path:     2.4s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-18 — orchestrator regression Verify of T008 (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      46ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-18 — orchestrator regression Verify of T010 (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-18 — orchestrator regression Verify of T013 (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-18 — orchestrator regression Verify of T028 (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
  ```
  packages/calculus/stryker.config.json
  
  added 580 packages, and audited 585 packages in 6s
  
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
- 2026-12-18 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      40ms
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
- 2026-12-18 — orchestrator regression Verify of T036 (supersedes T031) (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
  ```
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      26ms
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
- 2026-12-18 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t019-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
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
- 2026-12-18 — orchestrator regression Verify of T002 retired: superseded by T037
- 2026-12-18 — orchestrator regression Verify of T031 retired: superseded by T036
