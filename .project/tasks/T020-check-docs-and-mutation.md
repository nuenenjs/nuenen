---
id: T020
title: Document check and record its last-checkpoint mutation run
wave: 7
deps: [T018, T004, T046]
status: pending
agent: null
base: null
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
