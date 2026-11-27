# The plugin's shape

Type: grilling
Status: open
Blocked by: the packages of [the composition map](../../composition/map.md), designed, built and verified

## Moved from the composition map

This was ticket 26 of [the composition map](../../composition/map.md); every other ticket number in this file is a
ticket there. Its map is now [the Claude Code plugin map](../map.md). The plugin is where a model chooses the invariant and the variant, so it falls under Lars's deferral of
2026-11-22 on ticket 11, "Dijkstra and language models": "On second thought, we should probably defer the AI proposals
and focus on core Dijkstra APIs first, then discover and conside use cases like combining with AI later." Lars,
2026-11-23, when this ticket was put to him: "I thought we deferred that until npm packages had been designed, created,
and verified", then "Extract a second map for the Claude plugin". The brief and the body below are input, not
decisions; none of the six rows was answered. The brief was written early, so rewrite it with the `pre-grilling-brief`
skill before the grilling round.

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. Which derivation steps a tool can take and which need a person or a model: _A Discipline of Programming_ and _The
   Science of Programming_ split them the same way (per the oracle; the table in the body marks stated and inferred).
2. The record's layout: each step an expression, its relation and a hint naming the law, as _Predicate Calculus and
   Program Semantics_ Ch.4 lays out a calculational proof (per the oracle).
3. A refuted obligation enters lz-tdd at `lz-tdd:lz-red` as the failing test, and the derivation picks the change:
   ticket 14, "Derivation and test-driven development".
4. TLA+ export lives only in the plugin: ticket 13, "Simulation and TLA+". The statechart pairing waits for it.
5. The docs' readers include AI coding agents (Lars, 2026-11-23, ticket 25: "Documentation should target developer new
   to the domain and AI coding agents looking to use the package(s).").
6. A hook or a mod needs Lars's yes, whatever this ticket proposes (`AGENTS.md`, Lars's standing rule).
7. The store suffices: the EWD manuscripts agree with the two books on the split and the invariant heuristics, so no
   work is proposed for curation (body, "Does the store fall short?").

### What the decision turns on

| Loop step | The packages do                          | The model chooses                       | Plugin part             |
| --------- | ---------------------------------------- | --------------------------------------- | ----------------------- |
| Specify   | Lint the calls (`lint-calculus`)         | The specification                       | `specify`               |
| Derive    | List invariant candidates; derive guards | The invariant, the variant, the idea    | `derive`, the subagent  |
| Check     | Decide each obligation; name a failure   | Nothing                                 | `cli`, no plugin part   |
| Repair    | Turn a refuted obligation into a test    | The recalculation from that obligation  | `derive`, with `lz-red` |
| Explain   | Report "proved, of the lowered model"    | How to read the premises for the reader | `explain-a-result`      |

### What each source gives

| Source                                     | Position                                                                                                       | Gated |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ----- |
| _A Discipline of Programming_              | Once the invariant and the step are chosen, each guard is computed (Ch.8)                                      | Yes   |
| _The Science of Programming_               | Given specification, invariant and variant, the rest could in principle be generated (Ch.22)                   | Yes   |
| _Predicate Calculus and Program Semantics_ | The calculational layout the derivation record follows (Ch.4)                                                  | Yes   |
| EWD413, EWD418, EWD472, EWD473             | An alternative construct is near routine; a loop needs an invented invariant and variant; no rule for a record | Yes   |
| Tickets 13, 14 and 25                      | TLA+ export in the plugin; lz-tdd at the failing test; agents as readers                                       | No    |

### What only Lars can decide

1. **The skills** `specify`, `derive` and `explain-a-result`. Recommendation: yes. They are public names an agent
   types; the alternative is one `derive` skill holding all three, which loads the whole loop for a one-line question.
2. **One derivation subagent with no oracle access**, working from the packages' docs. Recommendation: yes; only this
   repository's development reads the store.
3. **No hooks, mods or workflow scripts in the first plugin.** Recommendation: yes. A `PostToolUse` check that runs
   `verifiable` on an edited file is a later, priced proposal.
4. **A derivation record committed beside each verified file**, in the Ch.4 layout, listing rejected invariant
   candidates; a teaching tool on top of it later. Recommendation: yes. The other option, a record printed on request
   and never committed, saves files but leaves a reviewer no trail of why the invariant was chosen.
5. **Release**: the plugin joins the fixed release group, installs from a marketplace file in this repository, and
   publishes on Lars's word. Recommendation: yes.
6. **Agents outside Claude Code** read the packages' docs; the plugin's skills point at them and do not restate the
   calculus. Recommendation: yes.

Round table: all six rows are independent; round 1 takes them together.

### What belongs to other tickets

- [Ticket 27, "The package family's name and mark"](../../composition/issues/27-the-package-familys-name-and-mark.md):
  the plugin's name.
- `pstack:architect`: the skills' text, the subagent's brief and the record's file format.

## Errata

- _A Discipline of Programming_ Ch.8 (brief, sources table; body, after the split table): "guards follow from the
  goal with little invention" widened one example's remark to the chapter; now scoped, and guards are computed once
  the invariant and the step are chosen. Commit: "docs(tracker): brief ticket 26".
- _The Science of Programming_ Ch.22 (brief, sources table; body): the "in principle" hedge restored; the guard row
  now says the method is stated and a tool's reach is inferred. Commit: "docs(tracker): brief ticket 26".
- EWD manuscripts (brief, sources table): "the rest is routine" widened the near-routine alternative construct to
  loops; dropped. Body: the guard bullet gains the variant's part, EWD413's "options, not a procedure" is marked as the
  oracle's reading, and EWD340's hedge is restored. Commit: "docs(tracker): brief ticket 26".

## Input of 2026-11-28: who reads the proof

Input, not a decision. It came out of ticket 33, "The LemmaScript exporter and a second prover", on the composition
map, whose second oracle round is the source of the claims about Pollack, De Millo, Lipton and Perlis and the EWD
manuscripts cited here.

Lars, 2026-11-28, on the oracle's report that Dijkstra places trust in a proof a person has read and understood: "How
does this translate to modern programming and the Age of AI option of our Nuenen packages + a Claude plugin where the
LLM represents _a person reading and understanding_?" and "Should we curate more EWD manuscripts to the oracle store?"
Then: "Did Dijkstra reflect on a future with AI as mature as today? How about different packagess, subagent types
and/or skills for writing the proof and reading/understanding/verifying/reviewing/auditing the result?" and the same
two questions about Pollack's report.

Lars, 2026-11-28, on Claude's recommendation to brief the curator by topic for more EWD manuscripts (natural-language
programming and anthropomorphic talk about machines, artificial intelligence, mechanical theorem proving after 1980,
teaching and communicating proofs): "Run that curator round now, in parallel with the remaining tickets, and record
its findings on claude-plugin ticket 0: OK". This retires the brief's settled item 7 ("The store suffices") for the
question of who reads the proof; it stands for the tool and person split.

A candidate role split, Claude's inference, not yet put to the oracle as a whole and not decided:

- The model proposes: the invariant, the variant, proof hints. A wrong proposal costs nothing, because the checker
  rejects it.
- The checker proves: `check`, and Dafny or Lean through the exporter.
- A person reads what Pollack leaves to people (ticket 33, second round, §1.1 and §3.3): whether the derived formula,
  the assumptions it leaves open and the definitions it depends on carry their intended meaning. For this project
  that is the specification and its definitions, which is Claude's mapping. The invariants are handed over with the code, as EWD574 asks.
- Whether a second model, in a separate subagent type or skill that never sees the first one's reasoning, can take
  part of the reading (restating a specification in plain words, flagging a specification that says nothing,
  reviewing a derivation record) is open. Two questions go to the oracle first: whether any manuscript in the store
  considers a machine in the reader's place, and whether Pollack's report does.

### The curator round and the two consults (2026-11-28)

The curator stored thirteen more manuscripts in the EWD collection, which now holds 43 (`references/oracle-store.md`,
the record of 2026-11-28). Two oracle calls followed, condensed here in Claude's words; "stated" and "the oracle's
inference" are the oracle's marks. `oracle-reviewer` gated this section on 2026-11-28 against both entries: each passed in round 2.

**Pollack, _How to Believe a Machine-Checked Proof_ (1997)** (confidence 92; whole report read).

- A machine in the reader's place: not in the report, and artificial intelligence is absent as a word and as an idea.
  Stated: a machine confirms each step against the rules (§1.1, §3.2), search and decision procedures help build
  proofs, and the trusted checker prints the parts a person must read (§1.1). By §1.1 the match between a formula and
  the claim it stands for is not a machine's to decide, since the claim is not a formal object. A footnote there
  imagines, with a question mark, a far future in which all proofs are formal and that gap is closed in the
  foundations; it describes no machine reader. §1.2 looks ahead only to better proof search.
- Why a person, stated: the claim is not a formal object (§1.1), and to believe something a person has to have
  understood it for themselves (§1, §2). The report gives no further argument.
- Aids to the person's reading that the report names, stated: read only the open assumptions, the theorem and the
  definitions it depends on (§1.1); let the trusted checker print them, with pretty-printing itself a point of trust
  (§3.1); several readers who discuss their views (§1.1, §3.4); shared, independently checked libraries (§3.3); the
  author's explanation, which plays no part in correctness (§2.3); a logic with few rules (§4.1).
- Separate roles, stated: proofs are built with tools that use tactics and search, and checked by a separate simple
  checker that needs no knowledge of the builder's tactics (§1.1, §3.2). The reason given is that such a checker is
  shorter and clearer than a serious proof, so trust moves to something a person can read (§1.1, §3.2.1).

**Dijkstra's EWD manuscripts** (confidence 88; fourteen read in full: the thirteen new ones and EWD667).

- Machines that think or program, stated. EWD936 (1985) dismisses the question of thinking machines without hedging,
  and warns that human terms for machines invite mechanical terms for people. EWD1036 (c. 1988) holds automatic
  programming to be a contradiction, since programming is by definition a person's manipulation of symbols; it
  expects that, in the long run, calculating with formulas will serve as an alternative to a significant part of
  human reasoning. EWD1051 (c. 1989) is the most hedged: the author says he has no first-hand experience of
  automatic theorem proving, gives an impression from a distance, and expects the efforts of his day to be judged
  premature. Its span of four decades or more belongs to the wider task of making the manipulation of formulas an
  alternative to reasoning, not to theorem proving. EWD562 (c. 1976) finds a machine that guesses assertions close
  to nonsense. EWD667 (c. 1978) argues, from the cost of interfaces and from the history of mathematics, that
  instructing machines in natural language would not make life easier; its gut feeling, so labelled by the author,
  is the separate remark that such machines would be as hard to build as to use.
- Human terms and natural language, stated: describing a program in human terms pushes the reader into reasoning
  about executions (EWD936, EWD1036); correctness relates a program to its specification, and proving that
  relation is the programmer's task (EWD1036); natural language is unfit for precise reasoning (EWD1239, c. 1996).
- What makes a proof effective for its reader, stated: less reasoning, and a lemma relied on by its statement alone
  (EWD562); calculational proofs in which each step carries a short justification and can be checked in the head
  (EWD1073, c. 1989); writing for a demanding reader who does not know the jargon, brief without omission (EWD1068,
  c. 1989); an argument a reader can verify one move at a time, each move being of a kind
  the reader already accepts, with few kinds in all (EWD1239).
- Producing and checking, stated. EWD1051, as the author's impression from a distance and partly from what
  users told him: the tools are better described as verifying proofs than as proving theorems, cost their users much
  manual work, are valued for rejecting incomplete proofs, and have poor notation.
  EWD562: intermediate assertions and the specifications of program parts express the designer's deliberate choice,
  and that responsibility cannot pass to a system that guesses; a guesser that sees one instance is very likely
  to be too specific. The oracle's inference: the choice of assertions stays with people, and machines may check.
- Bearing on a design where a program proposes, a checker confirms and a person reads: all the oracle's inference,
  since no manuscript discusses a machine proposing steps for a person to adopt. EWD562's objection applies to a
  component that proposes invariants: the person must own them, not merely receive them. The checker fits what
  EWD1051 grants such tools. Explaining a program by its execution or in human terms would clash with EWD936 and
  EWD1036. The objections date from 1976 to 1989, and the author's own hedging in EWD1051 carries over.

**What this changes in the candidate split** (Claude's inference; none of it decided).

- Neither Pollack's report nor any of the fourteen manuscripts read considers a machine as the reader; the
  collection's other 29 manuscripts were not asked this. For both authors, in what was read, the judgment of meaning is a person's: Pollack for the
  statement and its definitions, Dijkstra for the specification and the assertions.
- "The model proposes the invariant" is the part Dijkstra's manuscripts object to most directly. The split survives
  only in a form where the person adopts the invariant as their own choice: the plugin shows candidates with the
  reason for each, the person picks or writes one, and the derivation record names the person's choice. That is
  already the shape of the brief's row 4 (rejected candidates listed in the record).
- A separate writer and checker is Pollack's own design. A reader subagent that restates a specification or prints
  what must be read resembles two of his named aids (the author's explanation, printing the parts to read) and meets
  the conditions of neither: in the report the printing is done by the checker people already trust, and the
  explanation comes from whoever wrote the proof. Such a subagent could help the person; it is not the judge, and
  what it shows would need trust of its own.
- Plugin text should not describe a program's behaviour in human terms or explain a proof by an execution, and the
  derivation record's steps should each carry their justification, as the brief's Ch.4 layout already has it.
- The docs should say that Dijkstra rejected automatic programming and machines that guess assertions, and that this
  plugin is not his method; it is this project's use of his calculus.

## Question

Which skills, subagents, hooks, mods and workflow scripts make up the Claude Code plugin, and which loop do they run
(specify, derive, check, repair)? Do derivations become artifacts of their own, such as a derivation record or a
teaching tool? How does the plugin pair with lz-tdd and with pstack's statechart skill?

## Answer (proposed, 2026-11-23; Lars confirms)

Resolved through the oracle where it settles the question (Lars, 2026-11-23: "When grilling tickets can be resolved
via the oracle, do so"). The plugin is product direction, so the ticket stays proposed. It builds on ticket 16, "How far proof
reaches ordinary TypeScript" and ticket 20, "The shape of contract calls", both confirmed by Lars on 2026-11-23. The consults are condensed in
`.scratch/research/oracle-books-2026-11-23.md` (git-ignored).

**What the sources settle: which steps a tool can take, and which need a person.** Per the oracle, _A Discipline of
Programming_ and _The Science of Programming_ split a derivation the same way. "Stated" marks a row a book states, and
"inferred" marks one the oracle or Claude inferred. "Stated" covers the technique, not that a tool can carry it out:

| A tool can do it                                                                                                                                                                                                                      | A person or a model chooses (stated)                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Compute weakest preconditions and the assertions between statements (stated)                                                                                                                                                          | Which weakening of the goal becomes the invariant                                   |
| Discharge the five loop obligations (inferred)                                                                                                                                                                                        | The variant, starting from a plain description of what shrinks                      |
| Derive a guard as the part of a step's precondition that the invariant does not give (the method is stated; that a tool can always do it is inferred: in one worked example a person turned the leftover conjunct into a usable test) | An algorithmic idea, such as halving an interval or an easier subproblem            |
| List candidate invariants by dropping a conjunct or turning a constant into a ranged variable (inferred; the few candidates are stated)                                                                                               | Adding a disjunct (unguided), choosing a representation, adding redundant variables |
| Turn a decreasing tuple of bounded components into one integer variant (stated: a theorem gives the formula)                                                                                                                          |                                                                                     |

_The Science of Programming_ Ch.22 says, as an aside and only in principle, that the remaining assertions could be
generated once the specification, each loop's invariant and its variant are given. _A Discipline of Programming_ Ch.8
remarks that little was left to invention only of its opening example; in its later loop examples the author chooses
the invariant and the variant from experience, picks a step, and then computes each guard. Both, per the oracle and
the gates of 2026-11-23.

**The EWD manuscripts agree** (oracle, 2026-11-23, all 18 manuscripts read; confidence 85 on the split, 85 on the
heuristics, 40 on the record):

- EWD418: Guarded commands, non-determinacy and a calculus for the derivation of programs, 1973, and EWD472, its 1975
  journal version: one aim of the work was to find which parts of programming are routine and which need invention.
  An alternative construct is now fairly routine; a loop needs an invented invariant and variant. The calculus is a
  set of rules, not a program generator; a guard that keeps the invariant is derived by dropping conjuncts the invariant implies, and the variant's decrease
  can add to it. Stated.
- EWD413: The formal treatment of some small examples, c. 1974: probing what mechanical help could do was one of its
  aims; invariants come from experience, found by replacing a constant with a ranged variable (called a standard way)
  or by dropping a conjunct, each candidate then checked for easy initialisation and for giving the postcondition
  with the negated guard. Stated. That they are options to try, not a complete procedure, is the oracle's reading of the
  hedged framing.
- EWD340: The humble programmer, 1972: the author sees no mechanical way to enforce some rules, such as stating each
  loop's invariant, so they remain the programmer's discipline, for now and perhaps for good. EWD473: On the teaching of programming, i.e. on the teaching of
  thinking, 1975: formal reasoning, which needs mechanical aid in bulk, is set apart from the thinking that steers it.
  That the plugin's tool and model columns follow this line is the oracle's inference.
- The record: no manuscript prescribes keeping design choices or rejected alternatives. EWD473 criticises publishing
  results while hiding the thinking behind them, and EWD1300: The notational conventions I adopted, and why, 2000,
  asks for motivated steps with hints. Listing rejected candidates is this project's addition, in keeping with EWD473
  (oracle's reading).

**Does the store fall short?** No, for this ticket. The tool and person split and the invariant heuristics are now
stated by three entries (two books and the EWD manuscripts) at confidence 78 to 85; what stays inferred is whether a
tool can carry each step out, which only building `derive` settles. The record's rejected candidates rest on one
indirect manuscript, but that row is a product choice for Lars, not a claim about a source. No work is proposed for
curation (Claude's judgement, under Lars's rule of 2026-11-23).

**The loop.** Specify, derive, check, repair. The packages do each mechanical step, and the model chooses in each
"person" step:

1. Specify: write `requires` and `ensures` for the function.
2. Derive: the plugin lists candidate invariants from the goal. The model picks one and states a variant. `calculus`
   derives each step's guard.
3. Check: `check` decides the obligations and names any failure by its obligation.
4. Repair: a refuted obligation becomes a failing test (the lz-tdd red step). The fix is a recalculation from the
   failed obligation, not a patch to the code.

**Proposed parts:**

- Skills: `specify`, `derive` (the loop above), and `explain-a-result` (what "proved, of the lowered model" covers,
  and its premises).
- One subagent that runs a derivation in its own context and returns the program and its derivation record. No
  oracle access: it works from the packages' docs. Only the repository's development uses the store.
- Workflow scripts: none in the first plugin. A derivation is one agent's work.
- Exporters, later: the LemmaScript exporter for a second proof in Dafny or Lean, and the TLA+ exporter (Pairing,
  below). The spec lists both under the plugin.
- Hooks and mods: none proposed. Each would cover every tool call and needs Lars's yes. A candidate for later is a
  `PostToolUse` check that runs `verifiable` on an edited file holding contract calls.

**Derivations as artifacts.** Yes: a derivation record beside each verified file, next to its manifest. It follows
the calculational proof layout of _Predicate Calculus and Program Semantics_ Ch.4, per the oracle. Each step records
its expression, its relation (equivalence or one direction of implication) and a hint naming the law. The
record also lists which invariant candidates were rejected and why. A teaching tool built on the record is later, not
first.

**Pairing:**

- With lz-tdd: a refuted obligation enters the cycle at `lz-tdd:lz-red` as the failing test. The derivation, not
  `lz-tdd:lz-tpp`, picks the change. Ticket 14, "Derivation and test-driven development" decided the same.
- With pstack's statechart skill: through the TLA+ exporter, which is later. A program value with nondeterministic
  guards is exported as a TLA+ model, which the skill checks and draws. Nothing in the first plugin depends on it.

**Release** (added 2026-11-23, after ticket 25, "Publishing and documentation" left the plugin's release here):

- The plugin joins the packages' fixed Nx Release group, so its version always names the package versions it was
  written against. Its `engines` is `>=26.0.0`, as decided for the packages.
- It is installed from a marketplace file in this repository. Publishing it, like publishing a package, waits for
  Lars's word each time.
- Its name follows ticket 27, "The package family's name and mark".

**Agents outside Claude Code** (added 2026-11-23, after Lars named AI coding agents as readers of the docs in ticket
25): the method lives in the packages' docs, which every agent can read. The plugin's skills hold the loop and point at
those docs instead of restating the calculus, so the explanation has one home.
