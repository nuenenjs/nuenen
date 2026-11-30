# Roadmap — Nuenen

<!-- Written and owned by /gsd-path-roadmap. Rolling-wave: milestone-granularity
     scope for EVERY milestone; waves and tasks are planned only for the active
     milestone. Never edit a shipped entry except its Status, Archive, and
     Integrated fields; never edit an abandoned entry at all. Lives at
     .project/ top
     level and persists across milestones; it never archives. -->

Sliced on 2026-11-30 from `.project/CHARTER.md`, `.project/SYNTHESIS.md`, the five evidence files and seven specs:
`tracker/composition/spec.md` (the design spec, whose "Order of work" sets the order), `tracker/first-slice/spec.md`,
`tracker/structure-lint/spec.md`, `tracker/wider-subset/spec.md`, `tracker/read-only-arrays/spec.md`,
`tracker/export-and-recursion/spec.md` and `tracker/array-element-assignment/spec.md`. It replaces the unapproved draft
of 2026-11-23, which covered steps 1 to 3 and the lint only. Lars, 2026-11-30: "Each map.md should produce one or more
specs using /mattpocock-skills:to-spec which is then ingested/convert to roadmap entries by GSD Path".

Re-sliced on 2026-11-30 for the amended charter (Corrections, 2026-11-30, "4: OK"). Its `Full scope: in` items map as
follows: step 1 and the workspace tooling to M001; step 2 with the opt-in QuickJS sandbox to M002; step 3 to M003; the
structured-programming lint, with its run on four code bases and the workspace's adoption of it, to M004; step 4 to
M005; step 5, ticket 42's prototype among it, to M006; step 6 to M007; element assignment to M008. Continuous
integration on GitHub Actions x64 Linux runners lands job by job with what each job runs: the `npm run check` workflow
in M001, where the workspace first has packages to check; ticket 36's lint run in M004; step 5's fixtures in M006; the
opt-in Lean job in M007. Each later milestone extends the workspace tooling, the lint and the `npm run check` workflow
to its own packages.

Inside M006 the verdict on whether the subset is useful beyond integer algorithms comes before ticket 35's run on 20
published npm functions, as the step 5 spec decides; the run does not depend on the verdict. M008 is built only on a
yes: when M006 ships with a no, M008 is re-sliced or abandoned before anyone plans it.

Decision on the slicing rule: the roadmapper's rule asks that M001 be the thinnest end-to-end skeleton of the program.
SYNTHESIS's "Milestone order" and its "For the planner" section ("Walking skeleton") instead put the program's
skeleton, `npx nuenen check` proving the integer square root, at the end of M002, with M001 building the whole step 1
core under its own walking skeleton at the `check` seam. Lars kept SYNTHESIS's order (2026-11-30: "2: OK"), so M001 is
not thinned and the milestones are not reordered.

Program success criteria 1, 6 and 7 hold per milestone for the packages that milestone adds or changes; criterion 2
closes in M004, criterion 3 in M002, criterion 4 in M003, criterion 5 across M001 to M003 (tests 1 to 12 and 16 in
M001, 13, 17 and 18 in M002, 14 and 15 in M003).

The charter's amendments supersede SYNTHESIS's "Scope" line, which put steps 4 to 6 and CI out.
Items still in the charter's "Waits on a decision" list (`BigUint64Array`, mutual recursion and call cycles, native
Lean on Windows on ARM64, and the items with no step in the design spec) stay out of every milestone.

## Milestones

### M001 — core-calculus-and-check

Goal: Program values built with the `@nuenen/calculus` builder get every proof obligation decided by `@nuenen/check`, by rule, by z3 through `@nuenen/smt`, over a declared domain or by sampling, and run in `@nuenen/interpreter`, in a workspace where packages lint, type-check, test in Node.js and in Chromium, and mutation-test.
Depends on: []
Surfaces: `@nuenen/calculus` builder API, `@nuenen/check` API, `@nuenen/interpreter` API, `npm run check`, the GitHub Actions `npm run check` workflow
Status: active
Archive: null
Integrated: null

Scope: in
- Charter items: "First slice, step 1, the core", "Workspace tooling the packages need", and the `npm run check` part of "Continuous integration on GitHub Actions x64 Linux runners".
- A precondition of M001's planning, done before its plan panel runs (SYNTHESIS, User rulings and "For the planner"): `.commandcode/mods/oracle/` restored from the tag `archive/command-code-arena` as a tracked mod in a commit of its own, joined to the `tooling` targets it needs and named in AGENTS.md's Enforcement text, with `npm run check` exiting 0; the read-only wrapper around `cmdc -p` (no write grant, no `--yolo`) as erasable-syntax TypeScript under `tools/` with its `.test.ts`; one panel file produced through the wrapper; and, because the wrapper is the first change to `node:test`-tested code, the `@layzee/stryker-node-test-runner` pin from lz-node-test at `a78a56c` as a vendored tarball in a commit-named folder with its recipe README, plus an uncached `mutate` target on `tooling`.
- Docs-audit fix-doc rows 2, 6, 7 and 11 to 16 amended in place with Errata lines as `references/issue-tracker.md` gives, row 12 citing the re-check at 8.73.0; fix-code row 4 in the change that adds the first package.
- The z3 spike's record from the repository's own install of `z3-solver` 5.4.1: SMT-LIB text loaded into a high-level solver, one unsat, one sat with its model, one timeout read as unknown, `killThreads`, a clean exit; on failure, the charter's fallback taken and recorded.
- Tool versions in the root `devDependencies` and package manifest ranges as SYNTHESIS's "Versions and where they are pinned" decides.
- Workspace setup with `packages/calculus`: npm workspaces, the package created by a first-party Nx generator after a dry run (hand-written fallback), one `pkg:` tag per package and one `depConstraints` row per package from the design spec's table, the `lint-calculus` row naming `notation` as the table gives it, with `@nx/enforce-module-boundaries` on, the `packages/` ESLint block for inferred `lint`, a `typecheck` target on the 7.1 beta, the three Vitest config files, cached `test` and `test-browser` targets with explicit inputs, `test-browser` added to `npm run check`, the package docs added to the `overlap` command, and AGENTS.md's Nx section updated.
- Recorded runs on this machine: a Vitest Browser Mode run in this workspace under the heavy-run lock, including the Chromium install step, and a StrykerJS run per Vitest config on `calculus`, with the browser launch read from the log and the open runner issues' symptoms checked before the score is recorded.
- `@nuenen/calculus`: immutable program values, predicates and specifications through one typed builder; skip, abort, concurrent assignment, composition, alternative, repetition, local declarations, assertion points and specification statements; quantifiers with dummy, range and term; `cand` and `cor`; the five integer division operators with their definedness conditions; subrange types; weakest liberal precondition and weakest precondition; loop obligations from invariant and a natural-number variant; the residue of a candidate step; a simplifier with published, tagged and tested laws; a predicate evaluator; logical constants as a kind of their own, `constant('X')`, refused as an assignment target and in statements and guards, and `entry(x)` in a specification statement's postcondition naming `x`'s starting value (ticket 43, rows 1 and 2).
- `@nuenen/check`: the seven results with premises on every proved result; the five named loop obligations, with a refuted variant step showing the states before and after and the variant's value in both, and a refuted bound showing the value that went negative (ticket 29's one-component form); loop obligations that assume only precondition facts about names the loop body never assigns (ticket 32); proved over a declared domain; fast-check sampling; every decider reading an obligation that names a logical constant as holding for every value of it (ticket 43, row 4); partly refined programs; `smt` loaded only when an obligation needs it; no file reads or writes; Workers giving the sequential results with parallel checking off by default.
- `@nuenen/smt`: the obligation's negation as SMT-LIB with definedness conditions; the optional z3 adapter with one instance per process or Worker, the high-level API only, each call awaited and given z3's timeout from the budget, a watchdog and a dispose function that call `killThreads`; solver tests in one or two Node.js-only files; docs stating z3's 2 GB address-space reservation per instance.
- `@nuenen/interpreter`: guard strategies (seeded uniform with the seed printed, many seeds, adversarial, exhaustive), exhaustive checks of invariant and variant with cycles, aborts and the longest path, bounded results, failures with position, loop depth and call depth; a logical constant's value taken from the precondition's equations or from the caller (ticket 43, row 4).
- Required tests 1 to 12 (harvested) and 16 (ticket 32) at the `check` seam, written fresh with no code copied from the tag.
- The walking skeleton at the `check` seam: one single assignment with its specification built through the builder and proved by rule with premises, passing in the Node.js and Browser Mode projects, from which the solver, domains, sampling and the interpreter grow one decider at a time (SYNTHESIS, "For the planner").
- A GitHub Actions workflow on x64 Linux runners that runs `npm run check` on every push, with Chromium for the Browser Mode projects and z3 for the solver tests, and without the git-ignored store on the runner.
- Per package: README whose first line names Dijkstra, docs that lead with derivation and are written for developers new to the domain and for AI coding agents, the three npm keywords, `engines` at Node.js 26.0.0 or later, an `ATTRIBUTION.md` when it draws on a work, `node tools/source-overlap.ts` clean on its docs, an oracle-reviewer gate on any claim about a source, and a recorded StrykerJS run at its last checkpoint.
- Milestone reviews: `/lars-review` with `/thermos` and `/open-code-review:delegate-review`, `/security-review` and `/security-audit:security-audit`.

Scope: out
- A thinner first milestone: not taken; Lars kept SYNTHESIS's milestone order (2026-11-30: "2: OK").
- Reading TypeScript source, contract calls, the `nuenen` command and the QuickJS sandbox: M002.
- Sampled Vitest tests, the agreement test and the `lint-calculus` rules: M003.
- The structured-programming lint package and its run: M004.
- Lexicographic and summed variants, calls through contracts and `notation`: M005. Arrays and bounded `forall` and `exists` contract calls: M006. `print`, the exporter and recursion: M007. Element assignment: M008.
- The z3 adapter in a browser: in the charter's "Waits on a decision" list with no step in the design spec.
- Morgan's `con` block, a statement declaring a constant partway through a program: out entirely and in no milestone; a value established partway is named by a local assigned once (ticket 43, Lars 2026-11-30: "T43R5: OK").
- The tag's `.commandcode/agents/` and `.commandcode/skills/` folders: not part of Lars's ruling and not needed by a panel run.
- Pinning any stryker-playwright-runner package: nothing in scope drives Playwright tests or Storybook directly (SYNTHESIS, pinning decision).
- Publishing, the `@nuenen` npm organisation, issues and PRs: Lars's actions.

Success criteria
1. The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.
2. The restored oracle mod is a tracked folder in its own commit, `npm run check` exits 0 after that commit, and the wrapper's tests pass, including one showing the child's shell tool stays blocked; one panel file produced through the wrapper parses under `review_panel.py`; the lockfile records the pinned runner tarball with its integrity hash.
3. `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.
4. At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant as an assignment target and in a guard, and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
5. At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.
6. At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.
7. Required tests 1 to 12 and 16 exist at the `check` seam and pass.
8. At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.
9. `npm run check` exits 0 with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, without `--skip-nx-cache` or `NX_DAEMON=false`; every browser-capable test file passes in Chromium and each Node.js-only file is named with its reason in its Vitest config.
10. Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's log shows the Chromium launch.
11. The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.
12. At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a commit Lars pushed completes green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each store-dependent target and how it was handled.
13. The milestone's code and security reviews close with only cosmetic findings open.

Risks
- SYNTHESIS's "For the planner" section orders the z3 spike, the generator dry run, the Browser Mode run and the StrykerJS runs ahead of the packages; if one fails, later scope waits on its fallback.
- SMT-LIB text loaded into z3's high-level solver was not measured; the decided fallback is the low-level call alone, which changes the adapter's shape.
- Vitest 5 Browser Mode in this workspace and StrykerJS on the browser config are unmeasured; Chromium runs emulated x64 and the heavy-run lock can block runs for an hour or more.
- The Nx generator's output may not trim to type stripping and `noEmit`, and `@nx/vitest` may not infer targets over three config files; the hand-written fallback is decided.
- The wrapper is a design, not built; a full `dispatch_driver.py panel` run with it is first checked at the milestone's first panel.
- Open StrykerJS runner issues on Windows, Browser Mode and Vitest 5 can produce false survivors or `NoCoverage` mutants.
- Two readings at medium confidence set success criteria for every milestone: Node.js-only test files under criterion 6, and cached package tests under "`test` and `overlap` stay uncached"; the checkpoint shows both to Lars.
- `npm run check` today needs the git-ignored store (`test`, `overlap`), the `claude` CLI (`test-mods` and `runtime` inputs) and an interactive session's mod types (`typecheck`, `lint`); none of them exists on a runner, and the store must never reach one.
- A remote run needs a push, which waits for Lars's word, so the workflow's success criterion is checked only after he pushes.

Open questions
- Decided (Lars, 2026-11-30: "1-2: OK", on Claude's recommendation): on a runner, `npm run check` runs a `ci` configuration that leaves out the store-dependent targets (`test` for the oracle hooks, and `overlap`) and runs everything else, printing each left-out target in the run log; no stand-ins. `typecheck` keeps running against the mod types committed as an explicit snapshot. Claude's reading, to confirm when M001 is planned: `test-mods`, which needs the `claude` CLI, is left out the same way, and the `claude --version` runtime input has a runner-side value.
- Decided (Lars, 2026-11-30: "T43R1: OK" to "T43R5: OK", on ticket 43, "Logical constants"): logical constants and `entry(x)` ship in M001, in `calculus`, `check` and `interpreter` as Scope: in gives them, and Morgan's `con` block is out entirely, as Scope: out gives it.

### M002 — typescript-to-proof

Goal: A developer writes an ordinary TypeScript function in the verifiable subset with contract calls in its body, runs `npx nuenen check`, and gets each obligation proved, refuted with a replayed counterexample, or refused at its line, with a manifest that fails when the file goes stale.
Depends on: [M001]
Surfaces: `npx nuenen check` command, `@nuenen/contracts` API, `@nuenen/lang-typescript` lower API
Status: pending
Archive: null
Integrated: null

Scope: in
- Charter item: "First slice, step 2", with the opt-in QuickJS sandbox.
- `@nuenen/lang-typescript`: `lower` over a typescript-estree module tree and one function node, returning the program value through the `calculus` builder, its specification and a source map, or refusals naming node and reason; the first-slice subset as an allowlist; the boundary check in its `bigint` form and its `boolean` form; fresh names counted per variable for the variant's constant, the result and parameters' entry values; contract calls recognised by resolving their import, with arity checked, a non-arrow argument and a second `variant` call in one loop refused; one acceptance function shared with the later `verifiable` rule.
- One `lower` test per refusal requirement of the design spec, harvested required test 13, and required tests 17 and 18 at the `lower` seam (a malformed `variant` or contract call; a conditional expression, a `break` and a `return` before the end refused with their positions).
- `@nuenen/contracts`: `requires`, `ensures`, `invariant` and `variant` taking arrow functions; `ensures` never run; the `nuenenRuntimeChecks` levels tested inline; failures reporting their source position; the checked conversion from `number` to `bigint` refusing each bad input by name; one contract-removal test with Vite.
- `@nuenen/cli`: the `nuenen` command with its `check` subcommand over files or named functions, counterexamples over the entry state replayed against the real function and those inside a loop replayed in the interpreter, a non-zero exit on any refuted, refused or unknown result, the proof manifest beside the file with digest, obligations, results, premises and package versions, a stale digest failing the command, the z3 adapter disposed in a `finally`, and an Nx target that runs the check.
- `npx nuenen check` running from the workspace link with no build step, or with a compile step if the link cannot run it.
- QuickJS in Wasm as `cli`'s replay sandbox for modules whose code is not trusted, built and opt-in (charter, Lars 2026-11-23: "My reading of the QuickJS replay sandbox is that it should be built but opt-in.").
- Acceptance fixtures at the command seam: the integer square root, proved, and its off-by-one variant, with two obligations refuted.
- Workspace tooling for the three packages: tags, `depConstraints` rows, inferred `lint`, `typecheck`, Vitest projects, `test` and `test-browser` (no `test-browser` for `cli`), docs in the `overlap` command, all inside the `npm run check` workflow.
- Per package: README, docs, keywords, `engines`, `ATTRIBUTION.md`, overlap check, oracle-reviewer gate where a claim names a source, StrykerJS run recorded on the Node.js config (and the browser config where the code differs in a browser).
- Milestone reviews: code and security, as M001.

Scope: out
- The `testing` package, the agreement test and the `lint-calculus` rules: M003.
- Division, `else if`, guard clauses, `throw`, the counted `for`, `?:`, loop exits and calls through contracts: M005.
- Parsing TypeScript in a browser: in the charter's "Waits on a decision" list with no step in the design spec.
- Compiling packages for npm: decided before Lars's first publish, outside every milestone.

Success criteria
1. `npx nuenen check` on the integer square root fixture reports every obligation proved with premises, each result reading as proved of the lowered model, and writes the manifest.
2. `npx nuenen check` on the off-by-one fixture reports two obligations refuted, each counterexample replayed against the function or the interpreter with its source position, and exits non-zero.
3. Editing a checked file afterwards makes `npx nuenen check` fail and name the stale functions.
4. At the `npx nuenen check` command, naming one function in a file checks that function alone, code outside the subset is refused at its line with a reason, the command runs as an Nx target, and with the QuickJS sandbox turned on a replay runs inside it and gives the same result as without it.
5. At the `@nuenen/lang-typescript` lower API, each refusal requirement has a passing test, and required tests 13, 17 and 18 pass.
6. At the `@nuenen/contracts` API, tests in Node.js and in Chromium show each check level running the calls it names, `ensures` never running, positions on failures, and each refused `number` conversion named; a Vite build with the level defined removes the calls it turns off.
7. `npm run check` exits 0 with the three packages' targets included, every browser-capable test passes in Chromium, and each package has a recorded StrykerJS run at its last checkpoint.
8. The milestone's code and security reviews close with only cosmetic findings open.

Risks
- The lowering is unverified and grows with each construct; a defect here surfaces only at M003's agreement test.
- If the workspace link does not run the `nuenen` bin without a build step, M002 gains a compile step that also bears on publishing.
- Contract removal was measured on three bundlers at one version each; other bundlers and an application that never defines the level keep the checks.
- z3's start-up adds about 0.3 s to the first solver obligation of a run; a call without a budget would keep the process alive.
- No evidence file covers a QuickJS Wasm package on Node.js 26 on Windows ARM64; its size and start-up cost are unmeasured.

Open questions
- The QuickJS sandbox's public surface (charter, Corrections, Lars 2026-11-23: "QuickJS public surface: OK"): the opt-in's name and form, the wording of a stopped replay, and how a non-terminating function is replayed with the sandbox off.
- Which QuickJS Wasm package and version `cli` uses; no research covered it.

### M003 — sampled-tests-and-verifiable-rule

Goal: Contracts and program values become Vitest tests through `@nuenen/testing`, an agreement test checks the lowering against the real function, the `verifiable` rule of `@nuenen/lint-calculus` reports in the editor what `lower` refuses, and its two contract rules report side-effecting predicates and loops without invariant or variant.
Depends on: [M002]
Surfaces: `@nuenen/testing` Vitest API, `@nuenen/lint-calculus` ESLint rules
Status: pending
Archive: null
Integrated: null

Scope: in
- Charter item: "First slice, step 3".
- `@nuenen/testing`: a refuted obligation as a failing Vitest test at its line kept as a regression record; property tests aimed at each guarded command's obligations with fast-check; results labelled checked by sampling with termination reported apart; assignment to a parameter refused in sampled tests outside the subset; Vitest as a peer.
- The agreement test running the real function and the interpreter on its lowered value over generated inputs, as the stop-and-rethink gate: a lowering defect no new `lower` test can pin down stops the work for a rethink.
- Premises on every result, checked across the command and the `check` API.
- Harvested required tests 14 and 15 at the `testing` seam.
- `@nuenen/lint-calculus`: the `verifiable` rule calling `lang-typescript`'s acceptance function synchronously with no solver, the rule that contract predicates are free of side effects, and the rule that a loop has its invariant and variant, tested with typescript-eslint's RuleTester, one `setupFiles` script without casts or CommonJS `require`.
- Workspace tooling, per-package docs and StrykerJS runs for both packages, as in M002; `lint-calculus` tests in Node.js only and has no `test-browser` target (SYNTHESIS, "What the Browser Mode project runs").
- Milestone reviews: code and security, as M001.

Scope: out
- The whole-trace property-test mode and the `gcl` text rule of `lint-calculus`: M005.
- The structured-programming lint package: M004.

Success criteria
1. At the `@nuenen/testing` Vitest API, a refuted obligation from an M002 fixture becomes a failing test at its line, and a sampled run reports checked by sampling with termination separate.
2. Harvested required tests 14 and 15 pass, and the agreement test passes on every M002 fixture.
3. At the `@nuenen/lint-calculus` ESLint rules, the `verifiable` rule reports exactly the fixtures `lower` refuses at the `lower` seam, and the two contract rules report a side-effecting predicate and a loop without invariant or variant.
4. Every proved result from the command and from the `check` API lists its premises.
5. `npm run check` exits 0 with both packages' targets included, the agreement test and RuleTester files run in Node.js only with their reason named, and each package has a recorded StrykerJS run at its last checkpoint.
6. The milestone's code and security reviews close with only cosmetic findings open.

Risks
- The agreement test can find a lowering defect that a `lower` test cannot pin down; the spec then stops the work for a rethink, which may reopen M002's `lang-typescript`.

Open questions
- None

### M004 — structured-programming-lint

Goal: A project that adds `@nuenen/lint` to its ESLint flat config gets structured control enforced, with the fix stated in each report and every relaxation a named opt-out, and this workspace lints its own tooling and packages with it after a recorded run on four code bases.
Depends on: [M001]
Surfaces: `@nuenen/lint` ESLint flat config, the lint-run script, the GitHub Actions lint-run job
Status: pending
Archive: null
Integrated: null

Scope: in
- Charter items: "Structured-programming lint (`@nuenen/lint`)", and the lint-run part of "Continuous integration on GitHub Actions x64 Linux runners".
- Every item and all 34 user stories of `tracker/structure-lint/spec.md`, including the one-exit-per-loop rule, which the amended charter names and which replaces SYNTHESIS's decision "Lint bans with no named upstream rule" where that decision bans every `break` out of a loop and every `return` inside one (ticket 41, Lars 2026-11-29: "T41R4: OK").
- The reused upstream rules set explicitly with the options the spec's behaviour needs (SYNTHESIS, reused lint rules), the two type-aware rules turned on by the package, and typed linting named as a prerequisite in the README.
- The written rules, each with its own name and message and no `no-restricted-syntax` entry: at most one exit (`break` or `return`) per loop, with `break` still ending a `switch` case and the message telling the user to fold a further exit into the loop's guard; one `return` at the end (opt-in); no assignment to a `for` counter in its body; no `++`, `--` or `await` in a condition; no `for...in`; no mutable state shared across calls; `@typescript-eslint/utils` as an ordinary dependency, ESLint and typescript-eslint the only peers.
- Named opt-outs as the rule name set to off after the package's entry; no options factory.
- RuleTester through the exported config in Vitest, Node.js only: valid and invalid cases per written rule, one case per reused rule on the form its default would let through, one case per opt-out, one test that a user's own `no-restricted-syntax` entry loses no ban, and the `no-fallthrough` comment case that settles its `commentPattern`.
- A doc page per rule saying what to write instead, with messages and docs grounded in the method's reasons as ticket 12 states them; the loop-exit rule's page reporting Gries's and Morgan's treatment and saying where the rule departs from Gries; README first line naming Dijkstra; `ATTRIBUTION.md`; overlap check and oracle-reviewer gate on the docs.
- The lint run of ticket 36: a committed script that clones `eemeli/yaml` and `colinhacks/zod` at pinned commits into a git-ignored folder carried into worktrees, verifies each commit hash, and lints them beside this workspace's tooling and the `@nuenen/*` packages' source as it stands; per rule and code base the report count and reports per 1,000 lines; a seeded sample of up to 20 reports with a hand verdict in the spec's four classes; a rerun per named opt-out recording what it removes; admitted and refused loop exits counted apart; the report recorded in the milestone's records, with no threshold.
- A GitHub Actions job on an x64 Linux runner that repeats the lint run on the two outside projects as a report, not a gate: it fails only when a rule throws.
- Adoption: the workspace lints its tooling and its packages with `@nuenen/lint`, and every report is fixed or covered by a named opt-out in the workspace's config.
- Nx Release configured for one fixed version across the packages with Conventional Commits, shown by a dry run with no publish.
- Workspace tooling for the package (no `test-browser`), StrykerJS run on the Node.js config recorded.
- Milestone reviews: code and security, as M001.

Scope: out
- Rules on `this`, bitwise operators and `number` arithmetic in general code: charter vetoes. Autofixes: not in this version (lint spec, Out of Scope).
- The semantic rules: `lint-calculus`, M003 and M005.
- Committing any code of the outside projects, and a threshold on the run's counts or false positives (lint spec, Out of Scope).
- Publishing: Lars's action.

Success criteria
1. At the `@nuenen/lint` ESLint flat config, RuleTester reports each banned construct of the lint spec with the fix in its message, including a second exit from one loop, and no report on the allowed forms (one `break` or `return` per loop, guard clauses at the top, `do...while`, recursion, a `break` ending a `switch` case, nested loops).
2. Each named opt-out switches its rule off, and a user config with its own `no-restricted-syntax` entry still gets every ban.
3. The package's manifest lists only ESLint and typescript-eslint as peers, and each rule has a doc page; the loop-exit page passes its oracle-reviewer gate and `node tools/source-overlap.ts`.
4. The lint-run script, run on the four code bases, verifies both pinned commits, no rule throws on any file of the four code bases, and the recorded report holds counts, rates, sampled verdicts, opt-out reruns and the two loop-exit counts.
5. `nx release` in dry-run mode shows one version for every package under `packages/`.
6. `npm run check` exits 0 with the package's `typecheck`, `lint` and `test` included and with `@nuenen/lint` linting `tooling` and every package, and the package has a recorded StrykerJS run at its last checkpoint.
7. At the GitHub Actions lint-run job, a run on an x64 Linux runner for a commit Lars pushed clones both outside projects at their pinned commits, verifies the hashes, and publishes the report; the `npm run check` workflow passes with `@nuenen/lint` included.
8. The milestone's code and security reviews close with only cosmetic findings open.

Risks
- `no-fallthrough`'s comment behaviour was not probed; a fall-through comment could silence the ban until its RuleTester case sets `commentPattern`.
- Rule docs that give the method's reasons are prose written from oracle answers and can carry overlap; each passes the overlap check and an oracle-reviewer gate.
- RuleTester's `dependencyConstraints` given as a range string skips a case silently; the tests do not use them.
- Adoption over the packages present at M004's ship may surface many reports; each needs a fix or a named opt-out before `npm run check` passes, and every later milestone keeps its new packages under the same lint.

Open questions
- None

### M005 — wider-subset

Goal: A developer proves integer code written as it usually is, with division, `else if`, guard clauses, early returns, one exit per loop, counted `for` loops, `throw`, `?:`, calls to contracted functions in the same or another module, and lexicographic variants, and a library developer writes program values in the `gcl` notation, with calls, summed variants and whole-trace tests.
Depends on: [M003]
Surfaces: `npx nuenen check` command, `@nuenen/check` API, `@nuenen/lang-typescript` acceptance function, `@nuenen/notation` `gcl` tag, `@nuenen/lint-calculus` `gcl` text rule, `@nuenen/contracts` `variant` call, `@nuenen/testing` Vitest API
Status: pending
Archive: null
Integrated: null

Scope: in
- Charter item: "Design spec step 4: every item of `tracker/wider-subset/spec.md`".
- Arithmetic: truncating `/` and `%` on `bigint` lowered to `quot` and `rem`, each with its divisor-not-zero definedness condition in guards and assignments; docs on where truncating and Euclidean division disagree.
- Wider control lowered to existing statements: `else if`; a `return` outside loops by ticket 41's form 1, which covers guard clauses; one exit per loop by `break` or `return` by ticket 41's form 2, with a second exit, a labelled `break` and `continue` refused; the counted `for` with assignment to its counter refused; `throw` after the boundary check as abort; `?:` as the whole operand of a `return`, an assignment or an initialiser, nested allowed, refused elsewhere and when its branches differ in type.
- Calls through contracts: the `calculus` call statement, holding the callee's precondition and postcondition, the arguments and a fresh result name, which `lower` writes for each admitted call and a library developer can build directly; the contract reader; the callees' contracts passed to `lower`; a recursive call refused; `cli` resolving named imports with TypeScript's module resolution and refusing bare package, `.d.ts`, default and namespace imports and cycles; premise 7; callee records in the manifest; "verified" holding across callees.
- Lexicographic variants: one `variant` call with one or more arrows, components natural numbers, a lexicographic decrease per step, the blamed component in refuted steps and bounds; `contracts` running a multi-arrow `variant` at `'all'`.
- Summed variants as program values, one measure per guarded command with positive weights and the cross-command obligations, reaching source only through `notation`'s variant hole and the builder; whole traces as a second property-test mode of `testing`.
- `@nuenen/notation`: the `gcl` tag after ticket 31's grammar, ASCII only with the printed symbols refused and one published, tested symbol table, holes that carry values checked as Standard Schema objects with a `checked` wrapper, one parse per call site, syntax errors with their text part and offset, and the kind check; tested through its own seam in Node.js and in Chromium.
- The `lint-calculus` `gcl` text rule reporting at the error's source column.
- The agreement test and the `verifiable` rule extended to every new form; one acceptance-function test per refusal this step adds or keeps.
- Workspace tooling for `notation`, with `@nuenen/lint` linting it; docs, `ATTRIBUTION.md` lines (the sources ticket 41 names for the loop-exit grounds), overlap check, oracle-reviewer gates and StrykerJS runs for `notation` and each changed package.
- Milestone reviews: code and security, as M001.

Scope: out
- Read-only arrays, bounded `forall` and `exists` contract calls and the verdict: M006.
- Direct recursion: M007. Mutual recursion and call cycles stay refused (ticket 39).
- A second exit from one loop, labelled `break` and `continue` (ticket 41, form 3, not taken); `?:` as a form of its own anywhere (ticket 40, left open); a callee contract that names values beyond its parameters and result (ticket 30).
- Compound assignment, `++`, `--`, `number` literals, bitwise operators, `**`, `do...while`, `switch`, destructuring other than the swap and an `if` without braces stay refused.

Success criteria
1. At `npx nuenen check`, a function with `/` and `%` under a sign precondition is proved, and the same function without its divisor precondition is refuted at a zero divisor.
2. At `npx nuenen check`, the control fixtures (a guard clause, an early `return` inside an `if`, `else if`, a counted `for`, a search loop with one `break` and one with one `return`, `?:` as each whole right side and nested) are proved, and a reachable `throw` is refuted.
3. At `npx nuenen check`, a caller is proved through a same-module callee and refuted at the call when its argument breaks the callee's precondition; across two modules it is verified with fresh manifests and not verified, with the command passing, when the callee's manifest is missing or stale; a stale manifest of an input file fails the command; a callee contract change makes the caller's manifest stale; premise 7 lists each callee once with its standing.
4. At `npx nuenen check`, a two-component variant loop is proved, a rising first changed component is refuted with both states, each component's values and that component named, an unchanged step is refuted with "nothing fell", and a negative component is refuted as a bound.
5. At the `@nuenen/check` API, a program value built with the `calculus` call statement is proved, and with a bad argument refuted; a summed variant over two guarded commands is proved, and a command that raises another's measure is refuted with that command named.
6. At the `@nuenen/lang-typescript` acceptance function, each refusal the wider-subset spec lists has a passing test, and the `verifiable` rule agrees with `lower` on every one.
7. At the `@nuenen/notation` `gcl` tag, tests in Node.js and in Chromium show program values equal to the builder's, a syntax error naming its text part and offset, a bad hole failing with a Standard Schema issue at its index, a refused symbol naming its ASCII form, the published symbol table mapping each ASCII form to one symbol, a mix of connectives in one chain refused, a `do` without invariant and variant refused, a name used as both integer and boolean reported at its second use, and one parse per call site.
8. At the `@nuenen/lint-calculus` `gcl` text rule, a template with a syntax error is reported at its source column.
9. At the `@nuenen/contracts` `variant` call, a multi-arrow variant runs at `'all'` and not at the other levels.
10. At the `@nuenen/testing` Vitest API, the whole-trace mode runs a program value from a generated entry state to its end.
11. The agreement test passes on every new form's fixture.
12. `npm run check` exits 0 with `notation`'s targets included, and each new or changed package has a recorded StrykerJS run at its last checkpoint.
13. The milestone's code and security reviews close with only cosmetic findings open.

Risks
- The lowering grows by seven forms and the call rule; the agreement test and the allowlist limit the risk but do not remove it.
- Solver cost for lexicographic decrease, summed variants and call obligations is unmeasured.
- `cli` gains TypeScript module resolution and the project's tsconfig; an unusual tsconfig could resolve a callee differently from the user's build.
- `notation` rests on ticket 31's parser spike (18 tests, no kind check); the kind check and Standard Schema holes are new.

Open questions
- Where a call may stand in an expression is decided by no ticket; the spec's reading (the whole operand of a `return`, an assignment or an initialiser) is to be confirmed in `pstack:architect`.

### M006 — read-only-arrays-and-verdict

Goal: A developer proves functions that read `readonly bigint[]` and `ReadonlyBigInt64Array` parameters with bounded `forall` and `exists` contracts, the milestone records a verdict on whether the subset is useful beyond integer algorithms against a bar fixed beforehand, and then a one-time run on 20 published npm functions sets the verifier's baseline.
Depends on: [M005]
Surfaces: `npx nuenen check` command, `@nuenen/lang-typescript` acceptance function, `@nuenen/contracts` `forall` and `exists`, `ReadonlyBigInt64Array` from the exporting package, `@nuenen/notation` `gcl` tag, the GitHub Actions `npm run check` workflow
Status: pending
Archive: null
Integrated: null

Scope: in
- Charter items: "Design spec step 5: every item of `tracker/read-only-arrays/spec.md`", and the step 5 fixtures part of "Continuous integration on GitHub Actions x64 Linux runners".
- Ticket 42's prototype ("Shared memory under a read-only array"), resolved before the array forms are built, as the step 5 spec requires; its recommendation (refuse a shared buffer, accept it with a stated premise, or another answer) applied to the boundary check and the premises.
- The array value in `calculus` with an element read and a length expression, the in-range condition joined to definedness with `&&` and `||` keeping their order; SMT array theory with a bounded length in `smt`; counterexamples read as length and elements and replayed against the real function.
- `lower`: the accepted forms (`readonly bigint[]`, `ReadonlyBigInt64Array`, `a[Number(e)]`, `BigInt(a.length)`, bounded `forall` and `exists`) and the refused ones (index without `Number`, bare `a.length`, element assignment, a mutable array parameter, array methods, aliases, spread copies, `new BigInt64Array(a)`, slicing), all in both array forms; the boundary check over each array type, with `instanceof` refused.
- `ReadonlyBigInt64Array` as a compile-time type the packages export, recognised by resolving its import; premise 6 for each form, recorded in the manifest.
- `forall` and `exists` in `contracts`, evaluated at run time at the levels that run their call, tested through a third seam, `contracts`' public calls at run time: a failing `forall` or `exists`, and the array guard given a Proxy, a fake typed array, a resizable or a growable buffer, each throw their error (Lars, 2026-11-30: "1: OK"); the interpreter and the agreement test over arrays in both forms from the empty array up; array reads in the `gcl` grammar.
- The verdict: ten array programs written fresh in the subset with faulty variants, proved in both forms under the bar (no `unknown`, no obligation at the 10 s timeout, every faulty variant refuted), with a report per program of invariant reworks, contract lines against code lines and median solver time; docs wording the verdict as a statement about that list under this project's own bar; on "no", the packages ship for integer programs and say so, and the report names each failing program and its cause.
- Ticket 35's run, after the verdict as the spec decides: the 20 functions at three levels (unmodified, ported, refused), results per step, refusal codes counted twice, the proved share recorded as the baseline a later run must not fall below; a private fixtures project in `npm run check`; ported MIT functions with a `NOTICE` and their edits and contract origins listed; the LGPL-3.0 function as a pinned development dependency with its port in its own LGPL-3.0 folder, named in the root `LICENSE` and `README`; one committed script that fetches pinned tarballs and checks the registry's integrity hash; fixtures copied into worktrees through `.worktreeinclude`; the fixtures fetched and run from a fresh clone in the GitHub Actions `npm run check` workflow.
- Docs on where the two array forms differ; `ATTRIBUTION.md` lines for the works the array rules draw on; overlap check, oracle-reviewer gates, `@nuenen/lint` over the changed code and StrykerJS runs for each changed package.
- Milestone reviews: code and security, as M001.

Scope: out
- Element assignment into local arrays and array parameters changed in place: M008, only on a yes verdict.
- `BigUint64Array` (waits for a caller), the `number` typed arrays, a run-time-enforced read-only array, a permutation postcondition, and the open frame and overlap questions of ticket 38.
- Bitwise operators, `**` and `number | bigint` parameters beyond counting them in the run (ticket 35).
- The z3 adapter outside a cross-origin-isolated page, and parsing TypeScript in a browser.

Success criteria
1. At `npx nuenen check`, in both array forms, the linear search is proved with every index-in-range obligation proved; the `i <= BigInt(a.length)` variant is refuted with the empty array, replayed as a read out of range; a guard that reads before testing the range is refuted; a quantifier that reads out of range is refuted.
2. At `npx nuenen check`, a `ReadonlyBigInt64Array` function that needs the element range is proved with the range among its premises, its premise list differs from the `readonly bigint[]` form's exactly as decided, and the manifest records the array premises.
3. At the `@nuenen/lang-typescript` acceptance function, each accepted form and each refusal of the step has a passing test, and the `verifiable` rule agrees with `lower` on every one.
4. At the `@nuenen/contracts` API, a `requires` or loop call holding `forall` or `exists` is evaluated at the levels that run it and a failing one throws; the array guard throws on a Proxy, a fake typed array, a resizable and a growable buffer; and a type test against the exporting package shows `ReadonlyBigInt64Array` refusing a store and accepting an ordinary `BigInt64Array`.
5. At the `@nuenen/notation` `gcl` tag, a program written with an array read builds the same program value as the builder.
6. The verdict report exists with all ten programs and their faulty variants run in both forms through `npx nuenen check`, a yes or no against the bar, and the per-program figures; the docs word it as the spec requires.
7. The run's record lists all 20 functions at their levels with refusal codes counted twice and the baseline share; the fixtures project runs in `npm run check`; the fetch script refuses a tarball whose integrity differs; the licence files are in place.
8. The agreement test passes on every array fixture in both forms, the empty array included.
9. `npm run check` exits 0, and each changed package has a recorded StrykerJS run at its last checkpoint.
10. At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a commit Lars pushed fetches the pinned tarballs from a fresh clone, verifies their integrity and runs the fixtures project green.
11. Ticket 42 is resolved with a recommendation, and a fixture at the matching seam shows the boundary check or the premise list behaving as it recommends for a `BigInt64Array` over a `SharedArrayBuffer`.
12. The milestone's code and security reviews close with only cosmetic findings open.

Risks
- The verdict can be "no"; M008 then waits and a new ticket decides between a stronger encoding and a smaller class of programs.
- Array-theory solver cost is measured on one spike only (ticket 18's linear search); a slow program fails the bar at the 10 s timeout.
- The LGPL-3.0 port puts one folder under a second licence; a mistake in its notice or header breaks compliance.
- The run fetches published tarballs from the registry; a removed version or changed integrity stops the run.

Open questions
- Ticket 42, "Shared memory under a read-only array", is open: a `BigInt64Array` over a fixed-length `SharedArrayBuffer` passes both guard checks while another thread could change it during the call. Its prototype's answer changes the boundary check or the premises, so it is settled before this milestone's planning (Lars, 2026-11-30, on opening the ticket: "2: OK").
- Which package exports `ReadonlyBigInt64Array` (ticket 38 left it open); until decided, this roadmap names it "the exporting package".

### M007 — print-export-and-recursion

Goal: A derived program value ships as printed TypeScript that is proved again, every fixture the exporter accepts gets a second proof from Dafny through an exported LemmaScript copy, and a developer proves directly recursive functions with a `variant` call.
Depends on: [M006]
Surfaces: `npx nuenen check` command, `@nuenen/lang-typescript` `print` and exporter API, the Dafny Nx target, the opt-in Lean Nx target, the GitHub Actions Lean job
Status: pending
Archive: null
Integrated: null

Scope: in
- Charter items: "Design spec step 6: every item of `tracker/export-and-recursion/spec.md`", and the opt-in Lean job of "Continuous integration on GitHub Actions x64 Linux runners".
- `print`: a program value and its specification to TypeScript in the subset, opening with `ensures`, `requires` and the boundary check, each nondeterministic choice resolved, concurrent assignment reading old values, bounded quantifiers in specifications printed as `forall` or `exists` calls, ASCII only in code; Euclidean `div` and `mod`, subrange types, quantifiers in code and specification statements refused with the reason; printed text always accepted by `lower`, and its manifest the same as a hand-written function's.
- The LemmaScript exporter from what `print` produces, rewriting contract calls as LemmaScript's annotation comments, every integer variant in the form Lean accepts, pinned to one exact LemmaScript version with Dafny and Lean pinned beside it; each form not measured at this step's build (a `ReadonlyBigInt64Array`, a lexicographic variant, recursion, a call) refused with the reason until measured, each refusal tested.
- A Dafny Nx target in `npm run check` that translates and verifies the exported copy of every fixture the exporter accepts, with Dafny 4.11.0 fetched at that pinned version by a committed script and its x64 release unpacked under emulation, no install and no PATH change; cached with the exported copies, the pinned versions and a `runtime` input per outside tool (Lars, 2026-11-30, on the Dafny run joining `npm run check`: "1: OK").
- An opt-in Lean Nx target outside `npm run check`: the default two-line proof file per function, hand hints where a function matters, results "proved by Lean" or "not proved by Lean" with the coverage note, every cache redirected into the target's own folder; a GitHub Actions job on an x64 Linux runner, started on demand, that runs this target and never gates the `npm run check` workflow.
- The Dafny target inside the GitHub Actions `npm run check` workflow, with Dafny fetched at its pinned version by the same committed script.
- Direct recursion: a `variant` call after `requires`, one arrow or several; the five obligations (bounded, call precondition, variant falls, call effect, body) with their reports; a recursive function without a variant and a call cycle through two or more functions refused; callers in other modules through the contract; replay of a recursive function bounded in depth.
- `ATTRIBUTION.md` credits for the recursion rule as the spec lists them, Nipkow's and von Oheimb's works among them, the soundness argument labelled in three parts, and an oracle-reviewer gate per credited entry before the docs are published.
- The agreement test over recursive and printed fixtures; workspace tooling, overlap checks, `@nuenen/lint` over the changed code and StrykerJS runs for each changed package.
- Milestone reviews: code and security, as M001.

Scope: out
- Mutual recursion and call cycles (ticket 39, rows 2 and 3); variant components that are not numbers; a recursion rule for unbounded choice.
- How the Claude Code plugin calls the exporter, and the TLA+ exporter: the plugin is a charter veto, and the TLA+ exporter is vetoed.
- Contracts for third-party code; a `number` or Wasm `i64` version of a proved function.
- Restating the call-effect clause for in-place array stores: M008.
- Native Lean on Windows on ARM64, locally: in the charter's "Waits on a decision" list (Lars, 2026-11-30, deferred).

Success criteria
1. At `npx nuenen check`, a printed program value is proved against its specification, one with overlapping guards is printed and proved, one whose alternative may find no true guard is refuted where that is reachable, and a printed function's manifest matches a hand-written one's.
2. At the `@nuenen/lang-typescript` `print` API, each refused form returns its reason, and every printed fixture passes the acceptance function with no refusal.
3. At the Dafny Nx target, every fixture the exporter accepts that `check` proves is verified by Dafny, and every accepted fixture `check` refutes fails in Dafny at the same clause where both name one, starting with the integer square root, its bisection and its off-by-one variant; a `readonly bigint[]` function is exported and verified; each refused exporter form has a test asserting its reason.
4. At `npx nuenen check`, direct recursion is proved with a one-component and a two-component variant; a bad recursive argument is refuted at the call; a call that does not lower the variant is refuted with entry values, argument values and the variant at both; a negative variant is refuted as a bound; a cross-module caller is proved through a recursive callee with premise 7 naming it.
5. At the acceptance function, a recursive function without a variant, cycles through two and three functions, and a `variant` call before `requires` are refused with their positions.
6. At the opt-in Lean Nx target, runs report per function with the coverage note, and `npm run check` does not run it.
7. The recursion docs pass their oracle-reviewer gates and `node tools/source-overlap.ts`, and `ATTRIBUTION.md` holds each credited work.
8. `npm run check` exits 0 with the Dafny target included, and each changed package has a recorded StrykerJS run at its last checkpoint.
9. At the GitHub Actions workflows, for a commit Lars pushed, the `npm run check` run on an x64 Linux runner passes with the Dafny target included, and an on-demand run of the Lean job reports each function as proved or not proved by Lean with the coverage note, without failing any other workflow.
10. The milestone's code and security reviews close with only cosmetic findings open.

Risks
- The Lean job needs about 13 GB and ten minutes of cold setup per run unless its caches are kept between runs; a hosted runner's disk and time limits may not fit it.
- The Dafny download's size is not measured, and every `npm run check` now waits on Dafny's emulated runs.
- LemmaScript is a preview tool pinned at 0.6.11; the exporter covers only the forms measured at this step's build, so the second proof misses others.
- Dafny and Lean run as x64 under emulation; Lean costs about 13 GB per checkout and ten minutes of cold setup.
- Dafny shares Z3 with `check`, so its proof is independent in translation and condition generation, not in the solver.
- The recursion rule's joined soundness argument is this project's own, not a source's.

Open questions
- What a function-level `variant` call does at run time under `nuenenRuntimeChecks`: no ticket says whether `contracts` checks it, and the answer changes `contracts` (the spec's recommendation is the bound at entry at the level `'all'`, the decrease proved only).
- How `print` orders guards and closes an alternative, and how far replay of a recursive function runs, are the spec's readings, to confirm in `pstack:architect`.
- Whether the exporter is reached through a `nuenen` subcommand or only as a function; this decides whether the command is a surface of this milestone.

### M008 — array-element-assignment

Goal: If M006's verdict is yes, a developer proves functions that build local arrays with checked stores, `push` and `pop`, return arrays, and change array parameters in place, with entry values named by `entry` and shared storage refused.
Depends on: [M006, M007]
Surfaces: `npx nuenen check` command, `@nuenen/lang-typescript` acceptance function, `@nuenen/contracts` `entry`, store check and storage guard, `@nuenen/notation` `gcl` tag
Status: pending
Archive: null
Integrated: null

Scope: in
- Charter item: "Element assignment: every item of `tracker/array-element-assignment/spec.md`", built only on a yes from M006's verdict.
- The spec's three test seams: `npx nuenen check`, the acceptance function, and `contracts`' public calls at run time (Lars, 2026-11-30: "5: OK").
- Element assignment on local arrays: an empty local `bigint[]` grown with `push` and shrunk with `pop`, a zero-filled local `BigInt64Array` of a `bigint` length, stores written `b[Number(i)] = v` with the in-range obligation and, for a `BigInt64Array`, the 64-bit value obligation; `push` keeping the length within its premise and `pop` needing a non-empty array; array return types with `ensures` over the result; the store in `calculus`, SMT `store` in `smt`, and quantified invariants over a changing array.
- The run-time store check as a public call of `contracts` that stays at every check level, with `lower` refusing an unchecked store.
- Arrays changed in place: a plain `bigint[]` or `BigInt64Array` parameter as the marker, `const a0 = entry(a)` read only by contract calls, the no-shared-storage condition that `lower` writes, proved at each call inside the subset and checked by a guard at entry that stays in production builds, and listed as a premise in results and the manifest.
- The call-effect clause restated for changed array arguments, for plain and recursive calls (ticket 39, row 4).
- The refusals the spec lists (copies, the `with` store, aliases, other array methods, `push` or `pop` on a parameter, assignment to `length`, returning an array parameter, misuse of `entry`), with the `verifiable` rule agreeing.
- Element assignment, `push` and `pop` in the `gcl` grammar.
- The interpreter, replay and the agreement test over stores and changed arrays in both forms; docs crediting the store checks and Hoare's 1971 condition as the spec gives them, the array part of the call-effect clause labelled this project's own, with oracle-reviewer gates; overlap checks, `@nuenen/lint` over the changed code and StrykerJS runs for each changed package.
- Milestone reviews: code and security, as M001.

Scope: out
- All of this work if M006's verdict is no (ticket 37, row 5).
- Slicing, the spread copy, `new BigInt64Array(a)`, the other copy-returning methods and the `with` store, which stay refused (ticket 32).
- A permutation postcondition; frames over part of an array, an array passed with one of its elements, overlapping sections as separate arguments, and one function accepting both array forms (left open by ticket 38).
- Growing or shrinking a changed parameter, and a variant over array contents.
- Printing and exporting stores: the exporter refuses each form its measurement does not confirm (step 6's rule).
- Mutual recursion and call cycles; `BigUint64Array` and the `number` typed arrays.

Success criteria
1. At `npx nuenen check`, the spec's fixtures pass in both array forms where the form allows: fill, reverse into a new array, a partition step, a copy with `push` and a `pop` down to a length are proved; the one-past-the-end fill and the reverse starting at the length are refuted with counterexamples; the `BigInt64Array` increment is refuted without headroom with the overflowing element named and proved with it; a zero-filled array of negative length is refuted.
2. At `npx nuenen check`, the in-place reverse with `entry` is proved, the same function called with one array as two arguments is refuted at the call, an invariant leaning on a precondition fact about the changed array is refuted, a caller passing a local to a changed parameter keeps a fact about another local, an in-place recursive function is proved and its variant that breaks the storage condition is refuted, and the manifest records the storage condition.
3. At the `@nuenen/lang-typescript` acceptance function, each accepted and refused form of the spec has a passing test, and the `verifiable` rule agrees with `lower` on every one.
4. At the `@nuenen/contracts` API, an out-of-range store throws on both forms and an out-of-range value on a `BigInt64Array`, both at the level `'none'` too; the storage guard throws for one array passed twice and for overlapping views and accepts adjacent and empty views; `entry` returns a copy a later store does not change at `'all'`.
5. At the `@nuenen/notation` `gcl` tag, a program with element assignment, `push` and `pop` builds the same program value as the builder.
6. The agreement test passes on every fixture over generated arrays in both forms, comparing the result and every changed argument.
7. `npm run check` exits 0, and each changed package has a recorded StrykerJS run at its last checkpoint.
8. The milestone's code and security reviews close with only cosmetic findings open.

Risks
- Ticket 32's spike measured the solver cost of stores on hand-built guarded commands only; the cost from TypeScript source through the lowering is unmeasured.
- In-place parameters bring aliasing back into the subset; the no-shared-storage condition and its guard carry the soundness, and the may-alias heap form timed out in 3 of 28 solves in the spike.
- The store check and `entry` copies cost run time (about 0.55 to 0.75 of the unchecked store rate; an entry copy 1.3 to 50 times an in-place reverse), measured once and roughly.

Open questions
- The public surface (the run-time store check's form, a call that stores or a check beside a store, and the `entry` call, where it stands and when it copies), the storage guard's text, and whether `pop`'s value may be used are settled in `pstack:architect` when this milestone is planned (Lars, 2026-11-30: "5: OK").
- It runs only on a yes from M006's verdict; on a no, Lars rules between a stronger encoding and a smaller class of programs, and this entry is re-sliced or dropped, as the charter says.
- Ticket 42's answer from M006 bears on a changed `BigInt64Array` parameter the same way it bears on a read-only one.
