# Synthesis

<!-- Written by the decider role. The planner treats Decisions as settled. -->

Scope: the Nuenen program. Intent: `.project/CHARTER.md`. Decided on 2026-11-23 from the four dispatched evidence
files, the codebase evidence, the docs audit and the three specs. Lars ruled on the two items that were his to
decide on 2026-11-23; his words are under User rulings. "Ticket" means a file under `tracker/composition/issues/`.

## Settled

- Scope — both specs are in: `@nuenen/lint` and steps 1 to 3 of the first slice; steps 4 to 6, browser parsing, the
  z3 adapter in a browser, the plugin, exact decimals, the mark, publishing and CI are out (CHARTER.md, Full scope)
- Names — `@nuenen/` plus the package name, the `nuenen` command, `nuenenRuntimeChecks`, Dijkstra in each README's
  first line, the three npm keywords, one `ATTRIBUTION.md` per package that draws on a work (CHARTER.md, Constraints)
- Package set and dependency table — as the design spec lists them (`tracker/composition/spec.md`, Dependencies)
- The calculus — one representation through the builder, the transformers, loop obligations from invariant and
  variant, the variant over natural numbers in this slice (`tracker/first-slice/spec.md`, Implementation Decisions)
- Results — the closed set of seven, premises on every proved result (`tracker/first-slice/spec.md`, Implementation
  Decisions; `tracker/composition/spec.md`, Results and their premises)
- `lower` — its inputs and outputs, the allowlist, the first-slice subset, fresh names, the boundary check, one
  acceptance function shared with the `verifiable` rule (`tracker/first-slice/spec.md`, Implementation Decisions)
- Contract calls — arrow functions, the body order, `ensures` never run at run time, the three check levels
  (`tracker/first-slice/spec.md`, Implementation Decisions)
- `cli` — the `check` subcommand, the proof manifest beside the checked file, a stale digest fails, replay of
  counterexamples against the real function or the interpreter (`tracker/first-slice/spec.md`, Implementation
  Decisions)
- `check` — reads and writes no files, fast-check samples, Workers give the sequential results, `smt` loaded only
  when an obligation needs it (`tracker/first-slice/spec.md`, Implementation Decisions)
- Parser — typescript-estree on TypeScript 6.0.3; the TypeScript 7.1 API is a later adapter
  (`tracker/composition/spec.md`, `lang-typescript`)
- Test seams — the command, `check` on a program value, `lower` on a module tree, the `testing` Vitest API, and for
  lint typescript-eslint's RuleTester through the exported config (both build specs, Testing Decisions; Lars,
  2026-11-23: "Test seams for the first slice: OK")
- Required tests — the 15 harvested tests at their named seams, written fresh, no code copied from the tag
  `archive/command-code-arena` (`tracker/first-slice/spec.md`, Required tests harvested from the Command Code branch)
- Test runner — Vitest 5 for packages, one test file in a Node.js project and a Browser Mode project on Playwright's
  headless Chromium; `tooling` keeps `node:test`; `bench` for benchmarks, `node:bench` for a timing limit in a test
  (ticket 21, "Test runner, browser testing and benchmarks")
- Mutation-testing shape — `@stryker-mutator/vitest-runner` with the core at the same version, one Vitest config
  file per environment beside the config that holds both projects, default mutators, an uncached `mutate` target per
  package, one run per checkpoint, lz-node-test's runner for `tooling` (ticket 22, "Mutation-testing setup";
  CHARTER.md, Constraints)
- Build order inside the slice — steps 1, 2, 3, and the stop-and-rethink rule when the agreement test finds a
  lowering defect no test of `lower` pins down (`tracker/first-slice/spec.md`, Implementation Decisions)
- Lint package shape — a flat config plus written rules, strict by default with named opt-outs, no autofix, no
  rules on `this`, bitwise operators or `number` arithmetic, tested in Node.js only (`tracker/structure-lint/spec.md`)
- Reused rule names — all twelve exist and none is deprecated at ESLint 10.13.0 with typescript-eslint 8.73.0 and at
  10.15.0 with 8.74.0 (evidence-domain.md § every reused rule exists, none is deprecated, at both version pairs)
- RuleTester fit — `@typescript-eslint/rule-tester` 8.73.0 runs typed and untyped cases under Vitest 5.1.1, ESLint
  10.13.0 and TypeScript 6.0.3 (evidence-stack.md § `@typescript-eslint/rule-tester` 8.73.0 runs under Vitest 5.1.1,
  ESLint 10.13.0 and TypeScript 6.0.3)
- Installed toolchain — Node.js 26.12 or later for the workspace, Nx 24.0.6, TypeScript 6.0.3 plus the 7.1 beta as
  `@typescript/native` for `typecheck`, ESLint 10.13.0, typescript-eslint 8.73.0, all pinned exactly
  (evidence-codebase.md, Map; CHARTER.md, Constraints)
- z3 on this machine — `z3-solver` 5.4.1 runs under Node.js 26 on Windows ARM64 with no flags, so the charter's
  fallback is not triggered; the spike still comes first (evidence-pitfalls.md § z3-solver 5.4.1 runs on Node.js 26
  on Windows ARM64 with no flags; CHARTER.md, Constraints)
- Releases — one fixed version while 0.x through Nx Release, driven by Conventional Commits; publishing is Lars's
  action and never a milestone task (ticket 25, "Publishing and documentation"; CHARTER.md, vetoes)
- Decisions record — `docs/adr/` does not exist yet and is created with the first ADR; binding decisions so far
  live in the tracker (evidence-codebase.md § `docs/adr/` referenced by AGENTS.md does not exist; DOCS-AUDIT.md,
  row 2)
- Docs-audit rulings — rows 2, 6, 7, 11 to 16 fix-doc in place, row 4 fix-code with the first package, the rest
  accept-drift (DOCS-AUDIT.md, User rulings; CHARTER.md, Constraints)
- Working method — test-first through lz-tdd, the review skills per milestone, subagents as model-and-effort types,
  pushes and merges on Lars's word, no `--skip-nx-cache` and no `NX_DAEMON=false` (CHARTER.md, Constraints and
  vetoes)
- Review panel model — DeepSeek V4.1 Flash run by Command Code, spend pre-approved for `review_panel` only, and no
  second panel family (CHARTER.md, Constraints and Corrections; Lars, 2026-11-23: "GLM ledger entry: No")
- Firewall — no agent outside the oracle agents opens the store; source claims come from oracle answers;
  `node tools/source-overlap.ts` runs on prose written from one (AGENTS.md, Oracle firewall)

## Decisions

### Pinning the private StrykerJS packages

- **Decision**: Pin by a vendored tarball built at a named commit. Clone the source repository at the commit, run
  `npm ci`, build the package with Nx, `npm pack` it, commit the tarball under `vendor/` in a folder named after the
  repository and the commit, and depend on it from the root `devDependencies` as a `file:` path, so that
  `package-lock.json` records `resolved` and a sha512 `integrity`. The recipe goes in a short README beside the
  tarball; no script until a second re-pin. The first pin is `@layzee/stryker-node-test-runner` from lz-node-test
  at `a78a56c`, added in the first change that edits `node:test`-tested code (`tools/`, the hooks, the mods),
  together with a `mutate` target on `tooling`. A mutator or plugin of lz-node-test is pinned the same way only when
  a run needs it, with each sibling tarball and an `overrides` entry. No stryker-playwright-runner package is
  pinned: nothing in the charter's scope drives Playwright tests or Storybook directly, and Vitest Browser Mode runs
  under StrykerJS's own Vitest runner.
- **Runner-up**: A sibling checkout named by an `LZ_NODE_TEST_RUNNER` environment variable, as lz-gardener and lz-oop
  do (ticket 05, "Toolchain facts"). It lost because the packages load a git-ignored `dist/` that was measured older
  than its `src/`, so the pin would name no commit and carry no integrity hash. An npm git dependency is not
  available at all: npm's git form cannot select a package inside a monorepo.
- **Evidence**: evidence-stack.md § npm's git dependency form cannot select a package inside a monorepo; § the
  packages ship only a built `dist/`, which git does not hold, and the local `dist/` folders are stale; §
  build-at-commit, `npm pack`, and a `file:` tarball dependency works and records an integrity hash; § a tarball of a
  package with a sibling `@layzee/*` dependency needs the sibling tarball plus an override; § tarballs at a fixed
  0.0.0 name collide across repacks
- **Confidence**: high — the route was measured end to end for lz-node-test; the commit-named folder is inferred from
  the repack collision the sibling repository documents

### Mutation runs under Vitest Browser Mode

- **Decision**: The code wins over the docs line: StrykerJS 10.1.1's Vitest runner is used for the Browser Mode
  config as well. Every package's mutation gate is the run on its Node.js Vitest config. A run on the browser config
  is added only for a package whose code differs in a browser (ticket 22), and it counts only after its log, at the
  default log level, shows the Chromium launch. The first mutation run of the first package checks for the symptoms
  of the open runner issues before its score is recorded: no `--logLevel debug` (issue 6272), Vitest's `isolate`
  left at its default (issue 6329), and a `NoCoverage` mutant on covered code or a survivor after a bail read as a
  runner defect first (issues 6329 and 6335). No TypeScript checker plugin. `@nuenen/lint` and `cli` mutate on the
  Node.js config only; `tooling` mutates with the pinned lz-node-test runner.
- **Runner-up**: Take the docs line as authoritative and keep StrykerJS away from Browser Mode. It lost because the
  runner's code, its integration test and its e2e case at tag `v10.1.1` run Browser Mode, ticket 22's spike got the
  same score under both configs, and Lars corrected the docs line on 2026-11-22 (ticket 05): "StrykerJS _can_
  mutation-test under Vitest Browser Mode despite what its outdated docs say."
- **Evidence**: evidence-stack.md § StrykerJS 10.1.1's Vitest runner supports Browser Mode in code and tests; its
  docs say the opposite; § StrykerJS 10.1.1 added Vitest 5 support, but its own suite runs Vitest 4.1; § open
  StrykerJS Vitest-runner issues touch this setup; ticket 22, "Mutation-testing setup"
- **Confidence**: medium — Vitest 5 Browser Mode under StrykerJS has no upstream test and the spike did not confirm
  the browser launch; verify at the first browser-config run

### Versions and where they are pinned

- **Decision**: Root `devDependencies` hold the test and build tools at exact versions, each added in the change
  that first uses it: `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1, `playwright` 1.65.1, `fast-check` 4.11.0,
  `z3-solver` 5.4.1, `@typescript-eslint/typescript-estree` 8.73.0, `@typescript-eslint/rule-tester` 8.73.0,
  `@typescript-eslint/utils` 8.73.0, `@stryker-mutator/core` 10.1.1 and `@stryker-mutator/vitest-runner` 10.1.1.
  Vite arrives as Vitest's peer (8.3.8 in the lockfile) and gets no line of its own. typescript-estree stays at
  8.73.0, in step with the installed typescript-eslint; every `@typescript-eslint/*` package and `typescript-eslint`
  move to 8.74.0 or later together, in one upgrade commit of their own. `typescript` stays at exactly 6.0.3, and no
  install command names it without a version. Package manifests declare what a user needs, with caret ranges from
  the measured version: `check` and `testing` depend on `fast-check`; `lang-typescript` depends on
  `@typescript-eslint/typescript-estree`; `smt` names `z3-solver` as an optional peer, so the root pin is what
  installs it for the workspace's tests; `testing` names `vitest` as a peer; `lint` and `lint-calculus` name `eslint`
  and `typescript-eslint` as their only peers. Playwright downloads the x64 headless Chromium (build 1255, already
  on this machine); a fresh machine runs `node node_modules/playwright/cli.js install chromium-headless-shell`.
- **Runner-up**: Move to typescript-eslint 8.74.0 first and take typescript-estree 8.74.0. It lost because the rule
  sets are identical between the two versions, 8.73.0 is already in the lockfile so it adds no second copy, and
  rule-tester pins `parser` and `typescript-estree` to its own exact version, so a mixed set installs two copies.
- **Evidence**: evidence-stack.md § the first slice's packages install cleanly on Windows ARM64 at these versions; §
  Vitest 5.1.1, its Playwright provider and Playwright 1.65.1 are the current releases, and their peers fit the
  workspace; § Playwright has no Windows ARM64 browser build; it runs the x64 Chromium; § ESLint 10 and TypeScript 6
  are no longer pre-releases, and `typescript@latest` is now 7; evidence-domain.md § installed and latest versions;
  evidence-pitfalls.md § z3-solver 5.4.1 runs on Node.js 26 on Windows ARM64 with no flags
- **Confidence**: high — the set was installed together and measured; the caret ranges in package manifests are the
  decider's inference and matter only at the first publish

### What the Browser Mode project runs

- **Decision**: A package's test files run in both Vitest projects unless they need something the charter keeps out
  of browsers. These run in the Node.js project only: files that parse TypeScript (so most of `lang-typescript`
  and the agreement test of `testing`), RuleTester files (`@nuenen/lint` and `lint-calculus`), the z3 adapter's tests
  in `smt`, and all of `cli`. Program criterion 6 is read as "every browser-capable test passes in Chromium", with
  `@nuenen/lint` tested in Node.js only, as its spec says. Each Node.js-only file is named in the package's Vitest
  config with its reason, so the exclusion is visible in review.
- **Runner-up**: The literal reading of criterion 6: every package except `cli` passes all its tests in Chromium. It
  lost because the charter itself vetoes parsing TypeScript and the z3 adapter in a browser, the lint spec says its
  package tests in Node.js and RuleTester needs no browser, and the two type-aware rules need a project service that
  reads the project from disk (the last point is inferred, not measured).
- **Evidence**: evidence-domain.md § the two type-aware rules are not in typescript-eslint's presets;
  evidence-pitfalls.md § z3 under Vitest 5.1.1 passes and exits in all three pools, adding about 0.5 s per run;
  CHARTER.md, vetoes and criterion 6; `tracker/structure-lint/spec.md`, Testing Decisions;
  `tracker/first-slice/spec.md`, Out of Scope
- **Confidence**: medium — a reading of the charter's own text; it sets the success criteria of the step 2 and lint
  milestones, so the checkpoint should show it to Lars

### Package test targets

- **Decision**: Each package gets two Nx targets over one test suite: `test` runs the Vitest Node.js project and
  `test-browser` runs the Browser Mode project (`cli` and `@nuenen/lint` have no `test-browser`). `npm run check`
  gains `test-browser` in its target list, and AGENTS.md's line about the command changes in the same commit. Both
  targets are cached with explicit inputs: the package's files, the named inputs, and an `externalDependencies`
  entry for `vitest`, `vite`, `@vitest/browser-playwright`, `playwright` and each package the tests load. The
  `tooling` project's `test` and `overlap` stay uncached, because they read the store. `test-browser` and `mutate`
  are heavy runs and take the shared lock; `test` is not, so a red-green cycle runs `test` alone.
- **Runner-up**: One `test` target that runs both projects. It needs no change to `npm run check`, but every
  red-green cycle would start an emulated x64 Chromium and wait for the heavy-run lock, which another session held
  through the whole research window.
- **Evidence**: evidence-stack.md § Playwright has no Windows ARM64 browser build; it runs the x64 Chromium; § the
  Vitest 5 Browser Mode run itself was not measured; evidence-codebase.md § Several checks cannot run without the
  git-ignored store or the `claude` CLI; ticket 21, "Test runner, browser testing and benchmarks" (17.1 s cold and
  7.9 s warm for one browser run)
- **Confidence**: medium — caching package tests reads the charter's "`test` and `overlap` stay uncached" by its
  stated reason in AGENTS.md (both read the store); the checkpoint should show that reading to Lars

### The z3 lifecycle in the smt package

- **Decision**: The z3 adapter owns one z3 instance per process or Worker, created on the first obligation that
  needs the solver and reused after it. It uses the high-level API only: one solver object per obligation, the
  emitted SMT-LIB text loaded into it, then its check, model and reason-unknown calls. It never imports the
  low-level calls, and it awaits each decision before starting the next. Every call sets z3's own timeout from the
  obligation's time budget, and z3's `unknown` with reason `timeout` becomes the result "unknown" with that budget.
  A watchdog at the budget plus a margin calls `killThreads` and reports "unknown"; the adapter's dispose function
  calls `killThreads` too, and `cli` calls dispose in a `finally` before it exits. Parallel checking is off by
  default (zero Workers means sequential); when a caller turns it on, each Worker loads its own instance, and the
  docs state the 2 GB address-space reservation per instance. Solver tests sit in one or two test files, because
  each file pays its own start-up.
- **Runner-up**: The low-level `eval_smtlib2_string` call with text in and text out. It is the shortest path from
  the emitter, but a second call in flight throws synchronously, the model and the reason for `unknown` come back as
  text to parse, and one stray high-level call beside it crashed the probe's process.
- **Evidence**: evidence-pitfalls.md § One async call at a time per instance; mixing the low-level and high-level APIs
  crashes the process; § The process exits by itself after a finished check; a hung check keeps it alive until
  `killThreads`; § z3's timeout yields `unknown` with reason `timeout` close to the budget; § init reserves 2 GB of
  Wasm memory but resident memory grows by about 48 MB; § Start-up costs about 175 ms, the first check about 120 to
  230 ms, later checks tens of ms; § z3 under Vitest 5.1.1 passes and exits in all three pools, adding about 0.5 s
  per run
- **Confidence**: medium — the probes measured both API styles, but not SMT-LIB text loaded into a high-level
  solver; the z3 spike confirms that, and falls back to the low-level call alone if it fails

### Reused lint rules and their options

- **Decision**: The config sets every reused rule explicitly, with the options the spec's behaviour needs:
  `no-cond-assign` at `always`; `no-sequences` with `allowInParentheses: false`;
  `@typescript-eslint/strict-boolean-expressions` with `allowString`, `allowNumber` and `allowNullableObject` false;
  `eqeqeq` at `always` with `null: 'always'`; `no-labels`, `no-continue`, `no-var`, `no-implicit-coercion` and
  `@typescript-eslint/switch-exhaustiveness-check` at their defaults; `no-fallthrough` at its default unless its
  RuleTester case shows that a fall-through comment suppresses the report, in which case `commentPattern` is set to
  a pattern that cannot occur. `guard-for-in` is not used: it does not ban `for...in`. The package turns both
  type-aware rules on itself, and its README names typed linting as a prerequisite. Each reused rule gets one
  RuleTester case on the form its default would let through.
- **Runner-up**: Turn the reused rules on at their defaults. It lost because four of them do not give the spec's
  behaviour that way: `if ((x = 1))`, `if ((f(), x))`, string, number and nullable-object conditions, and a guarded
  `for...in` all pass.
- **Evidence**: evidence-domain.md § options the spec's behaviour needs, per reused rule; § the two type-aware rules
  are not in typescript-eslint's presets; § every reused rule exists, none is deprecated, at both version pairs
- **Confidence**: high — option names, defaults and the probed behaviours were measured; the `no-fallthrough` comment
  behaviour was not probed, and its RuleTester case settles it

### Lint bans with no named upstream rule

- **Decision**: The package sets no `no-restricted-syntax` entry at all. Every ban without a named upstream rule is
  a rule the package writes, with its own name and message: a `break` out of a loop, a `return` inside a loop, one
  `return` at the end (opt-in), assignment to a `for` counter in its body (including compound assignment, `++` and
  `--`), `++`, `--` and `await` in an `if`, `while` or `do` condition, `for...in`, and mutable state shared across
  calls (module level and closure). A named opt-out is the rule's own name set to `off` in the user's config after
  the package's entry; there is no options factory. The written rules use `@typescript-eslint/utils` as an ordinary
  dependency, so ESLint and typescript-eslint remain the only peers (user story 23). One test proves that a user
  config with its own `no-restricted-syntax` entry loses none of the package's bans.
- **Runner-up**: Route `for...in` and the condition bans through `no-restricted-syntax` selectors, and take
  `sonarjs/updated-loop-counter` and `unicorn/no-top-level-assignment-in-function` for the parts they cover. It lost
  because a later config's `no-restricted-syntax` replaces the package's list, a selector ban has no name to opt out
  of, the SonarJS rule misses compound assignment and `++` and is LGPL, the unicorn rule misses closure state, and
  either plugin would be a third peer.
- **Evidence**: evidence-domain.md § `no-restricted-syntax` holds one option list, and a later config replaces it; §
  no `break` out of a loop — no upstream rule covers it; § no `return` inside a loop — no upstream rule; a selector is
  a partial cover; § one `return` at the end — no upstream rule found; § no assignment to a `for` counter — SonarJS
  covers part of it; § `++`, `--`, `await` in `if`/`while`/`do` conditions — no named rule; a selector covers it; §
  mutable state shared across calls — upstream rules cover parts
- **Confidence**: high — the replacement and the partial covers were measured; "no upstream rule exists" rests on a
  name and description scan of four rule sets, which the spec's own decision to write these rules already assumes

### Milestone order

- **Decision**: Four milestones in this order. M001 is step 1: the z3 spike first, then the workspace setup with
  `calculus`, then `check`, `smt` and `interpreter` with harvested tests 1 to 12. M002 is step 2: `lang-typescript`,
  `contracts` and `cli` with test 13, ending with the integer square root proved and the off-by-one variant refuted
  end to end. M003 is step 3: `testing`, the `verifiable` and contract rules, tests 14 and 15. M004 is
  `@nuenen/lint`, one milestone of its own. The docs-audit fix-doc rows are one docs task in M001's first wave.
- **Runner-up**: `@nuenen/lint` first, as the small package that proves the workspace setup. It lost because it
  needs no browser project, no solver and no second package, so the setup would be reopened in the next milestone,
  and it would put a milestone in front of the lowering, the risk the spec says can stop the work. z3, the charter's
  riskiest assumption, was measured to run, so the order follows the next risk.
- **Evidence**: evidence-pitfalls.md § z3-solver 5.4.1 runs on Node.js 26 on Windows ARM64 with no flags; § None of
  the spec's "Further Notes" risks exists in the codebase yet, because no package code exists; evidence-codebase.md
  § The repository holds no product code yet; every package is a spec; `tracker/structure-lint/spec.md` (buildable
  at any time); `tracker/first-slice/spec.md`, build order; CHARTER.md, Constraints (z3 spike first)
- **Confidence**: medium — a sequencing judgment; the roadmapper may move `@nuenen/lint` earlier without breaking a
  dependency

### Workspace setup with the first package

- **Decision**: The setup is the first build work of M001 after the z3 spike, in the change that adds
  `packages/calculus`; it is not a milestone of its own. That change adds npm `workspaces` for `packages/*`; creates
  the package with a first-party Nx generator after a dry run through the `nx-generate` skill, adding the Nx plugin
  that owns the generator at the workspace's Nx version and trimming its output to the workspace's ways (type
  stripping, `noEmit`, no build target, no casts); gives each package one tag that names it, such as `pkg:calculus`,
  and one `depConstraints` row per package taken from the design spec's dependency table, with
  `@nx/enforce-module-boundaries` on for `packages/` in the root `eslint.config.ts` (docs-audit row 4); adds a
  `packages/` block to the root ESLint config so that `@nx/eslint`'s plugin infers each package's `lint`; gives each
  package a `typecheck` target on the 7.1 beta `tsc`, as `tooling` has; adds the three Vitest config files and the
  two test targets, inferred by `@nx/vitest` where its inference fits those files (ticket 05, "Toolchain facts",
  records that it infers targets) and written out otherwise; adds the package's docs to the `overlap` command; and
  updates AGENTS.md's Nx section. It is done
  when `npm exec -- nx show project calculus` lists `typecheck`, `lint`, `test` and `test-browser`, `npm run check`
  exits 0, and, once `check` exists, lint refuses an import the table forbids in a throwaway file.
- **Runner-up**: A hand-written `project.json` and configs per package, with no generator and no new Nx plugin. It
  has the fewest dependencies, but it leaves the first-party route untried, against Lars's "Keep and maintain an
  Nx-native workspce where possible" (charter, vetoes). It is the fallback if the dry run shows that the generator's
  output cannot be trimmed to fit.
- **Evidence**: evidence-codebase.md § `@nx/eslint-plugin` is installed but not used in the ESLint config; § The
  first-slice spec names dependencies that are not installed; § The TypeScript toolchain runs two compilers;
  DOCS-AUDIT.md, remediation row 4; `tracker/composition/spec.md`, Dependencies
- **Confidence**: low — no evidence file measured an Nx generator, or `@nx/vitest`'s inference over three config
  files, at Nx 24.0.6; the generator dry run and `nx show project` are wave-1 checks

### Review panel dispatch

- **Decision**: The wave panel runs through `dispatch_driver.py panel` with `--advertised
  deepseek/deepseek-v4.1-flash` (that slug alone), a capabilities JSON outside the product tree whose model values
  hold only that slug, and `--child-timeout 1800`. The child command is the wrapper script decided below, which
  runs `cmdc -p {model_args} {effort_args} --skip-onboarding --no-auto-update --max-turns 40 --mod
  .commandcode/mods/oracle` with no write grant. `cmdc` runs for `panel` only; `round` and `review` keep their
  Claude child command. The plan
  panel has no driver action, so the orchestrator runs it as steps: `review_panel.py resolve` with the charter,
  the model record through `model_policy.py resolve`, an `isolation.py isolate-verify` sidecar, the same `cmdc`
  command there with the plan-panel brief on stdin, validation and copy of the family file, then `review_panel.py
  merge --kind plan`. That departs from dispatch.md's wording that every child is the Agent tool; Lars's correction
  settles it: "GSD Path means the model, not the harness: OK, use DeepSeek V4.1 Flash in Command Code for
  `review_panel`". PLAN.md's `review_panel` line is left out or reads `deepseek`, never `off` (superseded on
  2026-11-30 by Lars's fallback chain: the line reads `detected`, see `references/review-panel.md` and M001's
  SYNTHESIS, User rulings). No `--safe-mode`,
  because it drops `--mod` and with it the firewall. No argument holds a cmd.exe metacharacter.
- **Runner-up**: The legacy command form with a fixed `-m` and no capabilities file. The driver accepts it, but the
  slot form is the one model-policy.md documents and the one the conflict checks were measured on.
- **Evidence**: evidence-review-panel.md § Only the wave panel has a driver action; the plan panel has none; § The
  wave panel runs through `dispatch_driver.py panel --child-command`, separate from `round` and `review`; § The
  capability-based command line expands correctly and is checked for conflicts (measured offline); § Advertise
  exactly one deepseek slug, or the resolver picks a different model; § `review_panel.py resolve` already returns
  the deepseek panel from the charter, before a PLAN.md exists; § On Windows the driver launches `cmdc.CMD`, so
  arguments must avoid cmd.exe metacharacters; § Cost and speed of one trivial panel child; § Recommended command
  line and capabilities
- **Confidence**: medium — the expansion, the launch, the port loading and the file validation were measured; a full
  driver `panel` run was not, so the first wave panel is its check

### Home of the Command Code oracle port

- **Decision**: Restore `.commandcode/mods/oracle/` from the tag `archive/command-code-arena` into the repository as
  a tracked mod, in a commit of its own, ahead of M001's plan panel (Lars's ruling, under User rulings). The tag's
  `.commandcode/agents/` and `.commandcode/skills/` folders are not part of the ruling and stay out; a panel run
  needs only the mod. The restore keeps
  `npm run check` green: the folder joins `tooling`'s `lint`, its `typecheck` and `test` globs where they apply
  (the tag's port carries a test file), the `scripts-tested` check, the `overlap` target's paths, and AGENTS.md's
  Enforcement text. Panel runs load the repository copy through `--mod .commandcode/mods/oracle`, which resolves in
  every verify sidecar, or through Command Code's automatic loading of project mods. `.commandcode/taste/` stays
  git-ignored.
- **Runner-up**: A mirror outside the repository, passed by its absolute path. Nothing in the repository would
  change, but the mirror's copy of `tools/source-overlap.ts` is already 15 lines behind HEAD and no check catches
  the drift.
- **Evidence**: evidence-review-panel.md § The oracle port loads from `--mod` and from a project's
  `.commandcode/mods/`; § The port needs a repository-shaped folder, and HEAD's `tools/source-overlap.ts` still fits
  it; § The child runs with cwd = a verify sidecar, gets the brief on stdin, and must write one file there; §
  Recommended command line and capabilities
- **Confidence**: medium — loading from a project folder was measured in a mirror; which targets the restored folder
  must join is inferred and is settled by `npm run check` after the restore

### How the panel child writes its file

- **Decision**: The panel's child command is a wrapper script around `cmdc -p`, with no write grant and no `--yolo`
  (Lars's ruling, under User rulings). The wrapper reads the brief on stdin, takes the output path the brief names,
  runs `cmdc` without write tools and with the instruction to reply with the file's content only, and writes the
  reply to that path. It is a permanent script: erasable-syntax TypeScript under `tools/` with a `.test.ts` beside
  it, inside `tooling`'s targets. The wrapper also has to show that the child's shell tool stays blocked, because
  one probe's child wrote its file through the shell tool while `write_file` was refused.
- **Runner-up**: `cmdc --yolo`, the only flag that unlocks `write_file` in print mode. It lost because the Claude
  Code auto-mode classifier refused a `--yolo` probe, whether the port's hooks still fire under it was never
  measured, and it grants shell commands as well as file writes.
- **Evidence**: evidence-review-panel.md § In `-p` mode `write_file` needs `--yolo`; `accept-edits` and
  `--tools-enable write_file` do not unlock it; § `--yolo` was refused by the Claude Code auto-mode classifier; §
  The child runs with cwd = a verify sidecar, gets the brief on stdin, and must write one file there; § Recommended
  command line and capabilities
- **Confidence**: low — the wrapper is a design, not built or measured; its own tests and one panel file produced
  through the driver are wave-1 checks before the first panel that counts

## For the planner

- **Wave-1 blockers**: In M001, in this order. (1) The z3 spike in the repository's own install: `z3-solver` 5.4.1,
  SMT-LIB text loaded into a high-level solver, one `unsat`, one `sat` with its model, one timeout read as
  `unknown`, `killThreads`, a clean exit; if it fails, the charter's fallback applies and only "proved by the solver"
  waits. (2) The Nx generator dry run and `nx show project` for `calculus`. (3) One Vitest Browser Mode run in the
  workspace on this machine, under the heavy-run lock, including the Chromium install step. (4) One StrykerJS run
  per Vitest config on `calculus`, with the browser launch read from the log. (5) Before M001's plan panel, as early
  work outside the wave order: the commit that restores `.commandcode/mods/oracle/` with `npm run check` exiting 0,
  the wrapper
  script with its tests, and one panel file produced through the wrapper.
- **Walking skeleton**: In M001, one program value (a single assignment with its specification) built through the
  `calculus` builder, its obligation computed, and `check` returning "proved by rule" with its premises at the
  `check` seam, in one test file that passes in the Node.js project and in the Browser Mode project, with
  `calculus` and `check` tagged, the boundary rule on, and `npm run check` exiting 0. The same path then grows by
  one decider at a time: the solver through `smt`, a declared domain, sampling, then the interpreter. For the
  program, the skeleton is M002's end: `npx nuenen check` proving the integer square root fixture and writing its
  manifest.
- **Pitfalls → tasks**: each known trap and the task that must avoid it.
  - One z3 call at a time, and no mixing of API styles → the `smt` adapter task: one style, each call awaited, a
    test that two decisions requested together both settle.
  - A call without a timeout keeps the process alive for 600 s → the `smt` budget task sets z3's timeout on every
    call; the `cli` exit task calls the adapter's dispose in a `finally`.
  - Each test file pays z3's start-up → the `smt` test task keeps solver tests in one or two files, Node.js project
    only.
  - 2 GB reserved per z3 instance → the `check` Workers task keeps parallel checking off by default; harvested
    test 12 covers zero Workers.
  - A user's `no-restricted-syntax` replaces the package's → the lint config task sets none and tests that a user
    entry loses no ban.
  - Four reused rules are too lenient at their defaults → the lint config task sets the options and adds one case
    per rule on the form the default lets through.
  - A `dependencyConstraints` range written as a string skips the case silently → RuleTester tasks do not use
    `dependencyConstraints`; the versions are pinned.
  - RuleTester needs Vitest's hooks and typed cases need a project service → one `setupFiles` script per rule
    package, taken from typescript-eslint's docs, without the Nx template's cast and CommonJS `require`.
  - An install without a version fetches TypeScript 7 → every install task names exact versions, and
    `@typescript-eslint/*` packages move together.
  - A repacked tarball keeps the name `-0.0.0.tgz` → the pin task puts the source commit in the tarball's folder.
  - Open StrykerJS runner issues on Windows, Browser Mode and Vitest 5 → the first `mutate` task reads its first
    score for those symptoms and never runs with debug logging.
  - Browser runs are emulated x64 and heavy → `test-browser` and `mutate` tasks take the shared lock; red-green
    cycles run `test`.
  - A boundary rule with one package cannot fail → the task that adds `check` shows lint refusing a forbidden
    import once.
  - The root `lint` target ignores `packages/` and the root tsconfig does not include it → the setup task adds the
    ESLint block and a tsconfig per package, and proves both with `nx show project`.
  - The lowering is unverified → M002 writes one `lower` test per refusal requirement; M003's agreement test is the
    stop-and-rethink gate.
  - Contract removal was measured on three bundlers at one version each → the `contracts` task adds one removal
    test with Vite, which the workspace already has, and the docs say what was measured.
  - Prose written from an oracle answer can carry overlap → every README, rule doc and `ATTRIBUTION.md` task runs
    `node tools/source-overlap.ts` on its files, and a README with a claim about a source passes an oracle reviewer
    gate.
  - A panel resolved from several deepseek slugs picks another model, and `off` in PLAN.md disables it silently →
    the plan names one slug and leaves the `review_panel` line out.
  - Docs-audit fix-doc rows are still open → one docs task in M001's first wave amends rows 2, 6, 7 and 11 to 16 in
    place, with Errata lines as `references/issue-tracker.md` gives; row 12 cites the re-check at 8.73.0.

## User rulings

- Where the Command Code oracle port lives: restored into the repository as a tracked mod in its own commit, or
  kept as a mirror outside it → Lars, 2026-11-23: "Firewall port: OK", answering the recommendation to restore
  `.commandcode/mods/oracle/` from the tag `archive/command-code-arena` into the repository as a tracked mod.
- How the panel child writes its file: a read-only wrapper around `cmdc -p`, or `cmdc --yolo` → Lars, 2026-11-23:
  "Panel write access: OK", answering the recommendation of the read-only wrapper with no write grant and no
  `--yolo`.
- Whether a GLM upstream request goes to the filing ledger → Lars, 2026-11-23: "GLM ledger entry: No". The panel
  stays DeepSeek only.

## Still unknown

- Whether the panel child's shell tool is blocked when `cmdc -p` runs without a write grant — wave-1 spike with
  the wrapper, before the first panel that counts
- Which of `tooling`'s targets the restored `.commandcode/mods/oracle/` folder must join — settled by `npm run
  check` in the restore commit
- Whether the tag's `.commandcode/agents/` and `.commandcode/skills/` folders are restored too — left out; a panel
  run does not need them, and Lars's ruling names the mod
- A full `dispatch_driver.py panel` run with the wrapper as its child — checked at the first wave panel
- Vitest 5 Browser Mode on Windows ARM64 inside this workspace: the research probe did not run (lock held); ticket
  21's spike passed earlier — wave-1 spike in M001
- StrykerJS with Vitest 5 on the Browser Mode config: the browser launch is unconfirmed — wave-1 spike in M001
- SMT-LIB text loaded into z3's high-level solver — wave-1 spike (the z3 spike)
- Which Nx generator and plugin create a package that fits type stripping and `noEmit`, and whether Vitest targets
  are inferred or explicit — wave-1 spike in M001
- Whether `no-fallthrough` lets a fall-through comment suppress its report — settled by its RuleTester case in M004
- Whether `npx nuenen check` runs from the workspace link with no build step (type stripping through the link) —
  wave-1 spike in M002
- How packages are compiled for npm — accept risk; publishing is outside every milestone and is decided before
  Lars's first publish
- The reading of criterion 6 (Node.js-only test files) and of "`test` and `overlap` stay uncached" (package tests
  cached) — both decided above at medium confidence; show them to Lars at the checkpoint
- `npm run check` needs the store, the `claude` CLI and an interactive session's mod types, so it cannot run in a
  fresh clone or on a CI runner — accept risk; CI is not in the charter's scope
- z3's timings on other machines, and a Worker count that is safe on a small runner — accept risk; parallel
  checking stays off by default
