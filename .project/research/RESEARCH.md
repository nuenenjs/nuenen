# Research Handoff

Phase: research
Status: complete
Intent: `.project/intent/INTENT.md`

<!-- M001 milestone research. The program-scope manifest this file replaces is in commit 2fe6dd5; its evidence files
     other than evidence-stack.md stay in this folder unchanged. -->

## Dispatch

- `domain` — skipped → none — the one M001 question is about the workspace's CI configuration, not domain rules or terminology
- `stack` — dispatched → `.project/research/evidence-stack.md` — how `test-mods` and the `claude --version` runtime input behave on a GitHub Actions x64 Linux runner under the `ci` configuration
- `pitfalls` — skipped → none — the question's failure modes (a missing `claude` CLI, a stale cache replay) are part of the stack question's answer
- `similar` — skipped → none — no M001 question asks for comparable products

## Question assignments

- `` [RESEARCH] Whether `test-mods`, which needs the `claude` CLI, is left out of the `ci` configuration like `test` and `overlap`, and what runner-side value the `claude --version` runtime input takes (Claude's reading of Lars's 2026-11-30 ruling, to confirm in planning). `` → `stack`
