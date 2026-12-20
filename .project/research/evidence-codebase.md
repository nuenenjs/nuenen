# Evidence — codebase

Repo root: the repository checkout
Scanned: 2026-11-23 (sidecar at 538bb6696e5dc77cf31fc728e826641bd82f388f)
Checks run:
- `git rev-parse main origin/main HEAD` -> all three are 538bb66; the audited HEAD is `main` and is pushed.
- `git ls-files | wc -l` -> 98 tracked files, 36 of them under `tracker/`.
- `git log --oneline | wc -l` -> 105 commits, 2026-11-21 to 2026-11-23.
- `git log --format='%ae %ce' | sort | uniq -c` -> all 105 author and committer emails are the public gmail address.
- `node --version` -> v26.13.0.
- `test -d node_modules` -> absent in the sidecar. `npm exec -- nx run-many -t typecheck lint test test-mods overlap`
  and `nx format:check` were NOT run: unverifiable without an install, and `test` / `overlap` read the git-ignored store,
  which the sidecar does not contain.

## Map

- **Stack**: TypeScript run directly by Node.js type stripping (`"type": "module"`, `erasableSyntaxOnly`,
  `allowImportingTsExtensions`, `noEmit`) on Node.js >=26.12.0 (`package.json` engines, `.npmrc` `engine-strict=true`,
  `.node-version` = 26). Dev dependencies only, all pinned: nx 24.0.6, @nx/eslint 24.0.6, @nx/eslint-plugin 24.0.6,
  typescript 6.0.3, `@typescript/native` aliased to `typescript@7.1.0-beta` (used as `tsc` by `typecheck`), eslint
  10.13.0, typescript-eslint 8.73.0 (`strictTypeChecked`, tsgo project service), prettier ~3.6.2, jiti 2.6.1,
  @types/node 26.6.6. Tests use `node:test` + `node:assert/strict`. No runtime dependencies; npm with `package-lock.json`.
- **Entry points**: no published package or binary exists. The executable code is repository tooling for the copyright
  firewall: two Claude Code command hooks (`.claude/hooks/oracle-guard.ts`, `.claude/hooks/oracle-hand-back.ts`, with
  `hook-input.ts`), two Claude Code mods (`.claude/mods/oracle-guard/hooks/{register,decide,paths}.ts`,
  `.claude/mods/oracle-scrub/hooks/{register,scrub}.ts`, registered via `.claude/mods/.claude-plugin/marketplace.json`),
  and CLI tools run as `node tools/<name>.ts` (`source-overlap.ts`, `store-check.ts`, `mod-types-hash.ts`,
  `temp-dir.ts`). Three agent definitions (`.claude/agents/oracle*.md`) and one project skill
  (`.claude/skills/pre-grilling-brief/`).
- **Architecture**: one Nx project, `tooling`, defined by the root `project.json` with five explicit targets:
  `typecheck` (five `tsc -p` runs: root plus each mod and its `.node-test`), `lint` (`eslint . --ignore-pattern
  "packages/"`), `test` (`node --test` over five globs, uncached), `test-mods` (`claude plugin validate` / `claude
  plugin test` per mod, cached on `claude --version`), `overlap` (`source-overlap.ts` over instructions, glossary,
  references, tracker, agents and skills, uncached). `nx.json` registers only `@nx/eslint/plugin`; `npm run check` chains
  all five targets plus `nx format:check --all`. Mods split a thin `register.ts` (engine binding) from pure logic
  (`decide.ts`, `scrub.ts`, `paths.ts`) tested in `.node-test/` with their own tsconfig. No `packages/` folder yet.
- **Conventions**: erasable-syntax TypeScript, every script has a `.test.ts` (enforced by `scripts-tested.test.ts`,
  which lists the script folders and their test folders); `consistent-type-assertions: never` (no `as` casts);
  lowerCamelCase constants; single-quote Prettier; very strict tsconfig (`exactOptionalPropertyTypes`,
  `noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`, etc.). Commits are Conventional Commits with scopes
  (`docs(tracker)`, `docs(skills)`, `docs(oracle)`, `feat(tooling)`, `build`, `chore`), subjects in plain present
  tense. Design work lives as Markdown tickets and specs under `tracker/`, with Lars's rulings quoted and dated.
- **Maturity**: tooling is test-heavy: about 2,100 lines of tests against about 1,600 lines of scripts (e.g.
  `oracle-guard.test.ts` 974 lines vs `oracle-guard.ts` 57; `source-overlap.test.ts` 970 vs `source-overlap.ts` 482).
  Product code (the `@nuenen/*` packages) is zero lines: it exists only as specs. `tracker/first-slice/spec.md` and
  `tracker/structure-lint/spec.md` are labelled `ready-for-agent`; `tracker/composition/` holds a map, a design spec, a
  decision log and 27 ticket files (01-25, 27, 28; 26 was ruled out of scope per commit `4e5e5ee`).
- **Recent activity**: of the last 40 commits, 71 file touches are in `tracker/composition`, 4 in `tracker/first-slice`,
  3 in `tracker/claude-plugin`, 2 in `tracker/structure-lint`; only `package.json`, `package-lock.json`, `nx.json` and
  one `tools/source-overlap.ts` change touch build or code. The work has been design and naming (ticket 27, the
  `@nuenen` family name and its mark sketches), ending with build specs for the first slice and the lint package and the
  adoption of `@nx/eslint` (HEAD `538bb66`).

## Finding: The repository holds no product code yet; every package is a spec

- **Claim**: There is no `packages/` directory and no source file for any `@nuenen/*` package; the only TypeScript is
  firewall tooling under `.claude/` and `tools/`, plus root config and `scripts-tested.test.ts`.
- **Source**: `git ls-files` (98 files, listed in full during the scan); `ls` at the sidecar root.
- **Confidence**: high
- **Why it matters here**: The project description and the README-less root read as a library repo; a planner must treat
  the first milestone as greenfield package work inside an existing tooling workspace, not as extending code.

## Finding: The first-slice spec names dependencies that are not installed

- **Claim**: `tracker/first-slice/spec.md` (Implementation Decisions) plans on `z3-solver`, fast-check,
  typescript-estree and Vitest (as `testing`'s peer); none appears in `package.json`, and the workspace's test runner is
  `node:test`, not Vitest.
- **Source**: `tracker/first-slice/spec.md:228-282`; `rg 'z3|fast-check|vitest|typescript-estree' package.json` -> no
  match.
- **Confidence**: high
- **Why it matters here**: The first plan must add these dependencies and decide how a Vitest-based package fits beside
  the root's `node:test` targets and the `scripts-tested` rule.

## Finding: `@nx/eslint-plugin` is installed but not used in the ESLint config

- **Claim**: `eslint.config.ts` uses only `typescript-eslint`'s `strictTypeChecked` plus three rule settings; it never
  imports `@nx/eslint-plugin`, so `enforce-module-boundaries` is not active. The spec defers this to when packages and
  their tags exist.
- **Source**: `eslint.config.ts:1-61`; `rg 'nx/eslint-plugin|enforce-module' eslint.config.ts` -> no match;
  `tracker/first-slice/spec.md` (Implementation Decisions, last-but-one bullet).
- **Confidence**: high
- **Why it matters here**: Boundary enforcement is a planned deliverable of the first package work, not an existing
  guard; the root `lint` target also ignores `packages/`, so package linting relies entirely on the plugin's inferred
  targets once projects are added.

## Finding: Several checks cannot run without the git-ignored store or the `claude` CLI

- **Claim**: `test` and `overlap` read the git-ignored store and are uncached; `test-mods` and the `runtime` inputs of
  `typecheck`, `lint` and `test-mods` invoke `claude --version` or `claude plugin ...`; `typecheck`/`lint` depend on
  mod types the Claude Code engine writes into git-ignored `.claude-plugin/types/`.
- **Source**: `project.json:16-59`; `AGENTS.md` (Nx workspace section).
- **Confidence**: high (config); the runtime effect was not measured because the sidecar has no `node_modules`.
- **Why it matters here**: `npm run check` is not reproducible in a fresh clone, a sidecar, or a CI runner without the
  store, Claude Code and an interactive session; there is no CI config (`.github/` absent). Verification plans must
  account for this.

## Finding: `docs/adr/` referenced by AGENTS.md does not exist

- **Claim**: AGENTS.md describes `docs/adr/` as the home of hard-to-reverse decisions, but no tracked file lives under
  `docs/`; decisions are recorded in `tracker/composition/decision-log.md` and in spec text instead.
- **Source**: `git ls-files` (no `docs/` path); `AGENTS.md` (Words and decisions).
- **Confidence**: high
- **Why it matters here**: A planner looking for ADRs will find none; the binding decisions are in the tracker files.

## Finding: The TypeScript toolchain runs two compilers

- **Claim**: `typecheck` runs `@typescript/native` (TypeScript 7.1 beta) as `tsc`, while `typescript` 6.0.3 is also
  installed (typescript-eslint, and per the spec the typescript-estree parser target); ESLint's project service uses the
  experimental `tsgo` backend.
- **Source**: `package.json` devDependencies; `project.json:17`; `eslint.config.ts` `projectService`;
  `tracker/first-slice/spec.md` (parser bullet).
- **Confidence**: high
- **Why it matters here**: Package build/typecheck targets must pick which compiler they use; the spec treats the 7.1
  API as a later adapter.

## Apparent intent

- Inference: the next milestone builds the first slice of `@nuenen/*` packages (`calculus`, `check`, `smt`,
  `interpreter`, `lang-typescript`, `contracts`, `cli`, `testing`, part of `lint-calculus`) in three steps, ending in one
  TypeScript function proved and one refuted end to end — based on `tracker/first-slice/spec.md` labelled
  `ready-for-agent` and the `@nx/eslint` adoption commit right after it.
- Inference: a structured-programming lint package is the parallel or next deliverable — based on
  `tracker/structure-lint/spec.md`, also `ready-for-agent`.
- Inference: a Claude Code plugin is planned later — based on `tracker/claude-plugin/map.md` and its single ticket.
- Inference: an earlier "Command Code" branch produced packages that are not in this repository; the spec harvests
  required tests from it — based on ticket 15 and the spec's "Required tests harvested from the Command Code branch"
  section. No such branch exists locally (`git branch -a` lists only `main` and gsd-path branches).

## Open questions for define

- Which spec does the milestone cover: the first slice, the structure-lint package, or both?
- Should package tests use Vitest (as the spec's `testing` peer implies) or `node:test` like the tooling, and how does
  `npm run check` include them?
- Is a CI pipeline in scope, given that `test`, `overlap` and `test-mods` need the git-ignored store and the `claude`
  CLI?
- Where does the Command Code branch's code live, and may the plan read it, or only the tests the spec already lists?
- Should `docs/adr/` be created now, or do decisions stay in the tracker until a package ships?

## Blocked areas

- `.oracle/` (the sealed store) — excluded by the firewall; not present in the sidecar worktree and not inspected.
- `.gitignore` and `.claude/settings.json` — not read: a combined shell read was withheld by the `oracle-scrub` mod
  because their content names store paths. Their role was inferred from AGENTS.md only.
- `node_modules` — absent in the sidecar; no Nx target, test, lint, typecheck or format check was run, so pass/fail
  state of `npm run check` is unverified.
- Tracker ticket bodies under `tracker/composition/issues/` — read only by heading and grep, not in full.
