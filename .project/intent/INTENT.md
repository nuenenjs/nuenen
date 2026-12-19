# Intent — Nuenen, M001 core-calculus-and-check

<!-- Written by /gsd-path-define. Every downstream agent reads this first.
     Constraints and vetoes here override everything downstream. -->

Lane: milestone   <!-- derived from the approved ROADMAP.md entry M001; research runs because the entry has open questions. -->

Review panel: deepseek   <!-- copied from CHARTER.md -->

Finding skeptics: off

Surfaces: `@nuenen/calculus` builder API, `@nuenen/check` API, `@nuenen/interpreter` API, `npm run check`, the GitHub Actions `npm run check` workflow

## Summary

Program values built with the `@nuenen/calculus` builder get every proof obligation decided by `@nuenen/check`, by
rule, by z3 through `@nuenen/smt`, over a declared domain or by sampling, and run in `@nuenen/interpreter`, in a
workspace where packages lint, type-check, test in Node.js and in Chromium, and mutation-test. This is step 1 of the
first slice (`tracker/first-slice/spec.md`, `tracker/composition/spec.md`), the first milestone of the approved
roadmap (`.project/ROADMAP.md`, M001), and it adds the CI workflow that runs `npm run check` on GitHub Actions.

## Problem

The repository holds specs, tickets and tooling but no product code (`research/evidence-codebase.md`). Nothing yet
turns a program and its specification into proof obligations and decides them, so no later step (reading TypeScript,
the `nuenen` command, sampled tests, the lint, the wider subset) has a core to stand on. The riskiest assumptions of
the programme (z3 under Node.js 26 on Windows on ARM64, Vitest Browser Mode and StrykerJS in this workspace) are
unmeasured until this milestone runs them.

## Users

Library developers who build program values in TypeScript and want each obligation decided, including developers new
to the method and AI coding agents reading the docs; the later milestones' own packages, which build on this core;
and the maintainer, who runs `npm run check` locally and in CI.

## Success criteria

1. The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the
   repository's own install, or records the failure and the fallback taken.
2. The restored oracle mod is a tracked folder in its own commit, `npm run check` exits 0 after that commit, and the
   wrapper's tests pass, including one showing the child's shell tool stays blocked; one panel file produced through
   the wrapper parses under `review_panel.py`; the lockfile records the pinned runner tarball with its integrity hash.
3. `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`,
   `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.
4. At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads
   back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty
   repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment
   target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a
   specification statement whose postcondition uses `entry(x)`.
5. At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is
   the part the invariant does not give, each published simplifier law carries its tag and has a test, and the
   evaluator gives a predicate's value in a state.
6. At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and
   tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported
   with both states and both variant values, a refuted bound reported with the value that went negative, a partly
   refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a
   swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical
   constant reports a counterexample that includes the constant's value.
7. Required tests 1 to 12 and 16 exist at the `check` seam and pass.
8. At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode
   reports a cycle, an abort and the longest path, and results read as bounded.
9. `npm run check` exits 0 with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, without
   `--skip-nx-cache` or `NX_DAEMON=false`; every browser-capable test file passes in Chromium and each Node.js-only file
   is named with its reason in its Vitest config.
10. Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config
    run's initial test run passes with a test that passes only in Chromium.
11. The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on
    the amended files and the new package docs.
12. At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a pushed commit completes
    green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each
    store-dependent target and how it was handled.
13. The milestone's code and security reviews close with only cosmetic findings open.

## Edge coverage

| Edge | Criterion | Category | Disposition | Detail |
|------|-----------|----------|-------------|--------|
| E1 | SC1 | idempotency | held-out | Proposed: the adapter's dispose function is idempotent; a second call returns without error and starts no solver work. |
| E2 | SC2 | concurrency | held-out | Proposed: when the wrapper's child process exits non-zero or is stopped, the wrapper exits non-zero and leaves no partial panel file. |
| E3 | SC3 | none | dismissed | Proposed: the criterion reads project configuration; it handles no data shape. |
| E4 | SC4 | precision | held-out | Proposed: truncating `quot` and `rem` and Euclidean `div` and `mod` on the four sign cases; for -7 and 2: `quot` -3, `rem` -1, `div` -4, `mod` 1; for 7 and -2: `quot` -3, `rem` 1, `div` -3, `mod` 1; exact `/` defined only when the divisor divides; every operator undefined at divisor 0. |
| E5 | SC4 | empty | held-out | Proposed: a universal quantifier over an empty range is true and an existential one false. |
| E6 | SC4 | empty | criterion SC4 | |
| E7 | SC5 | boundary | held-out | Proposed: a subrange narrowing holds at the range's minimum and maximum and its obligation is refuted one step outside either end. |
| E8 | SC5 | idempotency | held-out | Proposed: simplifying an already simplified predicate returns it unchanged. |
| E9 | SC6 | boundary | held-out | Proposed: a variant equal to 0 while the invariant and a guard hold meets the bound; -1 is refuted as a bound with that value reported. |
| E10 | SC6 | ordering | held-out | Proposed: the same program value and options give the same results in the same order on every run, and checking in Workers gives exactly the sequential results. |
| E11 | SC7 | none | dismissed | Proposed: the criterion is the required tests' existence and passing; their own edges are fixed by the first-slice spec. |
| E12 | SC8 | idempotency | held-out | Proposed: the seeded uniform strategy with the same seed gives the same run, and the seed is printed in every result it produces. |
| E13 | SC9 | idempotency | held-out | Proposed: a second `npm run check` with no change exits 0, replays the cached targets and reruns the uncached `test` and `overlap`. |
| E14 | SC10 | none | dismissed | Proposed: a recorded run is a log artifact; scheduling runs under the heavy-run lock is a working rule, not product behaviour. |
| E15 | SC11 | none | dismissed | Proposed: the overlap tool's own behaviour is existing tooling with its own tests. |
| E16 | SC12 | concurrency | criterion SC12 | Proposed amendment to SC12: a later push to the same branch cancels the earlier run of the workflow. |
| E17 | SC13 | none | dismissed | Proposed: a review closing is a process outcome with no data shape. |
| E18 | SC4 | boundary | held-out | Proposed: the builder refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition, with an error naming the place (first-slice spec, Implementation Decisions). |
| E19 | SC4 | encoding | held-out | Proposed: the builder refuses a program value in which a logical constant and a program variable share a name, compared as exact case-sensitive strings, with an error naming both. Morgan's laws that bring in a constant require a fresh name (Ch.6 §6.3.2, Ch.8 §8.2); neither Morgan nor Gries (Ch.6 §6.2, Ch.12 §12.1) gives a clash a meaning. |
| E20 | SC4 | empty | held-out | Proposed: `entry(x)` for a variable outside the specification statement's frame is allowed and means `x`, since the statement leaves `x` unchanged; its weakest precondition equals the one with `x` written in its place. Morgan states this and calls the form redundant (Ch.5 §5.3.2, Ch.8 §8.2, Ex.8.2); Gries names start values of unchanged variables (Ch.12 §12.1). |
| E21 | SC6 | empty | held-out | Proposed: a postcondition that names a logical constant the precondition does not pin with an equation is read for every value of it, so `check` refutes it and the counterexample gives the constant a value that breaks it. |
| E22 | SC8 | empty | held-out | Proposed: when a logical constant has neither an equation in the precondition nor a value from the caller, the interpreter refuses to start and names the constant; it never invents a value. |
| E23 | SC8 | adjacency | held-out | Proposed: a value from the caller takes the place of the precondition's equation, and the precondition is then checked as usual, so a caller value that contradicts the equation fails the precondition at the start and is reported as such. |

## Prohibitions

| Prohibition | Criterion | Must not | Disposition | Detail |
|-------------|-----------|----------|-------------|--------|
| N1 | SC12 | carry the sealed store, or any text from it, onto a runner or into a workflow log | criterion SC12 | Proposed amendment to SC12: the run's checkout holds no store file, and the left-out targets are named, not run against a stand-in. |
| N2 | SC6 | report an obligation as proved when it was only sampled, bounded, unknown or skipped | judgment | Proposed: the reviewer checks that no code path turns a sampled, bounded, unknown or refused result into proved, and that every proved result carries its premises. |
| N3 | SC2 | give the panel's child model a write grant or a shell | criterion SC2 | |
| N4 | SC8 | let a bounded or sampled interpreter run read as exhaustive | criterion SC8 | |
| N5 | SC11 | ship a source's expression in package docs or code | criterion SC11 | |
| N6 | SC13 | commit private names, local user paths or a work email address to the public repository | judgment | Proposed: the reviewer checks committed files, commit messages and author identity against AGENTS.md's public-repository rule. |
| N7 | SC1 | none | dismissed | Proposed: a local spike record affects no person. |
| N8 | SC3 | none | dismissed | Proposed: project configuration affects no person. |
| N9 | SC4 | none | dismissed | Proposed: builder results are mathematics; overstating a result is covered at `check` by N2. |
| N10 | SC5 | none | dismissed | Proposed: as N9. |
| N11 | SC7 | none | dismissed | Proposed: test code affects no person. |
| N12 | SC9 | none | dismissed | Proposed: a local check run affects no person; the store rule holds through N1 and the firewall. |
| N13 | SC10 | none | dismissed | Proposed: a mutation-test record affects no person. |

## Scope: in

Every Scope: in bullet of `.project/ROADMAP.md` M001, as approved on 2026-11-30:

- Charter items: "First slice, step 1, the core", "Workspace tooling the packages need", and the `npm run check` part of
  "Continuous integration on GitHub Actions x64 Linux runners".
- A precondition of planning, done before the plan panel runs: `.commandcode/mods/oracle/` restored from the tag
  `archive/command-code-arena` as a tracked mod in a commit of its own, joined to the `tooling` targets it needs and
  named in AGENTS.md's Enforcement text, with `npm run check` exiting 0; the read-only wrapper around `cmdc -p` (no
  write grant, no `--yolo`) as erasable-syntax TypeScript under `tools/` with its `.test.ts`; one panel file produced
  through the wrapper; and the `@layzee/stryker-node-test-runner` pin from lz-node-test at `a78a56c` as a vendored
  tarball in a commit-named folder with its recipe README, plus an uncached `mutate` target on `tooling`.
- Docs-audit fix-doc rows 2, 6, 7 and 11 to 16 amended in place with Errata lines; row 12 citing the re-check at
  8.73.0; fix-code row 4 in the change that adds the first package.
- The z3 spike's record from the repository's own install of `z3-solver` 5.4.1.
- Tool versions and manifest ranges as SYNTHESIS's "Versions and where they are pinned" decides.
- Workspace setup with `packages/calculus` (npm workspaces, first-party Nx generator after a dry run, tags and
  `depConstraints` from the design spec's table, `typecheck`, the three Vitest config files, cached `test` and
  `test-browser`, `test-browser` in `npm run check`, package docs in `overlap`, AGENTS.md's Nx section).
- Recorded runs in CI: Vitest Browser Mode on the GitHub Actions runner, and StrykerJS per Vitest config on
  `calculus` through the on-demand mutation workflow, each CI job split to finish within 15 minutes.
- `@nuenen/calculus`, `@nuenen/check`, `@nuenen/smt` and `@nuenen/interpreter` as the roadmap entry lists them,
  including logical constants (`constant('X')`) and `entry(x)` in `calculus`, every decider reading a logical
  constant for every value in `check`, and the interpreter taking a constant's value from the precondition's
  equations or the caller (ticket 43, "Logical constants").
- Required tests 1 to 12 (harvested) and 16 (ticket 32) at the `check` seam, written fresh with no code copied from the
  tag.
- The walking skeleton at the `check` seam, from which the deciders grow one at a time.
- The GitHub Actions workflow on x64 Linux runners running `npm run check` on every push, in its `ci` configuration
  (Lars, 2026-11-30: "1-2: OK"), without the store on the runner.
- Per package: README naming Dijkstra first, docs for developers new to the domain and for AI coding agents, the three
  npm keywords, `engines` at Node.js 26.0.0 or later, `ATTRIBUTION.md` when it draws on a work, overlap clean, an
  oracle-reviewer gate on any claim about a source, a recorded StrykerJS run.
- Milestone reviews: `/lars-review` with `/thermos` and `/open-code-review:delegate-review`, `/security-review` and
  `/security-audit:security-audit`.

## Scope: out (vetoes)

- A thinner first milestone — Lars, 2026-11-30: "2: OK" (SYNTHESIS's milestone order kept).
- Reading TypeScript source, contract calls, the `nuenen` command and the QuickJS sandbox — M002.
- Sampled Vitest tests, the agreement test and the `lint-calculus` rules — M003.
- The structured-programming lint package and its run — M004.
- Lexicographic and summed variants, calls through contracts, `notation` (M005); arrays and bounded `forall` and
  `exists` contract calls (M006); `print`, the exporter and recursion (M007); element assignment (M008).
- The z3 adapter in a browser — charter, "Waits on a decision".
- Morgan's `con` block, a statement declaring a constant partway through a program — out entirely and in no
  milestone; a value established partway is named by a local assigned once (ticket 43, Lars 2026-11-30: "T43R5: OK").
- The tag's `.commandcode/agents/` and `.commandcode/skills/` folders — not part of Lars's ruling.
- Pinning any stryker-playwright-runner package — SYNTHESIS, pinning decision.
- Publishing, the `@nuenen` npm organisation, issues and PRs — Lars's actions.
- Every charter veto: unbounded choice, the TLA+ exporter, language models; the Claude Code plugin and the mark;
  `--skip-nx-cache` and `NX_DAEMON=false`.

## Constraints

Inherited from `.project/CHARTER.md` Constraints, unchanged: the oracle firewall; Node.js 26 floor (workspace 26.12 or
later, packages `>=26.0.0`), browsers for every package but `cli`; Nx on `latest` with explicit inputs, `test` and
`overlap` uncached; TypeScript 6, ESLint 10, typescript-eslint 8; `@nuenen/<name>` naming, README first line, keywords,
`ATTRIBUTION.md`; test-first through lz-tdd; StrykerJS rules, with heavy runs in CI split to 15-minute jobs; code and
security review of every workflow change; the review tools; `<model>-<effort>`
subagents; ordinary pushes of the working branch go ahead, while force-pushes, merges, tags and publishes wait for
Lars; the DeepSeek review panel through `cmdc`; the z3 fallback;
the docs-audit rulings. Everything committed is public (AGENTS.md).

## Current state (brownfield only)

- **What exists**: an Nx workspace whose one project, `tooling`, holds the oracle hooks, the mods and the tools as
  erasable-syntax TypeScript tested with `node:test`; specs, tickets and maps under `tracker/`; no package under
  `packages/` and none of the first slice's dependencies installed.
- **Must not break**: the oracle firewall's three layers and their tests; `npm run check` exiting 0.
- **Doc-vs-code rulings**: rows 2, 6, 7, 11 to 16 fix-doc; row 4 fix-code in the change that adds the first package;
  rows 1, 3, 5, 8, 9, 10, 17 accept-drift (Lars, 2026-11-23: "Rulings on the 17 docs-audit rows: OK").
- **Ground truth**: `.project/research/evidence-codebase.md`, `.project/research/DOCS-AUDIT.md`

## Risks

- SYNTHESIS's "For the planner" orders the z3 spike, the generator dry run, the Browser Mode run and the StrykerJS runs
  ahead of the packages; if one fails, later scope waits on its fallback.
- SMT-LIB text loaded into z3's high-level solver was not measured; the fallback is the low-level call alone, which
  changes the adapter's shape.
- Vitest 5 Browser Mode in this workspace and StrykerJS on the browser config are unmeasured; they run on CI's x64
  Linux runner, so a failure there is seen only after a push or a dispatched run.
- The Nx generator's output may not trim to type stripping and `noEmit`, and `@nx/vitest` may not infer targets over
  three config files; the hand-written fallback is decided.
- The panel wrapper is a design, not built; a full panel run with it is first checked at the milestone's first panel.
- Open StrykerJS runner issues on Windows, Browser Mode and Vitest 5 can produce false survivors or `NoCoverage`
  mutants.
- Two readings at medium confidence set success criteria for every milestone: Node.js-only test files under the
  charter's criterion 6, and cached package tests under "`test` and `overlap` stay uncached".
- SC12 is checked only from a pushed commit's run, so a runner-only failure shows after a task lands, not before.

## Open questions

- [RESEARCH] Whether `test-mods`, which needs the `claude` CLI, is left out of the `ci` configuration like `test` and `overlap`, and what runner-side value the `claude --version` runtime input takes (Claude's reading of Lars's 2026-11-30 ruling, to confirm in planning).
- Decided (Lars, 2026-11-30: "T43R1: OK" to "T43R5: OK", on ticket 43, "Logical constants"; roadmap re-slice
  approved the same day): logical constants and `entry(x)` ship in M001 as Scope: in gives them, and Morgan's `con`
  block is out entirely.

## Corrections

- C1 2026-11-30: "1: Wait for "Logical constants" to be resovled" and "2: OK. Open, prepare, and claim that ticket now."
- C2 2026-11-30: "Approve the roadmap re-slice and resume the active milestone, M001: OK" (INTENT redrafted from the re-sliced M001 entry: SC4, SC6, Scope in and out, E18 to E23).
- C3 2026-11-30: "1: OK" (M001 intent approved as drafted, every edge and prohibition ruling as proposed, E19 and E20 included, after the Morgan and Gries oracle answers).
- C4 2026-11-30: "Delegate heavy runs to CI", "CI jobs that run for more than 15 minutes should be sharded/binned/chunked", "GitHub Actions workflows must be code reviewed and security reviewed", and "1-2: OK" on Claude's recommendation to amend Scope: in, Constraints and Risks to CI runs and revise the plan (heavy runs as CI jobs, the plan panel's findings F1 to F8).
- C5 2026-11-28: "1: OK. You don't have to block on me before pushing. User-scope permissions, rules, and references allow pushing." (applied 2026-11-30: SC12, Constraints and Risks no longer wait for Lars on an ordinary push.)
- C6 2026-12-01: "1: OK" on Claude's recommendation (a) for SC10's browser-config clause, after StrykerJS 10.1.1 proved unable to print the Chromium launch at the default log level: the browser-config run counts when its initial test run passes with a test that passes only in Chromium, so StrykerJS stops unless Vitest ran in Chromium; this replaces the quoted launch line that T004 acceptance 3 and its mutation record contract ask for, and new tasks carry the test and the record.
- C7 2026-12-05: "1: OK" on Claude's recommendation (A) to refuse logical constants anywhere in statements and guards, as story 46a of `tracker/first-slice/spec.md` says, after the wave 4 review found the builder accepting a constant in an assigned value; then "1: A" for GSD Path's recovery route; and "Pre-approve INTENT change." SC4 now names every place in a statement (assignment target, assigned value, local declaration's value) and the guard. Morgan (§6.2.3, §6.3.2, §8.3) and Gries (§12.1, §16.4, §9.2), per the oracle, keep such names out of program text. Tests that assign a constant (T008's `constants.test.ts`, T012's acceptance 4 tests) name it in a condition instead; new tasks carry that.
- C8 2026-12-20: "1: OK" on Claude's recommendation to accept T023's workflow review as done in substance. T023's code and security reviews were completed (2026-12-19T09:59Z) before check run 50473610930 first ran the change (created 09:59:27Z); its `docs/records/workflow-reviews.md` entry was written after the push, by T061, and keeps findings 27, 28 and 29 open, carried by T056. This disposes of T023 acceptance 5 ("filled before the landing is pushed") and T023's workflow review interface line ("leaving no open non-cosmetic finding") for T023 only; every other workflow change keeps both rules, and T056 still closes 27 to 29. Approved as written with "1: OK" on 2026-12-20, accepting that the changed intent sends waves 1 to 9 to review again.
