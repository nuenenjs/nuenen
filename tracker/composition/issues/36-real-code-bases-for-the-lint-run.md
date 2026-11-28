# Real code bases for the lint run

Type: grilling
Status: resolved
Blocked by:

## Decision brief

Written 2026-11-28 by Claude from this ticket's own body; last revised 2026-11-28. It adds no finding and settles nothing that the body does
not. The brief is a cache of the ticket: where the two differ the body wins, except where a correction here names the
body claim it retires. Both directions are listed under `## Errata`.

### 1. What is already settled

1. No entry of the store, in the parts read, reports a run of structural rules over programs written without them, a
   count of how often existing programs break such rules, or a pass mark for such a run (The oracle round, Rules
   meeting existing code). The run's design is therefore this project's own, and the brief credits no source for it.
2. No entry, in the parts read, discusses reports that a rule checker raises wrongly (The oracle round, Enforcement
   and trust). What counts as a false positive in this run is defined by Claude (Answer, What is recorded).
3. The one account in the store of a checking tool measured on a real system gives counts and a classification per
   fault, with no pass or fail bar, and presents itself as experience, not a controlled experiment (Rosenblum §IV,
   §V). The audit's recommendation C5 asks for the same form: a recorded run, not a gate.
4. This workspace's own tooling is 24 TypeScript files and 4,914 lines, with two `continue` statements and no `var`,
   `for...in` or loop label [measured 2026-11-28 by text search over the tracked files of `tools/`, `.claude/hooks/`
   and `.claude/mods/`; a text search, not a linter, so loop `break`, `return` in a loop and the type-aware rules are
   not counted].

### 2. What the decision turns on

A run over this project's own code shows whether its authors can live under the rules; it cannot show how often the
rules report on code written without them, because that code was written by agents who knew the rules were coming. A
run over outside code shows the second and says nothing about the first.

| Code base                                        | Written knowing the rules | What a run on it shows                                    | What it costs                                     |
| ------------------------------------------------ | ------------------------- | --------------------------------------------------------- | ------------------------------------------------- |
| This workspace's tooling (24 files)              | Partly                    | Whether the authors' own code passes, and at what rewrite | Fixing or opting out of each report               |
| The `@nuenen/*` packages' own source             | Yes                       | That the family keeps its own discipline                  | The lint package is linted by itself              |
| An outside parser (`eemeli/yaml`, ISC)           | No                        | Report rates on loop-heavy code; which opt-outs get used  | A pinned clone outside the repository, never kept |
| An outside typed library (`colinhacks/zod`, MIT) | No                        | Report rates of the type-aware rules on union-heavy code  | The same                                          |

### 3. What each source gives

The first table is not gated by `oracle-reviewer`; its rows come from this repository and the open web.

| Source                                 | What it gives                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| Text search over the tracked tooling   | 24 files, 4,914 lines, two `continue`, no `var`, `for...in` or label [measured] |
| GitHub repository metadata, 2026-11-28 | `eemeli/yaml`: ISC, TypeScript; `colinhacks/zod`: MIT, TypeScript [measured]    |
| The lint spec and audit C5             | The rules, the named opt-outs, and the recommendation of a recorded run         |

From the store (The oracle round, 2026-11-28). "Stated" and "inference" are the oracle's marks.

| Entry                                                | What it gives for this ticket                                                                                                            | Gated               |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Dijkstra, _Notes on Structured Programming_ (1972)   | The restricted shape as the programmer's own discipline; stated. No exit granted, no run of rules over existing programs; not covered    | Yes: pass (round 2) |
| Dijkstra, EWD manuscripts (11 of 43 read)            | Rules a language can impose and rules left to discipline (EWD340); work within a manageable class of programs; stated                    | Yes: pass (round 2) |
| Dijkstra, _A Discipline of Programming_ (1976)       | An initialization check made trivial by a strict discipline (Ch.10); stated. Discipline built into the language; the oracle's inference  | Yes: pass (round 2) |
| Dijkstra and Scholten (1990)                         | A repetition ends only when no guard holds; a restriction can move complication into the program text; stated                            | Yes: pass (round 2) |
| Gries, _The Science of Programming_ (1981)           | One example cited for loop exits answered with a guarded loop (§15.2); a fixed, commented scheme for emulating a loop with jumps; stated | Yes: pass (round 2) |
| Morgan, _Programming from Specifications_ (1994)     | A loop with an exit statement, given its meaning and one route of development through a recursion block; stated                          | Yes: pass (round 2) |
| Hoare, _Notes on Data Structuring_ (1972)            | Three ways to prevent an error, the language and the compiler first; one exception granted without grounds; stated                       | Yes: pass (round 1) |
| Dahl and Hoare (1972)                                | Its own programs use a jump, endless loops and shared variables, not presented as deviations; a guarantee with a stated scope (§6.2)     | Yes: pass (round 2) |
| Hoare, _Hints on Programming Language Design_ (1973) | Enforcement by language and compiler; a rule left to programmers that few know; stated                                                   | Yes: pass (round 1) |
| Hoare, _The Emperor's Old Clothes_ (1981)            | Customers kept run-time checks on; the compiler's design written in its own language; stated                                             | Yes: pass (round 2) |
| Meyer (1992)                                         | Redeclared contracts written in clause forms the language enforces; monitoring levels per class; experience without counts; stated       | Yes: pass (round 2) |
| Rosenblum (1995)                                     | A recorded result on a real system, no bar; an optional severity level per assertion; the tool used on itself; stated                    | Yes: pass (round 2) |
| De Millo, Lipton and Perlis (1979)                   | A hypothetical verifier would keep rejecting real programs; belief in theorems grows from use and scrutiny; stated                       | Yes: pass (round 2) |
| Pollack (1997)                                       | What a check leaves open is printed for the reader; trust from a small checker and a second check; stated                                | Yes: pass (round 1) |

### 4. What only Lars can decide

1. **The code bases.** (a) Four: this workspace's tooling, the `@nuenen/*` packages' own source as it stands when the
   run is made, and two outside projects measured only, `eemeli/yaml` and `colinhacks/zod`, each at a pinned commit in
   a clone outside the repository; (b) this project's own code only; (c) a different outside pair. Recommendation:
   (a). Own code alone cannot show report rates on code written without the rules (section 2). No outside code enters
   the repository: the report names files, lines and counts.
   - Decided: (a), with the outside two fetched by a committed script that clones each at a pinned commit into a
     git-ignored folder and verifies the commit hash, listed in `.worktreeinclude`; the run goes in CI, not in
     `npm run check`. Lars, 2026-11-28: "T36R1: OK". The script follows his ruling on ticket 35, "Real-world programs
     for the verifier": "The fixtures setup should be reproducible for CI and contributor purposes."
2. **What is recorded.** (a) Per rule and code base: the number of reports and reports per 1,000 lines; for a sample
   of up to 20 reports per rule and code base, a hand verdict from four classes (Answer, What is recorded); and for
   each named opt-out, the reports it removes; (b) counts only. Recommendation: (a). Counts alone cannot tell a rule
   that finds real breaches from one that misfires.
   - Decided: (a). The report publishes each sampled report with its verdict. Lars, 2026-11-28: "T36R2: OK".
3. **Gate or recorded result.** (a) A recorded result with one hard condition, that no rule throws on any file; (b) a
   gate with a threshold on false positives. Recommendation: (a). The store gives no threshold and its one measured
   study sets none (section 1, item 3); a rule that throws is a defect whatever the counts say.
   - Decided: (a), a recorded result that fails only when a rule throws, with the run on the outside projects
     repeated in CI as a report, not a gate. Lars, 2026-11-28: "T36R3: OK". An enforced baseline, as ticket 35 has for
     the verifier, was put to him and not taken: the verdicts are made by hand, and a rising count can mean a better
     rule (Claude's reasons).
4. **Does this workspace adopt `@nuenen/lint`?** (a) Yes, in the milestone that builds it: the tooling and every
   package are linted with the package's config, each report fixed or covered by a named opt-out in the config; (b)
   measure only; (c) adopt later. Recommendation: (a). Three entries report authors under their own tool or language
   (Hoare's compiler design, Rosenblum's tool, Dijkstra holding himself to the stricter form of his own rule in _A
   Discipline of Programming_ Ch.10); that this argues for adoption here is Claude's inference. Cost [inferred]: the
   lint package lints its own source, so the workspace's `lint` target depends on that package's source being
   loadable, and the two `continue` statements in `tools/source-overlap.ts` are rewritten or opted out.
   - Decided: (a), adopt in the milestone that builds the package. Lars, 2026-11-28: "T36R4: OK". Whether the
     workspace lints with the working copy or the last built version of the package is decided at that build.
5. **The loop-exit rule's documentation.** Gries answers one example problem that others cite in
   favour of loop exits with a guarded loop, for a reader who has mastered his method (§15.2). Morgan defines a loop
   with an exit statement and shows how to develop one through a recursion block (Ch.13 §13.4), whose development
   needs a declared variant (§13.2); he does not argue for exits. That the two pull in different directions on a loop
   exit is Claude's inference. The lint spec bans a loop `break` (ticket 12, "The structured-programming lint subset",
   resolved). (a) Keep the ban and have the rule's doc page report both treatments; (b) reopen the rule.
   Recommendation: (a). The run's count of loop exits in outside code is the evidence a later reopening would need.
   - Decided: keep the ban and document both treatments now, and open a research ticket,
     [ticket 41, "Loop exits"](41-loop-exits.md), with a curator survey of sources outside the store, metadata only.
     Lars, 2026-11-28, asked "T36R5: Should we reopen the rule and/or curate additional sources to the oracle store?"
     and answered "T36R5: OK" to that recommendation.

Round 1: rows 1, 3 and 4 (no prerequisite). Row 2 depends on row 1 only for the size of the sample. Row 5 stands
alone.

### 5. What belongs to other tickets

- Ticket 35, [Real-world programs for the verifier](35-real-world-programs-for-the-verifier.md): the verifier's run
  over real functions; a different tool and a different measure.
- Ticket 37, [Useful beyond integer algorithms](37-useful-beyond-integer-algorithms.md): the written verdict that both
  runs feed.

## Errata

Claims of the draft of 2026-11-28 (commit `1b69fc6`) that the gates repaired, in the brief and in the body alike.

- **An absence written as "stated".** The draft marked several absences as stated: that no exit is granted (_Notes on
  Structured Programming_, Dijkstra and Scholten), that a language should forbid jumps is not said (_Notes on
  Structured Programming_), that Dahl and Hoare's programs carry no mark of deviation, and that Rosenblum did not run
  his tool on earlier programs. They now read "not covered" with their scope.
- **One case made general.** "The manuscripts turn away from existing programs" spoke for the collection; four
  manuscripts are named. Gries "rebuts the case for loop exits" became one example problem, answered for a reader
  who has mastered his method (§15.2). Morgan's exit loop "reached only" through a recursion block became one route
  of development (Ch.13 §13.4, with §13.2 for the variant).
- **An inference written as a finding.** That Gries and Morgan disagree, that the mechanisms of Meyer, Rosenblum,
  Gries and Pollack are ways to mark a relaxation, that Gries's rules meet a language and not a body of programs, and
  that De Millo, Lipton and Perlis speak of trust in a checker are now marked as Claude's inference. That _A
  Discipline of Programming_ builds its discipline into the language is marked as the oracle's inference in the
  table, as it was in the body.
- **Wrong or loose statements.** Dahl and Hoare's jump and loops are commented in the source, so "without comment"
  became "not presented as deviations". Rosenblum's severity level is optional, with a default. Hoare's principle
  turns away syntactically incorrect programs (p.2 of the store's copy), and the preference for errors caught at
  compile time is on p.3. _The Emperor's Old Clothes_ states positions against label variables and two languages'
  exception features, where the draft said the topic was not covered. De Millo, Lipton and Perlis's verifier is a
  thought experiment, not a report. Gries's story of checks kept on in production is a made-up example in Part 0, not
  a report of practice.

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

## The oracle round (2026-11-28)

All 14 entries of the store were asked three questions through the `oracle` agent: what happens when rules of
structure meet programs written without them; whether an exception to such a rule is granted and how it is marked; and
whether such rules are enforced by a tool or left to discipline, with what is said on false alarms and on authors
using their own tool. "Stated" marks what the oracle reports the source as saying, "the oracle's inference" what it
drew from the source, and "Claude's inference" what this ticket draws. "Not covered" is scoped to the parts each
consult read: the whole text for the two Hoare lectures, the three monographs of _Structured Programming_, Meyer,
Rosenblum, Pollack and De Millo, Lipton and Perlis; 11 of 43 manuscripts; seven parts of _A Discipline of
Programming_; five chapters of Dijkstra and Scholten (Ch.0, Ch.7, Ch.9, Ch.10, Ch.12); eleven chapters of Gries; twelve parts of Morgan.

### Rules meeting existing code

- No entry reports running such rules over a body of existing programs, or how often existing programs break them
  (stated as not covered by all 14 consults, each for the parts it read).
- Four of the manuscripts read bear on existing programs. EWD303 (c. 1971) and EWD340 (1972) move from proving arbitrary
  existing programs to working within a class of programs that can be managed intellectually, and EWD340 expects
  opposition from users attached to their old programs. EWD361 (1973) reports that early proofs of existing programs
  came out long and clumsy. EWD524 (1975) says a program that cannot be verified because of how it was written could
  be excluded from certification. All stated. That existing code is to be rewritten and not retrofitted is the
  oracle's inference.
- Gries holds that certifying finished code after the fact is too hard (Ch.13, Ch.23) and reports that an axiomatic
  treatment of most of Pascal met obstacles in the language (Ch.23); stated. That the rules there are tried against an existing
  language, with no survey over a body of programs, is Claude's inference from the parts read.
- Three remarks on frequency exist, none a count. Hoare says programmers of the day often leave the tag out of a union
  (_Notes on Data Structuring_ §5.2), Dijkstra says forgetting to initialize a local variable before a loop proved
  very common (_A Discipline of Programming_ Ch.10), and Meyer says many existing programs carry much redundant
  checking code; stated.
- Dahl and Hoare's own example programs end a simulation with a jump to a label outside the class body (§7.2), run
  endless loops that a coroutine leaves from inside (§4.1), share variables between coroutines (§4, §4.1) and report through
  one global flag (§5.2); stated. The text nowhere presents these as deviations (an absence, whole text read). That
  these programs break several of the lint rules is the oracle's inference. The invariants of its two-way list class
  are guaranteed only if code outside the class never assigns the link fields directly (§6.2); stated.
- De Millo, Lipton and Perlis write about verification, not structural rules. In a thought experiment that
  grants an automatic verifier, which they doubt can be built, they argue it would keep rejecting real programs,
  since every large artifact has flaws (p.277); stated.
- Dijkstra and Scholten argue against one proposed language restriction, on assignments, because programmers would
  write around it and the complication would move into the program text (Ch.12); stated. It concerns a proposed
  restriction on a language, not existing code.

### Exceptions and how they are marked

- No exit from the middle of a loop, early return or jump for an error is granted in _Notes on Structured Programming_
  (whole text), the 11 manuscripts read, _A Discipline of Programming_ (parts read), Dijkstra and Scholten (chapters
  read), or Hoare's _Hints_: none of them covers one, in the parts read. _The Emperor's Old Clothes_ grants none
  either and takes positions nearby: it opposes assignable label variables and calls one language's exception
  handling and another's ON-conditions dangerous (whole text); stated. In the guarded-command language a repetition ends only when no guard
  holds, and an alternative construct with no true guard aborts (EWD418, 1973; _A Discipline of Programming_ Ch.4;
  Dijkstra and Scholten Ch.7, Ch.9); stated.
- Gries takes up one example problem that others cite in favour of jumps and loop exits, and answers it with a
  guarded loop, on the condition that the reader has mastered his method (§15.2). Where a target language lacks the
  multi-guard loop, he emulates it with jumps under one fixed scheme that a comment announces (§22.3); stated.
- Morgan adds a loop whose body repeats until an exit statement is reached. Its meaning is given through a recursion
  block, which also shows one way to develop such a loop (Ch.13 §13.4), and developing a recursion block needs a
  declared variant (§13.2). The exit carries no special mark; stated. Early return, exceptions and jumps are not covered in the
  parts read.
- _Notes on Data Structuring_ grants one exception, to tags on unions, for exceptional circumstances, without grounds
  and without a way to mark it (§5.2); stated.
- No entry gives a general way to mark a deliberate breach of a structural rule (not covered, in the parts read).
  Four mechanisms come near, each stated; reading them as ways to mark a relaxation is Claude's inference. Meyer has
  the language enforce the rules for redeclaring a contract through special clause forms, and a redeclaration that
  leaves a clause out keeps the original assertion. Rosenblum lets an assertion carry a severity level, with a
  default when none is written, and a run-time setting picks the level checked (§II). Gries's emulated loop is
  announced by a comment (§22.3). Pollack has the checker print the assumptions a proof leaves open, for the reader
  to judge (§1.1).

### Enforcement and trust

- EWD340 separates rules that a choice of language can impose mechanically, with leaving out the jump as an example,
  from rules its author sees no mechanical way to impose, which stay the programmer's discipline; stated. _Notes on
  Structured Programming_ presents the restricted shape as a discipline the programmer takes on (§7); stated.
  Whether a language or compiler should forbid jumps is not covered in it (whole text).
- Hoare prefers enforcement by the language and the compiler in all three of his entries: errors made impossible to
  write, or caught at compile time, before any check at run time (_Notes on Data Structuring_ §1.3); a language that
  helps to police conventions, and a rule left to programmers that few of them know (_Hints_ §2, §10); syntactically
  incorrect programs turned away (_The Emperor's Old Clothes_, p.2 of the store's copy) and notations in which errors
  cannot be made or are caught at compile time (p.3); stated.
- _A Discipline of Programming_ picks a discipline strict enough that an automatic check becomes trivial, and calls a
  silent default that hides a frequent mistake a patch (Ch.10); stated. That the book leans toward building the
  discipline into the language is the oracle's inference.
- Authors under their own tool: the design of Hoare's compiler was written in the language it compiled (_The
  Emperor's Old Clothes_, p.2 of the store's copy); Rosenblum used his tool in building the tool itself (§III);
  Dijkstra expects to be the only programmer writing in his language and holds himself to the stricter rule (_A
  Discipline of Programming_ Ch.10); stated.
- Keeping checks on: Hoare's customers, asked years later, were against an option to switch subscript checks off in
  production (_The Emperor's Old Clothes_, p.2 of the store's copy); stated. Gries's Part 0 has an illustrative story
  whose narrators decide to keep assertion checks on in production; it is an example he made up, not a report of
  practice.
- Rosenblum's study is the one measured account: one system of about 12,000 lines, 19 faults after internal release,
  8 of them caught by an assertion, each fault classified, no pass or fail bar, and a call for controlled studies with
  more developers and larger systems (§IV, §V); stated. Whether the tool was run on programs that existed before it is not covered
  (whole text).
- Belief and trust: De Millo, Lipton and Perlis describe how belief in a theorem builds up through circulation, use
  and scrutiny by a community (pp.273-275), and say reusable structures and common tools gain from wider examination
  (p.279); stated. That the same would hold for trust in a rule checker is Claude's inference. Pollack grounds trust
  in a proof checker in a small checker that a reader can understand and in a second, independent check, and names a
  bug in the checker as the main remaining risk of a wrong acceptance (§1.1, §3.2); stated.
- No entry discusses reports that a checker raises wrongly (not covered, in the parts read). The nearest remarks are
  about other things: a machine that refuses too often is awkward to use (_A Discipline of Programming_ Ch.26, on a
  capacity check at run time), and one case where a fully checking implementation raised no alarm on a real bug
  (_Notes on Structured Programming_ §14, a missed error); stated.

### What the round changes

All of this subsection is Claude's inference.

- The store supports making the run and gives it no method. The design below is this project's own.
- A high report count on outside code is the expected result, not a failure of the rules: the sources that state a
  position treat code written without the discipline as code to be rewritten.
- The run's most useful number is how often a named opt-out is needed, since the mechanisms that come nearest
  to marking a relaxation put it where a reader can see it: in the program text, in a setting, or in what the checker
  prints.
- Two entries treat the loop exit differently, so the rule that bans a loop `break` should say so in its documentation
  (section 4, row 5).

## Answer

Confirmed by Lars, 2026-11-28, one row at a time: "T36R1: OK", "T36R2: OK", "T36R3: OK", "T36R4: OK", "T36R5: OK".

### The code bases

- This workspace's tooling: the tracked TypeScript of `tools/`, `.claude/hooks/` and `.claude/mods/`.
- The `@nuenen/*` packages' own source, as it stands when the run is made.
- Two outside projects, each cloned by a committed script at a pinned commit into a git-ignored folder, with the
  commit hash verified, linted there and never committed; `.worktreeinclude` lists the folder: `eemeli/yaml` (ISC), a parser whose loops are the kind the control-flow rules report on, and
  `colinhacks/zod` (MIT), a typed library for the rules that read types. Both licences were read from GitHub's
  repository metadata on 2026-11-28; what their code contains is not yet measured.

### What is recorded

Per rule and code base: the number of reports, and reports per 1,000 lines. For a sample of up to 20 reports per rule
and code base, chosen by a fixed seed, a hand verdict from four classes, which are this project's own:

- a breach with a rewrite that reads as well or better;
- a breach whose rewrite reads worse, which is the case a named opt-out exists for;
- a false positive: the reported code keeps the property the rule's documentation says the rule protects;
- a defect of the rule: it throws, or reports the wrong position.

Then the run is repeated with each named opt-out switched on, and the reports each one removes are recorded. The
report publishes each sampled report with its verdict.

### Gate or result

A recorded result, written into the milestone's records, with one hard condition: no rule throws on any file. No
threshold on counts or on false positives. The run on the outside projects is repeated in CI as a report, not a gate.

### Adoption here

The workspace lints its tooling and its packages with `@nuenen/lint` from the milestone that builds it. Every report is
fixed or covered by a named opt-out in the workspace's config.

### The loop-exit rule

The ban on a loop `break` stays, and the rule's documentation page reports both Gries's and Morgan's treatment.
Whether to reopen it is ticket 41's question.
