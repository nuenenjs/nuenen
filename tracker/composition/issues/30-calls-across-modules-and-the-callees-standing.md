# Calls across modules and the callee's standing

Type: grilling
Status: resolved
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23, after the gates and the prior art. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. A caller is proved against the callee's contract alone, and the callee's own proof is a separate obligation. The
   call rule takes the callee's proved contract as a premise (_The Science of Programming_ Ch.12, stated). A client
   relies only on the supplier's contract, and a broken postcondition is the supplier's defect (Meyer pp.44, 46, 48,
   stated). So the callee's proof does not have to come first: the caller's obligations are the same either way, and
   only the premise beneath them changes (Claude's inference from both).
2. The contract a caller sees is extracted from the callee's own source, not written a second time (Meyer p.46,
   stated, of Eiffel's interface view; _The Science of Programming_ Ch.22 makes the heading and specification the
   caller's view). Reading it from the callee's file follows from that (Claude's inference).
3. A postcondition may name value parameters, with the arguments substituted, when the body never assigns them and
   writing back the other parameters leaves the value arguments unchanged (_The Science of Programming_ Ch.12,
   stated). Ticket 20, "The shape of contract calls" already forbids assigning a parameter, and a call in the subset
   writes back only a fresh result name, so both conditions hold there (Claude's inference).
4. The book restricts what the body and the specification may name (_The Science of Programming_ Ch.12, stated); a
   precondition the caller cannot see or establish would break Meyer's No Hidden Clauses rule (the oracle's
   inference). This project's rule, that a callee's contract names only its parameters and its result, is its own
   narrower adaptation: the book also allows extra names for initial or final values.
5. A call that forms a cycle across modules is recursion, which stays at step 6 (ticket 34, "The recursion rule's
   unsourced half").

### What the decision turns on

In the parts the consults read, none of the four entries says what a caller's proof is worth while the callee's proof is open. The question is how a
proved caller reports a callee in each standing:

| Callee                                        | Caller's obligations | Premise 7 lists the callee as  | Caller verified |
| --------------------------------------------- | -------------------- | ------------------------------ | --------------- |
| Verified, manifest fresh                      | proved as usual      | verified                       | yes             |
| In the subset, an obligation not proved       | proved as usual      | not verified: its results      | no              |
| Outside the subset, contract readable         | proved as usual      | not verified: checked only     | no              |
| No manifest, or a stale one                   | proved as usual      | not verified: no current proof | no              |
| No contract, or a contract outside the subset | the call is refused  | -                              | no              |

### What each source gives

| Source                                                                             | Position                                                                                                                                                                 | Gated |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| _The Science of Programming_ Ch.12, Ch.22                                          | Call rule against the callee's proved specification; the heading and specification are the caller's view                                                                 | Pass  |
| Meyer, _Applying "Design by Contract"_                                             | Client relies on the contract only; blame by clause; interface view extracted from source; per-class checking                                                            | Pass  |
| Dahl and Hoare, _Hierarchical Program Structures_                                  | Layers built on a lower level's stated invariants; no rule on a lower level that is unproved                                                                             | Pass  |
| Rosenblum, _A Practical Approach to Programming With Assertions_                   | Checks live in the callee's compiled code; run-time checking as the practical route until proof scales                                                                   | Pass  |
| Dijkstra, _Notes on Structured Programming_ §6, §9, §12 to §14                     | Upper level argued from the manual below only; complete but conditional; per-level list of what it rests on                                                              | Pass  |
| Hoare, _Hints on Programming Language Design_ §3.3, §10                            | Strict compile-time checks of calls across separately compiled parts                                                                                                     | Pass  |
| Dijkstra, EWD372, EWD550                                                           | Callers designed against callees' proposed postconditions (EWD550); a part replaced by one at least as capable (EWD372)                                                  | Pass  |
| Prior art: Dafny, SPARK, Frama-C, Verus, Prusti, TypeScript (body, `## Prior art`) | Contract read from source inside a program; Frama-C's `valid_under_hyp` versus `surely_valid`; TypeScript re-checks dependents only when a declaration signature changes | No    |

Each store row of the first round passed an `oracle-reviewer` gate on 2026-11-23, each after one round of revisions;
the second round's rows show their own gate. The prior-art row
comes from each project's own docs or source at a named commit (body, `## Prior art`); it is not a store entry, so no
gate applies. Lars, 2026-11-23: "Generally, oracle takes priority over aligning with prior art, especially where they
conflict. When the oracle doesn't hold an opinion, consider prior art as inspiration." Prior art supports rows 1, 2, 3
and 5, adds an option to row 4, and conflicts with no source position. A second round (body, Second round) asked
_Notes on Structured Programming_, _Hints on Programming Language Design_ and thirteen EWD manuscripts each row's
question. _Notes_ §12 and §14 argue an upper level before the level below exists, and EWD550 designs each caller
against a postcondition proposed for its callee; that this makes a caller's proof complete but conditional is the
oracles' inference. EWD372 shows that replacing a part by one at least as capable keeps the whole at least as capable;
carrying that to a callee changed within its specification is the oracle's inference. _Notes_ §9 lists per level what
it rests on. No entry read names a standing for a caller while a callee is unproved, so the rows' labels ("verified",
premise 7, "not verified: no current proof") are this project's own, declared as such.

### What only Lars can decide

1. **How `nuenen check` finds the callee's contract.** (a) Resolve the import and read the contract from the callee's
   source (recommended; one truth, as settled item 2). (b) Read it from the callee's manifest, which then becomes an
   interface file. (c) Declare it at the import site. Recommendation: (a) for relative and tsconfig-path imports of
   `.ts` files; a bare package import, or one that resolves to a `.d.ts`, is refused with the reason "no contract in
   view" until a later ticket takes up (c) for third-party code.
2. **What a caller's result says about an unverified callee.** (a) A new premise 7, "each callee meets its contract",
   naming each callee and its standing (recommended; closest to Ch.12, which takes the callee's proof as a premise).
   (b) Refuse the call until the callee is verified. (c) Report the caller's call obligations as `unknown`.
   Recommendation: (a), with the refusals in the table above. Prior art supports it: Frama-C's `valid_under_hyp`.
3. **The word "verified".** Recommendation: a function is verified only when every obligation is proved and every
   callee is verified in a fresh manifest, so the word holds transitively. A function whose obligations are all proved
   but which rests on an unverified callee reads "proved, of the lowered model" with premise 7 and is not verified.
   Prior art supports it: Frama-C's `surely_valid` and Dafny's definition of verified are transitive. Frama-C alone
   lets a dependency nothing can prove count as `considered_valid`; row 3 does not.
4. **A stale or missing callee manifest.** (a) Standing "not verified: no current proof", no failure (recommended).
   (b) Fail the command, as for a stale manifest of a file in its input. (c) Re-check the callee in the same run when
   its file is in the workspace, as `cargo verus verify` and `tsc -b` do (added from prior art). Recommendation: (a),
   because the command checks only what its input names; (c) can come later as an opt-in. The existing rule that a
   stale manifest of an input file fails the command stays.
5. **What the manifest records for each callee.** Recommendation: once per callee of each function, however many
   calls it makes, the callee's module path relative to the caller, its exported name, a digest of its contract, and
   its standing at check time; _Notes on Structured Programming_ §9 lists, per level, what it is expressed in terms of,
   not each use. The caller's manifest goes stale when its own digest or a callee's contract digest changes, not when
   only the callee's body changes (settled item 1). That rule is this project's design. It rests on an inference
   from EWD372's monotonicity theorem (a part replaced by one at least as capable) and an analogy to §14 of the same
   notes, where levels above a compatible replacement survive. Prior art supports it: TypeScript re-checks dependents only when a file's declaration signature changes.

Round table: rows 1 and 2 have no prerequisite (round 1). Rows 3 to 5 refine row 2's option (a) and take round 2;
under (b) or (c) rows 3 and 4 dissolve.

### What belongs to other tickets

- [Ticket 34, "The recursion rule's unsourced half"](34-the-recursion-rules-unsourced-half.md): calls that form a
  cycle.
- A later ticket, not yet opened: contracts for third-party code, either declared at the import site (row 1, option
  (c)) or shipped as a generated, verified artifact, as Dafny's `.doo`, Verus's exported file and TypeScript's `.d.ts`
  do.

## Errata

- Ch.12's value-parameter form (brief item 3; body, the consult and the call rule): it has two conditions, not one,
  and both hold in the subset. Commit: the gate round of ticket 30.
- The contract names only parameters and result (brief item 4; body, the callee's contract): this project's narrower
  adaptation, not the book's rule. Commit: the gate round of ticket 30.
- No entry treats an unproved callee (brief, "What the decision turns on" and the sources table): scoped to the parts
  the consults read. Commit: the gate round of ticket 30.
- Dahl and Hoare's row (brief, sources table; body, the consult): the assumed-effect reasoning belongs to recursive
  procedures, not to layers. Commit: the gate round of ticket 30.
- Rosenblum's row (brief, sources table): the paper does not decline static reasoning; it offers run-time checking as
  the practical route until proof scales. Commit: the gate round of ticket 30.
- The prior-art row and paragraph (brief, sources table; body, `## Prior art`): now from each project's own docs or
  source at a named commit, not from Claude's memory; it supports rows 1, 2, 3 and 5. Commit: the prior-art round of
  ticket 30.
- Row 4 (brief and body): gains option (c), re-check a stale callee in the same run; the recommendation stays (a).
  Commit: the prior-art round of ticket 30.
- Row 5 (brief and body, the manifest): the callees are recorded once per function, not once per call site, after
  _Notes on Structured Programming_ §9. Commit: the second consult round of ticket 30.
- "The store falls short" (brief): now scoped after the second round, which consulted three more entries. Commit: the
  second consult round of ticket 30.

## Question

Step 4 of [the spec](../spec.md) proves calls to contracted functions in the same module: the caller proves the
callee's precondition with the arguments substituted and assumes its postcondition. `lower` takes one module tree, so a
call to a function in another file has no contract in view. How does `nuenen check` reach a callee's contract in
another module? Must that callee be proved in its own proof manifest first, and what premise does a call to an
unverified callee, or one outside the subset, add to the caller's results? What does the command report when the
callee's manifest is stale or missing?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (item 4g), after Lars's ruling "Opening the wayfinder
tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- `lower` works over one module tree and one function node (spec, `lang-typescript`).
- The proof manifest records digest, obligations, results, premises and package versions, and a stale digest fails the
  command (spec, `cli`).
- Ticket 19, "Recursion and unbounded choice": _The Science of Programming_ Ch.12 gives the call rule used for calls in
  one module (precondition proved with arguments substituted, postcondition assumed).
- Every result carries premises (spec, `check`), so "rests on an unproved callee" would be a premise.
- This sets a contract and public vocabulary, so it stays a proposal until Lars confirms it.

## Consults (2026-11-23)

One consult per entry, each asking how the work treats a call to a separately specified procedure or module, what the
caller may assume, and the standing of a callee whose own proof is absent. Each oracle reported its confidence at 85
of 100.

**_The Science of Programming_** (read: Ch.12, 13, 18, 22, 23; not read: Ch.1 to 11, 14 to 17, 19 to 21, the
appendices).

- Ch.12 (procedure calls), stated: a call means assigning the arguments to the parameters, running the body, and
  copying the results back. The caller must establish the callee's precondition with the arguments substituted. Then,
  for every pair of returned values that satisfies the postcondition, the caller's goal must follow once those values
  are assigned to the result arguments; the quantifier over returned values cannot be dropped. A simpler form carries
  any fact that does not mention the result arguments across the call unchanged.
- Ch.12, stated: the body may use only its parameters and locals, no globals; the precondition may mention only the
  parameters that bring values in, the postcondition only those that carry values out, plus names that stand for
  initial or final values. Reference parameters need the arguments to be disjoint. A variant lets the postcondition
  name value parameters when the body never assigns them and writing back the other parameters leaves the value
  arguments unchanged. Procedures are assumed not recursive.
- Ch.12, stated: a procedure is an abstraction the caller uses for what it does, likened to a lemma in a larger
  proof. The body's specification is assumed already proved, and that fact is what reasoning about a call uses. The
  worked examples leave the body out as unneeded. Ch.22 makes the heading, parameter types and specification the
  caller's view.
- Not addressed in the chapters read: a caller's standing while the callee's body is unwritten or unproved, separate
  compilation, libraries. Calling such a caller's proof conditional is the oracle's word, not the book's.

**Meyer, _Applying "Design by Contract"_** (read in full; cited by page).

- pp.41-42, stated: a call is a contract between client and supplier; each side's duty is usually, not always, the other's benefit. The No
  Hidden Clauses rule: a client that meets the listed precondition is owed the listed result and nothing more can be
  asked of it.
- p.44, stated: a precondition broken at run time is the caller's defect, a broken postcondition the routine's. The
  client may meet the precondition by reasoning, for example from an earlier call's postcondition, with no test.
- pp.46, 48, stated: assertions state what a routine is for, apart from its implementation; a client works out what a
  call does from the declared contract only. A redefinition may only weaken the precondition or strengthen the
  postcondition, so reasoning against the declared contract stays valid.
- p.46, stated: the interface view is extracted from the class's source by a tool, keeps preconditions and
  postconditions, and drops bodies. Checking is set per class; a released library may drop its postcondition checks
  but keep its preconditions.
- Inference by the oracle: a client that meets the precondition and uses only the postcondition is correct relative to
  the supplier's contract; a supplier only monitored at run time has the same standing to a client as any other. The
  article has no category for an unproved callee and discusses no proof obligations.

**Dahl and Hoare, _Hierarchical Program Structures_** (read in full, figures not opened).

- §6.2, stated: the invariants of the two-way list class are argued once, from the initial state and each operation;
  a user that keeps the stated rule then reasons about lists abstractly, ignoring the pointers.
- §4.2 and §5.2, stated: a recursive call to the procedure being written is reasoned about from an assumed effect,
  not its body, and the assumption is then justified inductively. Neither section discusses calls to a separately
  written unit.
- §7, stated: each level is understood through the level below; top-down construction writes upper levels in concepts
  not yet implemented, through features the work does not cover.
- Inference by the oracle: this is conditional correctness. The work has no rule for an upper level's standing while
  a lower level is unverified or not yet written, and nothing on separate compilation.

**Rosenblum, _A Practical Approach to Programming With Assertions_** (read in full).

- §2.A and §2.C, stated: interface assertions sit on the function's own definition, and the tool turns them into
  checks inside the callee's compiled body. §3.A: interface assertions describe the function as its callers see it,
  apart from any implementation.
- §2.B and §2.C, stated: one checking level for the whole run, chosen without recompiling.
- §4, stated: half of the studied system had no assertions; checks in one part still exposed faults elsewhere.
- Not covered: callers reading a callee's assertions, blame, a rule for mixing checked and unchecked units, stale interface
  declarations. Inference by the oracle: a passed run-time check proves nothing for a caller, and a callee built
  without checks gives the caller no evidence.

### Second round, per question (2026-11-23)

After Lars's instruction of 2026-11-23, "Release all tickets, the re-claim them one-by-one. For each question, ensure
that the oracle and optionally prior art has been consulted before asking me.", three entries not asked in the first
round were each asked the five questions of the brief's rows. Condensed in Claude's words.

**Dijkstra, _Notes on Structured Programming_** (read in full; confidence 85).

- Row 1, stated (§12 to §14): an upper level is written for a machine and argued from that machine's specification
  only, the parts this program uses, never from how the machine works. Each level's operations have a "manual" in
  prose, and the boundary between two levels is a manual for everything below, used by everything above. §6: the user
  of a tool states the properties its proof relies on. §4.3: a named operation is used like a theorem without its
  proof. Inference by the oracle: the specification is a statement separate from the callee's body.
- Row 2, stated (§9, §12 to §14): an upper level can be argued correct before the lower machine exists, and stays
  valid whichever lower implementation is chosen; the designer stays responsible for supplying the primitives later.
  Inference by the oracle: the upper proof is complete but conditional on the lower levels meeting their manual, and
  nothing grades it by whether the callee is proved.
- Row 3, stated (§3, §6, §12, §14): a level's correctness is relative to the manual below it; a program of N parts each
  correct with chance p is correct with chance about p to the power N. Inference by the oracle: the whole running
  program is correct only when every level meets its manual, a composition of relative claims; the work states no
  transitive rule as such.
- Row 4, stated (§10, §12, §14): replacing a lower machine by a compatible one leaves the levels above unchanged. §14's
  one case of a change is dropping a concept altogether, after which the levels in that concept's range of validity
  are replaced and the bottom level is kept. Widening that to any change of a specification is Claude's inference.
- Row 5, stated (§9, §13, §14): after each refinement the work lists the named entities the new level is expressed in
  terms of, and each machine closes with the instructions it assumes. Not covered: a record per call site, or one kept
  by a tool.
- Also stated (§17): a recursive procedure cannot be split into an effect level and a mechanism level. This bears on
  ticket 34, "The recursion rule's unsourced half".

**Hoare, _Hints on Programming Language Design_** (read in full; confidence 85).

- Row 1, stated (§3.3, §10, §11): the memo argues against independent compilation because it stops the compiler from
  checking calls across separately compiled parts, where interface errors are most frequent and hardest to find; a
  procedure interface deserves the strictest check at compile time, and declared types fix the boundaries between
  parts. Its alternative is a whole-program compiler that keeps the declarations of an earlier precompiled part.
  Inference by the oracle: a call is checked against declarations taken from the callee's own source, not from a
  separate interface file.
- Row 2, stated (§3.3): a precompiled procedure is replaced by declaring it again, and scope rules make the new
  declaration hide the old. Not covered: a callee not yet written or not yet checked.
- Row 3: not covered as a rule. Its aim of catching every error the compiler can (§2, §3.2) leans that way, by the
  oracle's reading.
- Row 4, stated (§3.3): independent compilation discourages changes to a representation because of the recompilation
  they bring; the memo does not separate a body change from an interface change.
- Row 5: not covered.

**Dijkstra, EWD manuscripts** (EWD340, EWD361, EWD372, EWD418, EWD472, EWD473, EWD667 and EWD1060 read in full;
confidence 70).

- Row 1, stated: EWD372: A simple axiomatic basis for programming language constructs, 1973, builds a whole program's
  predicate transformer from its parts' transformers, narrows a part's claim to states meeting a condition that each
  invocation must be shown to meet, and proves a recursive body from an assumed pair for the inner call, not the call's
  text. EWD1060: Predicate Calculus and Program Semantics (course introduction), 1989, counts the code, its
  specification and the proof as the parts of one product. EWD473: On the teaching of programming, i.e. on the
  teaching of thinking, 1975: modules exist to cut the total reasoning, joined through the thinnest interface.
- Row 2, stated (EWD372): the recursive procedure's property is proved under the assumption about the call, and is
  conditional on termination. Not covered: the standing of a caller while a callee is unwritten or unproved.
- Row 3, stated (EWD361: Programming as a discipline of mathematical nature, 1973): the p to the power N argument.
  Inference by the oracle: a proof is relative to what each part is assumed to do, and absolute only once each part
  meets it.
- Row 4, stated (EWD372, the monotonicity theorem): replacing a part by one at least as capable leaves the whole at
  least as capable. Inference by the oracle: a body change that still meets the same pair, or a stronger one, keeps the
  caller's proof; a specification that promises less does not.
- Row 5: not covered.
- A follow-up read EWD550, EWD813, EWD816, EWD821 and EWD835 in full (confidence 80). EWD550: A more formal treatment
  of a less simple example, 1976, stated: procedures that call each other are designed top-down, each caller written
  against a postcondition proposed for its callee before the callee exists; separate theorems show that the callee's
  postcondition, with an extra condition, gives the caller's; the callee's postcondition is written as an assertion
  after each call; assumptions used throughout are recorded and discharged only at the end. EWD816: Weakest
  preconditions, liberal and not, 1982, and EWD835: Lecture notes "Predicate transformers" (Draft), 1982, stated: total
  correctness is partial correctness together with termination, and each general theorem holds for a composite once it
  holds for its parts. Inference by the oracle: a caller's proof stands provisionally, conditional on its callees'
  stated postconditions, and becomes final once each callee is shown to meet its own (rows 2 and 3); a callee body
  rewritten to meet the same postcondition leaves the caller's argument untouched (row 4). Not covered in these five:
  a specification change, module boundaries, a dependency record.

**Hoare, _The Emperor's Old Clothes_** (read in full; confidence 85). Not covered: where a caller finds a callee's
specification, a caller's standing while a callee is missing or unchecked, rechecking rules, dependency records. Row 3,
stated: the lecture cites Turing's proposal that assertions be checked one at a time so that the whole follows, and
judges a language unreliable when each part's soundness depends on every other part avoiding its traps; reading this as
local checks composing to the whole is the oracle's inference. Row 4, the oracle's inference: an axiomatic language
definition leaves implementers free under fixed properties, a counterpart of a contract that leaves the body free.

The entries left unasked hold no semantics for procedures, per ticket 34's consults: _A Discipline of Programming_,
_Predicate Calculus and Program Semantics_ and _Notes on Data Structuring_.

What the second round changes (Claude's reading): rows 1 to 4 keep their recommendations, now with the store behind
them. Row 1 reads only the callee's contract calls from its source, which is the separate statement _Notes on
Structured Programming_ asks for; _Hints_ asks for strict compile-time checking of calls across parts, and that reading
the contract from the callee's source meets it is Claude's inference. Row 2's premise 7 is the conditional proof of
§12 and §14. Row 3's transitive "verified" is the composition the oracle read into §3 and §14, with "proved" kept for
the relative claim. Row 4 and row 5's staleness rule are this project's analogy to EWD372's monotonicity and to §14's compatible
replacement. Row 5
changes shape: the manifest records the callees once per function, as §9 lists what a level is expressed in terms of,
not once per call site.

## Options

**Finding the contract.**

| Option                                           | Gives                                              | Costs                                                                                     |
| ------------------------------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| (a) Resolve the import, read the callee's source | One truth; works before the callee is ever checked | `cli` resolves modules (tsconfig paths) and parses a second file; no route for `.d.ts`    |
| (b) Read the callee's manifest                   | Works for packages that ship manifests             | A second copy of the contract; nothing before the callee is checked; trust in a JSON file |
| (c) Declare the contract at the import site      | Works for third-party code with no source          | A hand-written copy that can disagree with the callee; a new contract form                |

**The caller's result when the callee is not verified.**

| Option                        | Gives                                                                      | Costs                                                                                |
| ----------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| (a) Premise 7 with standing   | The caller's own errors found now; the condition stated, as Ch.12 takes it | "Proved" that rests on something unproved; readers must read premises                |
| (b) Refuse the call           | No proof rests on an unproved callee                                       | Forces bottom-up order; a callee outside the subset blocks every caller              |
| (c) `unknown` for those calls | Conservative                                                               | Misstates what was decided: the caller's obligation was proved, against the contract |

## Prior art

Lars, 2026-11-23: "Generally, oracle takes priority over aligning with prior art, especially where they conflict. When
the oracle doesn't hold an opinion, consider prior art as inspiration." Lars, 2026-11-23: "Prior art for ticket 30 from primary sources: OK". The sources leave rows 1 to 5 of the brief
open, so prior art serves as inspiration there. Read on 2026-11-23 from each project's own documentation or source, at
the default branch's commit named below; every claim below is stated by that file at those lines, and what Claude draws
from it is marked. Files: `dafny-lang/dafny@427892ac6f` `docs/DafnyRef/UserGuide.md`; `AdaCore/spark2014@1ac6920dfa`
`docs/ug/en/` (`spark_mode.rst`, `source/how_to_run_gnatprove.rst`, `source/how_to_use_gnatprove_in_a_team.rst`,
`source/how_to_view_gnatprove_output.rst`); Frama-C `git.frama-c.com/pub/frama-c@189053d4a2`
`doc/userman/user-properties.tex` and `user-services.tex`; `verus-lang/verus@ffa448510a` `source/docs/guide/src/`
(`calling-unverified-from-verified.md`, `reference-assume-specification.md`, `tcb.md`, `cargo_verus.md`) and
`source/docs/CARGO-VERUS.md`; `viperproject/prusti-dev@45b27b4611` `docs/user-guide/src/verify/` (`trusted.md`,
`external.md`); `microsoft/TypeScript-Website@cf57c7ec67` `packages/documentation/copy/en/project-config/Project
References.md` and `packages/tsconfig-reference/copy/en/options/tsBuildInfoFile.md`; `microsoft/TypeScript@61cec26cec`
`tsc/internal/execute/incremental/buildInfo.go` and `affectedfileshandler.go`.

**Row 1, finding the contract.**

- Dafny verifies each method using only the specifications of the others, read from the program's files, including
  included files and files passed with `--library`, which are part of the program but not verified (UserGuide.md
  288-296, 274, 304-305).
- SPARK lets a unit's specification be in SPARK while its body is not (`SPARK_Mode => Off`), so SPARK clients can use
  the specification (spark_mode.rst 474-480).
- Verus exports a verified crate's intermediate form beside its compiled library, pruned to exported items, and
  `cargo verus` tells each crate which dependencies may have such a file to import (CARGO-VERUS.md 172-195).
- Prusti attaches contracts to functions of other crates, such as the standard library, with `#[extern_spec]` on a
  body-less `impl` (external.md 1-5).
- TypeScript: importing from a referenced project loads its output `.d.ts` (Project References.md 74).
- Claude's reading: inside one program each tool reads the contract from the source it already has, as option (a)
  does. Across a package boundary three of them ship a generated interface artifact (Verus's exported file, Dafny's
  `.doo`, TypeScript's `.d.ts`), and one has contracts written beside the caller (Prusti). **Supports (a)**; for the
  later third-party ticket it adds a generated, verified artifact next to option (c).

**Rows 2 and 3, naming a result that rests on unproved assumptions, and the word "verified".**

- Frama-C: a proof adds the properties it relied on as dependencies, a guide rather than a formal proof (user-properties
  .tex 89-99). A property is `surely_valid` only when its dependencies are `surely_valid` or `considered_valid`
  (138-140); it is `valid_under_hyp` when proved locally but a dependency is still `unknown`, "typical of proofs in
  progress" (158-161); `considered_valid` covers what no proof can reach, such as an external function's postcondition
  (154-157); and no status is certain while partial proofs remain (183-188).
- Dafny: to count as verified, every method in every file of the program must be verified with consistent options and
  no unproven assumptions (UserGuide.md 293-294); `dafny audit` lists axioms, `{:verify false}` and `{:extern}`
  contracts as limits on what verification claims (418-458).
- SPARK: GNATprove analyses units separately, so its results depend on every called subprogram implementing its
  contract; parts it cannot analyse must be checked by other means (how_to_use_gnatprove_in_a_team.rst 556-569). Its
  summary counts each check as proved, justified or unproved (how_to_view_gnatprove_output.rst 47-56, 105-111).
- Verus: `external_body` and `assume_specification` assume a specification without proof (calling-unverified-from-
  verified.md 1-16; reference-assume-specification.md 9-12), and `--no-cheating` rejects such assumptions outside
  code marked trusted (tcb.md 49-60).
- Prusti: `#[trusted]` takes a function's contract without verifying its body (trusted.md 1-20).
- Claude's reading: Frama-C's split between `valid_under_hyp` and `surely_valid` is row 2's premise 7 and row 3's
  transitive "verified" under other names, and Dafny's definition of verified is transitive in the same way. **Supports
  rows 2 and 3.** One difference to note: Frama-C counts a `considered_valid` dependency as enough for `surely_valid`,
  where row 3 keeps a callee that is checked only out of "verified".

**Row 4, a dependency's proof stale, changed or missing.**

- Dafny: by default only the files named on the command line are verified, not included ones (UserGuide.md 288-289). A
  `.doo` file is not re-verified when used, records the Dafny version and the options it was verified with, and is
  refused with an error when they do not match the current run (105-133).
- Verus: `cargo verus verify` re-verifies changed crates, dependencies included; `focus` skips the dependencies and
  keeps its results apart so that a full run is not misled by them (cargo_verus.md 118-150).
- TypeScript: `tsc -b` finds referenced projects, detects which are out of date and builds them in order (Project
  References.md 112-116).
- SPARK: a check whose stored proof could not be replayed stays marked proved, with a warning (how_to_run_gnatprove.rst
  362-377).
- Claude's reading: the tools mostly re-check a stale dependency (Verus, TypeScript) or refuse a mismatched artifact
  (Dafny) rather than report it as a standing. **Adds an option (c)** to row 4: re-check a stale or missing callee in
  the same run when its file is in the workspace. Recommendation unchanged, (a), because the command checks only what
  its input names (spec, `cli`); (c) fits a later opt-in.

**Row 5, what is recorded per dependency.**

- TypeScript's `.tsbuildinfo` records, per file, a version and a signature, and a map of which files reference which
  (buildInfo.go 88-93, 482-504). The signature is computed from the file's declaration output, and dependents are
  handled again only when that signature changes (affectedfileshandler.go 98-106, 200-210).
- Verus has Cargo rebuild a dependent when a dependency's exported file changes (CARGO-VERUS.md 99).
- Dafny's `.doo` records the version and options it was verified with (UserGuide.md 126-128).
- Claude's reading: TypeScript's declaration signature is row 5's contract digest: a dependent goes stale when the
  interface changes, not when only the body does. **Supports row 5.**

**Not reached.** Prusti: nothing in its user guide on specifications across crates, stale results or per-dependency
records. SPARK: nothing found on stale dependencies or a per-dependency record. Frama-C: `-then` is only named in the
pages read (user-services.tex 39-40), and they say nothing on dependencies across separate runs; its session save and
load is at 46-49. Dafny's module and `import opened` pages were not opened.

No prior-art finding conflicts with a source position; each fills a row the sources leave open.

## Answer

Proposed by Claude on 2026-11-23 and confirmed by Lars the same day for rows 1 to 5 of the decision brief, as
recommended: "1-5: OK". The sources settle the method: the caller is proved against the callee's contract alone
(settled items 1 to 4 of the brief). The vocabulary, the manifest's contents and the stale-manifest behaviour are this
project's own, declared as such.

- **Finding the contract.** `cli` resolves each named import of a call with TypeScript's module resolution and the
  project's tsconfig, parses the callee's file, and reads the exported function's contract: its `requires` and
  `ensures` calls and its boundary check. `lang-typescript` gains a function that reads a contract from a module tree
  and a function node, and `lower` takes the contracts of the imported callees as an argument, so `lang-typescript`
  and `check` still read no files. A bare package import, an import that resolves to a `.d.ts`, a default or namespace
  import, and a cycle are refused with their reasons.
- **The callee's contract.** It may name only the callee's parameters and its result, and its predicates must lower.
  This is narrower than Ch.12, which also allows names for initial or final values; this project's own choice.
  Otherwise the call is refused.
- **The call rule.** The caller proves the precondition with the arguments substituted and assumes the postcondition
  for a fresh result name, with the parameters replaced by the arguments (Ch.12's value-parameter form). Its two
  conditions hold in the subset because parameters are never assigned and only the fresh result name is written back
  (Claude's inference).
- **Premise 7.** Every proved result with a call adds "each callee meets its contract", listing each callee by module
  and name with its standing: verified, or not verified with the reason (an obligation refuted, unknown or refused;
  checked only, outside the subset; no manifest; a stale manifest).
- **Verified.** A function is verified when every obligation is proved and every callee is verified in a fresh
  manifest. A missing or stale callee manifest makes the caller not verified; it does not fail the command. A stale
  manifest of a file in the command's input still fails it.
- **The manifest.** Each function records its callees once each, however many calls it makes to one: the callee's
  relative module path, exported name, contract digest and standing. The caller's manifest is stale when its own
  source digest or a callee's contract digest changes.

Smaller option, not recommended: refuse every cross-module call in step 4 and take this ticket up later. It removes
rows 1 to 5 but leaves step 4's calls useful only inside one file.

The spec changes once Lars confirms: `lang-typescript` (the contract reader and `lower`'s new argument), `cli`
(resolution, the manifest's call records, "verified"), and premise 7 under "Results and their premises".
