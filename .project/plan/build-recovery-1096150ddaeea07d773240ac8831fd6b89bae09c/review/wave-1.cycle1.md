# Review — wave 1, cycle 1

Wave verdict: blocked
Cycle: 1
Depth: full
Tasks reviewed: 11

Inspection mode: reconstructed product. Verify sidecar at review base b0b95747f6268ac50875b7793714252064de1f70. Every
landing commit's parent equals its recorded base except T004, T005, T028 and T030; for those four the product-file
patch `commit^..commit` (task file excluded) was applied to the recorded base in a temporary index (`git apply
--cached --check`, then applied), and the written tree's blobs equal the landing commit's blobs for every changed path
(empty `git diff --stat`). Each task's Verify evidence is the orchestrator Verify entry in its Log; no task Verify or
project Verify was re-run, and no test or Nx command was run. CI records filled after landing are read at the review
base; the four CI runs they cite were read with `gh run view` (head SHA, conclusion, jobs, and the logs of
46516031867 and 46517052032). The overlap tool was run once from the primary checkout on scratch copies of the
landed text files (list under T003), at the default 8 words: `[OK] no run of 8+ words shared with the store`, exit 0;
the same files at `--min-words 6` report 21 runs (exit 1) and a missing file exits 2, so the tool read the files.

## T001 — Run the z3 spike from the repository's own install: pass

- ✅ T001/AC1 — 25c0a47d `package.json` devDependencies `"z3-solver": "5.4.1"` (parsed: in devDependencies);
  `package-lock.json:8151-8154` `node_modules/z3-solver` 5.4.1 with a `sha512-` integrity; orchestrator Verify
  prints `` `-- z3-solver@5.4.1 ``.
- ✅ T001/AC2 — `docs/records/z3-spike.md:31-34` holds `- unsat: yes`, `- sat with a model: yes (x = 7, y = 3)`,
  `- unknown with reason timeout: yes`, `- clean exit after killThreads: yes`; Node.js 26.13.1 and z3-solver 5.4.1 at
  `:7-8`; the probe's commands at `:12-15`; no line reads `no`, so no `- fallback:` line is due (`:36`). Orchestrator
  Verify prints the four lines.
- ✅ T001/AC3 — `git ls-tree -r --name-only` lists no `.scratch/` path at 25c0a47d or at the review base;
  `.gitignore:9` ignores `.scratch/`.
- ✅ T001/IF1 — the record uses the contract's four `- <outcome>: yes|no` lines; none reads `no`, so the fallback
  clause does not apply.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T002 — Set up the package workspace with the first calculus package: pass

- ✅ T002/AC1 — orchestrator Verify: `nx run-many -t typecheck lint test -p calculus` ran 3 tasks, all succeeded
  (so `lint` is inferred), and `nx show project calculus --json | rg -q '"test-browser"'` passed;
  `packages/calculus/project.json:6` `"tags": ["pkg:calculus"]` with targets `typecheck`, `test`, `test-browser`.
- ✅ T002/AC2 — `packages/calculus/src/skip.test.ts:5-19` asserts `wp(skip(), equal(variable('x'), integer(0n)))`
  and the `wlp` call return the postcondition (`toStrictEqual`); it passed in `calculus:test` (Verify above) and uses
  no Node.js API; `calculus:test-browser` passed on the runner in run 46516031867 (log line 857).
- ✅ T002/AC3 — `eslint.config.ts:66-133` (dbbc9879) turns on `@nx/enforce-module-boundaries` for
  `packages/*/**/*.ts` with eleven `sourceTag` rows matching the Approach's table (`lint-calculus` on
  `lang-typescript` and `notation`); root `project.json` `lint` keeps `eslint . --ignore-pattern "packages/"`.
- ✅ T002/AC4 — `package.json` `check` holds `test-browser`; `project.json` `overlap` command ends with `packages`;
  AGENTS.md Nx section adds the package layout, the two test targets and "`test-browser` is a heavy run and runs in CI".
- ✅ T002/AC5 — root `package.json` adds `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1, `playwright` 1.65.1
  exact; the `@nx/` entries (`@nx/eslint`, `@nx/eslint-plugin`) are 24.0.6 exact, none added; `packages/calculus`
  matches the layout contract (see IF1).
- ✅ T002/IF1 — `packages/calculus/package.json` has `@nuenen/calculus`, 0.0.0, `"type": "module"`, MIT,
  `engines.node` `>=26.0.0`, the three keywords, `exports` `.` to `./src/index.ts`; `project.json`, `tsconfig.json`,
  `vitest.config.ts` (both projects), `vitest.node.config.ts`, `vitest.browser.config.ts` (one project each) present;
  README first line names Edsger W. Dijkstra; `src/index.ts` is the only entry point.
- ✅ T002/IF2 — `packages/calculus/src/index.ts:12-34` gives T002's share: `variable`, `integer`, `equal`, `skip`
  return `Object.freeze`d values, `wp` and `wlp` return the predicate for `skip`; the rest is T007's.

Warnings (non-blocking):
- T002/AC1 says the project "carries the one tag `pkg:calculus`": `project.json` does, but `nx show project` also
  lists four `npm:` tags Nx 24.0.6 derives from `package.json` (recorded in the task Log). Passed on the
  `project.json` reading; the criterion needs tightening.

Contract violations (blocking):
- none

## T003 — Amend the docs-audit fix-doc rows in place: pass

- ✅ T003/AC1 — `references/oracle-firewall.md:62-64` (4bb910a7): "Both sets started empty", `permittedPhrases`
  holds every admitted work's title and authors, `titledEntries` holds the EWD collection.
- ✅ T003/AC2 — ticket 01 names EWD372 and records the four scanned manuscripts and three books as admitted
  (`:25-28`); ticket 12 cites the re-check of the ten named rules against ESLint 10.13.0 and typescript-eslint 8.73.0,
  dated 2026-11-30 (`:18-22`); `tracker/composition/map.md:96` reads "the `dijkstra` command (renamed `nuenen` by
  ticket 27). Confirmed by Lars."
- ✅ T003/AC3 — tickets 16, 20 and 25 name `@nuenen/lang-typescript`, `@nuenen/cli`, `nuenen`, `nuenen check` and
  `nuenenRuntimeChecks`; old names remain only on lines that record the rename; each has `## Errata` between
  `## Decision brief` and `## Question` (16: line 66 before 75; 20: 70 before 82; 25: 54 before 61) with a line naming
  the claim and the ticket 27 commits.
- ✅ T003/AC4 — each row's audit check now holds: row 6's command finds `packages/` (orchestrator Verify runs
  `rg -q -i -w -e 'calculus' packages AGENTS.md references`, exit 0); rows 7, 11 to 16 as above; the overlap tool run
  (see the header) on the seven amended files at 4bb910a7 is clean at 8 words, matching the Log's record.

Overlap run inputs (scratch copies): AGENTS.md at dbbc9879, 447dfbe6, 4e6f097a, d37c0334 and b0b95747;
`packages/calculus/README.md` at dbbc9879; the seven T003 files at 4bb910a7; `docs/records/mutation/calculus.md` and
`docs/records/ci/first-run.md` at 8c0128ac.

Warnings (non-blocking):
- T003/AC2 says the map's ticket 16 line "ends with" the parenthesis; it follows the command and the line ends with
  "Confirmed by Lars.", as the ticket 20 line places its own note and as the Approach and Verify ask. Passed on that
  reading; the criterion needs tightening.

Contract violations (blocking):
- none

## T004 — Set up StrykerJS on both calculus Vitest configs for the mutation workflow: fail

- ✅ T004/AC1 — `packages/calculus/project.json` (0f798cca) adds an uncached `mutate` target running
  `stryker.config.json` (Node.js Vitest config) and a `browser` configuration running `stryker.browser.config.json`
  (`vitest.browser.config.ts`); root `package.json` pins `"@stryker-mutator/vitest-runner": "10.1.1"`, lockfile
  `:4294-4297` with a `sha512-` integrity.
- ✅ T004/AC2 — `mutate.yml` gains a `configuration` choice input (`node`, `browser`) reaching the shell only through
  `env`, `:browser` appended to the target, and a Chromium install step when `browser`; jobs keep
  `timeout-minutes` 10 and 15; the T004 entry in `docs/records/workflow-reviews.md:20-30` is filled, in commit b382d50,
  the counterpart of the first pushed run's commit 2fdb98a (same product tree, measured), before the mutation dispatch.
- ❌ (SC10) `docs/records/mutation/calculus.md` records both dispatched runs per the mutation record contract, and the browser-config block's line reads `- browser launch: "<quoted default-level log line showing the Chromium launch>"`; a run without that line fails this criterion. — found: `docs/records/mutation/calculus.md:53-55` reads `- browser launch: not shown; at the default log
  level the log has no line naming the Chromium launch, so this run does not count`. Measured: the log of run
  46517052032 has no line naming a Chromium launch outside the install step (only the `playwright install` download
  and the `calculus:mutate:browser` command). The Node.js block also gives no disposition per survivor (`:35-37`: 12
  survivors described, none marked killed by a named fix task, equivalent, or runner defect).
  fix: per T004's Approach this is a milestone finding that reopens SC10 and SYNTHESIS's browser-config decision; the
  orchestrator routes it (to Lars if the decision changes). If the run is kept, make the browser launch visible at the
  default log level without `--logLevel debug` (for example a Vitest reporter in the browser config that names the
  `chromium` instance, if StrykerJS's runner keeps it), dispatch again and quote the line; and give each survivor a
  disposition (a fix task adding tests that observe `variable`, `integer`, `equal` and `skip`).
- ✅ T004/IF1 — in the wave product the setup meets the contract: `stryker.config.json` runs the Vitest runner on
  `vitest.node.config.ts`, default mutators, no checker, globs `src/**/*.ts` and `!src/**/*.test.ts`; reports and
  sandbox under `reports/mutation/calculus` (git-ignored by `reports/`); `--mutate ../../{args.mutate}` maps the
  shard path. T004's own sandbox depth broke Vite's transform (T004 review finding); T028 repaired it, and both
  dispatched runs at 889a767 (product tree equal to 731e23d, which contains T028, measured) tested 14 mutants.
- ❌ CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines. — found: `docs/records/mutation/calculus.md:28-29,45-46` give a run id, not its address, and `889a767`, a
  short SHA of the pre-rewrite lineage, not a full SHA; `:31,48` give seconds, not minutes; the browser launch line is
  not quoted from the log (see AC3).
  fix: write the run addresses (`https://github.com/nuenenjs/nuenen/actions/runs/<id>`), the full SHA of the
  dispatched commit (889a767710b3ff8b13545b343e228e3d301a2e09, with its rewritten counterpart
  731e23d4b0b0ba50134d05acea9bb8a7f440c1fc), and the longest job in minutes.
- ❌ Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number), and for a Browser Mode config the line `- browser launch: "<the default-level log line that shows the Chromium launch>"`, which reads `- browser launch: pending` until the run is read. — found: `docs/records/mutation/calculus.md:25,42` keep the
  dispatch template with `<commit>` and `<calculus files>` instead of the command run; `:35-37,52` list survivors with
  no disposition; `:53` has no quoted launch line.
  fix: record the dispatch commands as run, one disposition per survivor, and the quoted launch line (or the
  milestone finding that replaces it, per AC3's fix).
- ✅ T004/IF4 — `docs/records/workflow-reviews.md:20-30` holds `### .github/workflows/mutate.yml — T004` with both
  verdicts filled and findings dispositioned (fixed in T028, two declined with evidence).

Warnings (non-blocking):
- T004/IF1 holds only with T028's repair in the same wave; at T004's own landing the sandbox could not transform any
  `.ts` file (the T004 review's measurement, quoted in T028).

Contract violations (blocking):
- none (the records were later filled by orchestrator `build:` commits 1c8ef7a and T031, as PLAN.md's CI evidence
  section assigns)

## T005 — Add the ci configuration, the mod-types snapshot and the GitHub Actions check workflow: fail

- ✅ T005/AC1 — `package.json` (447dfbe6) `check:targets` holds the one `nx run-many` list, and `check` and
  `check:ci` both call it; `project.json` gives `tooling:test` and `tooling:overlap` a `ci` command that echoes the
  target and its reason; `test-mods` has no `ci` entry and runs the four `claude plugin` commands; orchestrator Verify
  ran `npm run check:targets -- -c ci --projects=tooling`, 5 tasks succeeded, exit 0.
- ✅ T005/AC2 — `.github/workflows/check.yml` (447dfbe6): `on: push`, `ubuntu-latest`, a `list-projects` job feeding a
  per-project matrix plus `format`, `timeout-minutes` 10/15/10, `concurrency` per ref with `cancel-in-progress: true`,
  `permissions: contents: read`, no `secrets.`, the CLI installed at `CLAUDE_VERSION` and a step failing unless
  `claude --version` prints it, Chromium in non-`tooling` jobs, step `npm run check:targets -- -c ci
  "--projects=$PROJECT"`, no upload, cache or copy step.
- ✅ T005/AC3 — `.claude/mods/types-snapshot/{claude-code,claude-code-tools}/index.d.ts` committed; both mod
  tsconfigs include the snapshot; `typecheck` passed in the orchestrator's isolate, which holds no git-ignored engine
  types; the test "a mod whose engine-written types differ from the snapshot fails the check" exists (cycle 2 in Log);
  the Log records the N6 read. Allowlist scan of the snapshot: the only email-shaped token is `team@example.com`; no
  `Users\` or `/home/` path.
- ✅ T005/AC4 — AGENTS.md (447dfbe6) states `check:targets`, `check` and `check:ci`, the `ci` configuration leaving out
  `tooling:test` and `tooling:overlap` with the store reason, the per-project jobs, and that the snapshot and the CLI
  pin move together in one commit (T026 later moved the pin into the snapshot's first line, which AGENTS.md now says).
- ✅ T005/AC5 — `docs/records/workflow-reviews.md:7-18` holds the T005 entry with both verdicts filled, recorded in
  b382d50, whose product tree equals that of 2fdb98a, the first pushed run's commit (measured).
- ❌ `docs/records/ci/first-run.md` is a CI record for the first pushed run, with the lines `- claude --version: `, `- test-mods: ` (each command's exit code), `- chromium install: ` (the command and any system library it needed), `- cli install seconds: `, `- left out: ` (the two targets with their reason, as the log prints them), and `- browser launch: "<the log line from calculus:test-browser that shows the Chromium launch>"`, together with `packages/calculus/src/skip.test.ts` passing in `calculus:test-browser`; SC12's workflow part counts only from that green run. — found: `docs/records/ci/first-run.md:34-35` says the reason lines are not in the log, and
  `:36-37` says the launch "is inferred from that pass, since Nx printed no task output for it"; `:28-30` gives test
  counts, not each `claude plugin` command's exit code. Measured in run 46516031867's log: lines 1144 and 1146 read
  `nx run tooling:test:ci` and `nx run tooling:overlap:ci` with no reason text, and line 857 reads only
  `nx run calculus:test-browser`; Nx does not print a passing task's output there.
  fix: make the workflow's Nx step print each task's output (for example `--output-style=stream` or `static` on the
  `check:targets` call, a T005-owned `check.yml` change that needs its workflow review), push, and fill `- left out:`
  with the two echoed lines, `- browser launch:` with Vitest's line naming the `browser (chromium)` project for
  `src/skip.test.ts`, and `- test-mods:` with each command's exit code.
- ✅ T005/IF1 — the scripts and the workflow match the check scripts contract (see AC1, AC2); T026 kept the step.
- ❌ CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed commit, and replaces those lines with `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success` or `- result: failure`, and `- longest job: <minutes>`, then fills each other line the task's acceptance criteria name, quoted from the run's log or report artifact. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with the same lines. — found: `docs/records/ci/first-run.md:22-37` has no `- commit:` and no
  `- longest job:` line; `:24` keeps the failed run 46505836884 beside its rerun as ids, not addresses; `:34-37` are not
  quoted from the log.
  fix: replace the failed run's lines with the rerun's: `- run:` address of 46516031867, `- commit:` full SHA
  (889a767710b3ff8b13545b343e228e3d301a2e09, counterpart 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc), `- result:
  success`, `- longest job:` in minutes (about 1, from the job data), and the quoted lines AC6's fix produces.
- ✅ T005/IF3 — `docs/records/workflow-reviews.md` holds `### .github/workflows/check.yml — T005` (and T026, T027
  entries) with both verdicts and dispositions filled, no open non-cosmetic finding.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T026 — Fix the round 1 review findings on T005's mod-types check and check workflow: pass

- ✅ T026/AC1 — measured: T026's `tools/mod-types-hash.ts` (4e6f097a) run on a scratch copy of its snapshot plus the
  primary checkout's engine-written folders (`oracle-guard` first line 2.1.322, `oracle-scrub` 2.1.327) printed
  `skipped .claude/mods/oracle-guard/.claude-plugin/types: written by Claude Code 2.1.322, the snapshot by 2.1.327`
  and exited 0; `tooling:typecheck` passed in the orchestrator Verify (`check:targets -c ci --projects=tooling`, 5 tasks
  succeeded).
- ✅ T026/AC2 — `tools/mod-types-hash.test.ts` (4e6f097a) uses `tempDir` fixtures and holds the tests at `:23`
  (no version line fails), `:34` ("differs"), `:46` ("is missing"), `:59` (other version skipped), `:71` (files the
  snapshot leaves out), `:81` (prints the snapshot version); orchestrator Verify: 6 tests, 6 pass.
- ✅ T026/AC3 — `project.json` drops both `node tools/mod-types-hash.ts` runtime inputs and the `&&node`; the
  `typecheck` command still starts with `node tools/mod-types-hash.ts`.
- ✅ T026/AC4 — `check.yml` (4e6f097a) has no `CLAUDE_VERSION`, `start=` or `install seconds` (rg exit 1); a step
  runs `node tools/mod-types-hash.ts --version` into `CLI_VERSION`; `defaults: run: shell: bash`; the list step
  fails on `jq -e 'select(length > 0)'`; `DISABLE_AUTOUPDATER: 1` on the check job; `--only-shell` Chromium.
- ✅ T026/AC5 — AGENTS.md (4e6f097a) states the version in the snapshot's first line, the CI job reading it, the skip
  rule, and Lars's three review-tool quotes verbatim; the overlap run on that file is clean (header).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T027 — Fix the round 2 review findings on T026's mod-types check: pass

- ✅ T027/AC1 — measured: T027's tool (d37c0334) with `--bogus` printed `unknown argument: --bogus; usage: node
  tools/mod-types-hash.ts [--version]` and exited 1; tests `:71` (no version line compared, not skipped), `:101`
  (matches `/^\d+\.\d+\.\d+\n$/`), `:108` (unknown argument); `filesBelow` uses two `if`s; orchestrator Verify: 8
  tests, 8 pass.
- ✅ T027/AC2 — AGENTS.md mod-types bullet keeps where the version lives, that the workflow installs it, and how to
  refresh, pointing at the tool's header; the `check.yml` comment above the version step is removed; overlap clean on
  d37c0334's AGENTS.md (header).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T028 — Fix the review findings on T004's StrykerJS sandbox, mutate target and mutation workflow: pass

- ✅ T028/AC1 — both configs (d0af4fde) set `"tempDirName": "../../reports/mutation/calculus"`; the browser config
  has no `mutate` key; the Log records `tryRewriteReference`'s fixed `../..` from StrykerJS at v10.1.1.
- ✅ T028/AC2 — `packages/calculus/project.json` `mutate` runs `run {args.config} --mutate ../../{args.mutate}` with
  `options.config` `stryker.config.json` and `configurations.browser.config` `stryker.browser.config.json`; the Log
  records both measured interpolations; run 46517052032's log line 672 shows the browser one in CI.
- ✅ T028/AC3 — `mutate.yml` installs with `--with-deps --only-shell chromium`, names the artifact
  `mutation-<configuration>-<project>-<file>` through `jq --arg`, fails the listing step with `::error::` for
  `browser` with empty `files`; SHA pins unchanged, inputs reach shells only through `env`, `contents: read`, no
  concurrency group (comment line 3).

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T029 — Make the oracle-guard mod test's transcript fixtures absolute on every platform: pass

- ✅ T029/AC1 — `.claude/mods/oracle-guard/hooks/register.test.ts:115-151` builds the fixture folder from a
  `classic.SessionStart` hook's `$.plugin.root` (Windows form for a drive letter, else `/home/u/...`) and throws if
  the hook did not run; orchestrator Verify (`check:targets -c ci --projects=tooling`, including `test-mods`) exit 0;
  the Log records the `path.posix`/`path.win32` check.
- ✅ T029/AC2 — measured with `gh run view`: run 46516031867 at 889a767 (product tree equal to 731e23d, which contains
  73987c6) concluded success with `Check tooling` success; its log line 1147 shows `tooling:test-mods` passing;
  `docs/records/ci/first-run.md:24-30` records it.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T030 — Move this checkout's stale Nx native-cache entry aside after every install on Windows: pass

- ✅ T030/AC1 — `package.json` `"postinstall": "node tools/nx-native-cache.ts"`; `tools/nx-native-cache.ts:120-122`
  returns off Windows, `:51-57` renames an entry only when not fresh by size and mtime, `:124-139` turns any error
  into one stderr line; tests `:37`, `:54`, `:123`, `:158`; orchestrator Verify ran three `npm ci` with the postinstall,
  exit 0.
- ✅ T030/AC2 — the test at `:210` loads the binding through Nx in a child with a temporary cache folder and compares
  the computed entry with the file Nx wrote (Windows only); orchestrator Verify ran `node --test
  tools/nx-native-cache.test.ts` on Windows, exit 0.
- ✅ T030/AC3 — orchestrator Verify: `nx show projects`, `npm ci`, a second `nx show projects` without "Failed to
  copy native module", and a third `npm ci`, exit 0.
- ✅ T030/AC4 — AGENTS.md (b0b95747) adds a bullet naming the postinstall, the stale copy, the Windows lock and the
  failing `npm ci`; overlap clean (header).

Warnings (non-blocking):
- T030/AC3: the coder measured that the Nx daemon exits during `npm ci`, so the Verify does not keep a daemon alive
  across the install; the held-process case rests on the coder's scratch proof in the Log. Passed on the Verify the
  criterion names; the Verify needs a holder process to test the stated condition.
- The postinstall now runs on every Linux `npm ci` in CI; no check run after T030 is recorded yet.

Contract violations (blocking):
- none

## T031 — Record the first calculus mutation runs and the rewritten lineage in the CI records: pass

- ✅ T031/AC1 — `docs/records/mutation/calculus.md` (8c0128ac) has no `pending`; it states the Node.js run's score
  14.29, counts 2/12/0/0, survivors, shard and longest job (`:30-37`) and the Browser Mode run's result and launch
  finding (`:47-55`); figures match `gh run view` job times (24 s and 65 s).
- ✅ T031/AC2 — `docs/records/ci/first-run.md:22-23` names b382d50 for 2fdb98a and 731e23d for 889a767; measured:
  outside the moved record files the product trees are equal.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## Intent coverage

### SC1 — The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.: pass
- ✅ `docs/records/z3-spike.md:31-34` records all four outcomes as `yes` from the root install of z3-solver 5.4.1
  (T001/AC1, AC2). E1 (held-out, dispose idempotency) is assigned to T009's `packages/smt/src/z3-adapter.test.ts` by
  PLAN.md Held-out checks and is judged with T009 (SC1's co-owner, wave 3); N7 is dismissed.

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share (T002/AC1): `calculus` lists `typecheck`, `lint`, `test` and `test-browser` (orchestrator
  Verify). The `check`, `smt` and `interpreter` projects and the throwaway-file refusal are owned by T007/AC1, T007/AC4,
  T009/AC1 and T015/AC1 (PLAN.md Intent coverage) and are judged with those waves. E3 and N8 are dismissed.

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's log shows the Chromium launch.: fail
- ❌ Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's log shows the Chromium launch. — found: the browser-config run 46517052032 shows no Chromium launch line in its
  log (measured; `docs/records/mutation/calculus.md:53-55` records it as not counting). The per-package
  last-checkpoint runs are owned by T019 to T022, T024 and T025.
  fix: see T004/AC3; per T004's Approach the orchestrator records this as a milestone finding that reopens SC10 and
  SYNTHESIS's browser-config decision.

### SC11 — The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.: pass
- ✅ This wave's share: rows 6, 7, 11 to 16 amended (T003/AC1 to AC4), with `## Errata` lines in tickets 16, 20 and
  25; the overlap run on the seven amended files and on `packages/calculus/README.md` is clean at 8 words (header),
  which also holds N5 for these files. Row 2 is owned by T006 and the later package docs by T019 to T022. E15 is
  dismissed.

### SC12 — At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a pushed commit completes green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each store-dependent target and how it was handled.: fail
- ❌ At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a pushed commit completes green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each store-dependent target and how it was handled. — found: run 46516031867 (ubuntu-latest, all jobs success) logs only
  `nx run tooling:test:ci` and `nx run tooling:overlap:ci` (log lines 1144, 1146): a configuration name, not that the
  target was left out or why, which PLAN.md's surface contract requires ("names `tooling:test` and `tooling:overlap` as
  left out with their reason"). E16 holds (`cancel-in-progress: true`); N1 holds (`.gitignore:1` keeps the store out
  of the checkout, no copy step, the `ci` command echoes instead of running a stand-in). Only `calculus` exists in
  this wave; the four-package run is owned by T023/AC4 and T025/AC3.
  fix: see T005/AC6: print task output in the workflow's Nx step so the two echoed reason lines appear, push, and
  record them.

## Summary for orchestrator

- blocked findings:
  - `docs/records/mutation/calculus.md` (T004/AC3, T004/IF2, T004/IF3; SC10): no Chromium launch line in the
    browser-config run, survivors without dispositions, dispatch template, short pre-rewrite SHA, seconds not minutes.
    The launch part is the milestone finding T004's Approach names (reopens SC10 and the browser-config decision).
  - `docs/records/ci/first-run.md` plus `.github/workflows/check.yml` (T005/AC6, T005/IF2; SC12): the log
    does not print the left-out reasons or a browser launch line; the record lacks `- commit:` and `- longest job:`
    and keeps the failed run's lines. The `check.yml` change needs its workflow review before the push.
- repeat offenders: none (cycle 1)
- warnings worth a human eye: T030's Verify does not hold a live daemon across `npm ci`; SC3, SC11 and SC12 pass or
  fail here on this wave's share only, with the rest owned by later tasks per PLAN.md Intent coverage.
