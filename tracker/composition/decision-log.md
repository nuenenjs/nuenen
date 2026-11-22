# Decision log: the composition map's AFK run

Calls made by Claude while Lars was away, labelled as Claude's. A row is never edited; a correction is a new row.

## Contract (2026-11-22)

- **Goal**: chart this map and resolve its AFK tickets: research, task and prototype tickets, and grilling tickets
  prepared or resolved with the oracle as advisor, as Lars asked on 2026-11-22.
- **Finish condition**: every ticket is `resolved`, `proposed` (a grilling answer that waits for Lars) or written up
  as blocked with the reason; the map's Decisions so far lists each; `npm run check` passes in the `main` worktree,
  with the overlap check run against the store; the work is committed on `main`, and nothing is pushed.
- **Priority order**: the firewall first; then tickets that unblock others (sources, research, spikes); then grilling
  preparation.
- **Gates that still hold**: no push, no issue or PR filing, no metered consult (`copilot`), no deletion of anything
  this run did not create, no change to the Command Code session's branch or files.
- **Escape hatch**: if truly stuck, stop and write up why.

## Calls

| Time (UTC)        | Call                                                                                                                                   | Why                                                                                                                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-22T01:05Z | Work in a worktree on `main` at `.claude/worktrees/afk-main` instead of the main checkout.                                             | The main checkout is on the Command Code session's branch `design/arena-proposals`, with its uncommitted edits; one writer per checkout.                                                                             |
| 2026-11-22T01:05Z | Run the overlap check from the main checkout's `tools/source-overlap.ts` on the worktree's files.                                      | The store is git-ignored and lives only in the main checkout; in the worktree the check would find no store and fail.                                                                                                |
| 2026-11-22T01:05Z | Resolve more than one ticket in this session.                                                                                          | Wayfinder resolves one non-research ticket per session; Lars asked this run to "start non-HITL tickets", and his instruction ranks first.                                                                            |
| 2026-11-22T01:05Z | Use the Command Code arena's synthesis as one input to the tickets, not as a decision.                                                 | It was made without oracle access and by another session; the tickets check it against oracle answers and spikes.                                                                                                    |
| 2026-11-22T01:10Z | Stop the three researchers and resume them one at a time; at most two agents run at once.                                              | Lars, 2026-11-22, mid-run: "Maintain a 2-agent cap". Five were running.                                                                                                                                              |
| 2026-11-22T06:12Z | Stop both agents (the calculus oracle consult, the verification research) and spend no tokens until lz-gardening says "done".          | lz-gardening asked for a pause of about 2 hours for an eval round, quoting Lars, 2026-11-21: "If you need a high-spend run, ask the other session to pause token spend." Both agents resume with SendMessage.        |
| 2026-11-22T13:00Z | Resume both agents; no Fable seats from now; at most two agents at once.                                                               | Lars, 2026-11-22: "Usage limit reset on the Pro plan without Fable credits and a 2-agent cap". lz-gardening was told.                                                                                                |
| 2026-11-22T13:00Z | Add a last ticket: compare this map's proposals, designs and spikes with the Command Code branch.                                      | Lars, 2026-11-22: "When you're done, compare your proposals, designs, and implementations to Command Code's from the `design/arena-proposals` branch."                                                               |
| 2026-11-22T16:03Z | The workspace moves to Node.js 26; StrykerJS mutation testing under Vitest Browser Mode counts as possible.                            | Lars, 2026-11-22: "`node:bench` needs Node.js 26.9 or later: Accept updating to and requiring Node.js 26" and "StrykerJS _can_ mutation-test under Vitest Browser Mode despite what its outdated docs say."          |
| 2026-11-22T16:03Z | Stop the audit agent and spend no tokens on agents until lz-gardening says "done"; the comparison is redone after the pause.           | lz-gardening asked for a pause of about 1.5 hours from 17:02 local. Lars, 2026-11-22: "The Command Code branch has completed its planned work"; it moved from `24e853c` to `37b0907` (16 commits).                   |
| 2026-11-22T16:45Z | Lint through typescript-eslint 8.73.0's tsgo backend with TypeScript 7.1.0-beta as `@typescript/native`; type-check with 7.1 beta too. | Lars, 2026-11-22, on `projectService.EXPERIMENTAL_backend`: "This is what I was referring to. Use it." Type-checking on 7.1 is Claude's call from his TypeScript 7.1 preference; both versions passed every project. |
