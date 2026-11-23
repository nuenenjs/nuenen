# Real-world programs for the verifier

Type: research
Status: open
Blocked by:

## Question

Every program the records name is synthetic, written for a test, a spike or a benchmark. Which real code would show how
much of practice the verifiable subset reaches? Candidates are small integer and array functions in published npm
packages (integer square root, gcd, searches). Which packages and functions, under which licences, may be copied into
fixtures, and which may only be measured with the findings recorded? How is "reach" measured: functions checked
unmodified, functions that pass after a port to the subset, and the refusals that block the rest?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (section C, recommendation C8), after Lars's ruling
"Opening the wayfinder tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- The fixtures named so far are the integer square root pair, the harvested required tests, ticket 7's programs,
  ticket 18's `indexOf`, and ticket 24's three benchmark algorithms, all synthetic.
- Step 5 asks whether the subset is useful beyond integer algorithms (spec, Order of work); real programs would help
  answer that.
- Example programs are written fresh, never copied from the store's sources (AGENTS.md, What you write); code copied
  from npm packages is bound by its licence instead.
- Choosing the corpus and its licences is product direction, so the answer is a proposal until Lars confirms it.
