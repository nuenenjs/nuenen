# Charter — Nuenen

Review panel: deepseek

## Vision

Nuenen brings Edsger W. Dijkstra's method of weakest preconditions over guarded commands to code that JavaScript and
TypeScript developers ship. A developer writes an ordinary TypeScript function with its contract in the body, runs
`npx nuenen check`, and gets each proof obligation back as proved, refuted with a replayed counterexample, checked by
sampling, unknown, or refused with a reason. The function that was proved is the function that ships. Beside it, a
lint config enforces structured control on any code.

## Full scope: in

- Structured-programming lint (`@nuenen/lint`): every item of `tracker/structure-lint/spec.md`, its 34 user stories,
  the reused upstream rules, the written rules, named opt-outs, rule docs, its RuleTester seam, the one-exit-per-loop
  rule, the recorded run on four code bases and the workspace's adoption of the lint (ticket 36).
- First slice, step 1, the core (`@nuenen/calculus`, `@nuenen/check`, `@nuenen/smt` with z3 in Node.js,
  `@nuenen/interpreter`): program values through one builder, weakest liberal precondition and weakest precondition,
  loop obligations from invariant and variant, the seven results with premises, the `check` seam, and harvested
  required tests 1 to 12 of `tracker/first-slice/spec.md`.
- First slice, step 2 (`@nuenen/lang-typescript`, `@nuenen/contracts`, `@nuenen/cli`): `lower` over the verifiable
  subset with refusals, contract calls and `nuenenRuntimeChecks`, the `nuenen check` command with the proof manifest,
  counterexample replay, harvested required test 13, ending with one function proved and one refuted end to end;
  QuickJS in Wasm as `cli`'s replay sandbox, built and opt-in (Lars, 2026-11-23).
- First slice, step 3 (`@nuenen/testing`, the `verifiable` and contract rules of `lint-calculus`): the Vitest API for
  sampled and refuted-obligation tests, the agreement test, premises on every result, harvested required tests 14
  and 15, and the `verifiable` rule agreeing with `lower` on every fixture.
- Workspace tooling the packages need: each package an Nx project under `packages/` with inferred `lint`, project
  tags enforced by `enforce-module-boundaries`, Vitest 5 with a Node.js project and a Browser Mode project on
  Playwright's headless Chromium, and StrykerJS mutation testing at each checkpoint.
- Design spec step 4: every item of `tracker/wider-subset/spec.md`. Truncating `/` and `%` with definedness, `else
  if`, `return` outside loops and one exit per loop (ticket 41), the conditional expression (ticket 40), `throw` as
  abort, the counted `for`, the `calculus` call statement, calls to contracted functions in the same module and in
  other modules with each callee's standing (ticket 30), the multi-arrow `variant` call (ticket 29), summed variants,
  the whole-trace property-test mode, and `@nuenen/notation` with the `gcl` tag and `lint-calculus`'s `gcl` text rule
  (ticket 31).
- Design spec step 5: every item of `tracker/read-only-arrays/spec.md`. Read-only `readonly bigint[]` and
  `ReadonlyBigInt64Array` with their boundary guards and premises, bounded `forall` and `exists` contract calls over
  half-open `bigint` ranges, the `contracts` run-time seam, ticket 42's prototype, the written verdict on whether the
  subset is useful beyond integer algorithms (ticket 37), and the run of the verifier on real-world programs (ticket
  35).
- Design spec step 6: every item of `tracker/export-and-recursion/spec.md`. `print` from a program value to
  TypeScript in the subset, with the printed function proved again; the LemmaScript exporter with Dafny inside `npm
  run check` and Lean as an opt-in Nx target and CI job outside it (ticket 33); direct recursion with a `variant` call
  (ticket 34).
- Element assignment: every item of `tracker/array-element-assignment/spec.md` (tickets 31, 32, 38, 39), built only
  on a yes from step 5's verdict; on a no it is re-sliced or dropped.
- Continuous integration on GitHub Actions x64 Linux runners: `npm run check`, the lint run of ticket 36, step 5's
  fixtures, and the opt-in Lean job.
- Further steps of the design spec join this scope as the wayfinder tickets they wait on resolve (see "Waits on a
  decision").

## Waits on a decision

Not vetoed: each joins the program's scope when its ticket under `tracker/composition/issues/` resolves.

- `BigUint64Array`: waits for a caller who needs it (ticket 18).
- Mutual recursion and call cycles stay refused (ticket 39).
- Native Lean on Windows on ARM64, locally (Lars, 2026-11-30, deferred: "look into mitigating the Lean issues").
- With no step in the design spec yet: parsing TypeScript in a browser, the z3 adapter in a browser (ticket 23 decided
  it works; Lars, 2026-11-23: "The z3 adapter in a browser: OK"), floating point, a simulation layer, class and
  multi-object invariants, `number` or Wasm `i64` versions of proved ranges, and exact decimals (ticket 28).

## Full scope: out (vetoes)

- Unbounded choice, the TLA+ exporter, and language models — `tracker/composition/spec.md`, Not in the first slice.
- Lint rules on `this`, bitwise operators and `number` arithmetic in general code — `tracker/structure-lint/spec.md`,
  Out of Scope. Autofixes are not in this version of the lint package (same source); they are not banned.
- The Claude Code plugin (`tracker/claude-plugin/map.md`) and the mark (ticket 27).
- Publishing to npm, creating the `@nuenen` npm organisation, filing issues or PRs: Lars's actions, never a milestone
  task.
- `--skip-nx-cache` and `NX_DAEMON=false`, anywhere — Lars, 2026-11-23: "Keep and maintain an Nx-native workspce where
  possible and don't allow `--nx-skip-cache` or `NX_DAEMON=false`."

## Constraints

- Oracle firewall (AGENTS.md): no agent outside the oracle agents reads, lists or searches `.oracle/`; claims about
  sources come from oracle answers; `node tools/source-overlap.ts` runs on prose written from an oracle answer.
- Node.js 26 is the floor; published packages keep `engines` at `>=26.0.0`; the workspace needs 26.12 or later. Every
  package runs in Node.js and in browsers, except `cli` (Node.js only).
- Nx 24.0.6 on the `latest` dist-tag, moved by `nx migrate`; every cached target has explicit inputs; `test` and
  `overlap` stay uncached. TypeScript 6 with typescript-estree; ESLint 10 and typescript-eslint 8.
- Packages named `@nuenen/<name>`, command `nuenen`, run-time check level `nuenenRuntimeChecks`, README first line names
  Dijkstra, npm keywords `dijkstra`, `weakest-precondition`, `predicate-transformer`, one `ATTRIBUTION.md` per package
  that draws on a work.
- Test-first through lz-tdd (`lz-red`, `lz-tpp`, `lz-refactor`) under lars-mode and pstack:poteto-mode; tests assert
  behaviour at the specs' seams only.
- Mutation testing: StrykerJS's first-party Vitest runner for Vitest and Vitest Browser Mode; lz-node-test's StrykerJS
  packages, pinned, for `node:test` code; lz-node-test's non-runner plugins and mutators may serve Node.js code and
  tests; stryker-playwright-runner's packages where Playwright or Storybook is relevant. Heavy runs take the shared
  heavy-run lock.
- Review: `/lars-review` with `/thermos` and `/open-code-review:delegate-review` (Markdown and test files excluded) for
  code, `/security-review` and `/security-audit:security-audit` for security, at each milestone before ship.
- Subagents run as `<model>-<effort>` types — Lars, 2026-11-23: "Use `<model>-<effort>` subagents when GSD Path doesn't
  supply its own subagent types".
- Pushes, merges into `main`, tags and publishes wait for Lars's word.
- The review panel is DeepSeek V4.1 Flash run by Command Code (`cmdc`), with the oracle firewall port from the tag
  `archive/command-code-arena` loaded; its Command Code spend is pre-approved by Lars for `review_panel` only.
- If `z3-solver` does not run under Node.js 26 on Windows ARM64, the first slice still proves by rule and by sampling,
  and only "proved by the solver" waits for z3; a z3 spike comes first in the step 1 milestone.
- Docs-audit rulings (`research/DOCS-AUDIT.md`, User rulings): rows 2, 6, 7, 11 to 16 fix-doc, amended in place per
  `references/issue-tracker.md` Errata; row 4 fix-code, in the change that adds the first package; rows 1, 3, 5, 8, 9,
  10, 17 accept-drift.

## Program success criteria

1. `npm run check` exits 0 on `main` with every package's `typecheck`, `lint` and `test` targets included, without
   `--skip-nx-cache` or `NX_DAEMON=false`.
2. A project that adds `@nuenen/lint` to its flat config gets a report, with the fix in its message, for each banned
   construct of the lint spec, and no report on the allowed forms; each named opt-out switches its rule off.
3. `npx nuenen check` on the integer square root fixture reports every obligation proved with premises and writes a
   manifest; on the off-by-one fixture it reports two obligations refuted with counterexamples replayed against the
   function, and exits non-zero; editing the file afterwards makes the command fail on the stale manifest.
4. Code outside the verifiable subset is refused at its line with a reason, and the `verifiable` rule reports the same
   fixtures `lower` refuses.
5. The 15 harvested required tests exist at their named seams and pass.
6. Each package's browser-capable tests pass in Node.js and in Browser Mode (Chromium); `cli` and `@nuenen/lint` test
   in Node.js only, and every other Node.js-only test file is named with its reason in its Vitest config. Each package
   has a recorded StrykerJS run at its last checkpoint.
7. The milestone reviews (code and security) close with only cosmetic findings open.

## Open questions

- [RESEARCH] How to pin lz-node-test's and stryker-playwright-runner's StrykerJS packages: both repositories mark them private at 0.0.0, unpublished (measured 2026-11-23, `npm view` 404), so pinning means a git commit, a packed tarball or a file reference.
- [RESEARCH] Whether `z3-solver` runs under Node.js 26 on Windows ARM64, and its start-up cost per check.
- [RESEARCH] Vitest 5 Browser Mode with Playwright's Chromium on Windows ARM64, and StrykerJS's Vitest runner with Browser Mode.
- [RESEARCH] `@typescript-eslint/rule-tester` against ESLint 10 and TypeScript 6 pre-release versions.
- [RESEARCH] Which upstream rule names still exist at the versions installed when the lint package is built.
- [RESEARCH] Which packages to install for the first slice (`z3-solver`, fast-check, typescript-estree, Vitest 5 and its Browser Mode provider): none is installed at 538bb66 (`research/evidence-codebase.md`).
- [RESEARCH] How the `deepseek` panel runs through `cmdc -p -m deepseek/deepseek-v4.1-flash` as GSD Path's child command, with the Command Code oracle port loaded, for plan and wave panels. Measured 2026-11-23: `cmdc -p` reads the prompt from stdin, honours `-m`, prints only the reply and exits 0.

## Corrections

- 2026-11-23: "I would pre-approve Command Code spend for `review_panel`."
- 2026-11-23: "The Command Code branch/tag had already ported the oracle setup to its best ability."
- 2026-11-23: "The riskiest assumption: OK" (z3 fallback and z3 spike first).
- 2026-11-23: "Rulings on the 17 docs-audit rows: OK"
- 2026-11-23: "Approve the charter: OK"
- 2026-11-23: "GSD Path means the model, not the harness: OK, use DeepSeek V4.1 Flash in Command Code for
  `review_panel`"
- 2026-11-23: "My reading of the QuickJS replay sandbox is that it should be built but opt-in."
- 2026-11-23: "When will steps 4-6 be scheduled? I want all slices in the roadmap unless they require a wayfinder
  resolution first."
- 2026-11-23: "Charter amendment: OK" (steps 4 to 6's decided items into scope, the rest to "Waits on a decision", the
  opt-in QuickJS sandbox in step 2, criterion 6 exempting `@nuenen/lint`, autofixes not vetoed).
- 2026-11-23: "QuickJS public surface: OK" (the opt-in's name and form, the stopped-replay wording, and replay of a
  non-terminating function with the sandbox off are M002 open questions).
- 2026-11-23: "Bars that need your call later: OK" (M004's real-world lint code bases and M006's "useful" bar are open
  questions on those milestones).
- 2026-11-23: "Bars that need your call later: Can we resolve these as wayfinder map tickets after these tickets?"
  (tickets 36 and 37 under `tracker/composition/issues/`).
- 2026-11-30: "2: OK" (the roadmap keeps SYNTHESIS's milestone order; M001 is the whole step 1 core, not the thinnest
  skeleton).
- 2026-11-30: "3: OK" (continuous integration joins the scope: lint, step 5's fixtures and an opt-in Lean job on x64
  Linux runners).
- 2026-11-30: "4: OK" (this amendment: the charter follows the six specs and the element assignment spec; the items
  their tickets resolved leave "Waits on a decision").
- 2026-11-30: "5: OK" (the element assignment spec's three seams confirmed; its public surface, the run-time store
  check's form and the `entry` call, is settled in `pstack:architect` when M008 is planned).
- 2026-11-30: "1-2: OK" (on a CI runner `npm run check` runs a `ci` configuration that leaves out the store-dependent
  targets and names them in the log, with the mod types committed as a snapshot; then approve the roadmap).
