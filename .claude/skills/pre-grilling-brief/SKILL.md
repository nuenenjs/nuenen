---
name: pre-grilling-brief
description: Decision brief for a wayfinder ticket in tracker/ that waits for Lars. Use when preparing a ticket for a grilling round, or after a gate or an oracle round changed a ticket that already has a brief.
---

# Pre-grilling brief

A brief sits on top of a ticket and makes it decidable in one sitting. Adopted on 2026-11-23 from
`angular-clean-architecture`, where a ticket grew past 1,900 lines with nothing at the top saying what was left to
decide.

**The decider.** What the sources settle, Claude resolves from the oracle's answer; only what they leave open reaches
Lars (`references/agent-workflow.md`, Wayfinder, `grilling`). The brief exists to sort a ticket into those two piles.

**The brief is a cache of the ticket.** The body is the origin. A cache is stale by default, and a repair that reaches
only one side is a bug: in the source repository four gate rounds repaired a brief and never its body. Repairs follow
`references/issue-tracker.md`, Errata.

## A scope check, then five steps, in order

Writing comes first. Researching first produces answers to questions nobody showed were open.

0. **Check the scope before claiming.** Read the map's Out of scope list and the ticket each line links. When the
   ticket falls under one of those rulings, put it to Lars as a scope question and write no brief. Done when the ticket
   is known to be in scope. Added 2026-11-23, after ticket 26, "The plugin's shape" was briefed although Lars had
   deferred it (Lars, "2: OK").
1. **Write the brief from the ticket alone**, with the template in
   [`references/brief-template.md`](references/brief-template.md). Done when all seven sections are drafted and every
   cell the ticket cannot fill is marked as a gap.
2. **Derive the questions from the gaps**, never from a list of sources or entries. Done when each gap is a question
   for the oracle, a fact for a spike or a researcher agent, or a row for Lars
   ([`references/synthesis-pass.md`](references/synthesis-pass.md), Turning a gap into a question).
3. **Ask, and route each answer straight into the ticket.** First search what the project already holds, under every
   name the concept goes by: the tickets, and the main checkout's `.scratch/research/`, `.scratch/spikes/` and
   `.scratch/arena/`. Then one `oracle` call per store entry the question touches. Write each answer into the ticket as
   it returns and run the overlap check on it before it reaches a second file. Done when every row of section 6 is a
   choice between stated options, not a request for more evidence. A row with options and a recommendation is finished
   even if a further option might exist; more asking past that point makes the ticket longer, not the decision easier.
4. **Fold the answers into the brief.** Rows the oracle settled move to section 2 with their citation; the body keeps
   every analysis block. Done when no row in section 6 is answered by anything in the body, and the brief says whether
   the store falls short ([`references/synthesis-pass.md`](references/synthesis-pass.md), When the store falls short).
   If section 6 is now empty,
   the sources settled the ticket: resolve it as `references/issue-tracker.md` (Resolve) says, and stop here.
5. **Flush the cache, then grill.** Done when every claim repaired since the last gate, or since the brief was written,
   has a line in `## Errata`, in both directions: a claim repaired in the brief is repaired in the body, and a claim the
   body retracted is gone from the brief. The first draft and newly routed answers are not repairs and get no line.

Run the skill once per ticket, immediately before its grilling round, never in a batch ahead of time: a brief written
early goes stale and reads as a checked summary.

## Constraints

- **Claim while working.** Set `Status: claimed` before writing and release it when the session ends or Lars pauses the
  work (`references/issue-tracker.md`, Claim and Release). Between rounds the ticket is `open`, or `proposed` when it
  already carries a proposed answer.
- **Add the brief; keep the body.** Compress by putting a brief on top, never by deleting analysis below it.
- **The firewall holds.** Never state what a source says from memory, never quote it, cite as the oracle does (`Ch.<n>`,
  `§<n>`, `EWD<n>`), and mark Claude's inference.
- **Size.** Every ticket that goes to Lars gets a brief. A brief longer than the body it summarises has failed: cut it
  back to the decision. Before each gate, compare the line counts of the brief (from `## Decision brief` to
  `## Question`) and of the body below it.

## Checks

Run after each routed answer, after writing, and before every commit:

- `node tools/source-overlap.ts <ticket>`, from the main checkout, which holds the store; from a worktree, run the main
  checkout's copy of the tool on the worktree's file;
- `npm exec -- nx format:check --all`;
- before the grilling round, one `oracle-reviewer` gate per store entry the brief cites
  ([`references/synthesis-pass.md`](references/synthesis-pass.md), Writing the oracle call).
