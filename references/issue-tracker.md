# Issue tracker: local Markdown, committed

Issues, specs and wayfinder maps for this repository live as Markdown files under `tracker/`, and they are committed.
Lars, 2026-11-22: "the local Markdown issue tracker should be committed to the repo, not in `.scratch/`". This page
adapts the local-Markdown tracker of `mattpocock-skills:setup-matt-pocock-skills` to that ruling; where a skill says
`.scratch/<feature>/`, read `tracker/<feature>/`.

A ticket is tracked text, so the firewall's writing rules apply to it, and the `overlap` target checks `tracker/`.
Record an oracle answer in a ticket in your own words with the oracle's citation form; never paste a source's wording.

## Conventions

- One feature or effort per directory: `tracker/<slug>/`.
- A spec is `tracker/<slug>/spec.md`.
- One file per ticket: `tracker/<slug>/issues/<NN>-<slug>.md`, numbered from `01`, never one combined tickets file.
- Triage state, when a skill needs one, is a `Status:` line near the top of the ticket.
- Comments and conversation history append to the bottom of the file under a `## Comments` heading.
- A ticket that goes to Lars for a grilling round gets a `## Decision brief` above `## Question`, made with the
  `pre-grilling-brief` skill (`.claude/skills/pre-grilling-brief/`).

## Errata

A repaired claim is amended in place, never boxed beside the claim it corrects. Where a document summarises itself (a
brief over its ticket's body), the fact that a claim moved goes in an `## Errata` index between the summary and the
body: flat, one line per moved claim, naming the claim, what it says now, and the commit that holds why. A re-repair is
a new line. The superseded wording stays in `git log -p`. A document with no summary gets no index: amend the claim
and let the commit message carry the story. Adopted on 2026-11-23 from `angular-clean-architecture`, whose ADR 0004
measured correction boxes growing a brief from 117 lines to 1,362 in two days.

## When a skill says "publish to the issue tracker"

Create a new file under `tracker/<slug>/`, creating the directory if needed.

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user normally passes the path or the ticket number.

## Wayfinding operations

Used by `mattpocock-skills:wayfinder`. The map is a file with one child file per ticket.

- **Map**: `tracker/<effort>/map.md`, holding Destination, Notes, Decisions so far, Not yet specified and Out of scope.
- **Child ticket**: `tracker/<effort>/issues/<NN>-<slug>.md`, numbered from `01`, with the question in the body. A
  `Type:` line records the ticket type (`research`, `prototype`, `grilling`, `task`); a `Status:` line records `open`,
  `claimed`, `resolved`, `proposed` (an answer waiting for Lars: a grilling answer, or any answer that sets product
  direction, see `agent-workflow.md`, Wayfinder) or
  `out-of-scope`.
- **Blocking**: a `Blocked by: NN, NN` line near the top lists hard prerequisites only; an answer may also cite other
  tickets. A ticket is unblocked when every ticket it lists is `resolved` or `proposed`; an answer built on a
  `proposed` ticket says so and is provisional until Lars confirms that ticket.
- **Frontier**: the files in `tracker/<effort>/issues/` that are open, unblocked and unclaimed; the lowest number
  first.
- **Claim**: set `Status: claimed` and save before any work.
- **Release**: when a session ends or Lars pauses the work without resolving the ticket, set `Status:` back to what it
  was before the claim. A ticket left `claimed` is invisible to the frontier.
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then add a line with the gist and
  a link to the map's Decisions so far. A `proposed` ticket already has its answer: when Lars confirms it, or an oracle
  answer settles what was left, edit that heading to drop "proposed", record the confirmation with its date, set
  `Status: resolved`, and update its map line.
- **Out of scope**: set `Status: out-of-scope`, and add one line with the reason to the map's Out of scope.

How the ticket types run under the firewall: [`agent-workflow.md`](agent-workflow.md), Wayfinder.
