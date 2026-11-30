---
id: T019
title: Document calculus and record its last-checkpoint mutation run
wave: 7
deps: [T013, T004]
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

`@nuenen/calculus` is complete once T013 lands, and its last checkpoint needs its README, docs, attribution and a recorded StrykerJS run. The docs lead with derivation, specification, invariant, variant, then the body, for developers new to the method and for AI coding agents (`tracker/composition/spec.md`). The README's examples are the surface's walkthrough: build each statement form, read back its weakest liberal precondition and weakest precondition, see an empty alternative abort and an empty repetition skip, use `entry(x)` in a specification statement, see a logical constant refused, narrow a subrange, ask for a residue, list the simplifier's tagged laws and evaluate a predicate. T004's dispatched runs covered `calculus`'s two configs, the browser-config run among them; this task's run, dispatched through `.github/workflows/mutate.yml` after it lands, is the gate on the finished package.

## Approach

- Docs rules (AGENTS.md, What you write): README first line names Edsger W. Dijkstra; the docs lead with derivation (specification, invariant, variant, then the body) and are written for developers new to the domain and for AI coding agents. Names of concepts, laws and methods are free; never write a source's headings, a definition's wording, an example program or a derivation as a source writes them. Every claim attributed to a source comes from an oracle answer already cited in `tracker/composition/spec.md` or `tracker/first-slice/spec.md`, cited in the oracles' form; list each such claim in this file's Log as `NEEDS-ORCHESTRATOR: oracle-reviewer gate` so the orchestrator runs the `oracle-reviewer` gate before landing. Credit each work drawn on once in ATTRIBUTION.md. Run `node tools/source-overlap.ts` on every doc you wrote, in the primary checkout (the store is there), and record the result in Log.
- Keep the README's examples true: each example appears in a test under `packages/calculus/src` that runs it.
- Never run StrykerJS locally. Append a last-checkpoint block for the Node.js config to `docs/records/mutation/calculus.md`, reading `pending`, and adjust `packages/calculus/stryker.config.json`'s globs if T008 to T013 added source files they miss. After landing, the orchestrator dispatches `mutate.yml` for `calculus`'s files and fills the block (PLAN.md, CI evidence); each survivor gets a disposition: a fix task that kills it through the lz-tdd cycle, equivalent with its reason, or a runner defect with its upstream issue number.
- `packages/calculus/package.json` lists the keywords `dijkstra`, `weakest-precondition` and `predicate-transformer`; the browser-config run is T004's SC10 measurement, so this checkpoint runs the Node.js config alone.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number), and for a Browser Mode config the line `- browser launch: "<the default-level log line that shows the Chromium launch>"`, which reads `- browser launch: pending` until the run is read.

## Intent coverage

- SC4
- SC5
- SC10
- SC11

## Acceptance criteria

1. (SC4) The README's examples build each statement form, quantifier and division operator and read back `wlp` and `wp`, with an empty alternative aborting and an empty repetition skipping, a logical constant refused as an assignment target and in a guard, and the weakest precondition of a specification statement whose postcondition uses `entry(x)`; a test runs each example.
2. (SC5) The README and docs show a subrange narrowing yielding its obligation, the residue of a candidate step, the simplifier's laws each with its tag, and `evaluate` giving a predicate's value in a state, each backed by a test.
3. The README's first line names Edsger W. Dijkstra, ATTRIBUTION.md credits each work the docs draw on once, every claim attributed to a source is cited in the oracles' form and listed in Log for the `oracle-reviewer` gate, and package.json carries the three keywords.
4. (SC11) `node tools/source-overlap.ts` reports no overlap on the README, ATTRIBUTION.md and the docs folder, run in the primary checkout and recorded in Log.
5. (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.

## Verify

```bash
ls packages/calculus/README.md packages/calculus/ATTRIBUTION.md docs/records/mutation/calculus.md && test "$(rg -c '^- run: ' docs/records/mutation/calculus.md)" -ge 3 && head -1 packages/calculus/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the last-checkpoint run goes through the mutation workflow after landing
