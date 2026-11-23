# Map: the Claude Code plugin

Label: `wayfinder:map`

## Destination

A spec of the Claude Code marketplace plugin that uses the dijkstra-js packages: its skills, subagents, hooks, mods
and workflow scripts, the loop they run (specify, derive, check, repair), what a derivation leaves behind, and how it
pairs with lz-tdd and pstack's statechart skill. It is ready for `pstack:architect`, and every claim it makes about
Dijkstra's or another author's method rests on an oracle answer. Proposed by Claude on 2026-11-23; Lars confirms or
redraws it.

## Notes

- Extracted from [the composition map](../composition/map.md) on 2026-11-23. Lars: "Extract a second map for the
  Claude plugin", and "Use `tracker/claude-plugin/` to clarify the type of plugin".
- **No ticket here is takeable yet.** The plugin waits until the packages of the composition map are designed, built
  and verified. Lars, 2026-11-23: "I thought we deferred that until npm packages had been designed, created, and
  verified". The deferral it rests on is composition ticket 11, "Dijkstra and language models" (Lars, 2026-11-22).
- A ticket number without a prefix names a ticket in this map; "composition ticket N" names one in the composition
  map. Decisions there that bind the plugin: composition ticket 13, "Simulation and TLA+" (TLA+ export only in the
  plugin); composition ticket 14, "Derivation and test-driven development" (a refuted obligation enters lz-tdd at the
  failing test); composition ticket 25, "Publishing and documentation" (docs for AI coding agents; the fixed release
  group).
- Skills every session reads: `lars-mode`; `mattpocock-skills:domain-modeling`; the ticket-type rules in
  `references/agent-workflow.md`, Wayfinder; the `pre-grilling-brief` skill before any grilling round. A question
  about a source goes to the `oracle` agent.

## Decisions so far

None yet.

## Not yet specified

- How the plugin uses a language model beyond choosing the invariant and the variant, which composition ticket 11,
  "Dijkstra and language models" left for a later effort.
- How the plugin calls the LemmaScript and TLA+ exporters of `lang-typescript` once they exist.

## Out of scope

Nothing yet.
