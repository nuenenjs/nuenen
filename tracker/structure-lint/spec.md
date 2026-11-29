# Spec: the structured-programming lint package

Label: `ready-for-agent`

Written on 2026-11-23 by Claude from the composition map (`tracker/composition/map.md`), ticket 12, "The
structured-programming lint subset", ticket 15, "Compare with the Command Code branch", and the `lint` section of the
design spec (`tracker/composition/spec.md`). The package depends on nothing of ours, so it can be built at any time,
beside or before [the first slice](../first-slice/spec.md). Updated on 2026-11-29 with ticket 41, "Loop exits", and
on 2026-11-30 with ticket 36, "Real code bases for the lint run".

## Problem Statement

A JavaScript or TypeScript developer can write loops that exit from the middle, jump with labels and `continue`, fall
through `switch` cases, test truthiness instead of booleans, and hide state between calls. Each of these makes code
harder to reason about: what a piece of text does no longer maps plainly onto how far the computation has got. ESLint
has some rules against these habits, scattered across ESLint core and typescript-eslint, off by default, and grounded
in style rather than in a method. Several habits have no rule at all: several exits from one loop, assigning a `for` counter in its body, side effects in a guard. A developer who wants structured control in the
sense Dijkstra meant has no single config that enforces it and explains each rule.

## Solution

The developer adds one shareable ESLint config, `@nuenen/lint`. It turns on structured control by default: each
construct has one entry and one exit, a loop exits only through its guard, guards are booleans free of side effects,
and state is local. Upstream rules are reused where they exist; the package writes the rest. Each relaxation is a
named opt-out, so loosening a rule is visible in the config. Each rule's message says what to do instead, for example
to fold the exit condition into the loop's guard, and the docs give the reason from the method, not "single exit"
as a slogan. The rules allow more than the verifiable subset of the first slice does: they apply to any code.

## User Stories

1. As a TypeScript developer, I want one config that turns on structured control, so that I adopt the whole
   discipline in one line.
2. As a TypeScript developer, I want the rules on by default with named opt-outs, so that every relaxation is visible
   in my config.
3. As a TypeScript developer, I want labels banned, so that no statement jumps to another.
4. As a TypeScript developer, I want `continue` banned, so that every iteration runs the whole body.
5. As a TypeScript developer, I want a second exit from one loop banned, by `break` or `return`, while `break` still
   ends a `switch` case, so that a loop has at most one exit besides its guard.
6. As a TypeScript developer, I want the message for a second loop exit to tell me to fold the exit condition into
   the loop's guard, so that I know the fix.
7. As a TypeScript developer, I want one `break` or `return` per loop allowed, so that the lint never reports a loop
   the verifier proves (Lars, 2026-11-29, ticket 41, "Loop exits": "T41R4: OK").
8. As a TypeScript developer, I want guard clauses at the top of a function allowed by default, so that early input
   checks stay readable.
9. As a TypeScript developer, I want an opt-in rule for one `return` at the end, so that I can choose the stricter
   form.
10. As a TypeScript developer, I want `switch` fall-through banned, so that each case is one action.
11. As a TypeScript developer, I want non-exhaustive `switch` statements over unions reported, so that a new case
    never slips through.
12. As a TypeScript developer, I want loose equality and implicit coercion banned, so that equality is transitive.
13. As a TypeScript developer, I want conditions to be booleans, with no truthiness, so that a guard says exactly
    what it tests.
14. As a TypeScript developer, I want assignment, `++`, `--`, comma sequences and `await` banned in `if`, `while` and
    `do` conditions, so that evaluating a guard changes nothing.
15. As a TypeScript developer, I want assignment to a `for` loop's counter inside its body banned, so that the counter
    moves only in the update clause.
16. As a TypeScript developer, I want `for...in` banned, so that iteration order and inherited keys never surprise me.
17. As a TypeScript developer, I want `var` banned, so that every name has block scope.
18. As a TypeScript developer, I want mutable module-level state and closure state shared across calls reported, so
    that no state hides between calls.
19. As a TypeScript developer, I want `do...while` and recursion allowed, so that the admitted forms stay available.
20. As a TypeScript developer, I want no nesting-depth limit, so that a loop inside a loop is never pushed into a flat
    loop with a selection.
21. As a TypeScript developer, I want each rule's message to give the reason from the method, so that the rule teaches
    rather than nags.
22. As a TypeScript developer, I want each rule's doc page to say what to write instead, with an example of my own
    kind of code, so that I can fix a report without reading the sources.
23. As a team lead, I want the package to need only ESLint and typescript-eslint as peers, so that adopting it adds
    no calculus or solver.
24. As a team lead, I want upstream rules reused where they exist, so that the package writes and maintains only what
    is missing.
25. As a team lead, I want the config to work in ESLint's flat config format, so that it fits current projects.
26. As a developer new to the method, I want the README to name Dijkstra as the originator of structured programming
    in its first line, so that I know where the ideas come from.
27. As an AI coding agent, I want rule messages that state the fix in one sentence, so that I can repair code without
    a second lookup.
28. As a maintainer, I want the package released at the family's single fixed version, so that it never drifts from
    the other packages.
29. As a maintainer, I want the rules run on four code bases (this workspace's tooling, the packages' own source, and
    two outside projects), so that the defaults are judged on real code, not only on test cases written for them.
30. As a maintainer, I want the run to record each rule's reports per code base, as a count and per 1,000 lines, and
    a hand verdict on a seeded sample of up to 20 of them, so that a noisy rule shows up before users meet it.
31. As a maintainer, I want the run repeated with each named opt-out switched on, recording the reports each one
    removes, so that every opt-out shows what it is for.
32. As a maintainer, I want the run to count admitted and refused loop exits apart, so that the loop-exit ruling can
    be reopened on its numbers (ticket 41, "Loop exits").
33. As a maintainer, I want this workspace to lint its tooling and its packages with `@nuenen/lint` from the milestone
    that builds it, so that the project keeps the rules it ships.
34. As a developer new to the method, I want the loop-exit rule's doc page to report both Gries's and Morgan's
    treatment and to say where the rule departs from Gries, so that I see the choice and its grounds.

## Implementation Decisions

- The package is `@nuenen/lint`: an ESLint flat config plus the rules it writes. Peers: ESLint and typescript-eslint.
  It depends on no package of ours.
- Strict by default; each relaxation is an explicit, named opt-out. Lars, 2026-11-22, on that default: "2: OK".
- Reused upstream (names checked on 2026-11-22 against ESLint 10.13.0 and typescript-eslint 8.72.1, ticket 12):
  `no-labels`, `no-continue`, `no-fallthrough`, `switch-exhaustiveness-check`, `strict-boolean-expressions`,
  `eqeqeq`, `no-implicit-coercion`, `no-cond-assign`, `no-sequences`, `no-var`, and a ban or `guard-for-in` for
  `for...in`. Versions are re-checked when the package is built.
- Written by the package: at most one exit (`break` or `return`) per loop; one `return` at the end (opt-in); no
  assignment to a `for` counter in its body; the rest of side-effect-free guards that upstream rules miss (`++`, `--`,
  `await` in a condition); no mutable state shared across calls, after checking which upstream rules cover part of it.
- Rule messages and docs ground each rule in the method's reasons, as ticket 12's revision after the oracle review
  states them: effort to understand in proportion to the text, a known way of reasoning per form, and text positions
  that map onto the computation's progress. Rules the monograph does not ground (exhaustive switches, the `for` counter
  rule, `for...in`) are presented as this project's design or credited to the entry that covers them.
- The loop-exit rule's documentation reports both Gries's and Morgan's treatment of a loop exit (ticket 36), and says
  that the rule departs from Gries, who grants no exit (ticket 41). Ticket 36 kept a ban on a loop `break` and left
  reopening it to ticket 41; ticket 41 replaced the ban with one exit per loop, so the ban is gone.
- The lint run, confirmed by Lars on 2026-11-28 (ticket 36, "Real code bases for the lint run"):
  - Code bases: the tracked TypeScript of this workspace's tooling; the `@nuenen/*` packages' source as it stands at
    the run; and `eemeli/yaml` (ISC), a parser with the loops the control-flow rules report on, and `colinhacks/zod`
    (MIT), a typed library for the rules that read types. A committed script clones each outside project at a pinned
    commit into a git-ignored folder, verifies the commit hash, and lints it there; the folder is carried into
    worktrees and never committed.
  - Recorded per rule and code base: the report count and reports per 1,000 lines. A sample of up to 20 reports,
    chosen by a fixed seed, gets a hand verdict in one of four classes, which are this project's own: a breach whose
    rewrite reads as well or better; a breach whose rewrite reads worse, the case a named opt-out exists for; a false
    positive, where the code keeps the property the rule's doc says the rule protects; a defect of the rule, which
    throws or reports the wrong position. The report publishes each sampled report with its verdict.
  - The run is repeated with each named opt-out switched on, and the reports each one removes are recorded.
  - Loop exits are counted apart: those one exit per loop admits, and those the rule reports (ticket 41).
- Adoption: from the milestone that builds the package, this workspace lints its tooling and its packages with
  `@nuenen/lint`, and every report is fixed or covered by a named opt-out in the workspace's config (ticket 36).
- Not in the first version: rules on `this`, bitwise operators and `number` arithmetic in general code.
- The semantic rules (`verifiable`, contract predicates free of side effects, loops with invariant and variant, `gcl`
  text) live in `lint-calculus`, not here.

## Testing Decisions

- A good test lints a code sample and asserts the reports a user would see: rule, position, message, and the absence
  of a report on allowed code. It never asserts a rule's internals.
- The seam, one for the whole package: **typescript-eslint's RuleTester (`@typescript-eslint/rule-tester`) driven
  through the package's exported config**, so each test sees the rules as a user's config turns them on, opt-outs
  included. Each written rule gets valid and invalid cases; each reused rule gets one case proving the config turns it
  on; each named opt-out gets one case proving it switches its rule off. Lars, 2026-11-23, on the seam: "Decide
  between typescript-eslint's RuleTester and ESLint's RuleTester. Consider a 1st-party `@nx/*` generator's setup".
- Why typescript-eslint's RuleTester over ESLint's (Claude's decision, 2026-11-23):
  - Nx's own `@nx/eslint:workspace-rule` generator, at the workspace's Nx 24.0.6, writes its spec with
    `@typescript-eslint/rule-tester` and the typescript-eslint parser, and adds that package as a dependency. Taking
    the first-party setup keeps the workspace on one path.
  - It is a fork of ESLint's RuleTester with TypeScript types and typed-linting support through
    `parserOptions.projectService`, which the reused type-aware rules (`strict-boolean-expressions`,
    `switch-exhaustiveness-check`) need, and any written rule that reads types would need.
  - Its `dependencyConstraints` skip a case outside a version range, which suits a workspace on ESLint and TypeScript
    pre-releases.
  - The cost: it needs the test framework's hooks assigned once (`afterAll`, `describe`, `it`, `itOnly` from Vitest),
    which its docs give for Vitest; and one more dev dependency.
  - Not copied from the Nx template: its `as RuleTesterConfig` cast and its CommonJS `require` of the parser.
- The package tests with Vitest 5 in Node.js; RuleTester needs no browser.
- StrykerJS with its Vitest runner mutation-tests the written rules once per checkpoint.
- The lint run of ticket 36 is a recorded result in the milestone's records, not a test gate. Its one hard condition
  is that no rule throws on any file; counts and false positives have no threshold. CI repeats the run on the outside
  projects as a report, not a gate.
- Prior art: the lint-rule prototype of ticket 06, "Spike: one contract, three surfaces", and the Command Code branch
  `design/arena-proposals`, whose lint package is inspiration only.

## Out of Scope

- The semantic rules of `lint-calculus` and the verifiable subset, which belong to [the first slice](../first-slice/spec.md)
  and later steps.
- Rules on `this`, bitwise operators and `number` arithmetic in general code.
- Autofixes: no rule is required to fix code automatically in this version.
- A threshold on the lint run's report counts or false positives, and committing any of the outside projects' code
  (ticket 36).

## Further Notes

- These rules allow more than the verifiable subset: inside the subset, `lower` refuses guard clauses and `do...while`
  in the first slice.
- Claims about the sources rest on the oracle answers recorded in ticket 12 and in ticket 41, "Loop exits"; this spec
  adds none.
