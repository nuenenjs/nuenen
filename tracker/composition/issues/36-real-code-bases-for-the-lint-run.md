# Real code bases for the lint run

Type: grilling
Status: claimed
Blocked by:

## Decision brief

Written 2026-11-28 by Claude from this ticket's own body. It adds no finding and settles nothing that the body does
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

| Entry                                                | What it gives for this ticket                                                                                         | Gated |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----- |
| Dijkstra, _Notes on Structured Programming_ (1972)   | The restricted shape as the programmer's own discipline; no exit granted; nothing on existing code; stated            | No    |
| Dijkstra, EWD manuscripts (11 of 43 read)            | Rules a language can impose and rules left to discipline (EWD340); work within a manageable class of programs; stated | No    |
| Dijkstra, _A Discipline of Programming_ (1976)       | A language in which the breaches cannot be written; checks made trivial by a strict discipline; stated                | No    |
| Dijkstra and Scholten (1990)                         | A repetition ends only when no guard holds; a restriction can move complication into the program text; stated         | No    |
| Gries, _The Science of Programming_ (1981)           | The case for loop exits rebutted; a fixed, commented scheme for emulating a loop with jumps; stated                   | No    |
| Morgan, _Programming from Specifications_ (1994)     | A loop with an exit statement, reached through tail recursion with a variant; stated                                  | No    |
| Hoare, _Notes on Data Structuring_ (1972)            | Three ways to prevent an error, the language and the compiler first; one exception granted without grounds; stated    | No    |
| Dahl and Hoare (1972)                                | Its own programs use a jump, endless loops and shared variables without comment; guarantees with a stated scope       | No    |
| Hoare, _Hints on Programming Language Design_ (1973) | Enforcement by language and compiler; a rule left to programmers that few know; stated                                | No    |
| Hoare, _The Emperor's Old Clothes_ (1981)            | Customers kept run-time checks on; the compiler's design written in its own language; stated                          | No    |
| Meyer (1992)                                         | A change to a contract shown by the syntax; monitoring levels per class; experience without counts; stated            | No    |
| Rosenblum (1995)                                     | A recorded result on a real system, no bar; a level written on each assertion; the tool used on itself; stated        | No    |
| De Millo, Lipton and Perlis (1979)                   | A verifier would keep rejecting real programs; trust grows from use and scrutiny; stated                              | No    |
| Pollack (1997)                                       | What a check leaves open is printed for the reader; trust from a small checker and a second check; stated             | No    |

### 4. What only Lars can decide

1. **The code bases.** (a) Four: this workspace's tooling, the `@nuenen/*` packages' own source as it stands when the
   run is made, and two outside projects measured only, `eemeli/yaml` and `colinhacks/zod`, each at a pinned commit in
   a clone outside the repository; (b) this project's own code only; (c) a different outside pair. Recommendation:
   (a). Own code alone cannot show report rates on code written without the rules (section 2). No outside code enters
   the repository: the report names files, lines and counts.
2. **What is recorded.** (a) Per rule and code base: the number of reports and reports per 1,000 lines; for a sample
   of up to 20 reports per rule and code base, a hand verdict from four classes (Answer, What is recorded); and for
   each named opt-out, the reports it removes; (b) counts only. Recommendation: (a). Counts alone cannot tell a rule
   that finds real breaches from one that misfires.
3. **Gate or recorded result.** (a) A recorded result with one hard condition, that no rule throws on any file; (b) a
   gate with a threshold on false positives. Recommendation: (a). The store gives no threshold and its one measured
   study sets none (section 1, item 3); a rule that throws is a defect whatever the counts say.
4. **Does this workspace adopt `@nuenen/lint`?** (a) Yes, in the milestone that builds it: the tooling and every
   package are linted with the package's config, each report fixed or covered by a named opt-out in the config; (b)
   measure only; (c) adopt later. Recommendation: (a). Three entries report authors under their own tool or language
   (Hoare's compiler design, Rosenblum's tool, Dijkstra holding himself to the stricter form of his own rule in _A
   Discipline of Programming_ Ch.10); that this argues for adoption here is Claude's inference. Cost [inferred]: the
   lint package lints its own source, so the workspace's `lint` target depends on that package's source being
   loadable, and the two `continue` statements in `tools/source-overlap.ts` are rewritten or opted out.
5. **The loop-exit rule's documentation.** The round found two entries that disagree on a loop exit: Gries rebuts the
   case for it (§15.2) and Morgan admits a loop with an exit statement, reached only through a tail-recursive block
   with a declared variant (Ch.13 §13.4). The lint spec bans a loop `break` (ticket 12, "The structured-programming
   lint subset", resolved). (a) Keep the ban and have the rule's doc page state both positions; (b) reopen the rule.
   Recommendation: (a). The run's count of loop exits in outside code is the evidence a later reopening would need.

Round 1: rows 1, 3 and 4 (no prerequisite). Row 2 depends on row 1 only for the size of the sample. Row 5 stands
alone.

### 5. What belongs to other tickets

- Ticket 35, [Real-world programs for the verifier](35-real-world-programs-for-the-verifier.md): the verifier's run
  over real functions; a different tool and a different measure.
- Ticket 37, [Useful beyond integer algorithms](37-useful-beyond-integer-algorithms.md): the written verdict that both
  runs feed.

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
Programming_; five chapters of Dijkstra and Scholten; eleven chapters of Gries; twelve parts of Morgan.

### Rules meeting existing code

- No entry reports running such rules over a body of existing programs, or how often existing programs break them
  (stated as not covered by all 14 consults, each for the parts it read).
- The manuscripts turn away from existing programs. EWD303 (c. 1971) and EWD340 (1972) move from proving arbitrary
  existing programs to working within a class of programs that can be managed intellectually, and EWD340 expects
  opposition from users attached to their old programs. EWD361 (1973) reports that early proofs of existing programs
  came out long and clumsy. EWD524 (1975) says a program that cannot be verified because of how it was written could
  be excluded from certification. All stated. That existing code is to be rewritten and not retrofitted is the
  oracle's inference.
- Gries holds that certifying finished code after the fact is too hard (Ch.13, Ch.23) and reports that an axiomatic
  treatment of most of Pascal met obstacles in the language (Ch.23); stated. The rule there meets an existing
  language, never a body of programs.
- Two frequency remarks exist, neither a count. Hoare says programmers of the day often leave the tag out of a union
  (_Notes on Data Structuring_ §5.2), and Dijkstra says forgetting to initialize a local variable before a loop proved
  very common (_A Discipline of Programming_ Ch.10); stated.
- Dahl and Hoare's own example programs end a simulation with a jump to a label outside the class body (§7.2), run
  endless loops that a coroutine leaves from inside (§4.1), share variables between coroutines (§4) and report through
  one global flag (§5.2), none of it marked as a deviation; stated. That these programs break several of the lint
  rules is the oracle's inference.
- De Millo, Lipton and Perlis write about verification, not structural rules. They hold that a verifier would in
  practice keep rejecting real programs, since every large artifact has flaws (p.277); stated.
- Dijkstra and Scholten argue against one proposed language restriction, on assignments, because programmers would
  write around it and the complication would move into the program text (Ch.12); stated. It concerns a proposed
  restriction on a language, not existing code.

### Exceptions and how they are marked

- No exit from the middle of a loop, early return or jump for an error is granted in _Notes on Structured Programming_
  (whole text), the 11 manuscripts read, _A Discipline of Programming_ (parts read), Dijkstra and Scholten (chapters
  read), or the two Hoare lectures; stated. In the guarded-command language a repetition ends only when no guard
  holds, and an alternative construct with no true guard aborts (EWD418, 1973; _A Discipline of Programming_ Ch.4;
  Dijkstra and Scholten Ch.7, Ch.9); stated.
- Gries takes up the case usually made for a loop exit and rebuts it (§15.2). Where a target language lacks the
  multi-guard loop, he emulates it with jumps under one fixed scheme that a comment announces (§22.3); stated.
- Morgan adds a loop whose body repeats until an exit statement is reached. Its meaning is given through a recursion
  block, it is reached only by deriving a tail-recursive block, and that derivation needs a declared variant (Ch.13
  §13.2, §13.4). The exit carries no special mark; stated. Early return, exceptions and jumps are not covered in the
  parts read.
- _Notes on Data Structuring_ grants one exception, to tags on unions, for exceptional circumstances, without grounds
  and without a way to mark it (§5.2); stated.
- Marking, where it exists, is done by the notation. Meyer's redeclaration of a contract is visible because only the
  extending forms of the clauses are allowed; Rosenblum writes a severity level on each assertion and a run-time
  setting picks the level checked (§II); Gries's emulated loop is announced by a comment (§22.3); Pollack has the
  checker print the assumptions a proof leaves open, for the reader to judge (§1.1); stated. No entry gives a general
  way to mark a deliberate breach of a structural rule (not covered, in the parts read).

### Enforcement and trust

- EWD340 separates rules that a choice of language can impose mechanically, with leaving out the jump as an example,
  from rules its author sees no mechanical way to impose, which stay the programmer's discipline; stated. _Notes on
  Structured Programming_ presents the restricted shape as a discipline the programmer takes on (§7) and does not say
  that a language or compiler should forbid jumps; stated.
- Hoare prefers enforcement by the language and the compiler in all three of his entries: errors made impossible to
  write, or caught at compile time, before any check at run time (_Notes on Data Structuring_ §1.3); a language that
  helps to police conventions, and a rule left to programmers that few of them know (_Hints_ §2, §10); invalid
  programs turned away (_The Emperor's Old Clothes_, p.2 of the store's copy); stated.
- _A Discipline of Programming_ picks a discipline strict enough that an automatic check becomes trivial, and calls a
  silent default that hides a frequent mistake a patch (Ch.10); stated. That the book leans toward building the
  discipline into the language is the oracle's inference.
- Authors under their own tool: the design of Hoare's compiler was written in the language it compiled (_The
  Emperor's Old Clothes_, p.2 of the store's copy); Rosenblum used his tool in building the tool itself (§III);
  Dijkstra expects to be the only programmer writing in his language and holds himself to the stricter rule (_A
  Discipline of Programming_ Ch.10); stated.
- Keeping checks on: Hoare's customers, asked years later, were against an option to switch subscript checks off in
  production (_The Emperor's Old Clothes_, p.2 of the store's copy); Gries tells of programmers who keep assertion
  checks on in production (front matter); stated.
- Rosenblum's study is the one measured account: one system of about 12,000 lines, 19 faults after internal release,
  8 of them caught by an assertion, each fault classified, no pass or fail bar, and a call for controlled studies with
  more developers and larger systems (§IV, §V). He did not run the tool on programs that existed before it; stated.
- Trust in a checker: De Millo, Lipton and Perlis ground belief in use and in scrutiny by a community (pp.273-275);
  Pollack grounds it in a small checker that a reader can understand and in a second, independent check, and names a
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
- The run's most useful number is how often a named opt-out is needed, since the sources that mark a relaxation do it
  in the program text or the configuration, where a reader can see it.
- Two entries disagree on the loop exit, so the rule that bans a loop `break` should say so in its documentation
  (section 4, row 5).

## Answer (proposed)

Proposed by Claude on 2026-11-28; a proposal until Lars confirms it.

### The code bases

- This workspace's tooling: the tracked TypeScript of `tools/`, `.claude/hooks/` and `.claude/mods/`.
- The `@nuenen/*` packages' own source, as it stands when the run is made.
- Two outside projects, each cloned at a pinned commit into a folder outside the repository, linted there and never
  copied: `eemeli/yaml` (ISC), a parser whose loops are the kind the control-flow rules report on, and
  `colinhacks/zod` (MIT), a typed library for the rules that read types. Both licences were read from GitHub's
  repository metadata on 2026-11-28; what their code contains is not yet measured.

### What is recorded

Per rule and code base: the number of reports, and reports per 1,000 lines. For a sample of up to 20 reports per rule
and code base, chosen by a fixed seed, a hand verdict from four classes, which are this project's own:

- a breach with a rewrite that reads as well or better;
- a breach whose rewrite reads worse, which is the case a named opt-out exists for;
- a false positive: the reported code keeps the property the rule's documentation says the rule protects;
- a defect of the rule: it throws, or reports the wrong position.

Then the run is repeated with each named opt-out switched on, and the reports each one removes are recorded.

### Gate or result

A recorded result, written into the milestone's records, with one hard condition: no rule throws on any file. No
threshold on counts or on false positives.

### Adoption here

The workspace lints its tooling and its packages with `@nuenen/lint` from the milestone that builds it. Every report is
fixed or covered by a named opt-out in the workspace's config.
