---
id: T019
title: Document calculus and record its last-checkpoint mutation run
wave: 7
deps: [T013, T004]
supersedes: [T031]
status: pending
agent: null
base: null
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
