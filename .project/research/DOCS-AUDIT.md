# Docs Audit

<!-- Written by the docs auditor (/gsd-path-inspect, logical task inspect_docs).
     Every verdict carries evidence; a verdict without evidence is a defect. -->

Repo root: the repository checkout
Audited: 2026-11-23
Audited HEAD: 538bb6696e5dc77cf31fc728e826641bd82f388f
Alignment mode: no

## Summary

| Verdict | Count |
|---------|-------|
| verified | 125 |
| stale | 7 |
| aspirational | 3 |
| unverifiable | 7 |
| descriptive docs (no testable claims) | 0 |

Worst drift: `references/oracle-firewall.md` says the overlap tool's `permittedPhrases` and `titledEntries` "start empty, so by default nothing is masked and nothing is named", while at HEAD `tools/source-overlap.ts` masks 28 phrases and one collection, so a reader reasoning about what the firewall's overlap check withholds gets the wrong default.

Method notes: the sidecar has no `node_modules` and no `.oracle/` store, so no Nx target was run; command claims were checked against `package.json`, `project.json` and `nx.json` statically. Claims about the store's contents (entries, file counts, byte totals) are marked `unverifiable` rather than checked against the store. Relative links in all 49 inventoried docs were resolved from each doc's folder (95 links, none broken).

## Doc: .claude/agents/oracle-curator.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "tools: Read, Glob, Grep, Write, Edit, Bash, WebFetch, WebSearch, Skill" and "model: sonnet" | config | verified | .claude/agents/oracle-curator.md:12-13; matches references/agent-workflow.md:69-71 |
| "the only agent besides the two readers that the store guard lets in, and the only one that may write there" | integration | verified | .claude/mods/oracle-guard/hooks/decide.ts:11-13 (agent sets), :270-284 (curator writes allowed only below the project's .oracle/), :286-291 (curator passes every other tool) |
| "A hook checks your final report against the store ... six or more words" | integration | verified | .claude/hooks/oracle-hand-back.ts:27-31 gates oracle-curator; tools/source-overlap.ts:38 handBackMinWords = 6; .claude/settings.json:4-24 runs the hook on PreToolUse SubagentHandback and SubagentStop |
| url-to-markdown at `LayZeeDK/lz-cybernetics-ai-plugins/tools/url-to-markdown/url-to-markdown.mjs` | integration | verified | `test -f` on that path -> exists |
| shared heavy lock at `~/.claude/references/shared-machine/heavy-lock.ts` and whisper reference `~/.claude/references/whisper-cpp-transcription.md` | integration | verified | `test -f` on both paths -> both exist |

## Doc: .claude/agents/oracle-reviewer.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "tools: Read, Glob" and "model: opus" | config | verified | .claude/agents/oracle-reviewer.md:13-14; guard reader tools are Read and Glob, decide.ts:14 and :286-290 |
| "A hook checks your verdict against the store ... six or more words" | integration | verified | .claude/hooks/oracle-hand-back.ts:27-31 gates oracle-reviewer; tools/source-overlap.ts:38 |
| "Credit follows the repository's attribution rule in `AGENTS.md`" | structure | verified | AGENTS.md, "What you write": ATTRIBUTION.md rule present |

## Doc: .claude/agents/oracle.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "tools: Read, Glob" and "model: opus" | config | verified | .claude/agents/oracle.md:13-14; decide.ts:11 and :14 let `oracle` use Read and Glob only on the store |
| "A hook checks your final answer ... a run of six or more words" | integration | verified | .claude/hooks/oracle-hand-back.ts:27-31, :124; tools/source-overlap.ts:38 |

## Doc: .claude/skills/pre-grilling-brief/SKILL.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Run ... `node tools/source-overlap.ts <ticket>`" and "`npm exec -- nx format:check --all`" | command | verified | static: tools/source-overlap.ts:6-10 takes file arguments; package.json:7 uses `nx format:check --all`, nx 24.0.6 and prettier in devDependencies (package.json:22-23); not run, sidecar has no node_modules or store |
| "Claude resolves from the oracle's answer ... (`references/agent-workflow.md`, Wayfinder, `grilling`)" | structure | verified | references/agent-workflow.md:61 holds the grilling row with that rule |
| "Repairs follow `references/issue-tracker.md`, Errata" | structure | verified | references/issue-tracker.md:21-28 |
| "after ticket 26, 'The plugin's shape' was briefed although Lars had deferred it" | status | verified | tracker/claude-plugin/issues/01-the-plugins-shape.md:9-18 (moved from composition ticket 26, brief present); tracker/composition/map.md:146-148 |

## Doc: .claude/skills/pre-grilling-brief/references/brief-template.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "add `## Errata` ... in the form `references/issue-tracker.md` (Errata) gives" | structure | verified | references/issue-tracker.md:21-28; tickets 20, 27 and claude-plugin 01 place `## Errata` between brief and `## Question` (lines 70, 57, 83) |
| "Run the checks in `SKILL.md`" | structure | verified | .claude/skills/pre-grilling-brief/SKILL.md:63-71 |

## Doc: .claude/skills/pre-grilling-brief/references/synthesis-pass.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Curation itself waits for Lars's answer, as on ticket 20, 'The shape of contract calls'" | status | verified | tracker/composition/decision-log.md:53 (curation ruling on ticket 20); references/oracle-store.md:165-176 |
| "Step 3's done criterion in `SKILL.md` governs" | structure | verified | .claude/skills/pre-grilling-brief/SKILL.md:33-38 |

## Doc: AGENTS.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "`.oracle/` holds the full text of copyrighted works ... It is git-ignored" | config | verified | .gitignore:1 |
| Tier table: 11 sealed entries with the listed `.oracle/<entry>/` paths | structure | unverifiable | store not readable by this role and absent from the sidecar; consistent with references/oracle-store.md:5-17 and tools/source-overlap.ts:41-70; Lars or the oracle-curator would confirm from the primary checkout |
| "The `oracle-guard` mod ... denies any tool call that names a store path, except from the oracle agents, the `.oracle/README.md` listing, `tools/source-overlap.ts` and `tools/store-check.ts`" | integration | verified | .claude/mods/oracle-guard/hooks/decide.ts:286-308; register.ts:71 |
| "It denies the call when its own check fails" | integration | verified | .claude/mods/oracle-guard/hooks/register.ts:72-75; .claude/hooks/oracle-guard.ts:41-48; decide.ts:78-81 |
| "`.claude/hooks/oracle-guard.ts` makes the same decision as a command hook ... `.claude/settings.json` does not run it" | config | verified | .claude/hooks/oracle-guard.ts:2, :7-12 import decide.ts; .claude/settings.json:3-25 registers only oracle-hand-back.ts |
| "`.claude/hooks/oracle-hand-back.ts` (PreToolUse on `SubagentHandback`, and SubagentStop) ... six or more words" | integration | verified | .claude/settings.json:4-24; .claude/hooks/oracle-hand-back.ts:93-110, :124 |
| "The `oracle-scrub` mod ... removes store paths from Glob and Grep results ... and withholds shell output that lists them" | integration | verified | .claude/mods/oracle-scrub/hooks/register.ts:12-68 |
| "The hooks, the mods and the tools meet the script bar ...: erasable-syntax TypeScript with `.test.ts` tests" | config | verified | tsconfig.json `erasableSyntaxOnly: true`; .claude/mods/oracle-guard/tsconfig.json same; scripts-tested.test.ts:1-40 asserts each script has an importing test |
| "`docs/adr/` records the decisions that are hard to reverse ..., one numbered file each" | structure | aspirational | `ls docs` -> no such directory at 538bb66; no ADR has been written; references/glossary-and-adrs.md:64 says the folder is created with the first ADR |
| "The prior-art survey of 2026-11-21 is `.scratch/research/prior-art.md`" | structure | unverifiable | `.scratch/` is git-ignored (.gitignore:7) and exists only in the primary checkout, which this role may not read |
| "Its one project so far is `tooling` ...; packages go under `packages/`" | structure | verified | project.json:2; `ls packages` -> no such directory |
| "Node.js 26 is the minimum ... root `engines` and `.npmrc`'s `engine-strict` ...; `.node-version` selects 26" | config | verified | package.json:12-14 (`>=26.12.0`); .npmrc:1; .node-version:1 |
| "Nx and its plugins stay on the `latest` dist-tag" | config | verified | `npm view nx dist-tags.latest` -> 24.0.6; package.json:16-17, :22 pin nx, @nx/eslint, @nx/eslint-plugin at 24.0.6 |
| "`@nx/eslint`'s plugin infers each package's `lint` target; the root `tooling` project keeps its own `lint` command" | config | verified | nx.json:41-48; project.json:33-42 |
| "`@nx/eslint-plugin`'s `enforce-module-boundaries` enforces the packages' dependency table through project tags once `packages/` exists" | config | aspirational | eslint.config.ts:1-61 configures no `@nx/enforce-module-boundaries` rule; packages/ absent; only the dependency is installed (package.json:17) |
| "`npm run check` runs `nx run-many -t typecheck lint test test-mods overlap`, then `nx format:check --all`" | command | verified | package.json:7 (static; not run, sidecar has no node_modules) |
| "`overlap` checks the repository's own instructions, glossary and tracker against the store at 8 words" | config | verified | project.json:56-58; tools/source-overlap.ts:34, :325 (default 8) |
| "`test` and `overlap` are never cached" | config | verified | project.json:45, :58 |
| "`typecheck` and `lint` take `node tools/mod-types-hash.ts` as a `runtime` input" | config | verified | project.json:30, :40 |
| "`typecheck` reads each mod's `.claude-plugin/types/`" | config | verified | .claude/mods/oracle-guard/tsconfig.json include `.claude-plugin/types/**/*.d.ts`; project.json:17 runs tsc on both mod folders |
| "Name each npm package `@nuenen/<name>` ...; the command is `nuenen`" | status | verified | tracker/composition/spec.md:4, :209; tracker/first-slice/spec.md:262; tracker/composition/decision-log.md:60 |

## Doc: CLAUDE.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "@AGENTS.md" import | structure | verified | CLAUDE.md:1; AGENTS.md present at the root |
| "You have access to the Nx MCP server" | integration | verified | .claude/settings.json:29 enables `nx@nx-claude-plugins`, :38-43 registers its marketplace |

## Doc: GLOSSARY.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Store: The repository's git-ignored folder of copyrighted sources" | config | verified | .gitignore:1 |
| "Collection ... _Avoid_: titled entry (except as the name of the overlap tool's setting)" | structure | verified | tools/source-overlap.ts:75-77 `titledEntries` |
| "Permitted phrase: A title or an author's name that the overlap check treats as a name" | feature | verified | tools/source-overlap.ts:41-70, :255-272 |
| "Gate: One run of the oracle reviewer ... ending in pass, revise or blocked" | feature | verified | .claude/agents/oracle-reviewer.md:9, :104-108 |
| "Sealed: ... only the oracle agents open it" | integration | verified | .claude/mods/oracle-guard/hooks/decide.ts:286-308 |

## Doc: references/agent-workflow.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "`oracle` and `oracle-reviewer` on Opus ...; `oracle-curator` on Sonnet" | config | verified | .claude/agents/oracle.md:14; oracle-reviewer.md:14; oracle-curator.md:13 |
| "the `overlap` target checks `tracker/` like any other tracked prose" | config | verified | project.json:57 |
| "the `pre-grilling-brief` skill puts a decision brief on top" | structure | verified | .claude/skills/pre-grilling-brief/SKILL.md exists; briefs in tickets 20, 25, 27, claude-plugin 01 |
| "Open-code-review's preview ... excluded all 16 Markdown files of a document-set range as `unsupported_ext` on 2026-11-23" | integration | unverifiable | a past run of an external tool; no log of it is tracked in the repository |

## Doc: references/domain.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "The repository is single-context for now" | structure | verified | GLOSSARY.md at the root; no GLOSSARY-MAP.md and no packages/ at 538bb66 |
| "`docs/adr/`: the ADRs ... When a file is missing, proceed without flagging it" | structure | verified | docs/ absent, as the doc anticipates |

## Doc: references/glossary-and-adrs.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "`rg -n -i -w -e '<word>\|<word>' packages AGENTS.md references`" | command | aspirational | packages/ does not exist at 538bb66, so rg reports the missing path and exits 2; the search still covers AGENTS.md and references |
| "Create `docs/adr/` with the first ADR" | structure | verified | docs/ absent; no ADR written yet |
| "Run `node tools/source-overlap.ts <file>` on the ADR" | command | verified | tools/source-overlap.ts:6-10 (static) |

## Doc: references/issue-tracker.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "One file per ticket: `tracker/<slug>/issues/<NN>-<slug>.md`, numbered from `01`" | structure | verified | tracker/composition/issues/01..25, 27, 28; tracker/claude-plugin/issues/01 |
| "a `Status:` line records `open`, `claimed`, `resolved`, `proposed` ... or `out-of-scope`" | structure | verified | header scan of all 28 tickets: only resolved, open, out-of-scope occur |
| "Map: `tracker/<effort>/map.md`, holding Destination, Notes, Decisions so far, Not yet specified and Out of scope" | structure | verified | tracker/composition/map.md:5, 17, 52, 137, 142; tracker/claude-plugin/map.md:5, 161, 177, 181, 187 (as audited) |
| "the `overlap` target checks `tracker/`" | config | verified | project.json:57 |
| "A ticket that goes to Lars for a grilling round gets a `## Decision brief` above `## Question`" | structure | verified | brief/question lines: ticket 20 7/79, 25 7/54, 27 7/64, claude-plugin 01 18/94 |
| "the fact that a claim moved goes in an `## Errata` index between the summary and the body" | structure | verified | `## Errata` at ticket 20:70, 27:57, claude-plugin 01:83, each between brief and question |

## Doc: references/oracle-firewall.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Threshold 8 words for a draft (default), 6 for an oracle's hand-back ... The tool refuses a `--min-words` under 6, `loadCorpus` throws on one, and the guard denies such a run" | feature | verified | tools/source-overlap.ts:34, :38, :220-224, :340-347; decide.ts:221-229, :265-267 |
| "every prose and code file in the store (`.md`, `.txt`, `.js`, `.mjs`, `.cjs`, `.ts`, `.jsx`, `.tsx`, `.rb`, `.html`, `.htm`, `.tex`)" | feature | verified | tools/source-overlap.ts:106-119 |
| "It leaves out the store's own `README.md` and each entry's `index.md` ..., `.git` and `node_modules` folders, and any file holding a NUL byte" | feature | verified | tools/source-overlap.ts:121, :143-151, :232-234 |
| "Both sets start empty, so by default nothing is masked and nothing is named." | config | stale | tools/source-overlap.ts:41-70 holds 28 permitted phrases and :75-77 holds `dijkstra-ewd-manuscripts`; tools/store-check.ts:18 builds `namedEntries` from it |
| "`--corpus <folder>` ... refuses a folder that is the store or lies inside it, and a folder that is missing or holds no text files" | feature | verified | tools/source-overlap.ts:405-419 |
| "refuses a draft folder that is the store, lies inside it or holds it, directly, through a junction or symlink, or by a short 8.3 name" | feature | verified | tools/source-overlap.ts:375-384, :421-432 |
| Guard catches shell commands of Bash, PowerShell, Monitor and every other tool's strings, except the listed message tools | integration | verified | decide.ts:15-19, :22-35 (same 12 message tools), :145-181 |
| "a Write, Edit, MultiEdit or NotebookEdit by `oracle-curator` whose target does not resolve below this project's `.oracle/` folder" | integration | verified | decide.ts:65-70, :270-284 |
| "a path or command naming an oracle agent's transcript ... owner read from the `agent-<id>.meta.json` beside it, denied when unreadable" | integration | verified | decide.ts:40-43, :188-219 (undefined owner denies) |
| Hand-back text "is NFKC-normalized" and the hook "lets the stop through with a warning" when `stop_hook_active` | feature | verified | tools/source-overlap.ts:97-99; .claude/hooks/oracle-hand-back.ts:146-176 |
| "The guard lets `node tools/source-overlap.ts` and `node tools/store-check.ts` name the store, as a single command, only when the shell's working directory is the project directory" | integration | verified | decide.ts:36-38, :231-242, :297-304 |
| "`.claude/settings.json` enables both for this project" | config | verified | .claude/settings.json:26-29 |
| "the guard mod decided a Read in a median of 36 ms against 1162 ms for the command hook" (in lz-oop) | feature | unverifiable | measured in another repository; no record of it in this one |
| "Change the store pattern in both `decide.ts` and the scrub mod's `hooks/scrub.ts`; a test fails until they agree" | structure | verified | decide.ts:9; .claude/mods/oracle-scrub/hooks/scrub.ts:4; .claude/hooks/oracle-guard.test.ts:7, :796 |
| "the hook and the guard mod both import it" (decide.ts) | structure | verified | .claude/hooks/oracle-guard.ts:7-19; .claude/mods/oracle-guard/hooks/register.ts imports decide.ts |

## Doc: references/oracle-store.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| Layout table: 11 entries, what each holds and its index path | structure | unverifiable | store not readable by this role and absent from the sidecar; consistent with AGENTS.md tier table |
| "The work's title and its authors' names go into `permittedPhrases` in `tools/source-overlap.ts` ... `titledEntries` ... `namedEntries` in `tools/store-check.ts`" | structure | verified | tools/source-overlap.ts:41, :75; tools/store-check.ts:18 |
| "Run `node tools/store-check.ts` (index and files agree)" | command | verified | tools/store-check.ts:1-7 (static; no store in the sidecar to run it against) |
| "The intake folder sits inside the store so that the guard and the scrub cover it" | integration | verified | decide.ts:9 and scrub.ts:4 match any `.oracle` path segment, so `.oracle/.intake/` is covered |
| Import record file counts, byte totals and "store-check: all 11 entries consistent" | status | unverifiable | depends on the store's contents; Lars or the oracle-curator would rerun `node tools/store-check.ts` in the primary checkout |

## Doc: tracker/claude-plugin/issues/01-the-plugins-shape.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: open" and "Blocked by: the packages of the composition map, designed, built and verified" | status | verified | header lines 3-5; packages/ absent at 538bb66; tracker/claude-plugin/map.md:165-167 |
| "This was ticket 26 of the composition map" | status | verified | tracker/composition/map.md:146-148; commit afc3ada extracted the plugin map |

## Doc: tracker/claude-plugin/map.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "No ticket here is takeable yet" and "Decisions so far: None yet" | status | verified | only tracker/claude-plugin/issues/01 exists, Status open and blocked on unbuilt packages |

## Doc: tracker/composition/decision-log.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| 16:12Z row: "Name the package family `@nuenen/<name>` and the command `nuenen` ...; update `AGENTS.md` and the spec" | status | verified | AGENTS.md "Packages and notes" first bullet; tracker/composition/spec.md:4, :209 |
| 16:50Z row: "the mark is sketch N, kept in `tracker/composition/assets/`" | structure | verified | tracker/composition/assets/ exists; ticket 27:202 link resolves; added in commit 0aa2a34 |

## Doc: tracker/composition/issues/01-admit-the-later-works.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:87 |
| "Waiting on Lars ...: the books ... and four manuscripts that exist only as scans (EWD371, EWD813, EWD816, EWD835)" | status | stale | references/oracle-store.md:96-97 corrects EWD371 to EWD372 (2026-11-22) and :109-163 records the four manuscripts and all three books admitted on 2026-11-23; tracker/composition/map.md:88-89 notes the same |

## Doc: tracker/composition/issues/02-what-the-1972-monographs-offer.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:133 |

## Doc: tracker/composition/issues/03-verification-and-testing-prior-art.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:75 |

## Doc: tracker/composition/issues/04-runtime-ai-and-execution-platforms.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:71 |

## Doc: tracker/composition/issues/05-toolchain-facts.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:54 |
| "ESLint ... (the workspace has 10.13.0)" | config | verified | package.json:20 |
| "typescript-eslint 8.73.0 with `projectService: { EXPERIMENTAL_backend: 'tsgo' }`, TypeScript 6.0.3 kept ..., and TypeScript 7.1.0-beta installed as `@typescript/native`" | config | verified | package.json:19, :24-25; eslint.config.ts:25-28 |
| "The `typecheck` target runs the 7.1 beta's `tsc` by path" | config | verified | project.json:17 |

## Doc: tracker/composition/issues/06-spike-one-contract-three-surfaces.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:90 |

## Doc: tracker/composition/issues/07-spike-wp-calculator-and-solver.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:116 |
| "Running it needs a bundler this workspace does not have" | config | verified | package.json:15-26 lists no bundler |

## Doc: tracker/composition/issues/08-how-programs-and-predicates-are-written.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 01, 02, 03, 06" | status | verified | header lines 4, 7; tickets 01, 02, 03, 06 all resolved; tracker/composition/map.md:78 |

## Doc: tracker/composition/issues/09-the-number-model.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 07" | status | verified | header lines 4, 7; ticket 07 resolved; tracker/composition/map.md:120 |

## Doc: tracker/composition/issues/10-compile-time-and-run-time.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 03, 05, 06" | status | verified | header lines 4, 7; tracker/composition/map.md:67 |

## Doc: tracker/composition/issues/11-dijkstra-and-language-models.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: out-of-scope" | status | verified | header line 4; tracker/composition/map.md:144-145 (Out of scope) |

## Doc: tracker/composition/issues/12-the-structured-programming-lint-subset.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:81 |
| "every ESLint and typescript-eslint rule named below exists in the installed ESLint 10.13.0 and typescript-eslint 8.72.1" | config | stale | package.json:25 has typescript-eslint 8.73.0 since commit 3eb2ab3 (2026-11-22); 8.72.1 was installed at 77ca195; ESLint 10.13.0 still holds (package.json:20) |

## Doc: tracker/composition/issues/13-simulation-and-tla.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:84 |

## Doc: tracker/composition/issues/14-derivation-and-test-driven-development.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:123 |

## Doc: tracker/composition/issues/15-compare-with-the-command-code-branch.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 08, 09, 10, 12, 13, 14" | status | verified | header lines 4-5; all six resolved; tracker/composition/map.md:60-65 |

## Doc: tracker/composition/issues/16-how-far-proof-reaches-ordinary-typescript.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:94 |
| "Decided: `@layzee/dijkstra-lang-typescript` ... and `@layzee/dijkstra-cli`, which installs the `dijkstra` command" | status | stale | lines 54-55, 93-95; superseded by ticket 27: AGENTS.md "Packages and notes" (`@nuenen/<name>`, command `nuenen`); tracker/composition/decision-log.md:60; tracker/composition/spec.md:209 |

## Doc: tracker/composition/issues/17-check-the-spec-against-the-three-books.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 16" | status | verified | header lines 4, 7; tracker/composition/map.md:97 |

## Doc: tracker/composition/issues/18-arrays-in-the-calculus-and-the-subset.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 17" | status | verified | header lines 4, 9; tracker/composition/map.md:99-100; decision-log.md:59 |

## Doc: tracker/composition/issues/19-recursion-and-unbounded-choice.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 17" | status | verified | header lines 4, 7; tracker/composition/map.md:101 |

## Doc: tracker/composition/issues/20-the-shape-of-contract-calls.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:111-113 |
| "Bundlers remove contract calls when a production build defines `dijkstraRuntimeChecks`" (brief) and the decided check level `dijkstraRuntimeChecks` | status | stale | lines 23, 58, 119; renamed to `nuenenRuntimeChecks` by ticket 27 (tracker/composition/decision-log.md:61; tracker/composition/map.md:113; tracker/first-slice/spec.md uses `nuenenRuntimeChecks`) |

## Doc: tracker/composition/issues/21-test-runner-browser-testing-and-benchmarks.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:103 |
| "Type checking with the TypeScript 7.1 beta ... The workspace's `typecheck` target covers that" | config | verified | project.json:16-17 runs `@typescript/native` (7.1.0-beta, package.json:19) |

## Doc: tracker/composition/issues/22-mutation-testing-setup.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 21" | status | verified | header lines 4, 7; tracker/composition/map.md:105 |

## Doc: tracker/composition/issues/23-the-solver-in-a-browser.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 21" | status | verified | header lines 4, 6; tracker/composition/map.md:107 |

## Doc: tracker/composition/issues/24-the-cost-of-bigint.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 21" | status | verified | header lines 4, 7; tracker/composition/map.md:109 |

## Doc: tracker/composition/issues/25-publishing-and-documentation.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved" | status | verified | header line 4; tracker/composition/map.md:114 |
| "The workspace's root `package.json` ... has `engines.node` `>=26.12.0` since 2026-11-23" | config | verified | package.json:12-14; commit 2fa1068 (2026-11-23) |
| "Nx 24.0.6, the installed version" | config | verified | package.json:22 |
| "Already decided (`AGENTS.md`): Each package is named `@layzee/dijkstra-<name>`" | status | stale | line 84; AGENTS.md "Packages and notes" now names `@nuenen/<name>` and says it replaces `@layzee/dijkstra-*` |

## Doc: tracker/composition/issues/27-the-package-familys-name-and-mark.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: resolved", "Blocked by: 20, 25" | status | verified | header lines 4-5; tickets 20, 25 resolved; tracker/composition/map.md:128-131 |
| Mark sketch at `../assets/27-mark-sketch-n.svg` | structure | verified | line 202; link resolves; tracker/composition/assets/ present |

## Doc: tracker/composition/issues/28-exact-decimals.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Status: open", "Blocked by: the first slice of the spec, shipped" | status | verified | header lines 4-5; no package of the first slice exists (packages/ absent); tracker/composition/map.md:139-140 |

## Doc: tracker/composition/map.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| Ticket 05 line: "the workspace now lints through typescript-eslint's experimental tsgo backend on 7.1 beta and type-checks with 7.1 beta ...; the workspace requires 26.12" | config | verified | eslint.config.ts:25-28; project.json:17; package.json:12-14, :19 |
| Ticket 16 line: "the `cli` package installs the `dijkstra` command" | status | stale | line 95-96; contradicts the same map's ticket 27 line (map.md:129, command `nuenen`), AGENTS.md "Packages and notes" and tracker/composition/spec.md:209 |
| Ticket 20 line: "the check level `nuenenRuntimeChecks` (renamed by ticket 27)" | status | verified | tracker/composition/decision-log.md:61; tracker/first-slice/spec.md (contracts bullet) |
| "Archived on 2026-11-23 as the tag `archive/command-code-arena` ... finished its planned work at `37b0907`" | structure | verified | `git rev-parse archive/command-code-arena^{commit}` -> 37b0907 |
| Decisions so far lists each resolved ticket | status | verified | 25 resolved tickets (01-10, 12-25, 27), 25 Decisions lines at map.md:54-135 |
| Out of scope: ticket 11 and ticket 26 moved to the plugin map | status | verified | ticket 11 Status out-of-scope; tracker/claude-plugin/issues/01-the-plugins-shape.md exists; no composition ticket 26 file |
| Synthesis at `.scratch\arena\SYNTHESIS.md` and reviews in `.scratch/research/oracle-review-*.md` | structure | unverifiable | `.scratch/` is git-ignored (.gitignore:7) and exists only in the primary checkout |

## Doc: tracker/composition/spec.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "The Command Code branch `design/arena-proposals`, archived as the tag `archive/command-code-arena`" | structure | verified | `git tag -l` -> archive/command-code-arena |
| "Today the parser is typescript-estree, which runs on the installed TypeScript 6" | config | verified | package.json:24 typescript 6.0.3 |
| "The package installs one command, `nuenen`" | status | verified | consistent with AGENTS.md "Packages and notes" and decision-log.md:60; no package built yet (planned) |

## Doc: tracker/first-slice/spec.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Label: `ready-for-agent`" (not yet built) | status | verified | line 3; packages/ absent at 538bb66, so nothing of the slice is built |
| "The parser is typescript-estree on the installed TypeScript 6" | config | verified | package.json:24 |
| "Each package is an Nx project whose `lint` target `@nx/eslint`'s plugin infers" | config | verified | nx.json:41-48 configures `@nx/eslint/plugin` with targetName lint (planned packages will pick it up) |

## Doc: tracker/structure-lint/spec.md

| Claim | Type | Verdict | Evidence |
|-------|------|---------|----------|
| "Label: `ready-for-agent`" (not yet built) | status | verified | line 3; no `@nuenen/lint` package exists (packages/ absent) |
| "names checked on 2026-11-22 against ESLint 10.13.0 and typescript-eslint 8.72.1 ... Versions are re-checked when the package is built" | config | verified | `git show 77ca195:package.json` -> eslint 10.13.0, typescript-eslint 8.72.1 (dated check, re-check promised) |
| "Nx's own `@nx/eslint:workspace-rule` generator, at the workspace's Nx 24.0.6" | config | verified | package.json:16, :22 |

## Descriptive docs

Every inventoried doc has at least one testable claim, so none is listed here.

## User rulings

| Queue # | Ruling | User's words | Planned |
|---------|--------|--------------|---------|
| 1 | accept-drift | "Rulings on the 17 docs-audit rows: OK" | n/a (accept-drift) |
| 2 | fix-doc | "Rulings on the 17 docs-audit rows: OK" | T006 |
| 3 | accept-drift | "Rulings on the 17 docs-audit rows: OK" | n/a (accept-drift) |
| 4 | fix-code | "Rulings on the 17 docs-audit rows: OK" | T002 |
| 5 | accept-drift | "Rulings on the 17 docs-audit rows: OK" | n/a (accept-drift) |
| 6 | fix-doc | "Rulings on the 17 docs-audit rows: OK" | T003 |
| 7 | fix-doc | "Rulings on the 17 docs-audit rows: OK" | T003 |
| 8 | accept-drift | "Rulings on the 17 docs-audit rows: OK" | n/a (accept-drift) |
| 9 | accept-drift | "Rulings on the 17 docs-audit rows: OK" | n/a (accept-drift) |
| 10 | accept-drift | "Rulings on the 17 docs-audit rows: OK" | n/a (accept-drift) |
| 11 | fix-doc | "Rulings on the 17 docs-audit rows: OK" | T003 |
| 12 | fix-doc | "Rulings on the 17 docs-audit rows: OK" | T003 |
| 13 | fix-doc | "Rulings on the 17 docs-audit rows: OK" | T003 |
| 14 | fix-doc | "Rulings on the 17 docs-audit rows: OK" | T003 |
| 15 | fix-doc | "Rulings on the 17 docs-audit rows: OK" | T003 |
| 16 | fix-doc | "Rulings on the 17 docs-audit rows: OK" | T003 |
| 17 | accept-drift | "Rulings on the 17 docs-audit rows: OK" | n/a (accept-drift) |

## Remediation queue

| # | Doc | Claim | Verdict | Class | Suggested action |
|---|-----|-------|---------|-------|------------------|
| 1 | AGENTS.md | Tier table: 11 sealed entries with the listed `.oracle/<entry>/` paths | unverifiable | NEEDS-USER | Lars confirms from the primary checkout, or has the oracle-curator run `node tools/store-check.ts` |
| 2 | AGENTS.md | "`docs/adr/` records the decisions that are hard to reverse ..., one numbered file each" | aspirational | fix-doc | Say docs/adr/ is created with the first ADR and holds none yet, as references/glossary-and-adrs.md:64 does |
| 3 | AGENTS.md | "The prior-art survey of 2026-11-21 is `.scratch/research/prior-art.md`" | unverifiable | NEEDS-USER | Lars confirms the git-ignored file exists in the primary checkout |
| 4 | AGENTS.md | "`@nx/eslint-plugin`'s `enforce-module-boundaries` enforces the packages' dependency table through project tags once `packages/` exists" | aspirational | fix-code | Configure the rule and project tags in eslint.config.ts in the change that adds the first package |
| 5 | references/agent-workflow.md | "Open-code-review's preview ... excluded all 16 Markdown files of a document-set range as `unsupported_ext` on 2026-11-23" | unverifiable | NEEDS-USER | Lars decides whether a dated external measurement needs a tracked record behind it |
| 6 | references/glossary-and-adrs.md | "`rg -n -i -w -e '<word>\|<word>' packages AGENTS.md references`" | aspirational | fix-doc | Note that packages/ does not exist yet (rg exits 2 on it), or drop it from the command until it does |
| 7 | references/oracle-firewall.md | "Both sets start empty, so by default nothing is masked and nothing is named." | stale | fix-doc | Say the sets started empty and now hold every admitted title and author plus the EWD collection |
| 8 | references/oracle-firewall.md | "the guard mod decided a Read in a median of 36 ms against 1162 ms for the command hook" (in lz-oop) | unverifiable | NEEDS-USER | Lars decides whether the cited lz-oop measurement stands as quoted |
| 9 | references/oracle-store.md | Layout table: 11 entries, what each holds and its index path | unverifiable | NEEDS-USER | Lars or the oracle-curator confirms against the store in the primary checkout |
| 10 | references/oracle-store.md | Import record file counts, byte totals and "store-check: all 11 entries consistent" | unverifiable | NEEDS-USER | Rerun `node tools/store-check.ts` in the primary checkout and confirm the recorded counts |
| 11 | tracker/composition/issues/01-admit-the-later-works.md | "Waiting on Lars ...: the books ... and four manuscripts that exist only as scans (EWD371, EWD813, EWD816, EWD835)" | stale | fix-doc | Amend the answer in place: EWD372 not EWD371, and all four manuscripts and the three books are now admitted |
| 12 | tracker/composition/issues/12-the-structured-programming-lint-subset.md | "every ESLint and typescript-eslint rule named below exists in the installed ESLint 10.13.0 and typescript-eslint 8.72.1" | stale | fix-doc | Date the check (2026-11-22, before the move to 8.73.0) or re-check against the installed 8.73.0 |
| 13 | tracker/composition/issues/16-how-far-proof-reaches-ordinary-typescript.md | "Decided: `@layzee/dijkstra-lang-typescript` ... and `@layzee/dijkstra-cli`, which installs the `dijkstra` command" | stale | NEEDS-USER | Lars decides whether resolved tickets get later renames amended in place (issue-tracker.md Errata) or stay as dated records |
| 14 | tracker/composition/issues/20-the-shape-of-contract-calls.md | "Bundlers remove contract calls when a production build defines `dijkstraRuntimeChecks`" (brief) and the decided check level `dijkstraRuntimeChecks` | stale | NEEDS-USER | Same policy question as row 13; if amended, rename to `nuenenRuntimeChecks` with an Errata line |
| 15 | tracker/composition/issues/25-publishing-and-documentation.md | "Already decided (`AGENTS.md`): Each package is named `@layzee/dijkstra-<name>`" | stale | NEEDS-USER | Same policy question as row 13; the line cites AGENTS.md, which now says `@nuenen/<name>` |
| 16 | tracker/composition/map.md | Ticket 16 line: "the `cli` package installs the `dijkstra` command" | stale | fix-doc | Add "(renamed `nuenen` by ticket 27)" as the ticket 20 line already does for the check level |
| 17 | tracker/composition/map.md | Synthesis at `.scratch\arena\SYNTHESIS.md` and reviews in `.scratch/research/oracle-review-*.md` | unverifiable | NEEDS-USER | Lars confirms the git-ignored files exist in the primary checkout |
