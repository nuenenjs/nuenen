---
id: T003
title: Amend the docs-audit fix-doc rows in place
wave: 1
deps: [T002]
status: done
agent: build_T003
base: cc400a9f758f3420babfc2fed94e439fae4aa60c
worktree: null
task_branch: null
files:
  - references/glossary-and-adrs.md
  - references/oracle-firewall.md
  - tracker/composition/issues/01-admit-the-later-works.md
  - tracker/composition/issues/12-the-structured-programming-lint-subset.md
  - tracker/composition/issues/16-how-far-proof-reaches-ordinary-typescript.md
  - tracker/composition/issues/20-the-shape-of-contract-calls.md
  - tracker/composition/issues/25-publishing-and-documentation.md
  - tracker/composition/map.md
---

# T003 — Amend the docs-audit fix-doc rows in place

## Context

The docs audit (`.project/research/DOCS-AUDIT.md`, Remediation queue) found claims that the tree no longer supports, and the roadmap accepts rows 2, 6, 7 and 11 to 16 as fix-doc work in M001. Row 2, AGENTS.md's ADR folder line, moved to T006, which creates `docs/adr/` with the first ADR in this milestone. The rest are small amendments: the search command in `references/glossary-and-adrs.md` (true now that T002 created the packages folder), the overlap tool's default sets in `references/oracle-firewall.md`, and stale statuses and names in tickets 01, 12, 16, 20 and 25 and in the map. `references/issue-tracker.md` (Errata) says how: a repaired claim is amended in place; where a document summarises itself (a brief over its body), an `## Errata` index between the summary and the body gets one flat line per moved claim; a document with no summary gets no index, and the commit message carries the story. Row 12 cites a fresh re-check at the installed typescript-eslint 8.73.0.

## Approach

- Row 6: re-run the command as `references/glossary-and-adrs.md` writes it, with real words, against the tree that now has the packages folder; it must exit 0 or 1, not 2. Amend the line only if it still exits 2.
- Row 7: say that the two sets in `tools/source-overlap.ts` started empty and now hold every admitted title and author plus the EWD collection; read the counts from that file at HEAD.
- Row 11: ticket 01 names EWD372, not EWD371, and records the four manuscripts and the three books as admitted, as `references/oracle-store.md` records.
- Row 12: list every ESLint and typescript-eslint rule ticket 12 names, check each against the installed ESLint 10.13.0 and typescript-eslint 8.73.0 by loading the installed packages, and amend the line to cite that re-check, dated 2026-11-30.
- Rows 13, 14 and 15: amend tickets 16, 20 and 25 in place to the `@nuenen/` package names, the `nuenen` command and the check level `nuenenRuntimeChecks`, as AGENTS.md (Packages and notes) and ticket 27 decided; each of these tickets has a summary, so each gets an `## Errata` index line naming the claim, what it says now, and the commit that records ticket 27's ruling.
- Row 16: add "(renamed `nuenen` by ticket 27)" to the map's ticket 16 line, as its ticket 20 line already does for the check level.
- Names of works and authors are free; write no source's wording. Run `node tools/source-overlap.ts` on every amended file in the primary checkout, where the store is, and record the result in Log.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- None

## Intent coverage

- SC11

## Acceptance criteria

1. Row 7: `references/oracle-firewall.md` says the two sets started empty and now hold every admitted title and author plus the EWD collection.
2. Rows 11, 12 and 16: ticket 01 names EWD372 and records the four manuscripts and three books as admitted; ticket 12 cites the re-check of every named rule against the installed ESLint 10.13.0 and typescript-eslint 8.73.0, dated 2026-11-30; the map's ticket 16 line ends with "(renamed `nuenen` by ticket 27)".
3. Rows 13, 14 and 15: tickets 16, 20 and 25 name the `@nuenen/` packages, the `nuenen` command and `nuenenRuntimeChecks` in place, each with an `## Errata` index line between its summary and its body.
4. (SC11) Each row's claim check from the audit now passes, row 6's command exits 0 against the tree, and `node tools/source-overlap.ts` reports no overlap on every amended file, run in the primary checkout and recorded in Log.

## Verify

```bash
rg -q -i -w -e 'calculus' packages AGENTS.md references && ! rg -q 'start empty, so by default' references/oracle-firewall.md && ! rg -q 'EWD371' tracker/composition/issues/01-admit-the-later-works.md && rg -q '8\.73\.0' tracker/composition/issues/12-the-structured-programming-lint-subset.md && rg -q '^## Errata' tracker/composition/issues/16-how-far-proof-reaches-ordinary-typescript.md && rg -q 'nuenenRuntimeChecks' tracker/composition/issues/20-the-shape-of-contract-calls.md && rg -q '^## Errata' tracker/composition/issues/25-publishing-and-documentation.md && rg -q 'command \(renamed .nuenen. by ticket 27\)' tracker/composition/map.md
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: row 2 and AGENTS.md moved to T006, which adds the first ADR (plan panel F7)
- 2026-11-30 — coder: rows 6, 7, 11 to 16. Row 6: `rg -n -i -w -e 'calculus|helper' packages AGENTS.md references` exits 0 now that `packages/` exists (measured), so `references/glossary-and-adrs.md` is unchanged. Row 7: `references/oracle-firewall.md` says both sets started empty; `permittedPhrases` holds 70 phrases, `titledEntries` holds `dijkstra-ewd-manuscripts` (counts read from `tools/source-overlap.ts` at base). Row 11: ticket 01 names EWD372 and records the four scanned manuscripts and the three books as admitted, per `references/oracle-store.md`. Row 12: the 10 named rules (`no-labels`, `no-continue`, `no-fallthrough`, `eqeqeq`, `no-implicit-coercion`, `guard-for-in`, `no-cond-assign`, `no-sequences`; typescript-eslint `switch-exhaustiveness-check`, `strict-boolean-expressions`) all present in ESLint 10.13.0 and typescript-eslint 8.73.0, probed by loading the packages installed in the primary checkout (the worktree has no `node_modules`; same pinned versions in `package.json`), with a negative control that reported missing; ticket 12 cites the re-check dated 2026-11-30. Rows 13 to 15: tickets 16, 20 and 25 amended in place to `@nuenen/lang-typescript`, `@nuenen/cli`, `nuenen`, `nuenen check`, `@nuenen/<name>` and `nuenenRuntimeChecks`; the old names stay only where a line records the rename; each has a new `## Errata` line citing "docs(tracker): brief ticket 27 and name the family @nuenen" and, for the check level, "docs(tracker): rename the check level to nuenenRuntimeChecks" (ticket 25 gets its first `## Errata` section, between the brief and `## Question`). Row 16: map ticket 16 line reads "the `dijkstra` command (renamed `nuenen` by ticket 27). Confirmed by Lars.", matching the ticket 20 line's placement. Overlap (primary checkout's `tools/source-overlap.ts` on each amended worktree file): `[OK] no run of 8+ words shared with the store`, exit 0, for all seven files. Prettier `--check` on the seven files: pass. Verify: exit 0.
- 2026-11-30 — orchestrator Verify (isolate gsd-path-task/T003): pass, exit 0
