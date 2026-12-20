# AGENTS.md

Agent-agnostic rules for this repository. `CLAUDE.md` imports this file.

This repository will hold npm packages that bring Edsger W. Dijkstra's methods to JavaScript and TypeScript: structured
programming, weakest preconditions and predicate transformers, formal program derivation, and whatever else in his work
is related and relevant. It may also hold a Claude Code marketplace plugin (subagent types, skills, mods, workflow
scripts, hooks) that uses those packages. Its research draws on copyrighted works held locally in full text behind a
firewall. The firewall is the most important rule here.

## Oracle firewall

`.oracle/` holds the full text of copyrighted works: Dijkstra's manuscripts, books and papers, and works related to
them. It is git-ignored and must stay that way.

The firewall exists to keep copyrighted expression out of everything this repository publishes, to keep exact prose
matches out of it, and to make every agent write the distributed packages and plugin in its own words. Text an agent has
read shapes the text it then writes, so wording that reaches your context can leak into packages, docs, commit messages
and published writing through ordinary paraphrase drift. The firewall keeps the sources inside dedicated agents whose
output is checked to never carry them back out.

### The one rule

> **The sources' expression must not enter your context or leave your output, by any route, from any source, including
> your own memory.**

Everything below applies that rule. When a situation is not covered here, decide by the rule.

### The tier

Every entry in the store is **sealed**: you may not open its text. Reach it only through the oracle agents. A source
gets a row here in the same change that admits it.

| Entry                                                                                                                    | Path                                                                                          | Tier   |
| ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | ------ |
| Edsger W. Dijkstra, _Notes on Structured Programming_, in _Structured Programming_ (1972)                                | `.oracle/dijkstra-notes-on-structured-programming/`                                           | Sealed |
| C. A. R. Hoare, _Notes on Data Structuring_, in _Structured Programming_ (1972)                                          | `.oracle/hoare-notes-on-data-structuring/`                                                    | Sealed |
| Ole-Johan Dahl and C. A. R. Hoare, _Hierarchical Program Structures_, in _Structured Programming_ (1972)                 | `.oracle/dahl-hoare-hierarchical-program-structures/`                                         | Sealed |
| Edsger W. Dijkstra, manuscripts EWD215 to EWD1300 (1968 to 2000), a collection of 44                                     | `.oracle/dijkstra-ewd-manuscripts/`                                                           | Sealed |
| Edsger W. Dijkstra, _A Discipline of Programming_ (1976)                                                                 | `.oracle/dijkstra-a-discipline-of-programming/`                                               | Sealed |
| Edsger W. Dijkstra and Carel S. Scholten, _Predicate Calculus and Program Semantics_ (1990)                              | `.oracle/dijkstra-scholten-predicate-calculus-and-program-semantics/`                         | Sealed |
| David Gries, _The Science of Programming_ (1981)                                                                         | `.oracle/gries-the-science-of-programming/`                                                   | Sealed |
| C. A. R. Hoare, _Hints on Programming Language Design_ (1973)                                                            | `.oracle/hoare-hints-on-programming-language-design/`                                         | Sealed |
| C. A. R. Hoare, _The Emperor's Old Clothes_ (1981)                                                                       | `.oracle/hoare-the-emperors-old-clothes/`                                                     | Sealed |
| Bertrand Meyer, _Applying "Design by Contract"_ (1992)                                                                   | `.oracle/meyer-applying-design-by-contract/`                                                  | Sealed |
| David S. Rosenblum, _A Practical Approach to Programming With Assertions_ (1995)                                         | `.oracle/rosenblum-practical-approach-to-programming-with-assertions/`                        | Sealed |
| Carroll Morgan, _Programming from Specifications_ (second edition, 1994)                                                 | `.oracle/morgan-programming-from-specifications/`                                             | Sealed |
| Richard A. De Millo, Richard J. Lipton and Alan J. Perlis, _Social Processes and Proofs of Theorems and Programs_ (1979) | `.oracle/demillo-lipton-perlis-social-processes-and-proofs/`                                  | Sealed |
| Robert Pollack, _How to Believe a Machine-Checked Proof_ (1997)                                                          | `.oracle/pollack-how-to-believe-a-machine-checked-proof/`                                     | Sealed |
| Eric S. Roberts, _Loop Exits and Structured Programming: Reopening the Debate_ (1995)                                    | `.oracle/roberts-loop-exits-and-structured-programming/`                                      | Sealed |
| Elliot Soloway, Jeffrey Bonar and Kate Ehrlich, _Cognitive Strategies and Looping Constructs: An Empirical Study_ (1983) | `.oracle/soloway-bonar-ehrlich-cognitive-strategies-and-looping-constructs/`                  | Sealed |
| Donald E. Knuth, _Structured Programming with go to Statements_ (1974)                                                   | `.oracle/knuth-structured-programming-with-go-to-statements/`                                 | Sealed |
| Marieke Huisman and Bart Jacobs, _Java Program Verification via a Hoare Logic with Abrupt Termination_ (2000)            | `.oracle/huisman-jacobs-java-program-verification-via-a-hoare-logic-with-abrupt-termination/` | Sealed |
| Tobias Nipkow, _Hoare Logics for Recursive Procedures and Unbounded Nondeterminism_ (2002)                               | `.oracle/nipkow-hoare-logics-for-recursive-procedures/`                                       | Sealed |
| David von Oheimb, _Hoare Logic for Mutual Recursion and Local Variables_ (1999)                                          | `.oracle/von-oheimb-hoare-logic-for-mutual-recursion/`                                        | Sealed |
| Pierre America and Frank de Boer, _Proving Total Correctness of Recursive Procedures_ (1990)                             | `.oracle/america-de-boer-proving-total-correctness-of-recursive-procedures/`                  | Sealed |
| C. A. R. Hoare, _Procedures and Parameters: An Axiomatic Approach_ (1971)                                                | `.oracle/hoare-procedures-and-parameters/`                                                    | Sealed |

### What you need, and the permitted route

Every ban comes with the route that answers the same need. If you cannot name a route for a new ban, ask Lars instead
of shipping the ban.

| You need                                            | Do not                                                                            | Do                                                                                      |
| --------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| An answer from a source                             | Read, search, print, or fetch its text, from the store or the web                 | Ask the `oracle` agent: a question plus one entry's `index.md` path, passed as a string |
| A drafted document or code checked against a source | Check it yourself from memory                                                     | Run `oracle-reviewer` with the draft paths and one entry's index path                   |
| To know which works exist                           | List or glob the store                                                            | Read `.oracle/README.md`, the one file outside the agents you may open                  |
| To know whether a text copies a source              | Compare by hand                                                                   | `node tools/source-overlap.ts <file>` (prints positions, never text)                    |
| A source added or fixed                             | Write into `.oracle/`                                                             | Brief the `oracle-curator` agent, or ask Lars to run the command with `!`               |
| To search the repository                            | Run an unscoped `find`, `ls -R`, `Get-ChildItem -Recurse` or `tree` from the root | Scope the search to the directory you mean                                              |
| To search for the string `.oracle`                  | Pass it in a shell command                                                        | Use the Grep tool with a path outside the store                                         |

If you find source text anywhere outside `.oracle/` (a draft, a scratch file, a prior session's output), stop reading
it, do not use it, and tell Lars.

### What you write

- Never write a source's chapter or section heading, a definition's wording, an example program, the steps of a
  derivation as the source writes them, a memorable line, or an anecdote. Names of concepts, calculi, laws, theorems,
  methods and notations are free: weakest precondition, predicate transformer, guarded command, the Law of the Excluded
  Miracle, stepwise refinement.
- A law, an axiom or a semantic rule (what a predicate transformer yields for an assignment, a sequence, an alternative
  or a repetition) is a mathematical fact: state it in this repository's own notation and words, and derive the
  packages' examples yourself. Lars, 2026-11-21, on that reading of the one rule: "Formal statements: OK".
- In research notes and plans, cite as the oracles do: `Ch.<n> (<your own words>)` or `§<n>` for a long work,
  `EWD<n>: <title>, <year>` for a manuscript, the title with its year for a paper. Never derive a number from a file
  name.
- Every claim you attribute to Dijkstra or another source's author must come from an oracle answer, not from memory,
  and you must mark what is your inference.
- A distributed package or plugin credits each work it draws on once, in an `ATTRIBUTION.md` beside it, added in the
  change that first draws on the work. Its README may also name Dijkstra, or another author, as the originator of a
  concept it implements. Lars, 2026-11-21, on that recommendation: "Attribution: OK".
- Run `node tools/source-overlap.ts <file>` on any prose or code you wrote from an oracle answer before you commit it.

### Enforcement

Three layers back the prose, and none of them replaces it.

- The `oracle-guard` mod (`.claude/mods/oracle-guard/`, on `tool.call`) denies any tool call that names a store path,
  except from the oracle agents, the `.oracle/README.md` listing, `tools/source-overlap.ts` and `tools/store-check.ts`.
  It denies the call when its own check fails. `.claude/hooks/oracle-guard.ts` makes the same decision as a command
  hook, kept for sessions without the mod engine; `.claude/settings.json` does not run it.
- `.claude/hooks/oracle-hand-back.ts` (PreToolUse on `SubagentHandback`, and SubagentStop) sends an oracle agent back
  to rewrite its report while it shares a run of six or more words with the store, so the overlap never reaches you.
- The `oracle-scrub` mod (`.claude/mods/`) removes store paths from Glob and Grep results that did not aim at the
  store, and withholds shell output that lists them.

Command Code sessions get the same three layers from one mod, `.commandcode/mods/oracle/`, which the review panel's
`cmdc` child loads with `--mod .commandcode/mods/oracle`. Its guard applies the Claude Code guard's rules to Command
Code's tool names, `run_command`'s slash command included. Its scrub imports the `oracle-scrub` module: it removes
store lines from `glob`, `grep` and `read_directory` results that did not aim at the store, and withholds shell output
that lists the store, in every session but the oracle agents'. Its hand-back checks an oracle agent's `agent` result
and every `agent_output` result, and replaces a report that shares a run of six or more words with the store by a
notice that tells the driver to ask the agent again; the agent itself is not sent back.

What each layer misses, and the detailed reading, writing and citing rules:
[`references/oracle-firewall.md`](references/oracle-firewall.md). The store's layout, how to admit a source, and the
record of what was imported: [`references/oracle-store.md`](references/oracle-store.md). Which of Lars's skills, pstack
and lz-tdd to use for oracle work, and what each must not do near the store:
[`references/agent-workflow.md`](references/agent-workflow.md).

The firewall was ported on 2026-11-21 from Lars's private `lz-oop` repository,
whose history records the failures these layers answer. The hooks, the mods and the tools meet the script bar in
`~/.claude/references/lars-skill-authoring.md`: erasable-syntax TypeScript with `.test.ts` tests.

## Words and decisions

- `GLOSSARY.md` defines the repository's own words. Use them in code, docs, tests and commit messages, and not the
  words a term lists under _Avoid_. Change a term in the same commit as the change that needs it. The glossary defines
  words only; behaviour belongs in the packages' docs and the references.
- Each package that brings its own vocabulary gets a `GLOSSARY.md` of its own. When the first one does, add
  `GLOSSARY-MAP.md` at the root listing every context, the workspace's included, and how they relate.
- `docs/adr/` holds the ADRs, starting with ADR 0001: the decisions that are hard to reverse, surprising without
  context and the result of a real trade-off, one numbered file each. Read the ADRs that cover a change before committing it; when the change reverses
  one, update it or supersede it.
- [`references/glossary-and-adrs.md`](references/glossary-and-adrs.md) says when each of them changes and how to write
  the change.

## Agent skills

### Issue tracker

Issues, specs and wayfinder maps are committed Markdown files under `tracker/`. See
[`references/issue-tracker.md`](references/issue-tracker.md); how wayfinder's ticket types run under the firewall is in
[`references/agent-workflow.md`](references/agent-workflow.md), Wayfinder.

### Domain docs

Multi-context: `GLOSSARY-MAP.md` at the root lists the workspace's `GLOSSARY.md` and each package's
`packages/<name>/GLOSSARY.md`, and `docs/adr/` at the root holds the ADRs. See
[`references/domain.md`](references/domain.md).

### Review panel

GSD Path's review panel runs DeepSeek V4.1 Flash through a fallback chain: Command Code, then OpenCode, then off.
When to move down the chain, how each step reaches GSD Path, and the firewall at each step:
[`references/review-panel.md`](references/review-panel.md).

## Packages and notes

- Name each npm package `@nuenen/<name>`, after the village where Dijkstra lived from 1964; the command is `nuenen`.
  Lars, 2026-11-23, on ticket 27, "The package family's name and mark": "Q1: OK", "Q2: OK". Every package README
  names Dijkstra in its first line and lists `dijkstra`, `weakest-precondition` and `predicate-transformer` among its
  npm keywords. This replaces `@layzee/dijkstra-*` (Lars, 2026-11-21), chosen when `dijkstrajs`, a shortest-path
  library, already crowded the name.
- The repository and every package in it are MIT-licensed: the root `LICENSE`, and `"license": "MIT"` in each
  `package.json`. Lars, 2026-11-28: "Nuenen should use an MIT license."
- The repository is the public GitHub repository `nuenenjs/nuenen`, moved there on 2026-11-28 from a private
  repository named `dijkstra-js`. Lars, 2026-11-28: "When it fits into your planned work, transfer the Nuenen repo to
  a public `nuenenjs/nuenen` GitHub organization/repo." Everything committed here is public: keep private names and
  local user paths out of it.
- The root workspace package is `@nuenen/source`, private and never published. Lars, 2026-11-28: "The root workspace
  name should be `@nuenen/source`, following the Nx workspace convention".
- Research notes, spikes and other local working files go in the git-ignored `.scratch/`. Lars, 2026-11-21, on keeping
  a research report out of git: "Gitignore and use `.scratch/`". The prior-art survey of 2026-11-21 is
  `.scratch/research/prior-art.md`.

## Nx workspace

The repository is an Nx workspace with npm workspaces. Its projects are `tooling` (the hooks, the mods and the tools,
from the root `project.json`) and one project per package under `packages/`, the first being `calculus`. Run Nx as
`npm exec -- nx`.

- Each package is `packages/<name>/`: a `package.json` named `@nuenen/<name>` whose `exports` points at `src/index.ts`,
  a `project.json` with the one tag `pkg:<name>`, a `tsconfig.json` over the root compiler options, a `README.md`,
  and its sources and `*.test.ts` files under `src/`. Node.js runs the TypeScript sources by type stripping; there is
  no build target.
- Each package has two test targets over one Vitest suite: `test` runs the Node.js project
  (`vitest.node.config.ts`) and `test-browser` the Browser Mode project on Playwright's headless Chromium
  (`vitest.browser.config.ts`); `vitest.config.ts` holds both. Both are cached with explicit inputs. Red-green cycles
  run `test`; `test-browser` is a heavy run and runs in CI. Playwright runs the x64 headless Chromium on Windows on
  ARM64; a fresh machine installs it with `node node_modules/playwright/cli.js install chromium-headless-shell`.
- The root `postinstall`, `node tools/nx-native-cache.ts`, renames this checkout's copy of the Nx native binding in Nx's
  native file cache out of the way on Windows when an install has made it out of date, and deletes the copies it
  renamed before. Each install rewrites the binding, so the next Nx process would replace the copy, and Windows refuses
  that while a running Nx process (the daemon, a plugin worker) holds it; Nx then loads the binding from
  `node_modules`, which keeps it locked and makes the next `npm ci` fail. Elsewhere it does nothing, and it never fails
  an install.

- Node.js 26 is the minimum supported version (Lars, 2026-11-22: "I'm happy to set Node.js 26 as the minimum
  officially supported version to reduce complexity, maintenance, and CI usage."). The workspace itself needs 26.12 or
  later, because its tests use `node:bench`, which runs reliably from 26.12; a published package keeps `>=26.0.0`
  (Lars, 2026-11-23: "`node:bench` should impact the `engines` floor of this repo but not for consumers of our
  packages and plugins."). The root `engines` and `.npmrc`'s `engine-strict` make `npm install` refuse an older
  Node.js; `.node-version` selects 26 for fnm.

- Nx and its plugins stay on the `latest` dist-tag and move with `nx migrate` (Lars, 2026-11-23: "Update/migrate all
  Nx packages to latest"). `@nx/eslint`'s plugin infers each package's `lint` target; the root `tooling` project keeps
  its own `lint` command, because the plugin infers none for a root project without `src/`. `@nx/eslint-plugin`'s
  `enforce-module-boundaries` enforces the packages' dependency table (`tracker/composition/spec.md`, Dependencies)
  through the `pkg:` tags, one row per package in `eslint.config.ts`.
- `npm run check:targets` holds the one target list, `nx run-many -t typecheck lint test test-browser test-mods
  overlap public-paths`, and passes extra arguments to `nx run-many`. `npm run check` runs it, then
  `nx format:check --all`; `npm run check:ci` runs it with `-c ci`, then the same format check. Fix a failing format
  check with `npm exec -- nx format:write --all`.
- The `ci` configuration leaves out `tooling:overlap`, because it compares text with the git-ignored store and no CI
  checkout holds it: under `-c ci` it prints its name and that reason and exits 0, with no stand-in. Lars, 2026-11-30:
  "1-2: OK". `tooling:test` has no `ci` configuration: CI runs the whole tooling suite, and the tests that need the
  store skip themselves when it is absent. Lars, 2026-12-19: "2: Add tooling tests to CI in this milestone when/if
  possible." Every other target, `tooling:test-mods` included, runs its default command.
- `.github/workflows/check.yml` runs on every push on x64 Linux runners: one job per Nx project, listed from the
  workspace at run time, each running `node tools/check-replay.ts ci --projects=<project>`, plus one job for
  `nx format:check --all`. `tools/check-replay.ts` reads the target list from `check:targets` and runs it twice with
  static output, streaming each pass to the log, and fails unless both passes exit 0, the second replays every cached
  task and runs every uncached one again; it skips the second pass after a failed first. Its `ci` mode runs the list
  under `-c ci`, its `store` mode on `tooling` alone in a checkout with the store. Package jobs install Playwright's
  headless Chromium shell; the `tooling` job reads the `claude` CLI version from the mod-types snapshot with
  `node tools/mod-types-hash.ts --version`, installs that exact version of `@anthropic-ai/claude-code` from the npm
  registry, which checks each tarball's integrity hash, and fails unless `claude --version` prints it.
- `overlap` checks the repository's own instructions, glossary, tracker and `packages/` against the store at 8 words.
  Add each plugin folder to its command when it lands.
- `tooling`'s `test` and `overlap` are never cached: both can read the git-ignored store, which Nx cannot hash.
- Committed files name paths relative to the repository, never a local absolute path. Lars, 2026-12-01: "no local
  path should be logged in committed items. Only project-relative (repo-relative) paths should be used." Cite another
  repository as `<org>/<repo>/<path>`, a scratch file as `<scratchpad>/<name>`, and GSD Path's managed worktrees as
  `<gsd-worktree-root>/...`. Two exceptions: test fixtures may hold absolute paths that are not under a home folder,
  and skills under `.claude/skills/` may name the fixed Windows system folders (Lars, 2026-12-01: "For
  Windows-specific but machine-agnostic paths in project-agnostic skills and artifacts created by them, I will allow
  it.").
- `public-paths` (`node tools/public-paths.ts`) enforces that: it fails on any tracked file holding a home-folder path
  (Windows, Git Bash, macOS or Linux; placeholder accounts allowed), or a drive-letter path outside the two
  exceptions. The pre-commit hook in `.githooks/` runs the same check on the staged files; a fresh clone enables it
  with `git config core.hooksPath .githooks`. Lars, 2026-12-01: "Windows-username paths leaked: This must be resolved
  and prevented in the future." A tracked file deleted in the working tree is skipped. The cached target hashes what
  the scan reads outside the tracked files through `GSD_PATH_WORKTREE_ROOT`, `HOME` and `USERPROFILE` inputs and a
  `runtime` input, `node tools/public-paths.ts --inputs`, which prints a digest of the local-paths roots (the
  repository's own folders, GSD Path's placement receipts in the git folder, the worktree root and the home folder).
- GSD Path writes absolute paths into `.project/build/verify-ledger.jsonl` and each task file's Log on every landing.
  The `local-paths` clean filter (`tools/local-paths.ts`, named in `.gitattributes`) stores those files with the
  repository's own paths made repo-relative, GSD Path's managed worktree root as `<gsd-worktree-root>` and the home
  folder as `~`, while the working files keep what GSD Path wrote; GSD Path's landing proofs hash through the same
  filter. A fresh clone enables it with `git config filter.local-paths.clean "node tools/local-paths.ts --clean"`,
  `git config filter.local-paths.smudge cat` and `git config filter.local-paths.required true`, so a failing filter
  stops the commit; `required` also needs the identity smudge, or every checkout of those files fails.
- `mutate` runs StrykerJS on `tooling` from `stryker.config.json`, with lz-node-test's runner pinned in
  `vendor/` (its README holds the recipe). It is uncached and heavy, so it runs in CI (below); narrow a run with `--mutate`.
  The sandbox leaves out the store, and the tests that need it skip themselves there.
- Heavy runs go to CI (GitHub Actions), not the development machine: mutation testing, Browser Mode runs, many test
  suites at once, Docker. Lars, 2026-11-30: "Delegate heavy runs to CI". Split a CI job that would run for more than 15
  minutes into shards, bins or chunks that each finish within 15 minutes. Lars, 2026-11-30: "CI jobs that run for more
  than 15 minutes should be sharded/binned/chunked".
- One exception for Browser Mode: a package's control skill (`.claude/skills/control-calculus-browser` for
  `calculus`) and `lars-verify` may run Browser Mode locally, one test file of one package's browser project per run.
  The full `test-browser` target and mutation runs stay in CI. Lars, 2026-12-01: "1-2: OK".
- A push cancels the in-progress CI run of the same branch. Mutation testing runs on demand instead:
  `.github/workflows/mutate.yml` takes a ref (and optionally the files), runs one job per mutated file, and its runs
  never cancel each other. Lars, 2026-11-30: "CI jobs should cancel in-progress CI jobs on the same branch. Add an
  on-demand trigger CI job for mutation testing a specific ref that intentionally doesn't cancel in-progress on-demand
  CI job runs."
- Every GitHub Actions workflow change gets a code review and a security review before it runs or lands on `main`.
  Lars, 2026-11-30: "GitHub Actions workflows must be code reviewed and security reviewed". The tools: "Use
  /security-review and /security-audit:security-audit for security review", "For code review, we use thermos but also
  /open-code-review:delegate-review except for files its CLI excludes", and "Generally, we follow the /lars-review
  workflow with these skills and plugins for code review and security review" (Lars, 2026-11-30).
- Every milestone's work gets a `/lars-review` round before the milestone closes, with `/thermos` and
  `/open-code-review:delegate-review` for code review and `/security-review` and `/security-audit:security-audit` for
  security review. Lars, 2026-12-19: "Every milestone's worth of work should receive a /lars-review round with /thermos
  and /open-code-review:delegate-review for code review as well as /security-review and
  /security-audit:security-audit for security review". Running it after the milestone's last wave review and before
  the milestone is archived is Claude's reading.
- Give every cached target explicit inputs: the named inputs in `nx.json`, an `externalDependencies` entry for each
  package the target loads, and a `runtime` input for a tool outside `node_modules` (`claude --version`). A stale
  replay means an input is missing; add it.
- Never set `NX_DAEMON=false` or pass `--skip-nx-cache`. Either one is a smell of a misconfigured workspace or
  environment (inputs, outputs, `continuous`, `parallelism` or `cache`); fix the configuration instead.
- `typecheck` reads the committed mod-types snapshot, `.claude/mods/types-snapshot/` (the engine's `claude-code` and
  `claude-code-tools` declarations, never the session's `claude-code-mcp`), so it passes from a checkout with no
  engine-written types. Claude Code's mod engine writes each mod's git-ignored `.claude-plugin/types/` when an
  interactive session loads the mod; `node tools/mod-types-hash.ts`, the first command of `typecheck`, compares them
  with the snapshot, and its header says when. Nx hashes no git-ignored file, so `typecheck` has a `runtime` input,
  `node tools/mod-types-hash.ts --digest`, which prints a digest of every engine-written file. The first line of the snapshot's `claude-code/index.d.ts`,
  `// Written by Claude Code <version>.`, is the one place the CLI version is written: the check workflow installs that
  version. To move to a new CLI version, copy the files from a mod's `.claude-plugin/types/` written by that version into the
  snapshot, in one commit of their own, and read them for private tool names before committing.

## Rules and what enforces them

Each rule an agent was corrected for, and what stops the next agent from breaking it. When a rule here is broken
again, make its enforcement stronger in the same change; drop a row once its mistake can no longer happen.

| Rule                                                                                                         | Enforced by                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| No tracked file holds a home-folder path or, outside its two exceptions, a drive-letter path                 | `tooling:public-paths` in `npm run check` and CI; `.githooks/pre-commit` on staged files once `core.hooksPath` is set; the `local-paths` clean filter for GSD Path's records |
| The store's text never enters an agent's context or the repository                                           | The layers under Oracle firewall, Enforcement, and `tooling:overlap`                                                                 |
| A done GSD Path task file is never edited; evidence gathered after landing goes in its record and the commit | GSD Path's `isolation.py recover` and `build_state.py ready`, which refuse a done task file that differs from its landing commit     |
| A GSD Path finish or round call sets `NX_ISOLATE_PLUGINS=false`, and no pending task's Verify holds a bare `//` | Lars's user-scope `lars-gsd-path-guard` mod (outside this repository), which denies such a call with the fix in its message |
| After a rebase adoption (`.project/build/rebase-adoption.json`), no commit outside a GSD Path task landing changes a product path | The adoption-commit hook of Lars's user-scope `lars-gsd-path-guard` mod (outside this repository) |
| Every GitHub Actions workflow change gets a code review and a security review before it runs                 | Nothing yet: each review is recorded in `docs/records/workflow-reviews.md`                                                           |
