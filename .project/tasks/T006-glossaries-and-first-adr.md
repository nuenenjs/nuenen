---
id: T006
title: Add the package glossaries, the glossary map and the first ADR
wave: 7
deps: [T019, T020, T021, T022]
status: pending
agent: null
base: null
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
