---
id: T032
title: Add calculus's Chromium-only test, kill the first run's survivors and repair the mutation record
wave: 1
deps: [T031, T035]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/calculus/vitest.node.config.ts
  - packages/calculus/src/chromium-only.test.ts
  - packages/calculus/src/builders.test.ts
  - docs/records/mutation/calculus.md
  - .prettierignore
---

# T032 — Add calculus's Chromium-only test, kill the first run's survivors and repair the mutation record

## Context

SC10 asks for a recorded StrykerJS run of the Browser Mode config. The first browser-config run (46517052032) cannot
count: StrykerJS 10.1.1 does not print the Chromium launch at the default log level (measured by the orchestrator in
StrykerJS's source), so the line T004's acceptance 3 asked for never appears. Lars ruled on 2026-12-01 (INTENT C6,
"1: OK" on Claude's recommendation (a)): the browser-config run counts when its initial test run passes with a test that
passes only in Chromium, since StrykerJS stops when its initial test run fails; new tasks carry the test and the
record. The wave 1 review (cycle 1) also found the record itself out of contract: run ids instead of run addresses, the
short pre-rewrite SHA 889a767, job times in seconds, the dispatch template instead of the commands run, and the 12
survivors of both runs with no disposition. The survivors are 4 BlockStatement, 4 ObjectLiteral and 4 StringLiteral
mutants in the bodies of `variable`, `integer`, `equal` and `skip` in `packages/calculus/src/index.ts`, which no test
observes: `packages/calculus/src/skip.test.ts` only checks that `wp` and `wlp` of `skip()` return the postcondition.

## Approach

- `packages/calculus/src/chromium-only.test.ts` passes in Chromium and fails in Node.js, Firefox and WebKit. Assert a
  fact of the running engine that only Chromium has, never the configured instance name (Vitest's `server.browser`
  reports the config, not the browser that ran). TypeScript's DOM lib does not declare `navigator.userAgentData`: the
  orchestrator measured TS2551 with the package's `es2025` and `dom` libs, and the package's lint bans every `as` cast
  but `as const`. So either narrow at run time with no cast and no `any` (`'userAgentData' in navigator`, then read the
  value as `unknown`, for example through `Reflect.get`, and check its `brands` array with type guards for an entry
  whose `brand` is `"Chromium"`), or assert a Chromium-only fact the DOM lib declares. The file is named `*.test.ts`,
  so the `mutate` globs (`!src/**/*.test.ts`) leave it out of mutation.
- `packages/calculus/vitest.node.config.ts` leaves the file out, so `calculus:test` and the Node.js StrykerJS config
  stay green; `vitest.browser.config.ts` already includes `src/**/*.test.ts`. Setting Vitest's `exclude` replaces its
  defaults, so keep them (`configDefaults.exclude`). `vitest.config.ts` and `vitest.browser.config.ts` belong to T023;
  do not edit them.
- `packages/calculus/src/builders.test.ts` observes what each builder returns through the package's public entry
  (`packages/calculus/src/index.ts`): the exact value with its `kind` and fields, and that it is frozen, for `variable`, `integer`, `equal`
  and `skip`. Each of the 12 survivors must fail at least one of these tests. Build it test-first through the lz-tdd
  skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`); the code already exists, so a test that passes on
  first run is a characterization test. Never hand-mutate the source or write a throwaway control test to prove a
  kill: Log names, for each survivor, the test that targets it, and the orchestrator's StrykerJS rerun after landing
  proves the kills (Lars's mutation-testing rule: StrykerJS at the checkpoint, not hand-made mutations).
- After writing the Chromium-only test, run `/lars-verify` with the claim "packages/calculus/src/chromium-only.test.ts
  passes in calculus's Browser Mode Chromium", driven through T035's `control-calculus-browser` skill, and record the
  verdict file's path and its verdict word in Log. This single-file local Browser Mode run is allowed (Lars,
  2026-12-01: "1-2: OK", recorded in AGENTS.md by T035). If the verdict is not `verified`, stop and return
  `NEEDS-ORCHESTRATOR: lars-verify verdict <word> for the Chromium-only claim -- readings: fix the test, fix the
  control skill` with the verdict path.
- Show once that the Chromium-only test fails in Node.js (for example by running it with a temporary Node.js include,
  reverted at once) and record the command and its failure in Log. Never run `test-browser` or StrykerJS locally: the
  check run pushed after this task lands runs it in Chromium, and the orchestrator's dispatched rerun is the SC10 run.
- Repair `docs/records/mutation/calculus.md` per the mutation record and CI record contracts:
  - the opening paragraph states C6's rule in place of the launch-line rule, with the words "counts when its initial
    test run passes with a test that passes only in Chromium" on one line (the Verify searches for them);
  - both existing blocks (runs 46517044842 and 46517052032) give `- run: https://github.com/nuenenjs/nuenen/actions/runs/<id>`,
    `- commit: 889a767710b3ff8b13545b343e228e3d301a2e09` with its rewritten counterpart
    731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, and `- longest job: <job name>, <n> minutes` (a decimal is fine, such as
    `0.4 minutes`);
  - each `- dispatch:` line gives the command as it was run, read from the run (`gh run view <id> --repo
    nuenenjs/nuenen --log` shows the inputs in the listing step's environment, and the run's head branch gives
    `--ref`); say in Log where each value came from;
  - each of the 12 survivors gets its own disposition line under the Node.js block's `- survivors:` line, in the shape
    `  - survivor: <mutator> in <function>: <disposition>`, where the disposition is killed by a test in T032
    (`builders.test.ts`), equivalent with the reason, or a runner defect with its upstream issue number; the browser
    block of run 46517052032 points at those lines rather than repeating them;
  - the browser block of run 46517052032 keeps its `- browser launch:` line as history and states that under C6 the
    run does not count for SC10, because no Chromium-only test was in its initial test run;
  - append one block per config for the rerun the orchestrator dispatches at this task's landed commit, every field
    reading `pending`, the browser block with the line `- chromium-only test: pending`. The orchestrator later writes
    that line as `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`,
    concluded rather than quoted: StrykerJS names no test file in its initial test run, so the line is written when
    the run's report or log says the initial test run passed and `vitest.browser.config.ts` includes the file.
- After landing, the orchestrator pushes (the check run's `calculus:test-browser` runs the new test in Chromium),
  dispatches `mutate.yml` for `packages/calculus/src/index.ts` with `configuration=node` and with
  `configuration=browser`, and fills both rerun blocks (PLAN.md, CI evidence). A survivor left in the rerun becomes a
  fix task, as a review finding does.
- Run `npm exec -- prettier --check docs/records/mutation/calculus.md` and `node tools/source-overlap.ts` on the record;
  in a worktree without the store the overlap tool exits with ENOENT, so say so in Log and the orchestrator runs it in
  the primary checkout. Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit
  messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder
  you mean.

## Interface contract

- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).

## Intent coverage

- SC10

## Acceptance criteria

1. `packages/calculus/src/chromium-only.test.ts` asserts a fact only Chromium has and runs only in the Browser Mode
   project: `packages/calculus/vitest.node.config.ts` leaves it out, `calculus:test` passes without it, and Log records
   a run in which it failed under Node.js.
2. `packages/calculus/src/builders.test.ts` asserts the exact frozen value each of `variable`, `integer`, `equal` and
   `skip` returns; Log names, for each of the 12 survivors, the test that targets it; `calculus`'s `typecheck`,
   `lint` and `test` pass.
3. `docs/records/mutation/calculus.md`'s blocks for runs 46517044842 and 46517052032 give the run addresses, the full
   SHA 889a767710b3ff8b13545b343e228e3d301a2e09 with its counterpart 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc, the
   longest job in minutes (`- longest job: <job name>, <n> minutes`), the dispatch commands as run, and one
   `  - survivor: <mutator> in <function>: <disposition>` line per survivor; the opening paragraph and the browser
   block state C6's rule and that run 46517052032 does not count under it.
4. (SC10) The record holds one rerun block per config for the runs dispatched at this task's landed commit, per the
   mutation record contract; once the orchestrator fills them, the browser block reads `- result: success` and
   `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, and every
   survivor of both reruns has a disposition.
5. Log records a `/lars-verify` verdict of `verified`, with its verdict file's path, for the claim
   "packages/calculus/src/chromium-only.test.ts passes in calculus's Browser Mode Chromium"; any other verdict returns
   the task as NEEDS-ORCHESTRATOR with that verdict.

## Verify

```bash
ls packages/calculus/src/chromium-only.test.ts packages/calculus/src/builders.test.ts && rg -q 'chromium-only\.test\.ts' packages/calculus/vitest.node.config.ts && rg -q '^- chromium-only test: ' docs/records/mutation/calculus.md && rg -q 'https:[/][/]github\.com/nuenenjs/nuenen/actions/runs/46517052032' docs/records/mutation/calculus.md && rg -q 'https:[/][/]github\.com/nuenenjs/nuenen/actions/runs/46517044842' docs/records/mutation/calculus.md && rg -q '889a767710b3ff8b13545b343e228e3d301a2e09' docs/records/mutation/calculus.md && test "$(rg -c '^- longest job: .*[0-9]+(\.[0-9]+)? minutes?$' docs/records/mutation/calculus.md)" -ge 2 && test "$(rg -c '^  - survivor: ' docs/records/mutation/calculus.md)" -ge 12 && rg -q 'counts when its initial test run passes with a test that passes only in Chromium' docs/records/mutation/calculus.md && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus && npm exec -- nx format:check --all
```

Heavy: no

## Log

- 2026-12-01 — created by planner (build repair after the wave 1 review, cycle 1, and INTENT C6)
- 2026-12-01 -- revised by planner for plan panel F3, F6, F7 (Lars, 2026-12-01: "1: OK")
- 2026-12-01 -- revised by planner for the verification skills (Lars, 2026-12-01: "1-2: OK")
- 2026-12-01 -- plan-defect repair by the orchestrator, Verify only: the two run-address `rg` patterns write each `/` of `//` as `[/]`. GSD Path runs Verify through Git for Windows' bash, whose path conversion rewrites `https://...` in an argument, so the plain pattern exited 1 on a record that holds the address (measured on T033's record: plain exit 1, `[/]` exit 0); `[/]` matches the same text on every platform.
- 2026-12-01 -- plan-defect repair by the orchestrator, `files` and Verify: T035 landed (251a816) with two byte
  copies, `.claude/skills/control-calculus-browser/scripts/fingerprint.ts` and `scripts/proctree.ts`, that
  `npm exec -- nx format:check --all` would reformat (exit 1, measured); `check-skill.ts --sync` names
  `.prettierignore` as the fix, and T035's `files` at its base did not hold it. `files` gains `.prettierignore` and
  Verify ends with `npm exec -- nx format:check --all`, so this task adds the two paths to `.prettierignore` (the
  orchestrator measured format exit 0 with them listed).
