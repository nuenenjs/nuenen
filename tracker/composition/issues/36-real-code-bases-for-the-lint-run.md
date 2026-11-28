# Real code bases for the lint run

Type: grilling
Status: claimed
Blocked by:

## Question

The milestone that builds `@nuenen/lint` (the structure-lint spec, `tracker/structure-lint/spec.md`) ends with its
RuleTester cases passing, which shows each rule on forms written for the test. A recorded run over real code would show
how often each rule reports, which reports are false positives, and whether the named opt-outs earn their names. Which
code bases does that run cover (this workspace's own `tools/`, one or more open-source TypeScript projects pinned at a
commit), what is recorded per rule, and is the run a pass/fail gate or a recorded result? Does this workspace adopt
`@nuenen/lint` for its own code?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (section C, recommendation C5). Lars, 2026-11-23:
"Bars that need your call later: OK", then "Bars that need your call later: Can we resolve these as wayfinder map
tickets after these tickets?"

## What is known

- The lint spec's 28 user stories and its RuleTester seam; it is tested in Node.js only.
- The audit recommends a recorded run, not a gate, over two or three code bases, with report counts per rule and the
  false positives found.
- Choosing the code bases is product direction, so the answer is a proposal until Lars confirms it.
