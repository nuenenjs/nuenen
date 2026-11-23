# The LemmaScript exporter and a second prover

Type: prototype
Status: open
Blocked by:

## Question

Step 6 of [the spec](../spec.md) names a LemmaScript exporter, so a program proved here can get a second proof in
Dafny or Lean. Which LemmaScript version does it target, what does the round trip look like for the integer square
root, and do Dafny or Lean run on this machine (Windows 11 on ARM64) well enough for the exporter's tests? Who uses the
exporter before the Claude Code plugin exists, and does that justify building it in this program or after the plugin's
map resolves?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (item 6b), after Lars's ruling "Opening the wayfinder
tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- The spec decides the exporter exists and lists the plugin as its user; the plugin waits on its own map
  (`tracker/claude-plugin/map.md`).
- Ticket 16, "How far proof reaches ordinary TypeScript", and the prior-art survey (`.scratch/research/prior-art.md`
  §1.4) name LemmaScript among the verifiers whose approach this project shares.
- Lars likes LemmaScript (map, Notes).
- The spike runs under lars-mode's prototype playbook in `.scratch/spikes/33-lemmascript/`.
