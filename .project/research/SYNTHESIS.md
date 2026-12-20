# Synthesis

<!-- Written by the decider role. The planner treats Decisions as settled. -->

Scope: milestone M001, `core-calculus-and-check`. Intent: `.project/intent/INTENT.md`, approved 2026-11-30. Decided on
2026-11-30 from the one dispatched evidence file, `.project/research/evidence-stack.md`, and Lars's two rulings of the
same day, which are under User rulings. The program decisions in `.project/SYNTHESIS.md` stay in force and are not
repeated as decision blocks; this file decides the one open M001 choice, the `test-mods` target on the CI runner, with
the sub-choices the evidence opened, and gives the M001 planner one current list. "Measured" and "inferred" are marked
where a decision leans on either.

## Settled

- Program decisions — every block under Decisions in `.project/SYNTHESIS.md` holds for M001: the vendored runner
  tarball, mutation runs under Browser Mode, the versions and their pins, what the Browser Mode project runs, the two
  package test targets, the z3 lifecycle, the workspace setup with the first package, the panel dispatch, the restored
  oracle mod and the panel wrapper (`.project/SYNTHESIS.md`, Decisions)
- CI in scope — the GitHub Actions `npm run check` workflow is part of M001; this replaces the program synthesis's
  "Still unknown" line that accepted the risk because CI was out of the charter's scope (`.project/ROADMAP.md`, the
  re-slice note and M001 Scope: in; INTENT.md, Scope: in)
- What the `ci` configuration leaves out — the store-dependent targets, `tooling`'s `test` and `overlap`; each is
  printed in the run log, nothing runs against a stand-in, and everything else runs (Lars, 2026-11-30: "1-2: OK";
  `.project/ROADMAP.md`, M001 Open questions; INTENT.md, SC12 and N1)
- `typecheck` on the runner — it runs against the mod types committed as an explicit snapshot (Lars, 2026-11-30: "1-2:
  OK"; `.project/ROADMAP.md`, M001 Open questions)
- How a target is left out — a `ci` entry under the target's `configurations` that replaces its `command` with one that
  prints the target and its reason; `run-many --exclude` drops whole projects, so it would also drop `tooling`'s
  `typecheck` and `lint` (evidence-stack.md § A target without a `ci` configuration falls back to its default under
  `run-many -c ci`; § `run-many --exclude` excludes projects, not targets)
- The store and the runner — no store file and no text from it reaches a runner or a workflow log (INTENT.md, N1;
  AGENTS.md, Oracle firewall)
- The `claude` CLI on the runner — installing it there is allowed (Lars, 2026-11-30, under User rulings)
- `anthropics/claude-code-action` — not added in M001: Lars put it later and only if needed, with spend avoided, and
  `test-mods` makes no model call (Lars, 2026-11-30, under User rulings; evidence-stack.md §
  `anthropics/claude-code-action` runs a model and is not needed for `test-mods`)
- Workflow shape — x64 Linux runner, every push, a later push to the same branch cancels the earlier run, Chromium for
  the Browser Mode projects and z3 for the solver tests (INTENT.md, SC12 and E16; `.project/ROADMAP.md`, M001 Scope:
  in)
- Nx flags — the workflow passes neither `--skip-nx-cache` nor `NX_DAEMON=false` (INTENT.md, Scope: out; AGENTS.md, Nx
  workspace)
- Logical constants — `constant('X')` and `entry(x)` ship in M001 and Morgan's `con` block is out entirely (INTENT.md,
  Open questions and Scope: out; ticket 43, "Logical constants")
- Milestone order — M001 is not thinned (Lars, 2026-11-30: "2: OK"; INTENT.md, Scope: out)
- Proof that the browser-config StrykerJS run used Chromium — its initial test run passes with a test that passes only
  in Chromium, so StrykerJS stops unless Vitest ran there; no launch line is read from the log, and new tasks carry the
  test and the mutation record (INTENT.md, SC10 and C6)
- Where the builder refuses a logical constant — anywhere in a statement or a guard: an assignment target, an assigned
  value, a local declaration's value, a guard; a test that assigned a constant names it in a condition instead, in new
  tasks (INTENT.md, SC4 and C7)
- Definedness in `wp` — the domain condition joins the rest with `cand` (Gries §9.1, per the oracle), and once it does,
  `smt` emits an implication's definedness as strictly as `calculus` `definedness`; the `calculus` change lands before
  the `smt` one (Lars, 2026-12-05: "2: OK"; wave 4 cycle 1 review)
- Precondition facts a loop obligation assumes — those about names that nothing before the loop or in its body assigns
  (Lars, 2026-12-05: "2b, spec line 277: OK"; `tracker/first-slice/spec.md`, Implementation Decisions)
- A refuted variant step whose body reaches no state from the counterexample (it aborts, meets an undefined value or a
  false assertion, reaches a specification statement, or holds a loop that passes `check`'s step bound) stays
  `refuted` with `counterexample` and, where the variant is defined there, `variantBefore`, and leaves out `after` and
  `variantAfter`; a body that reaches a state reports all of them. Such a state really refutes the obligation: the
  bound-decrease condition is a total-correctness `wp` condition, false where the body aborts or is undefined (Gries
  Ch.8, Ch.9, Ch.11 theorem 11.6, per the oracle, an inference from the definitions). INTENT SC6 holds unchanged
  (Lars, 2026-12-05: "1-2: OK"; wave 5 cycle 1 review, T044)
- A refuted variant step reports `after` and `variantAfter` only for a reached state where the variant is not lowered;
  a nested loop in the body follows every open guard. When every state the body reaches lowers the variant, the step
  is refuted only because a nested loop's invariant fails on entry (`calculus` stands a nested loop in by its
  invariant): the result stays `refuted` with `counterexample` and `variantBefore`, and the nested loop's own
  obligations name the cause (Lars, 2026-12-05: "1: OK"; wave 5 cycle 2 review, T045)
- T018 acceptance 2 and required test 12 — no program has zero obligations, because `obligations` always yields the
  postcondition obligation; the criterion is met by `check` never returning an empty result list and never reporting
  a refused result as proved (Lars, 2026-12-05: "1-2: OK"; wave 6 cycle 1 review warning)
- The flaky nested-loop test in `packages/check/src/loops.test.ts`, the missing `z3-solver` cache input of `check`'s
  test targets, and the npm audit / `nx migrate` chore go into a plan-only build recovery that adds fix waves only and
  no success-criterion coverage, before wave 7 (Lars, 2026-12-05: "1-2: OK"; wave 6 cycle 1 review, PLAN.md CI
  evidence item 3)

## Decisions

### The `test-mods` target on the runner

- **Decision**: `test-mods` runs on the runner in every push's run, unchanged. It gets no `ci` configuration, so under
  `-c ci` it falls back to its default command and runs its four `claude plugin` commands against a CLI that the
  workflow installs. The job holds no secret and no login, and makes no model call. The run log names only `test` and
  `overlap` as left out. If the first Linux run shows one of the four commands failing for a reason the workflow cannot
  fix, the runner-up applies and the log then names `test-mods` with that reason.
- **Runner-up**: Leave `test-mods` out under `ci` with a printing command, as `test` and `overlap` are. It spends
  nothing either, but it lost on three counts: the ruling leaves out the store-dependent targets and runs everything
  else, and `test-mods` reads nothing from the store; Lars allowed the install that removes its only obstacle; and
  left out, the two mods' manifest checks and their 24 tests would run on one machine only.
- **Evidence**: evidence-stack.md § `test-mods` runs four `claude plugin` commands and reads nothing from the store; §
  `claude --version` and `claude plugin validate` run with no login and no credential (measured); § `claude plugin
  test` passes with no login and no credential (measured by the coordinator); § A target without a `ci` configuration
  falls back to its default under `run-many -c ci`; § A runner run needs no interactive session for `test-mods`; the
  mod types matter only to `typecheck`
- **Confidence**: medium — all four commands were measured with no credential on Windows only; Linux x64 was not run,
  so the first runner run, or a container rehearsal before it, is the check

### How the runner gets the CLI

- **Decision**: One workflow step runs the official install script with an exact version as its argument, before the
  step that runs the check. The script installs under the runner user's home folder, outside the checkout; the step
  appends that `bin` folder to `GITHUB_PATH`. A following step fails the job unless `claude --version` prints the
  pinned version. The CLI is not a dependency in any `package.json`.
- **Runner-up**: `npm install -g @anthropic-ai/claude-code` at an exact version. It works the same way and lost because
  upstream calls the npm route deprecated, while the script checks the binary's SHA-256 against the release manifest.
  A root `devDependencies` entry lost outright: it would add about 400 MB to every local and CI install.
- **Evidence**: evidence-stack.md § The official Linux install route is `install.sh`, which takes a pinned version; npm
  is deprecated; § The Linux x64 binary is about 402 MB per install
- **Confidence**: medium — the script was read, not run; "installed globally" in Lars's ruling is read as "for the
  runner's user, outside the repository" (inferred)

### The CLI version pin

- **Decision**: The workflow names one exact CLI version, never `stable` or `latest`. It is the version of the CLI that
  wrote the committed mod-types snapshot, so `typecheck` (which reads the snapshot) and `test-mods` (which runs the
  binary's own test kit) describe the same CLI. The pin and the snapshot move together, in one commit of their own.
- **Runner-up**: The `stable` or `latest` channel. It lost because the runner's CLI would then change from day to day:
  a CLI release could turn a run red with no change in the repository, and the `claude --version` input would take a
  value no commit records.
- **Evidence**: evidence-stack.md § The official Linux install route is `install.sh`, which takes a pinned version; npm
  is deprecated; § A runner run needs no interactive session for `test-mods`; the mod types matter only to `typecheck`
- **Confidence**: medium — an exact version is what the evidence supports; tying it to the snapshot's writer is the
  decider's inference, and whether the script still serves an older exact version was not measured

### Caching the CLI install

- **Decision**: The first version of the workflow downloads the CLI in every run and keeps no `actions/cache` entry for
  it. The first green run's install step duration goes into the milestone's records; a cache keyed on the pinned
  version is added only if that duration is a real share of the run.
- **Runner-up**: An `actions/cache` entry keyed on the pinned version from the start. It lost because install time on
  a runner was not measured, the folders the script writes beyond its `bin` folder were not measured either, and a
  cache restore is itself a download of about the same size that also takes from the repository's cache allowance
  (the last point is inferred).
- **Evidence**: evidence-stack.md § The Linux x64 binary is about 402 MB per install; § The official Linux install
  route is `install.sh`, which takes a pinned version; npm is deprecated
- **Confidence**: medium — the size is measured and the time is not; the choice is cheap to reverse, and the first
  run's step timing settles it

### The Nx cache and the `claude --version` input on the runner

- **Decision**: The workflow does not restore `.nx/cache` between runs: every run starts with an empty Nx cache and
  runs every target. The `claude --version` runtime input stays as it is on `typecheck`, `lint` and `test-mods`, with
  no runner-specific form. On the runner its value is the pinned version's `--version` line, and with no cache carried
  it decides nothing across runs.
- **Runner-up**: Restore `.nx/cache` with `actions/cache`. It lost because no measurement says the run is slow, a
  replay would report a target green without running it on the runner, and a carried cache would first need inputs
  for the runner facts no target hashes today. It can be taken up when a measured run time asks for it.
- **Evidence**: evidence-stack.md § The runtime value matters on the runner only if the Nx cache is carried between
  runs; § A missing `claude` binary does not fail a `runtime` input; Nx hashes the shell's error text; § A target
  without a `ci` configuration falls back to its default under `run-many -c ci`
- **Confidence**: high — the hashing and the missing remote cache were read from source at the installed Nx version

## For the planner

- **Wave-1 blockers**: In this order; items 1 to 5 are the program synthesis's list, items 6 and 7 are new.
  1. Before the plan panel, outside the wave order: the commit that restores `.commandcode/mods/oracle/` with `npm run
     check` exiting 0; the read-only wrapper around `cmdc -p` with its tests, one of them showing the child's shell
     tool stays blocked; one panel file produced through the wrapper; the vendored `@layzee/stryker-node-test-runner`
     tarball and an uncached `mutate` target on `tooling`.
  2. The z3 spike from the repository's own install of `z3-solver` 5.4.1: SMT-LIB text loaded into a high-level
     solver, one unsat, one sat with its model, one timeout read as unknown, `killThreads`, a clean exit. On failure
     the charter's fallback applies, the adapter takes the low-level call alone, and only "proved by the solver"
     waits.
  3. The Nx generator dry run and `nx show project calculus`; the hand-written `project.json` is the decided fallback.
  4. One Vitest Browser Mode run in this workspace under the heavy-run lock, with the Chromium install step.
  5. One StrykerJS run per Vitest config on `calculus`; the browser-config run counts when its initial test run passes
     with a test that passes only in Chromium (INTENT.md, SC10 and C6).
  6. The `ci` configuration proved locally before any push: the `ci` run on this machine exits 0, prints `test` and
     `overlap` with their reasons, and runs `test-mods`; the mod-types snapshot is committed and `typecheck` passes
     from a checkout that has no engine-written types.
  7. The Linux x64 check of the medium-confidence CLI decisions. The remote run needs a push, which waits for Lars, so
     a rehearsal comes first where it is cheap: the install script with the pinned version and the four `test-mods`
     commands in a Linux container, from an export of tracked files only, so that no store file is in it. The first
     pushed run is the measurement that counts for SC12.
- **Walking skeleton**: Unchanged from the program synthesis. One program value, a single assignment with its
  specification, built through the `calculus` builder, its obligation computed, and `check` returning "proved by rule"
  with its premises at the `check` seam, in one test file that passes in the Node.js project and in the Browser Mode
  project, with `calculus` and `check` tagged, the boundary rule on, and `npm run check` exiting 0. The CI workflow
  joins the skeleton as soon as that test exists: the same commit range, pushed by Lars, runs green on the runner with
  the two left-out targets named. The path then grows one decider at a time: the solver through `smt`, a declared
  domain, sampling, then the interpreter.
- **Pitfalls → tasks**: each known trap and the task that must avoid it. CI traps first, then the program synthesis's
  traps that fall in M001.
  - `npm run check` holds the target list in one script, and extra arguments to it reach only `nx format:check` → the
    workflow task keeps one target list; the `ci` run adds only the configuration, so a target added to `npm run
    check` reaches CI without a second edit.
  - SC12 asks the log to name each store-dependent target and how it was handled → the `ci` command of `test` and of
    `overlap` prints the target's name and its reason and exits 0; both targets are uncached, so the line appears in
    every run. The printing command runs under `sh` and under `cmd`.
  - `test-mods` must not gain a `ci` configuration by analogy → the workflow task leaves it alone and its review
    checks the log shows the four commands running.
  - A failed install leaves `typecheck` and `lint` green, because Nx hashes the shell's "not found" text → the
    workflow task adds the step that compares `claude --version` with the pin before the check runs.
  - The engine rewrites the mod types in place, and a `.gitignore` inside each `types/` folder hides them → the
    snapshot task decides where the committed snapshot lives and how `typecheck` and `node tools/mod-types-hash.ts`
    read it on a runner, and a local check fails when the snapshot and the live types differ.
  - The mod types change with the connected MCP tools, so a snapshot can carry the names of private tools (inferred
    from AGENTS.md, Nx workspace) → the snapshot task reads the snapshot for private names before committing it
    (INTENT.md, N6).
  - The install script is fetched at run time and is not itself pinned → the workflow task gives the job `contents:
    read` only and no secret, and the security review reads the workflow file.
  - The CLI may write to its config folder or reach the network on the runner (not measured) → the workflow task
    records what the first run shows; no credential is added to make a command pass.
  - A store file must never reach a runner → the workflow task uploads no artifact from the checkout and adds no step
    that copies files in; the rehearsal uses tracked files only.
  - The CLI pin and the snapshot can drift apart → one commit moves both, and AGENTS.md's Nx section says so in the
    change that adds the workflow, with the `ci` configuration and its two left-out targets.
  - Chromium on a Linux runner may need system libraries that the local install step does not fetch (not measured) →
    the workflow task finds this at the rehearsal or the first run and records the install command used.
  - z3 and Browser Mode were measured on one Windows machine only → the first runner run is their Linux measurement;
    a failure there is a finding, not a reason to leave a target out.
  - One z3 call at a time, and no mixing of API styles → the `smt` adapter task: one style, each call awaited, a test
    that two decisions requested together both settle.
  - A call without a timeout keeps the process alive for 600 s → the `smt` budget task sets z3's timeout on every
    call, and the adapter's dispose function calls `killThreads` and is safe to call twice (INTENT.md, E1).
  - Each test file pays z3's start-up → the `smt` test task keeps solver tests in one or two files, Node.js project
    only, each named with its reason in the Vitest config.
  - 2 GB reserved per z3 instance → the `check` Workers task keeps parallel checking off by default; harvested test
    12 covers zero Workers, and Workers give exactly the sequential results (INTENT.md, E10).
  - A sampled, bounded, unknown or refused result read as proved → every decider task keeps the seven results apart
    and puts premises on every proved result; the review checks it (INTENT.md, N2 and N4).
  - An install without a version fetches TypeScript 7 → every install task names exact versions.
  - A repacked tarball keeps the name `-0.0.0.tgz` → the pin task puts the source commit in the tarball's folder.
  - Open StrykerJS runner issues on Windows, Browser Mode and Vitest 5 → the first `mutate` task reads its first score
    for those symptoms and never runs with debug logging.
  - Browser runs are emulated x64 and heavy on the development machine → `test-browser` and `mutate` tasks take the
    shared lock; red-green cycles run `test`.
  - A boundary rule with one package cannot fail → the task that adds `check` shows lint refusing a forbidden import
    once, in a throwaway file.
  - The root `lint` target ignores `packages/` and the root tsconfig does not include it → the setup task adds the
    ESLint block and a tsconfig per package, and proves both with `nx show project`.
  - A cached package target with a missing input replays stale → each `test` and `test-browser` target lists its
    files, the named inputs and an `externalDependencies` entry per loaded package; a second `npm run check` with no
    change replays them and reruns `tooling`'s `test` and `overlap` (INTENT.md, E13).
  - The panel wrapper's child exits non-zero or is stopped → the wrapper task exits non-zero and leaves no partial
    panel file (INTENT.md, E2).
  - A panel resolved from several deepseek slugs picks another model, and `off` in PLAN.md disables it silently → the
    plan names one slug and leaves the `review_panel` line out.
  - Prose written from an oracle answer can carry overlap → every README, package doc and `ATTRIBUTION.md` task runs
    `node tools/source-overlap.ts` on its files, and a doc with a claim about a source passes an oracle-reviewer gate.
  - Docs-audit fix-doc rows are still open → one docs task in the first wave amends rows 2, 6, 7 and 11 to 16 in
    place with Errata lines; row 12 cites the re-check at 8.73.0.
  - Everything committed is public → every task keeps private names, local user paths and any work address out of
    files, commit messages and commit identity (INTENT.md, N6).

## User rulings

- What the `ci` configuration does on a runner → Lars, 2026-11-30: "1-2: OK", on Claude's recommendation that a `ci`
  configuration leaves out the store-dependent targets (`test` for the oracle hooks, and `overlap`), prints each
  left-out target in the run log and uses no stand-ins, and that `typecheck` runs against a committed mod-types
  snapshot.
- Whether the `claude` CLI may be on a runner → Lars, 2026-11-30: "You may install the `claude` CLI globally in CI and
  later we can add the `anthropics/claude-code-action` GitHub Action with an OAuth token for my personal Pro plan if
  needed (avoid spend if possible)".
- Which program runs the DeepSeek review panel while Command Code has no credits → Lars, 2026-11-30: "I don't have
  any Command Code credits remaining on my plan.", "You could use `opencode` instead if it has a supported review
  panel model" and "It will be another ~2 weeks before I have Command Code credits. This must not block us from making
  progress." A `cmdc -p` probe that day failed with "insufficient credits" (exit 10, no model call). OpenCode 2.0.29
  serves `opencode/deepseek-v4.1-flash-free`, which `review_panel.py resolve` places in the `deepseek` family
  (status `ready`), so the panel family stays `deepseek` and the program decision "Review panel dispatch" changes only
  in its child command: `node tools/opencode-panel-child.ts` with OpenCode's permissions set to deny every action but
  read, glob and grep, and to deny directories outside the sidecar (measured: no shell, write or edit tool offered; an
  outside read refused). OpenCode does not load the Command Code oracle mod; the sidecar holds no store, the outside
  directory rule keeps the primary checkout out of reach, and the orchestrator runs `node tools/source-overlap.ts` on
  each family file before merging it. The `cmdc` wrapper stays for when credits return.
- What the review panel does when a harness is unavailable → Lars, 2026-11-30: "Add project-scope rules/references
  about a fallback chain for the review panel in this order: - Command Code - OpenCode - Turned `off`". The chain is in
  `references/review-panel.md`, with AGENTS.md pointing to it. It replaces the program decision's "never `off`": PLAN.md
  now reads `- review_panel: detected`, so the orchestrator advertises only the DeepSeek slug of the first harness that
  works, or none, and an unavailable harness gives a skip receipt instead of a blocked wave (measured with
  `review_panel.py resolve`: `detected` with no slug or a non-DeepSeek slug returns `skipped`, and with either DeepSeek
  slug returns `ready`). The retry counts and waits in the reference are Claude's defaults.
- Where heavy runs happen → Lars, 2026-11-30: "Delegate heavy runs to CI" and "CI jobs that run for more than 15
  minutes should be sharded/binned/chunked". Recorded as a rule in AGENTS.md, Nx workspace. It replaces INTENT.md's
  Scope: in line "Recorded runs on this machine: ... under the heavy-run lock" and every task that runs `test-browser`,
  `mutate`, a Docker rehearsal or a full `npm run check` under the heavy-run lock.
- How CI runs cancel → Lars, 2026-11-30: "CI jobs should cancel in-progress CI jobs on the same branch. Add an
  on-demand trigger CI job for mutation testing a specific ref that intentionally doesn't cancel in-progress on-demand
  CI job runs." The first half matches the decided workflow shape (Settled, "a later push to the same branch cancels
  the earlier run"). The second is `.github/workflows/mutate.yml`, added before the plan's CI task.
- No decision in this file is marked NEEDS-USER: the rulings and the evidence settle the open choices.

## Still unknown

- Whether the four `test-mods` commands pass on Linux x64 with no credential — wave-1 spike: the container rehearsal,
  then the first pushed run
- How long the CLI install step takes on a runner, and which folders the script writes — measured at the first run;
  decides whether a cache is added
- Whether the CLI reaches the network or updates itself during a run — accept risk; recorded from the first run's log
- Whether the install script still serves the pinned version when it is no longer the newest — checked at the
  rehearsal; if not, the pin and the snapshot move forward together
- Whether `tooling`'s `test` holds files that do not read the store and could run on a runner — accept risk; the
  ruling names the whole target, and splitting it is a later change for Lars to rule on
- Whether headless Chromium needs extra system libraries on the runner, and z3 and Browser Mode on Linux x64 — the
  first pushed run
- Whether the panel child's shell tool is blocked when `cmdc -p` runs without a write grant — wave-1 spike with the
  wrapper, before the first panel that counts
- Which of `tooling`'s targets the restored `.commandcode/mods/oracle/` folder must join — settled by `npm run check`
  in the restore commit
- A full `dispatch_driver.py panel` run with the wrapper as its child — checked at the milestone's first wave panel
- SMT-LIB text loaded into z3's high-level solver — wave-1 spike (the z3 spike)
- Which Nx generator and plugin create a package that fits type stripping and `noEmit`, and whether Vitest targets
  are inferred or written out — wave-1 spike
- Vitest 5 Browser Mode in this workspace, and StrykerJS with Vitest 5 on the Browser Mode config, its initial test
  run passing with a Chromium-only test (INTENT.md, SC10 and C6) — wave-1 spikes
- The two readings at medium confidence that set success criteria for every milestone (Node.js-only test files, and
  cached package tests) — accept risk; INTENT.md's SC9 and Scope: in state both, and Lars approved the intent
- SC12 itself — checked only after Lars pushes; no task pushes
