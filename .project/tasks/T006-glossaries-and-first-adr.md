---
id: T006
title: Add the package glossaries, the glossary map and the first ADR
wave: 7
deps: [T019, T020, T021, T022]
status: done
agent: build_T006
base: 2054897819cce6455663d264ede46ee074a27745
worktree: null
task_branch: null
files:
  - packages/calculus/GLOSSARY.md
  - packages/check/GLOSSARY.md
  - packages/smt/GLOSSARY.md
  - packages/interpreter/GLOSSARY.md
  - GLOSSARY-MAP.md
  - GLOSSARY.md
  - docs/adr
  - AGENTS.md
  - references/domain.md
  - project.json
---

# T006 — Add the package glossaries, the glossary map and the first ADR

## Context

AGENTS.md (Words and decisions) gives each package that brings its own vocabulary a `GLOSSARY.md`, adds `GLOSSARY-MAP.md` at the root in the change that adds the first one, and keeps `docs/adr/` for decisions that are hard to reverse, surprising without context and the result of a real trade-off; `references/glossary-and-adrs.md` says how to write both. The four packages' docs (T019 to T022) introduce the project's own words, such as obligation, decider, residue, strategy and the result kinds, and no task wrote them down yet (plan panel F7). This task writes every package glossary and the map in one change, and the milestone's first ADR, which creates `docs/adr/`; docs-audit row 2 (fix-doc) lands here, so AGENTS.md's ADR line describes the folder as it then is. The ADR records the decision that is hardest to reverse in M001: `@nuenen/check` reports each obligation as one of seven result kinds, every proved kind carries its premises, and a sampled, bounded, unknown or refused result is never reported as proved (`tracker/composition/spec.md`, Results and their premises; INTENT N2). Every later package and the `nuenen` command read that union, so changing it breaks them all.

## Approach

- Read each package's README and docs at HEAD and list the project's own words they introduce; give a package a `GLOSSARY.md` only if it introduces at least one, and say in Log which packages got none and why.
- Follow `references/glossary-and-adrs.md`: `**Term**:` with one or two sentences saying what it is, `_Avoid_:` for replaced words, no flags or file formats, and no definition of a concept named from the sources (weakest precondition, predicate transformer, guarded command); after writing, run its whole-word search for each avoided word over `packages AGENTS.md references` and reword any hit that means the defined term.
- Write `GLOSSARY-MAP.md` in the format `mattpocock-skills:domain-modeling` gives: one line per context (the root `GLOSSARY.md` and each package glossary) with its path, and how the contexts relate (which package builds on which, and the types they share). Move a root `GLOSSARY.md` term into a package glossary only if it belongs to that package alone.
- Write `docs/adr/0001-<slug>.md` per the reference: the decision as its title, one to three opening sentences, `## Considered Options` only for options a record shows were rejected, and every reason taken from a record (the design spec, INTENT, SYNTHESIS, a commit body); invent no alternative. Write for a reader outside the project: no planning or task ids.
- Docs-audit row 2: amend AGENTS.md's `docs/adr/` line to say the folder holds the ADRs, starting with ADR 0001. Update AGENTS.md's Domain docs line and `references/domain.md`, which say the repository is single-context, to name `GLOSSARY-MAP.md` and the package glossaries.
- Add `GLOSSARY-MAP.md` and `docs` to the `overlap` command in project.json (the package glossaries sit in the packages folder it already scans).
- Firewall: names of concepts, laws and methods are free; never write a source's wording; attribute nothing to a source that an oracle answer already cited in the specs does not state, and list each such claim in Log as `NEEDS-ORCHESTRATOR: oracle-reviewer gate`. Run `node tools/source-overlap.ts` on every file this task writes, in the primary checkout (the store is there), and record the result in Log.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- None

## Intent coverage

- SC11

## Acceptance criteria

1. Each package whose docs introduce a project word has a `GLOSSARY.md` per `references/glossary-and-adrs.md`, and Log names any package left without one and why.
2. `GLOSSARY-MAP.md` lists the root glossary and every package glossary with its path and how the contexts relate, added in the same change as the package glossaries; AGENTS.md's Domain docs line and `references/domain.md` name it.
3. `docs/adr/0001-<slug>.md` records the `@nuenen/check` result model per the reference, with every reason traced to a record, and AGENTS.md's `docs/adr/` line describes the folder as holding the ADRs from ADR 0001 (docs-audit row 2).
4. (SC11) `node tools/source-overlap.ts` reports no overlap on every glossary, `GLOSSARY-MAP.md` and the ADR, run in the primary checkout and recorded in Log, and the `overlap` command in project.json covers `GLOSSARY-MAP.md` and `docs`.

## Verify

```bash
ls GLOSSARY-MAP.md && ls docs/adr/0001-*.md && rg -q 'GLOSSARY\.md' GLOSSARY-MAP.md && rg -q 'GLOSSARY-MAP\.md' AGENTS.md && rg -q 'GLOSSARY-MAP\.md' references/domain.md && rg -q '0001' AGENTS.md && rg -q 'GLOSSARY-MAP\.md' project.json
```

Heavy: no

## Log

- 2026-11-30 — created by planner (plan panel F7; docs-audit row 2 moved here from T003)
- 2026-12-19 — coder build_T006: all four packages introduce project words, so each got a `GLOSSARY.md` and none was
  left without one: calculus (program value, builder, variant, partial term, obligation, loop obligation, subrange
  narrowing, residue, law), check (result, premise, refusal reason, decider, solver route, declared domain, required
  test), smt (emitter, definedness condition, adapter, watchdog), interpreter (strategy, run, outcome, failure, step
  limit, report). No source-named concept is defined. Root `GLOSSARY.md` unchanged: logical constant, entry value,
  proved and verified are read by more than one package, so none moved. `GLOSSARY-MAP.md` lists the five contexts and
  their relations. ADR `docs/adr/0001-check-results-are-seven-kinds-and-only-three-are-proofs.md`, reasons from
  `tracker/first-slice/spec.md`, `tracker/composition/spec.md` and its compare-with-the-branch issue; one considered
  option (refusing nonlinear obligations before the solver), shown rejected in those records. AGENTS.md: the
  `docs/adr/` line and the Domain docs line only; `references/domain.md` names `GLOSSARY-MAP.md`; project.json's
  `overlap` adds `GLOSSARY-MAP.md` and `docs`.
- 2026-12-19 — avoided-word search `rg -n -i -w -e 'program object|AST|verification condition|verdict|scheduler'
  packages AGENTS.md references`: no hits for program object, AST, verification condition or scheduler outside the
  glossaries. `verdict` hit `packages/check/src` (the internal `Verdict` type of an enumeration outcome),
  `packages/check/docs/results.md:67` ("never a verdict", meaning a conclusion) and `references/agent-workflow.md:60`
  (a prototype's verdict); none is a file of this task and none means the defined term the way an alias would, so
  `verdict` was dropped from the **Result** entry's `_Avoid_` instead of rewording.
- 2026-12-19 — `node tools/source-overlap.ts`, primary checkout, on the four package glossaries, `GLOSSARY-MAP.md`,
  the ADR, AGENTS.md and `references/domain.md`: `[OK] no run of 8+ words shared with the store` on each.
  `npm exec -- nx run tooling:overlap` exit 0 (`[OK]`, command now covers `GLOSSARY-MAP.md` and `docs`);
  `npm exec -- nx run tooling:public-paths` exit 0; Prettier check clean on the changed files.
- 2026-12-19 — Verify: pass (exit 0).
- 2026-12-19 — source-attributed claims: none. The glossaries, the map and the ADR attribute nothing to a source, so
  no `NEEDS-ORCHESTRATOR: oracle-reviewer gate` line is owed.
- 2026-12-19 — orchestrator Verify (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  GLOSSARY-MAP.md
  docs/adr/0001-check-results-are-seven-kinds-and-only-three-are-proofs.md
  ```
- 2026-12-19 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 444.3977
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      7.6s
    Cache:             0/6 hit (0%)
    Critical path:     7.4s (1 task)
    Recoverable time:  214ms (3% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      4.5s
    Cache:             0/6 hit (0%)
    Critical path:     4.2s (1 task)
    Recoverable time:  302ms (7% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-19 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      10.5s
    Cache:             0/3 hit (0%)
    Critical path:     10.5s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run npx
  npm notice run nx show project smt --json
  ```
- 2026-12-19 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      4.0s
    Cache:             0/3 hit (0%)
    Critical path:     3.9s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  npm notice run npx
  npm notice run nx show project interpreter --json
  ```
- 2026-12-19 — orchestrator regression Verify of T026 (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 530.6597
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      315ms
    Cache:             4/6 hit (67%)
    Critical path:     49ms (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T027 (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 653.4424
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      242ms
    Cache:             4/6 hit (67%)
    Critical path:     47ms (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-19 — orchestrator regression Verify of T030 (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show projects
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-19 — orchestrator regression Verify of T033 (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  
  added 580 packages, and audited 585 packages in 7s
  
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling --output-style=static
  ```
- 2026-12-19 — orchestrator regression Verify of T035 (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  [OK] required-commands
  [OK] doctor-map-fresh
  [OK] doctor-ports
  [OK] ports-os-assigned
  [OK] proctree-import
  [OK] up-launcher
  [OK] fingerprint-copy
  [OK] proctree-copy
  [OK] scripts-package
  [OK] scripts-tsconfig
  [OK] script-paths
  [OK] readme-sections
  [OK] feature-index
  [OK] full-sweep
  [OK] feature:run-test-file.md
  [OK] feature:runner-page.md
  [OK] links
  [OK] proven-manifest
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-19 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t006-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-19 — orchestrator regression Verify of T002 retired: superseded by T037
