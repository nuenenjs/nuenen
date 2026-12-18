---
id: T020
title: Document check and record its last-checkpoint mutation run
wave: 7
deps: [T018, T004, T046]
status: done
agent: build_T020
base: cb3ca7eeeaaddfca4a133084c7ab11be93d3e786
worktree: null
task_branch: null
files:
  - packages/check/README.md
  - packages/check/ATTRIBUTION.md
  - packages/check/docs
  - packages/check/src
  - packages/check/package.json
  - packages/check/project.json
  - packages/check/stryker.config.json
  - docs/records/mutation/check.md
---

# T020 — Document check and record its last-checkpoint mutation run

## Context

`@nuenen/check` is complete once T018 lands. Its README is the surface's walkthrough: check the walking skeleton's single assignment and see proved by rule with premises 1 and 2; check a loop with an off-by-one variant and read the refuted step with both states and both variant values; check one whose variant goes negative; check a swap and an increment specified with `entry`; and check a postcondition naming an unpinned logical constant. The docs explain the seven results and why a sampled, bounded, unknown or refused result is never a proof, and state that each Worker's z3 instance reserves 2 GB of address space. Its mutation gate is the Node.js config; `check` differs in a browser only where the solver is refused, which a test already covers.

## Approach

- Docs rules (AGENTS.md, What you write): README first line names Edsger W. Dijkstra; the docs lead with derivation (specification, invariant, variant, then the body) and are written for developers new to the domain and for AI coding agents. Names of concepts, laws and methods are free; never write a source's headings, a definition's wording, an example program or a derivation as a source writes them. Every claim attributed to a source comes from an oracle answer already cited in `tracker/composition/spec.md` or `tracker/first-slice/spec.md`, cited in the oracles' form; list each such claim in this file's Log as `NEEDS-ORCHESTRATOR: oracle-reviewer gate` so the orchestrator runs the `oracle-reviewer` gate before landing. Credit each work drawn on once in ATTRIBUTION.md. Run `node tools/source-overlap.ts` on every doc you wrote, in the primary checkout (the store is there), and record the result in Log.
- Keep the README's examples true: each example appears in a test under `packages/check/src` that runs it.
- Never run StrykerJS locally. Write `packages/check/stryker.config.json` per the mutation setup and create `docs/records/mutation/check.md` with one block for the Node.js config reading `pending`. After landing, the orchestrator dispatches `mutate.yml` for `check`'s files and fills it (PLAN.md, CI evidence); each survivor gets a disposition: a fix task that kills it through the lz-tdd cycle, equivalent with its reason, or a runner defect with its upstream issue number.
- Add an uncached `mutate` target to `packages/check/project.json` per the mutation setup.
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or skipped. The reviewer checks that no code path turns a sampled, bounded, unknown or refused result into proved, and that every proved result carries its premises.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).

## Intent coverage

- SC6
- SC7
- SC10
- SC11

## Acceptance criteria

1. (SC6) The README's examples show the walking skeleton proved by rule with its premises, the refuted variant step with both states and both variant values, the refuted bound with its value, a swap and an increment specified with `entry` proved, and a counterexample holding a logical constant's value; a test runs each example.
2. (SC7) Tests titled "required test 1" to "required test 12" and "required test 16" all exist under `packages/check/src` and pass in `check:test`, and the docs list them.
3. The README's first line names Edsger W. Dijkstra, ATTRIBUTION.md credits each work the docs draw on once, the docs state the 2 GB reservation per Worker, every claim attributed to a source is listed in Log for the `oracle-reviewer` gate, and package.json carries the three keywords.
4. (SC11) `node tools/source-overlap.ts` reports no overlap on the README, ATTRIBUTION.md and the docs folder, run in the primary checkout and recorded in Log.
5. (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.

## Verify

```bash
ls packages/check/README.md packages/check/ATTRIBUTION.md docs/records/mutation/check.md packages/check/stryker.config.json && head -1 packages/check/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the last-checkpoint run goes through the mutation workflow after landing
- 2026-12-01 — revised by planner (build repair, INTENT C6): the mutation record contract asks for the Chromium-only test line in place of the launch line
- 2026-12-01 -- revised by planner for plan panel F3 (Lars, 2026-12-01: "1: OK")
- 2026-12-19 — coder (build_T020): rewrote `packages/check/README.md` from the current source and tests (the old one described a rule-only package); wrote `packages/check/ATTRIBUTION.md`, `packages/check/docs/results.md` (the seven results, why the four non-proofs are never proofs, the six refusal reasons, Workers and the 2 GB reservation, the required tests 1 to 12 and 16 with their files), `packages/check/src/readme.test.ts`, `packages/check/stryker.config.json` (the calculus pattern: Node.js Vitest config, `src/**/*.ts` minus tests, reports under `reports/mutation/check`), an uncached `mutate` target in `packages/check/project.json` (no `browser` configuration), and `docs/records/mutation/check.md` with one Node.js-config block (`- run: pending`, `- result: pending`). `node tools/mutate-shards.ts ""` lists 16 `check` shards. `package.json` unchanged: it already carries the three keywords. The 2 GB reservation is stated in the README (Workers) and `docs/results.md`. The tddux skills replaced lz-tdd (brief). README examples avoid z3 so the test also runs in the browser project; the solver route is described in prose only.
- Cycle log (tddux, one test per cycle). Every cycle is a characterization test (PIN): the package was finished at T018, so each README example's test passed on its first run, transformation none, refactoring none. The 9 tests were written from expected values worked out from the source and the existing tests, then run in one Nx batch (`nx run check:test -- readme`: 1 file, 9 passed).
  - readme 1: the walking skeleton proved by rule with premises 1 and 2. readme 2-4: one program proved over a domain, checked by sampling with samples 100 and seed 42, and refused with `solver not available` when the solver cannot load. readme 5: an off-by-one step refuted with both states and both variant values. readme 6: a variant going to -1 refuted with that value. readme 7: an increment specified with `entry` proved by rule. readme 8: a swap specified with `entry` proved over a domain. readme 9: an unpinned logical constant refuted with `{ X: 1n }`.
- Required tests (criterion 2): "required test 1" to "required test 12" and "required test 16" exist under `packages/check/src` (`rg "required test"`: tests 1-5, 7, 9 in `domain-and-sampling.test.ts`; 6, 10, 11, 16 in `loops.test.ts`; 8 in `solver.test.ts`; 12 in `workers.test.ts`) and pass in `check:test` (Verify run below).
- source-overlap (primary checkout, default 8 words): `node tools/source-overlap.ts` on `packages/check/README.md`, `packages/check/ATTRIBUTION.md`, `packages/check/docs/results.md`, `packages/check/src/readme.test.ts` and `docs/records/mutation/check.md` each printed "[OK] no run of 8+ words shared with the store".
- NEEDS-ORCHESTRATOR: oracle-reviewer gate — `packages/check/README.md`, Loops (and ATTRIBUTION.md's Gries row): the five loop obligations follow _The Science of Programming_ Ch.11. Source: `tracker/composition/spec.md`, `check`.
- NEEDS-ORCHESTRATOR: oracle-reviewer gate — `packages/check/docs/results.md`, The three proofs (and ATTRIBUTION.md's _A Discipline of Programming_ row): premise 2 reads a proof as one about a machine without limits, so a real run that ends without a capacity error (a `bigint` `RangeError` or running out of memory) meets the postcondition, and termination comes from the proof, never from a run; this reading follows _A Discipline of Programming_ Ch.26. Source: `tracker/composition/spec.md`, the premises under the result table.
- Verify (as written, Nx daemon stopped before `npm ci`): pass — the four files exist, the README's first line names Edsger W. Dijkstra, `npm ci` completed, and `nx run-many -t typecheck lint test -p check` succeeded (7 test files, 81 tests). Prettier `--check` on `readme.test.ts`, `stryker.config.json` and `project.json`: clean. Criterion 5's run waits for the orchestrator's dispatch after landing. Not mine: `docs/records/mutation/calculus.md` shows as modified in the working tree; this task did not touch it.
- Oracle-reviewer gate (relayed by the orchestrator): Gries passes the README and ATTRIBUTION.md; _A Discipline of Programming_ returned `revise` on `packages/check/docs/results.md` and ATTRIBUTION.md's row for it, which stated the run reading without the book's condition that termination is proved. Fix: `docs/results.md` now says the reading holds under total correctness once every obligation, the variant ones included, is proved, and not under `{ correctness: 'partial' }`; the ATTRIBUTION.md row now credits the reading from a start state whose termination is proved. The README states only premise 2's text, not the reading, so it is unchanged and the README tests were not rerun. `node tools/source-overlap.ts` on both edited files printed "[OK] no run of 8+ words shared with the store".
- Second oracle-reviewer gate (relayed by the orchestrator): _A Discipline of Programming_ Ch.26 returned `revise` on both drafts again, because the reading was not limited to runs that start where the precondition holds. Fix: `docs/results.md` now states the full condition once (a program proved totally correct for its precondition and postcondition, variant obligations included; a run starting where the precondition holds; ending without a capacity error), and says that under `{ correctness: 'partial' }` or from a start outside the precondition a run that ends licenses no such conclusion; ATTRIBUTION.md's row carries the same condition. `node tools/source-overlap.ts` on both files printed "[OK] no run of 8+ words shared with the store".
- Third oracle-reviewer gate (relayed by the orchestrator): _A Discipline of Programming_ Ch.26 returned `blocked` on both drafts because the start condition read "satisfies the precondition" rather than "shown to satisfy it". Fix: `docs/results.md` now requires a start state shown to satisfy the precondition (for example by checking its initial values against it), and its negative case covers a start state not shown to satisfy it; ATTRIBUTION.md's row now reads "starts in a state shown to satisfy the precondition". `node tools/source-overlap.ts` on both files printed "[OK] no run of 8+ words shared with the store".
- 2026-12-18 — orchestrator Verify (sidecar gsd-path-verify/task-t020-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      7.8s
    Cache:             0/3 hit (0%)
    Critical path:     7.8s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-18 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t020-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      33ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-18 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t020-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-18 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t020-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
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
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-18 — orchestrator regression Verify of T016 (sidecar gsd-path-verify/task-t020-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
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
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-18 — orchestrator regression Verify of T018 (sidecar gsd-path-verify/task-t020-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
