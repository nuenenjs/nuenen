---
id: T022
title: Document interpreter and record its last-checkpoint mutation run
wave: 7
deps: [T017, T004]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/interpreter/README.md
  - packages/interpreter/ATTRIBUTION.md
  - packages/interpreter/docs
  - packages/interpreter/src
  - packages/interpreter/package.json
  - packages/interpreter/project.json
  - packages/interpreter/stryker.config.json
  - docs/records/mutation/interpreter.md
---

# T022 — Document interpreter and record its last-checkpoint mutation run

## Context

`@nuenen/interpreter` is complete once T017 lands. Its README is the surface's walkthrough: run a program with two true guards under each strategy and see the seed in every seeded result, then run the exhaustive mode on a small program with a cycle and an abort and read the cycle, the abort and the longest path. The docs say plainly that every report is bounded and never a proof, and how a logical constant gets its value.

## Approach

- Docs rules (AGENTS.md, What you write): README first line names Edsger W. Dijkstra; the docs lead with derivation (specification, invariant, variant, then the body) and are written for developers new to the domain and for AI coding agents. Names of concepts, laws and methods are free; never write a source's headings, a definition's wording, an example program or a derivation as a source writes them. Every claim attributed to a source comes from an oracle answer already cited in `tracker/composition/spec.md` or `tracker/first-slice/spec.md`, cited in the oracles' form; list each such claim in this file's Log as `NEEDS-ORCHESTRATOR: oracle-reviewer gate` so the orchestrator runs the `oracle-reviewer` gate before landing. Credit each work drawn on once in ATTRIBUTION.md. Run `node tools/source-overlap.ts` on every doc you wrote, in the primary checkout (the store is there), and record the result in Log.
- Keep the README's examples true: each example appears in a test under `packages/interpreter/src` that runs it.
- Never run StrykerJS locally. Write `packages/interpreter/stryker.config.json` per the mutation setup and create `docs/records/mutation/interpreter.md` with one block for the Node.js config reading `pending`. After landing, the orchestrator dispatches `mutate.yml` for `interpreter`'s files and fills it (PLAN.md, CI evidence); each survivor gets a disposition: a fix task that kills it through the lz-tdd cycle, equivalent with its reason, or a runner defect with its upstream issue number.
- Add an uncached `mutate` target to `packages/interpreter/project.json` per the mutation setup.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- `@nuenen/interpreter` API (T015 sets it): `run(program: Program, options: RunOptions): RunReport`. `RunOptions` is `{ strategy: 'uniform' | 'many seeds' | 'adversarial' | 'exhaustive'; seed?: number; seeds?: number; maxSteps: number; start?: State; constants?: State }`. `RunReport` is `{ readonly bounded: true; readonly strategy: RunOptions['strategy']; readonly seeds: readonly number[]; readonly runs: readonly Run[]; readonly exhaustive?: ExhaustiveSummary }`, where `Run` is `{ readonly seed?: number; readonly outcome: 'terminated' | 'aborted' | 'failed' | 'step limit'; readonly final?: State; readonly steps: number; readonly failure?: Failure }`, `Failure` is `{ readonly kind: string; readonly position: string; readonly loopDepth: number; readonly callDepth: number; readonly message: string }`, and T017 fills `ExhaustiveSummary` as `{ readonly reachedStates: number; readonly cycles: readonly (readonly State[])[]; readonly aborts: readonly (readonly State[])[]; readonly longestPath: number }`.
- Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).

## Intent coverage

- SC8
- SC10
- SC11

## Acceptance criteria

1. (SC8) The README's examples run a nondeterministic program under each strategy with the seed shown, run the exhaustive mode reporting a cycle, an abort and the longest path, and show every report reading `bounded: true`; a test runs each example.
2. The README's first line names Edsger W. Dijkstra, ATTRIBUTION.md credits each work the docs draw on once, every claim attributed to a source is listed in Log for the `oracle-reviewer` gate, and package.json carries the three keywords.
3. (SC11) `node tools/source-overlap.ts` reports no overlap on the README, ATTRIBUTION.md and the docs folder, run in the primary checkout and recorded in Log.
4. (SC10) `docs/records/mutation/interpreter.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.

## Verify

```bash
ls packages/interpreter/README.md packages/interpreter/ATTRIBUTION.md docs/records/mutation/interpreter.md packages/interpreter/stryker.config.json && head -1 packages/interpreter/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the last-checkpoint run goes through the mutation workflow after landing
- 2026-12-01 — revised by planner (build repair, INTENT C6): the mutation record contract asks for the Chromium-only test line in place of the launch line
- 2026-12-01 -- revised by planner for plan panel F3 (Lars, 2026-12-01: "1: OK")
