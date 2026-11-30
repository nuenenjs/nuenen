---
id: T004
title: Set up StrykerJS on both calculus Vitest configs for the mutation workflow
wave: 1
deps: [T005]
status: done
agent: build_T004
base: aa2849a9c3995496ab797861a7befe8068d413a1
worktree: null
task_branch: null
files:
  - package.json
  - package-lock.json
  - .gitignore
  - packages/calculus/project.json
  - packages/calculus/stryker.config.json
  - packages/calculus/stryker.browser.config.json
  - docs/records/mutation/calculus.md
  - .github/workflows/mutate.yml
  - docs/records/workflow-reviews.md
---

# T004 — Set up StrykerJS on both calculus Vitest configs for the mutation workflow

## Context

Every package gets a recorded StrykerJS run at its last checkpoint, and this task sets the pattern on `calculus` while its code is still small. StrykerJS 10.1.1's Vitest runner supports Browser Mode in its code and tests although its docs say otherwise; Vitest 5 Browser Mode under StrykerJS has no upstream test, so the browser-config run counts only after its log, at the default log level, shows the Chromium launch (`.project/SYNTHESIS.md`, Mutation runs under Vitest Browser Mode; INTENT SC10). Open runner issues touch this setup: 6272 (debug logging), 6329 (Vitest `isolate`, and `NoCoverage` on covered code) and 6335 (a survivor after a bail). Each package's mutation gate is the run on its Node.js config; the browser-config run is the SC10 measurement. Mutation runs are heavy and run only in the on-demand `.github/workflows/mutate.yml` (AGENTS.md, Nx workspace), which before Wave 1 lists one shard per (project, file) through a tested listing tool and runs `nx run "$PROJECT:mutate" "--mutate=$FILE"`, each shard a job of at most 15 minutes.

## Approach

- Add `@stryker-mutator/vitest-runner` to the root devDependencies at exactly 10.1.1, beside the `@stryker-mutator/core` 10.1.1 pin already there; no TypeScript checker plugin.
- Write `packages/calculus/stryker.config.json` for the Node.js Vitest config and `packages/calculus/stryker.browser.config.json` for the Browser Mode config, and an uncached `mutate` target with a `browser` configuration in `packages/calculus/project.json`, per the mutation setup contract; read the listing tool that `mutate.yml`'s shard job runs for how it resolves a project's `mutate` globs into repository paths and write the globs to match; git-ignore the reports folder and StrykerJS's temporary sandbox.
- Load the `lars-mutation-testing` skill before writing the configs. Never run StrykerJS locally, never with `--logLevel debug`, and keep Vitest's `isolate` at its default.
- Check that `mutate.yml` as landed can run the `browser` configuration of `calculus:mutate` and installs Playwright's Chromium in that shard job. If it cannot, add the smallest change that does (an optional dispatch input naming the configuration, and the Chromium install when it is set), create this task's entry in `docs/records/workflow-reviews.md`, and keep the workflow's other properties: no concurrency group, `contents: read`, actions pinned by full commit SHA.
- Create `docs/records/mutation/calculus.md` with one block per config reading `pending`, including `- browser launch: pending` for the browser config. After landing, the orchestrator dispatches both runs (PLAN.md, CI evidence) and reads a `NoCoverage` mutant on covered code, or a survivor after a bail, as a runner defect first, checking for the symptoms of issues 6272, 6329 and 6335 before recording a score.
- A browser-config run whose log shows no Chromium launch fails acceptance 3: the orchestrator records it as a milestone finding that reopens SC10 and SYNTHESIS's browser-config decision, never as a passing entry.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally.
- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number), and for a Browser Mode config the line `- browser launch: "<the default-level log line that shows the Chromium launch>"`, which reads `- browser launch: pending` until the run is read.
- Workflow review entry: `docs/records/workflow-reviews.md` holds one `### <workflow file> — <task id>` section per task that changes a workflow, which the task creates with `- code review: pending` and `- security review: pending`; before pushing the landing, the orchestrator runs a code review and a security review of the task's workflow diff and replaces each line with its verdict and the findings with their dispositions, leaving no open non-cosmetic finding.

## Intent coverage

- SC10

## Acceptance criteria

1. `packages/calculus/project.json` has an uncached `mutate` target that runs `packages/calculus/stryker.config.json` on the Node.js Vitest config and a `browser` configuration that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode config, both per the mutation setup contract, and root package.json pins `@stryker-mutator/vitest-runner` at exactly 10.1.1.
2. `mutate.yml` can dispatch both configurations of `calculus:mutate`, each shard a job of at most 15 minutes with Chromium installed for the browser configuration; a change this task makes to it has its workflow review entry, filled before the landing is pushed.
3. (SC10) `docs/records/mutation/calculus.md` records both dispatched runs per the mutation record contract, and the browser-config block's line reads `- browser launch: "<quoted default-level log line showing the Chromium launch>"`; a run without that line fails this criterion.

## Verify

```bash
ls packages/calculus/stryker.config.json packages/calculus/stryker.browser.config.json docs/records/mutation/calculus.md && rg -q '^- browser launch: ' docs/records/mutation/calculus.md && rg -q 'stryker\.browser\.config\.json' packages/calculus/project.json && rg -q '"@stryker-mutator/vitest-runner": "10\.1\.1"' package.json && npm ci && npm exec -- nx show project calculus --json | rg -q '"mutate"'
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: runs move to the mutation workflow; the browser launch line is required and a missing launch fails the criterion (plan panel F1)
- 2026-11-30 — build_T004: root `package.json` pins `@stryker-mutator/vitest-runner` 10.1.1 (lock updated by `npm install`). `packages/calculus/stryker.config.json` (Vitest runner on `vitest.node.config.ts`) and `stryker.browser.config.json` (on `vitest.browser.config.ts`) share `mutate` `src/**/*.ts`, `!src/**/*.test.ts` (project-root relative, as `tools/mutate-shards.ts` matches them; its listing gives `packages/calculus/src/index.ts` and refuses `skip.test.ts`), default mutators, no checker, `isolate` untouched, and put `tempDirName` and the HTML report under `../../reports/mutation/calculus/` (already git-ignored by `reports/`, so `.gitignore` is unchanged). `calculus:mutate` is uncached, runs with cwd `packages/calculus` (StrykerJS 10.1.1 resolves globs and crawls from the cwd and has no base-path option), and maps the shard's repository path with `--mutate ../../{args.mutate}`; the `browser` configuration swaps in the browser config. Probe of the installed Nx `interpolateArgsIntoCommand` gives `--mutate ../../packages/calculus/src/index.ts`. Known limit: without `--mutate` the target passes `../../`, which selects no file, so StrykerJS warns and dry-runs with exit 0; `mutate.yml` always passes `--mutate`. The sandbox sits under the workspace root, so imports resolve through the root `node_modules`; StrykerJS rewrites the package tsconfig's `extends` for the sandbox. `mutate.yml`: a `configuration` choice input (`node` default, `browser`) reaching the shell only through `env`, `:browser` appended to the target when set, and `npm exec -- playwright install --with-deps chromium` (check.yml's command) when browser; no concurrency group, `contents: read`, existing SHA pins unchanged, no new action. With `browser` and empty `files`, the `tooling` shards would fail on the missing configuration; the input description says to name only files of projects that define it. `docs/records/workflow-reviews.md` has the T004 entry with both lines pending; `docs/records/mutation/calculus.md` has one pending block per config with `- browser launch: pending`. StrykerJS not run locally. Verify: exit 0. `nx format:check --all`: exit 0. Overlap on the mutation record: clean.
- 2026-11-30 — orchestrator Verify (isolate gsd-path-task/T004): pass, exit 0; output tail:
  ```
  
  added 572 packages, and audited 574 packages in 24s
  
  113 packages are looking for funding
    run `npm fund` for details
  
  13 moderate severity vulnerabilities
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
