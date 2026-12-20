# Logical constants

Type: grilling
Status: resolved
Blocked by: none

## Decision brief

Written 2026-11-30 by Claude from this ticket's own body; last revised 2026-11-30. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. On the TypeScript surface a parameter names its own entry value, because parameters are never assigned; `old` is
   not in the contract vocabulary ([ticket 20](20-the-shape-of-contract-calls.md)).
2. A changed array parameter's entry value, once the in-place form ships, is `const a0 = entry(a)`. Lars, 2026-11-28:
   "T38R3: OK" ([ticket 38](38-mutable-array-parameters.md)).
3. The proving sources ticket 38 read name an entry value by a name outside the program, not by an operator (ticket
   38, settled item 8, per the oracle).
4. The meaning: a logical constant keeps one value through a run, and an obligation that names one holds for every
   value of it (Gries Ch.6 §6.2; EWD413; _A Discipline of Programming_ Ch.6, Ch.8). Morgan states no such reading for
   a whole obligation: its stated meanings are the specification statement's wp, which replaces initial variables by
   the starting values (Ch.23 §23.3.2), and an existential wp for a `con` declaration (Ch.23 §23.3.5); that the
   universal reading agrees with these is Claude's inference. Substitution for a program variable leaves a constant
   untouched (_A Discipline of Programming_ Ch.4; EWD372).
5. Where it may occur: never in code (Morgan Ch.6 §6.2.3); in preconditions, postconditions and invariants (all
   four). Morgan bars initial variables from loop invariants and guards (Ch.5 §5.4); logical constants are allowed in
   invariants.
6. The variant's earlier value needs no new device: the first slice's variant-step obligation already names it, as
   Dijkstra (_A Discipline of Programming_ Ch.6) and Morgan (Ch.5) each do; Gries assigns it to a fresh name before the
   body (Ch.11, theorem 11.6).
7. The store suffices: four entries answer every row the sources can answer, at confidence 80 to 85, and the rows
   left below are design and vocabulary choices no source makes. No curation proposed.

### The reframing

The question is three choices, and the sources settle the middle one (items 4 and 5): how `calculus` represents a
logical constant, what `check` does with one (settled: every value, untouched by substitution), and when it ships.
The open parts are the representation and the milestone, plus one vocabulary choice.

### What the decision turns on

Whether M001's specification statements can do without them. A specification statement whose postcondition relates
a changed variable to its starting value (a swap, an increment, a loop body's variant clause) cannot be written
without one. Morgan uses the initial variable routinely wherever a statement changes its own inputs (Ch.5, Ch.8, the
oracle's judgement), and M001 builds specification statements and checks partly refined programs against them. Dijkstra
mostly avoids the device by keeping inputs unassigned and copying them into working variables (_A Discipline of
Programming_ Ch.7, Ch.8), which the TypeScript surface already does (item 1), but a program value has no such rule.

### What each source gives

| Entry | Representation | Meaning in an obligation |
| --- | --- | --- |
| Gries | Undeclared capitals by convention; no term | Universal closure, written out in Ch.6 §6.2 and Ch.12 |
| Morgan | Declared logical constants (`con` blocks) and initial variables `x0`, the second defined through the first | Specification statement binds `x0`; a `con` block's wp is existential |
| EWD manuscripts | EWD372: free variables a separate kind from coordinates; EWD413, 418, 472: convention | Universal (EWD413); a law for predicates naming no program variable (EWD821) |
| _A Discipline of Programming_ | Free variables (Ch.2) and temporary constants (Ch.8), block constants (Ch.10) | Universal, said in words (Ch.6, Ch.8) |

All four rows come from oracle answers of 2026-11-30, detailed under `## Oracle round`; each entry gets an
`oracle-reviewer` gate before the grilling round.

### What only Lars can decide

1. **How `calculus` represents a logical constant.**
   - (a) A kind of its own in the builder, apart from program variables, refused as an assignment target and anywhere
     in code (statements and guards), allowed in predicates, invariants and specifications. Follows EWD372's separate
     kind and Morgan's declaration, and lets the builder refuse misuse.
   - (b) Any name the program never assigns, by convention: the fixed quantities of EWD413 and _A Discipline of
     Programming_ Ch.8, close to Gries's capitals, which the program does not use at all (Ch.6 §6.2). No new
     kind, but nothing can refuse a constant used in code, and a read-only program variable and a constant look alike.
   - Recommended: (a).
   - Ruling: (a). Lars, 2026-11-30, on the recommendation: "T43R1: OK".
2. **How a specification statement names a changed variable's starting value.**
   - (a) A builder form for the initial variable, allowed only in a specification statement's postcondition, defined
     as a fresh logical constant equated with the variable in the precondition (Morgan Ch.8 §8.2), with Morgan's wp
     (Ch.23 §23.3.2).
   - (b) No shorthand: the developer declares a constant and writes the equation in the precondition.
   - Recommended: (a); its name is row 3.
   - Ruling: (a). Lars, 2026-11-30, on the recommendation: "T43R2: OK".
3. **Vocabulary.** The glossary gains "logical constant" (the sources' term, Morgan) with _Avoid_: ghost variable,
   old value. The builder names: `constant(name)` for row 1 and `entry(x)` for row 2's initial variable, reusing
   ticket 38's `entry` so one word names a starting value on both surfaces. Alternative: Morgan's own "initial
   variable" as the builder name. Recommended: `constant` and `entry`.
   - As put to Lars after row 5's ruling: the glossary's "logical constant" also lists _Avoid_ free variable (an
     unbound name in logic) and plain "constant" where a TypeScript `const` local could be meant, since (e) names
     values partway with locals; "entry value" (ticket 38's term) is defined with _Avoid_ old value and initial
     variable except when citing Morgan; in `gcl` text both enter as holes, `${constant('X')}` and `${entry('x')}`,
     with no new keyword and no `x0` convention (Claude's inference from ticket 31's holes).
   - Ruling: as recommended, all three parts. Lars, 2026-11-30: "T43R3: OK".
4. **The milestone.**
   - (a) M001, with rows 1 and 2: the builder kind, the specification statement's initial variable, `check` treating
     constants as universal in every decider (rule, z3 as unconstrained symbols, domain and sampling generating their
     values too), and the interpreter taking their values from the precondition's equations or from the caller.
   - (b) M005, after the first slice; M001's specification statements then speak only of variables outside their
     frame.
   - Recommended: (a). M001 already builds specification statements, and (b) would ship them unable to state a swap.
   - Ruling: (a). Lars, 2026-11-30, on the recommendation: "T43R4: OK".
5. **Morgan's `con` block, a statement that declares a constant mid-program** (Ch.6 §6.3, wp existential, Ch.23
   §23.3.5). Lars, 2026-11-30: "T43R5: What would Dijkstra and other oracle sources recommend?"; the answers are under
   `### Row 5 round`. Dijkstra and Gries admit no statement whose wp fails conjunctivity, and EWD372 rejects a
   disjunction of transformers, which an existential amounts to (the oracle's inference); Morgan uses the block in about 7 of 23 chapters, carries it three or four
   steps, removes it before code, and notes the conjunctivity cost once without discussing it. When an equation pins the constant on entry the
   block is plain substitution, conjunctive and feasible, and every source's practice agrees with it (Analysis).
   - (a) Unpinned `con` out entirely, recorded as a departure from Morgan; a pinned constant block (a logical constant
     set from an expression on entry, for the statements inside it) in M001.
   - (b) Unpinned `con` out entirely, as in (a); the pinned block deferred to M005, the wider subset. Until then a
     partly refined program cannot name a value established partway through except by a local program variable.
   - (c) Neither now: both parked on the charter's "Waits on a decision" list until a partly refined program needs one.
   - (d) Morgan's full existential `con` block in a named milestone, with the checker barred from splitting a
     postcondition into conjuncts inside it.
   - (e) Unpinned `con` out entirely, as in (a), and no pinned block in any milestone: a value established partway
     through is named by a local variable assigned once, as _A Discipline of Programming_ copies inputs into working
     variables (Ch.7, 8, 10, 16, observed) and fixes a name partway only by a block constant set once (Ch.10), or is
     kept in assertions (EWD550). Lars, 2026-11-30: "T43R5: What would Dijkstra do?"; this is that answer.
     Checked against the map, on Lars's "T43R5: Is E compatible with other ticket decisions across the composition
     map?": no conflict. Ticket 38 binds `entry` at entry only, so the TypeScript surface has no constant introduced
     partway either, and (e) keeps both surfaces alike where (b) would need `entry` partway; ticket 31 already
     declares a local with its initial value; tickets 20 and 32 keep parameters unassignable and admit locals. Cost
     (Claude's inference): a TypeScript local read only by contract calls stays as an unread assignment once
     `nuenenRuntimeChecks` removes the calls in production (tickets 10, 20, 27).
   - Ruling: (e). Lars, 2026-11-30, on the recommendation: "T43R5: OK".
   - Recommended: (e), revised from (b). Dijkstra's practice covers the need without a new construct, and his
     mini-language keeps only the commitments he judged necessary (preface); (b) differs only in carrying the pinned
     block in M005.

Round table: rows 1, 2, 4 and 5 have no open prerequisite (round 1); row 3 names what rows 1 and 2 choose, so it
follows them in the same sitting.

### What belongs to other tickets

- Ticket 38, [Mutable array parameters](38-mutable-array-parameters.md): the `entry` call on the TypeScript surface.
- Ticket 34, [The recursion rule's unsourced half](34-the-recursion-rules-unsourced-half.md): a variant compared with
  its initial value at a recursive call.

## Errata

- Settled item 4: Morgan no longer counted among the entries that state the every-value reading; its stated meanings
  (the specification statement's wp, the existential `con` wp) are named, and the agreement is Claude's inference
  (Morgan gate, this commit).
- Settled item 6 and row 1(b): Gries's bound name is assigned before the loop body; row 1(b)'s convention credited to
  EWD413 and _A Discipline of Programming_ Ch.8, Gries's capitals named apart (Gries gate, this commit).
- Oracle round, Gries: "never assigned" and "never declared" are observed absences, not statements; invariant
  citations narrowed to Ch.16 §16.5 and Ch.21; theorem 11.6 assigns its fresh name; §12.4 carries a second,
  no-aliasing condition; Ch.7's every-state reading is the usual one, not a definition (Gries gate, this commit).
- Oracle round, Morgan: the reading of undeclared capitals under `con` is stated for one exercise and extended by the
  oracle (Morgan gate, this commit).
- Oracle round, EWDs: EWD413's abbreviation is now a formula, not a quoted paraphrase; EWD372's missing declaration
  is an observed absence and its inner values' dependence on the outer ones is stated; EWD418/472's convention is the
  oracle's observation; the negative on relational procedure specifications is withdrawn, because EWD372's shared
  free names give one (EWD gate, this commit).
- Oracle round, EWDs: EWD413's formula had its implication reversed; it now reads that the weakest precondition for
  `x = v` implies `x = v` (EWD re-gate).
- Oracle round, Morgan: Ch.6 cites three earlier exercises in all, one read under `con`, not one plus three more
  (Morgan re-gate).
- Oracle round, _A Discipline of Programming_: Ch.8's card permutation is out of the prose-specification claim,
  because its goal was lost in conversion (re-gate on that book).
- Row 5 round, Dijkstra and Scholten: disjunctivity and or-continuity are "not required" rather than "given up
  freely"; Ch.6 treats dropping or-continuity as a design choice that deserves care, and Ch.9's lower weight on it is
  tentative (gate on that book).
- Row 5 round, Morgan: the two constant-introducing laws of Ch.8 are cited to §8.3 and Ex 8.3 (§8.5) separately; the
  type-checking sentence is restated in new words; the brief and the Analysis say the book notes the conjunctivity
  cost once, not that it leaves it undiscussed (Morgan gate).
- Row 5 round, EWDs: EWD550's name staying in assertions is observed, not stated; EWD1060's aim is narrowed to Hoare's
  inference rules, absorbed or proved; EWD372 rejects the disjunction by its formula, not by name, and its
  identification with an existential is marked as the oracle's inference in the Analysis and in row 5 (EWD gate).
- Row 5 round, _A Discipline of Programming_: the preface clause is restated in new words; block constants' missing
  quantifier reading is an absence, with Ch.10's link to Ch.8's fixed quantities noted; existentials in definitions
  range over a guard's index and the iteration count, not only the latter; the Ch.4 rule names the four Ch.3
  properties (gate on that book).
- Row 5 round, Gries: the executable-text rule is limited to quantification over infinite ranges; universal binding
  appears in the main text, and only the comparison of bindings is an exercise; no command's wp is an existential
  over a state name, the repetition's iteration count aside; the absence covers a refinement calculus, not refinement;
  §16.4's answer name is fixed from the start, its universal reading the oracle's inference, and the Analysis no
  longer cites it for values established partway; "should keep out" is softened to the book's hedge (Gries gate).
  The re-gate moved Ch.9 out of the binding comparison: its exercise is the forward rule's existential.
- Oracle round, _A Discipline of Programming_: the absence of logical names in program text and of named initial
  values in the in-place chapters are observations, not statements; the book's readable block constants are set
  apart from row 1(a)'s ban (gate on that book, this commit).

## Question

The design spec lists, among `calculus` expressions, "logical constants that relate initial and final values", and no
spec places them in a step. How does `calculus` represent a logical constant, how does `check` treat one in an
obligation, and in which milestone do they ship?

## What is known

- Raised by Claude while drafting M001's intent on 2026-11-30: the roadmap's M001 entry lists them as an open
  question, with no milestone. Lars, 2026-11-30, on opening this ticket: "2: OK. Open, prepare, and claim that ticket
  now." Lars, the same day, on M001's intent: "Wait for "Logical constants" to be resovled", so M001's intent waits on
  this ticket.
- The design spec (`tracker/composition/spec.md`, the `calculus` package) puts them among expressions. Ticket 08, "How
  programs and predicates are written", recorded from EWD372 that predicates may name free variables that relate
  initial and final values.
- On the TypeScript surface the question is mostly answered already. Parameters are never assigned, so a parameter
  names its own entry value and `ensures` needs no `old` ([ticket 20, "The shape of contract calls"](20-the-shape-of-contract-calls.md)).
  For a changed array parameter, which waits for the in-place form, the entry value is a constant bound at entry by
  a contract call, `const a0 = entry(a)` ([ticket 38, "Mutable array parameters"](38-mutable-array-parameters.md),
  Answer row 3).
- Ticket 38's oracle round found the entry value to be a name outside the program in every proving source it read
  (Gries Ch.6, Morgan Ch.5 §5.3.1 and Ch.8, EWD372, Nipkow §3, von Oheimb §3.1, America and de Boer §3), and an
  operator only in the two sources whose assertions run (Meyer's `old`, Rosenblum's entry-state operator).
- The calculus is not the TypeScript surface. A program value assigns its variables freely, so a specification such
  as a swap's, or a loop that consumes its input, cannot name an initial value through an unassigned parameter.
- M001 builds specification statements and checks partly refined programs against them (first-slice spec, stories
  covering specification statements and story 57). In Morgan, a specification statement's postcondition commonly
  names initial values with zero-subscripted names (ticket 38's oracle round, Morgan Ch.5 §5.3.1). Whether M001's
  specification statements need logical constants is therefore part of the question (Claude's inference).

## Oracle round

One `oracle` call per entry, 2026-11-30, each asked how the name is introduced, what it means in an obligation, where
it may occur, how loops and calls treat it, and which laws handle it. Findings in Claude's words, with the oracle's
citations; "stated" means the source says it, "inferred" means the oracle concluded it.

**Gries, _The Science of Programming_** (read: Ch.4, 6, 7, 9, 11, 12, 16, 18, 20, 21; thirteen chapters, the
appendices and the front matter not read; confidence 80).

- Introduction: extra names, set apart from program variables by a capital-letter convention, that the precondition
  equates with the variables and the postcondition relates to them (Ch.6 §6.2, stated). That they are never assigned
  and never declared follows from the convention and from what the chapters read do not contain; no term of their own
  was found in them (observed absences, not statements). Procedure specifications may hold free names the
  program never uses, to name starting values (Ch.12 §12.1, stated).
- Meaning: a triple is the implication from the precondition to the weakest precondition, usually meant to hold in
  every state (Ch.7, stated as the usual reading, not a definition). A proved predicate equals its universal closure, so the swap's triple holds for every value of the
  capital names, and of the program variables too (Ch.6 §6.2 with Ch.4 §4.5, stated). That the precondition pins the
  name is the oracle's inference. The quantification is written out in those places and in Ch.12, and left implicit
  elsewhere.
- Where it occurs: preconditions and postconditions (Ch.12 §12.1, stated); invariants (Ch.16 §16.5, Ch.21, stated);
  elsewhere the starting values are left out of the invariant (Ch.11) or given in words inside it, in Ch.18 to avoid
  introducing a name (Ch.18, Ch.20, stated). A guard may not compare with a name for a not-yet-known result, because code may not
  refer to it (Ch.16 §16.4, stated); for starting-value names no explicit ban exists beyond the naming convention, and
  that the ban carries over is the oracle's inference.
- Loops: no rule changes (the oracle's inference: the names are not program variables, so they stay constant). The
  termination theorem assigns the bound to a fresh name before the body and requires the bound to end below it (Ch.11,
  theorem 11.6, stated); the quantification over an earlier bound value appears in a step of its proof (stated). That
  this is the same device is the oracle's inference: the fresh name is assigned, unlike a starting-value name.
- Laws: none of its own. Universal introduction needs a fresh name and elimination allows any instance (Ch.4 §4.5,
  stated). Deriving an assignment that keeps a sum names the starting sum and then replaces it through the
  precondition's equality (Ch.9 §9.2, stated). The forward rule binds the starting value existentially (Ch.9 §9.1,
  exercise, stated).
- Calls: the body's proved triple may have such a name replaced by a new name or by any expression (Ch.12 §12.2,
  examples 2 to 4, stated); unknown result values are quantified explicitly in the call theorem (theorem 12.2.1,
  stated); a postcondition may mention value parameters directly when the body never assigns them and assignments to
  the other parameters cannot affect the value arguments, which removes the extra name (Ch.12 §12.4, stated). Ticket
  20's unassignable parameters meet the first condition; the second is a no-aliasing condition, which the subset meets
  while parameters are scalars and arrays are read-only, and which ticket 38's storage condition answers for changed
  arrays (Claude's note).
- Also present and distinct: a specification's list of variables the program must leave unchanged (Ch.6 §6.1,
  stated), and names for an unknown answer (Ch.16 §16.4, stated).

**Morgan, _Programming from Specifications_** (read: Ch.1, 3, 5 to 8, 11, 13, 19, 23, Appendices B and C; the other
chapters, Appendix A and the front matter not read; confidence 85). Formulas in this repository's notation:
`w:[P, Q]` is a specification statement with frame `w`, and `x0` names `x`'s starting value.

- Two devices with the book's own terms: the initial variable (`x0`) and the logical constant (Ch.5 §5.3.1, Ch.6
  §6.2.3, stated). Initial variables first appear because a loop body cannot otherwise state that its variant falls
  (Ch.5 §5.3.1, stated). A logical constant is declared with `con` in a local block, or as a shorthand for one on a
  refinement step; the declaration does not run, so it must be removed before code, which is possible only once
  nothing names it (Ch.6 §6.2.3 and §6.3, stated). Capitals are custom, not rule. Ch.6 cites three earlier exercises
  and reads one of them as having its undeclared capital under a `con` (stated); that the book means this of
  every undeclared capital, and never treats them as free, is the oracle's reading.
- The initial variable is defined through the logical constant: a statement whose postcondition names `x0` equals a
  block declaring a fresh `X`, adding `x = X` to the precondition and writing `X` for `x0` (Ch.8 §8.2, stated). Which
  form to use is the developer's taste (Ch.8 §8.1, stated).
- Meaning: `wp(w:[P, Q], A) = P ∧ (∀w · Q ⇒ A)`, then every `x0` replaced by `x`; `A` never holds initial variables
  (Ch.23 §23.3.2, stated). `wp(con c · S, A) = (∃c · wp(S, A))` when `c` is not free in `A` (Ch.23 §23.3.5, stated),
  and logical constants cost wp its distribution over conjunction (same section, stated). That the two definitions
  agree through the one-point rule is the oracle's inference.
- Laws, all stated: introduce a logical constant (fresh `c`; the old precondition implies some `c` meets the new one)
  and fix an initial value (add `c = E`), the latter the usual form (Ch.6 §6.3.2); remove a logical constant once
  nothing names it (same section); expand and contract the frame (Ch.5, Ch.8 §8.2); a special form of sequential
  composition that keeps `x0` meaning the very start, because the ordinary law would silently make it mean the middle
  state (Ch.8 §8.3), with the ordinary law forbidding initial variables in the middle assertion and the postcondition
  (Ch.3, footnote); leading assignment (Ch.8 §8.4).
- Where they occur, stated: never in code (Ch.6 §6.2.3); initial variables never in a loop invariant or a guard
  (Ch.5 §5.4); logical constants freely in invariants (Ch.6 §6.2.3, Appendix B on Ex 11.6); a loop body states its
  variant's fall by comparing it with its initial-variable form, a fresh reference point each pass, and a "law" fixing
  the variant once in one constant outside the loop is shown unsound (Ch.5, Ex 6.10 answered in Appendix B); a named
  recursion variant is assumed equal to its expression right after its declaration (Ch.13 §13.2), and whether it is a
  logical constant is not said.
- How often: routine wherever a statement changes its own inputs, and always in a loop body's variant clause; neither
  is needed when the postcondition names only variables outside the frame (the oracle's judgement, not counted).
- A postcondition with no initial variable is the same construct; the laws reduce to their earlier forms (Ch.5
  §5.3.1, Ch.8, Law B.2, stated).
- Procedures: parameter substitution renames initial variables too; a value parameter's specification may name `f0`
  but not `f`, and at the call `f0` becomes the argument over starting values (Ch.11, stated). Nothing on how a tool
  or checker treats these names.

**Dijkstra's EWD manuscripts** (read: EWD372, 413, 418, 472, 550, 574, 592, 597, 737, 813, 816, 821, 835, 1060,
1300; 29 essay manuscripts not opened; confidence 80).

- EWD372: A simple axiomatic basis for programming language constructs, 1973: predicates are built from state
  coordinates, constants and free variables as separate kinds, so free names are formally apart from coordinates
  (stated); no declaration for them appears (an observed absence). A procedure's precondition and postcondition are
  coupled by sharing free names, which makes them a relation between starting and final values; in the recursion
  invariance theorem the inner call's values of those names exist and depend on the outer call's (stated); that the
  outer ones are universal is the oracle's inference.
- EWD413: The formal treatment of some small examples, c. 1974: a requirement that variables `x` stay fixed means,
  in this repository's notation, `(∀v · wp(S, x = v) ⇒ x = v)` for every choice of `v` (stated, universal). The
  program discharges it by never assigning those variables (stated); its label names the held variable, not the
  value. A loop-decrease theorem is proved for every earlier bound value at once (stated).
- EWD418 (1973) and EWD472: Guarded commands, nondeterminacy and formal derivation of programs, 1975: capitals name
  inputs the problem calls fixed, copied into lower-case working variables; the capitals appear in the
  initialisation, the invariant and the postcondition (stated). That nothing but this convention marks them is the
  oracle's observation. The variant names only working variables; the earlier
  bound value lives in the decrease obligation (stated).
- EWD821: From predicate transformers to predicates, 1982: for a predicate that names no program variable, wp of a
  statement is wp at true conjoined with it, and wp distributes over a disjunction with it (stated); the source calls
  it a constant predicate. A primed copy of the state is bound by a universal (stated). The oracle names this the
  nearest thing in the entry to a calculus law for logical constants.
- EWD813: About predicate transformers in general, 1982, and EWD835: Lecture notes "Predicate transformers" (Draft),
  1982: everywhere-brackets quantify over the whole space, and a predicate on some coordinates is one on any larger
  set (stated); that a logical constant would then be one more coordinate, quantified with no extra rule, is the
  oracle's inference. EWD835 defines substitution through a fresh name (stated).
- EWD550: A more formal treatment of a less simple example, 1976: a ghost string that grows as input is consumed, a
  history device, not a constant (stated).
- No manuscript read gives a declaration or an occurrence rule beyond never assigning (absences observed in what was
  read).

**Dijkstra, _A Discipline of Programming_** (read: Ch.0, 2 to 16, 26, 27; the foreword, preface, Ch.1 and Ch.17 to
25 not read; the conversion garbles comparison signs and drops some formulas; confidence 85).

- Two named devices (stated). Free variables: names besides the coordinates and literal constants, standing for a
  value left open, that connect the states of one computation, as the starting pair of the gcd example does in its
  invariant and postcondition (Ch.2, Ch.3); mostly capitals, sometimes a name with a zero (Ch.4, Ch.6). Temporary
  constants: program quantities declared fixed, whose preservation is an obligation for every choice of their values,
  met by never assigning them (Ch.8); at block level a constant a block may read but not change, with headings for an
  inherited and a private constant (Ch.10). Capitals are habit, not rule (the oracle's reading).
- Meaning: obligations hold for all states, which quantifies the coordinates; quantification over a free name is said
  in words, outside the formula, and is universal (Ch.6, Ch.8, stated). The alternative construct's theorem treats a
  precondition and postcondition as a pair because a free name ties them (Ch.6, stated). Under substitution these names
  are untouched, as the assignment check with a preserved value shows (Ch.4, stated).
- Where they occur (stated): postconditions and invariants; fixed quantities also in guards and in the variant, and in
  program text on the right of the copies that initialise working variables. That pure logical names (the
  zero-subscripted ones and the earlier bound) never appear in program text is observed in the examples, not stated.
  No rule restricts which assertions may hold free names (an
  absence observed).
- The earlier bound value: a free name in the decrease obligation, for every value (Ch.6, stated); the book then
  removes it by defining the weakest precondition for a decrease by at least one, a predicate on the state alone, and
  uses that to judge candidate steps (Ch.6, Ch.7, stated).
- Avoiding the device: the examples mostly keep inputs unassigned and write results to other variables, or copy
  capital inputs into working variables (Ch.7, Ch.8, Ch.10, Ch.16; a pattern the oracle observed across examples).
  Where an input is changed in place (Ch.13, Ch.14, Ch.15) the specification is in prose (stated) and names no
  initial value (observed). Ch.8's card permutation also changes its input in place, but the store's conversion lost
  its goal, so how that goal was written is unknown.
- The book's declared block constants may be read in guards and initialisations; its zero-subscripted and
  earlier-bound names are never declared (stated for the first, observed for the second). So row 1(a)'s ban on
  constants in code is Morgan's rule and this project's choice, not this book's position (Claude's note).

### Row 5 round

Lars, 2026-11-30, on row 5: "T43R5: What would Dijkstra and other oracle sources recommend?" One `oracle` call per
entry, each asked what a local constant declaration with an existential wp is for, which properties of wp the source
requires of every statement, and how it judges a construct that fails conjunctivity.

**Dijkstra and Scholten, _Predicate Calculus and Program Semantics_** (read: Ch.0, 6, 7, 9, 10, 11, 12; Ch.1 to 5, 8,
the front matter and the index not read; the store's copy is an unproofread scan conversion; confidence 85).

- Required of every statement (Ch.7, stated): its liberal transformer distributes over every conjunction, the empty
  one included, justified by what a computation's final state can satisfy; and its wp of false is false. Positive
  conjunctivity of wp follows as a theorem. Every statement form in the book meets both requirements.
- The excluded miracle is a scope choice: the book grants that programs with no computation from some states are a
  sound concept and limits itself to those without (Ch.7, stated).
- Disjunctivity and or-continuity are observed, not required: lost by overlapping guards, by an arbitrary assignment
  and by unbounded nondeterminacy (Ch.7, stated). Dropping or-continuity is treated as a design choice that deserves
  care (Ch.6, stated), and Ch.9 suggests, tentatively, that its importance for repetition was overestimated.
- No statement in the chapters read fails conjunctivity (stated as an absence in what was read); that the book's
  requirements would exclude one is the oracle's inference. An existential over a state variable appears only among
  Ch.6's examples that show the strengths of junctivity really differ: it keeps monotonicity and loses finite
  conjunctivity (stated). The oracle reads such a transformer as the conjugate of a liberal one, the book's tool for
  "some computation can reach the goal", used for analysis and never as a statement's meaning (inferred).
- Fixed names that are not program variables are bound universally in proofs, the variant's value included (Ch.6,
  Ch.9, Ch.11, stated). Existential quantification over a name for an old value appears only in the strongest
  postcondition, going forward (Ch.12, stated). No statement in the chapters read declares a local name (an absence).
- The nondeterminism the book offers is demonic throughout: wp asks every computation to reach the goal (Ch.7,
  stated). The words angelic and demonic do not occur in the chapters read.
- The book does not tie conjunctivity to proving a postcondition one conjunct at a time (an absence in what was
  read); that link is the oracle's inference.

**Dijkstra, _A Discipline of Programming_** (read: preface, Ch.2 to 12, 16, 26, 27; the foreword, Ch.0, Ch.1, Ch.13
to 15 and Ch.17 to 25 not read; scan conversion, some formulas garbled; confidence 85).

- Required of every statement (Ch.3, derived from what a weakest precondition means, stated): the excluded miracle,
  monotonicity, conjunctivity over two postconditions, and the one-way implication from a disjunction of wps to the
  wp of the disjunction. Equality for disjunction holds only for deterministic statements, and the book treats
  nondeterminism as the normal case. Continuity over a growing chain of postconditions is proved for every construct
  and judged essential, because it excludes a statement that always terminates yet picks among unboundedly many
  outcomes (Ch.9, stated).
- A rule that builds new constructs must yield only transformers with the four Ch.3 properties, or its predicates no
  longer read as a postcondition and its weakest precondition (Ch.4, stated); continuity joins only in Ch.9. The book
  gives no further reason for conjunctivity than its derivation (an absence).
- Names fixed for part of a computation, as the oracle sorted them: free variables, fixed for one run and open across
  runs (Ch.2, stated; "every value" is the oracle's reading); temporary constants, fixed for the whole task, with the
  universal requirement stated and met by never assigning (Ch.8); the earlier bound in the termination argument, read
  for every value and then removed through the decrease predicate (Ch.6, stated); block constants, program names set
  once by an initialising statement and read but not changed by inner blocks (Ch.10, stated), given no quantifier
  reading (an absence). Block constants are the book's only device that fixes a name partway through a program; the
  oracle reads them as program constants rather than logical ones, though Ch.10 links its constant marking to Ch.8's
  fixed quantities, whose meaning is universal (stated).
- Not found in what was read: a local statement that introduces a logical constant, or a name read as "some value" in
  an obligation. The definitions quantify existentially only over a guard's index and the repetition's iteration
  count, never over a state name (Ch.4); that the repetition's existential keeps conjunctivity because the
  approximations grow is the oracle's inference (Ch.9).
- No construct read fails conjunctivity, and by the Ch.4 rule one would be illegitimate (stated rule, applied by the
  oracle). The construct the book rejects is unbounded choice that always terminates, for breaking continuity (Ch.9,
  stated). That a statement whose wp is an existential over a fresh name keeps the excluded miracle, monotonicity and
  the disjunction property, but fails conjunctivity and so describes no mechanism, is the oracle's inference.
- On what a notation should offer: admit only constructs whose transformers keep the required properties (Ch.4); keep
  the mini-language's commitments to the few the author judged necessary (preface); the major design choices were settled by formal simplicity
  (Ch.27); constancy shown at a block's head, a marking whose removal leaves correct programs correct (Ch.10). All
  stated. Fixedness in a specification comes from the universal reading plus a ban on assignment, not from a
  construct (Ch.8, stated).
- Conjunctivity is used inside proofs to merge separately established facts (Ch.5, Ch.8), and Ch.16 checks one
  invariant conjunct apart from the rest, but the book never states a per-conjunct proof principle (an absence).

**Morgan, _Programming from Specifications_** (read: front matter, all 23 chapters, Appendices B and C, the index;
Appendix A and the bibliography not read; conversion from PostScript, not proofread; confidence 85).

- The device: a constant declaration does not run, so it must be gone before code, which is possible once nothing
  names it (Ch.6 §6.2.3, stated). Three laws introduce a constant, pin it with an equation in the precondition, and
  remove its block once unused; the pinning law is the one used most (Ch.6 §6.3, stated). The initial variable is
  itself defined as a constant block (Ch.8 §8.2), and two Ch.8 laws introduce a fresh constant: the composition law
  (Ch.8 §8.3) and a frame-expansion law set as an exercise (Ex 8.3, §8.5), both stated.
- What it does that a whole-specification constant and the initial variable cannot (rules stated, comparison the
  oracle's): it turns a precondition equation into a choice of value rather than a test, since an undeclared name
  there would strictly mean abort on mismatch (Ch.6 §6.2.3, stated); it carries an original value into a loop
  invariant, where initial variables are barred (Ch.5, Ch.6); it keeps an original value fixed across a split of a
  statement, where the initial variable would silently name the intermediate state (Ch.8 §8.3); and it names a value
  established partway through, such as the output so far or an expression over a local not yet declared at entry
  (the oracle's inference from Ch.14, 15 and 17).
- How often (the oracle's tally): about 7 of 23 chapters use one, about 4 of them introduced partway through a
  development; about 4 answers in Appendix B; none in Ch.7, 18, 20, 21, 22. A named recursion variant plays a similar
  role without being called a constant (Ch.13 §13.2 and later chapters, the oracle's reading).
- Lifetime (observed): carried for three or four steps from its introduction through the invariant, the loop and one
  refinement of the body, then removed; the two sorting chapters keep it for the whole development (Ch.10, 12). No
  example keeps one in code. Removal is applied silently after its first use (Ch.6, stated).
- No law moves a declaration outward or pushes it through composition, alternation or repetition (an absence across
  the whole book). Swapping a pinned constant for the initial variable is the definition read backwards (Ch.8 §8.1
  and §8.2, stated as a choice of style).
- Meaning: wp of a constant block is the existential over the constant of the body's wp (Ch.23 §23.3.5, stated),
  against a universal for a local variable; the book calls the definition less familiar, credits it to joint work with
  Gardiner, and notes that it fails Dijkstra's conjunctivity property, with nothing further on whether that matters
  or how to handle it (stated, and an absence).
- A constant declared outside a loop to hold the variant is chosen once for all passes, so the second pass aborts;
  the iteration law uses the initial variable instead (Ch.6 exercise and its answer, stated). A badly chosen split can
  leave a constant that never goes, so that branch never reaches code (Ch.8 §8.3, stated).
- Advice (stated): the composition law that introduces a constant is much more complicated than plain composition and
  is for cases that need it; lighter laws, one in Appendix B judged best for general use, manage without one (Ch.8
  §8.3, Appendix B). No advice on constants for teaching, tools or mechanised checking (an absence).
- Outer and inner alike: a declaration at the outermost level gets the same existential meaning as an inner one, and
  the book never says how a free, undeclared name is quantified in a law's side condition (stated and an absence). So
  this project's universal reading of whole-specification constants is not Morgan's; when a precondition equation
  pins the constant, the two readings give the same obligations, and they part only when it is left open (the
  oracle's inference).
- Follow-up on miracles (re-read: Ch.1, 6, 17, 19, 23 in full, Ch.2's opening; confidence 80). The book admits
  specifications whose wp of false is not false: it defines feasibility, notes that infeasible programs are
  traditionally called miracles, names the best of its extreme programs, and uses deliberately infeasible commands as
  tools in data refinement (Ch.1 §1.7 and §1.9, Ch.17 §17.3, Ch.23 §23.3.6, stated). No code refines a miracle, so
  they may appear in developments and never in code; the book reads Dijkstra's excluded-miracle law as the requirement
  that code be feasible, and skips feasibility checks at intermediate steps because an infeasible program yields no
  code rather than wrong code (Ch.2 §2.1, Ch.23 §23.3.6, stated). A command that breaks a type declaration becomes a
  miracle under it, so a type error surfaces as an infeasible command, and the book places that check at the end of a
  development (Ch.6 §6.6, Ch.23 §23.3.11, stated).
- The book names two departures from Dijkstra's requirements: the excluded miracle demanded of code only, and
  constants failing conjunctivity (Ch.23 §23.3.5 and §23.3.6, stated); it gives no overall list of which properties
  survive (an absence). A constant block and a specification statement are each said to be not code (Ch.6 §6.2.3,
  Ch.1 §1.5.2, stated), but the book never classes them as one kind of departure (an absence). The oracle's reading:
  a specification is refined away, a constant block is dropped once unused; a constant block around feasible bodies
  stays feasible, so its departure is conjunctivity, not miracles; it is closer in kind to a local invariant, another
  declaration that serves the development and must go before code.

**Gries, _The Science of Programming_** (read: front matter, Ch.4, Ch.6 to 23, Appendix 2; Ch.1 to 3, Ch.5 and
Appendices 1, 3, 4 not read; the store holds no answer pages; confidence 85).

- Required of every command (Ch.7, stated): the excluded miracle and conjunctivity over two goals are axioms, each
  first motivated from the informal meaning of wp; monotonicity and the one-way disjunction law follow. A notation
  defined by wp should admit commands that can be run, and it would be desirable for it to reject those that cannot;
  the firm duty is that each new command be shown to obey both axioms (Ch.7 to 11, stated).
- Names fixed for part of a development (the grouping is the oracle's):
  - a whole specification or procedure body, through universal closure (Ch.4 §4.5, Ch.6 §6.2, Ch.12, stated); at a
    call the body's closed triple lets each such name be replaced by a fresh name or an expression (Ch.12, stated);
  - one segment in mid-derivation: a name for a value before the segment, the segment specified to keep it, and the
    precondition's equation used to rewrite the name away, so the code never mentions it (Ch.9 §9.2, stated; that the
    universal reading applies there is the oracle's observation);
  - the bound's value across one iteration, by a copy that exists only in the obligation, or in the proof by a free
    name for every value (Ch.11, stated);
  - a name for the answer the program must compute, defined by the problem and fixed from the start, whose existence
    the problem gives, used in the result, the invariant and the bound but barred from guards because code may not
    name it (Ch.16 §16.4, stated); the book says nothing about quantifying over it, and a universal reading is the
    oracle's inference.
- No command has a wp that is an existential over a state name or fails conjunctivity; the repetition's wp quantifies
  existentially over an iteration count (Ch.11). The Ch.7 rule would bar a non-conjunctive one as a command; whether
  such a transformer could serve as a reasoning device is never discussed (the oracle's framing). The one primitive
  choice is read universally (Appendix 2, stated). Universal binding appears in the main text (the closure in Ch.6
  §6.2, the result values in the procedure-call theorem of Ch.12, the choice command in Appendix 2); comparing the two
  bindings for a precondition's name is set as an exercise (Ch.7, Ch.12), and a Ch.9 exercise gives the forward rule
  for assignment with an existential over the starting value. The oracle notes that when the name
  is absent from the command and the goal, the universal reading of a precondition equals an existential antecedent,
  which is where the two coincide (the oracle's inference, from the predicate calculus).
- On what a notation should offer: commands must be implementable and obey both axioms (Ch.7); capitals for values
  before and after are a convention (Ch.6); quantified predicates over infinite ranges stay out of executable text,
  because they cannot always be computed (Ch.4 §4.5). All stated. The book discusses refinement of conditions and of
  commands (Ch.14, 18, 20) but never addresses local constant declarations, specification statements or a refinement
  calculus (an absence).
- The book proves goals one conjunct at a time throughout (Ch.12, 14, 16, 19, 20) but never names conjunctivity as
  the reason (an absence).

**Dijkstra's EWD manuscripts** (read in full: EWD361, 372, 413, 418, 472, 550, 563, 574, 581, 592, 597, 636, 813,
816, 821, 835, 1060, 1300; the other 26 manuscripts with a body not opened, essays by their titles; EWD360 has no
text; several are unproofread transcriptions; confidence 80).

- Required of every construct, with the position moving over the years (stated): in 1973 every way of building a
  transformer must keep the excluded miracle and exact distribution over a binary conjunction and a binary
  disjunction, grounded in a deterministic machine (EWD372: A simple axiomatic basis for programming language
  constructs, 1973); from 1973 to 1975 conjunctivity and the excluded miracle stay, monotonicity is listed, and
  disjunction is weakened to one direction because of nondeterminism (EWD418, 1973; EWD472: Guarded commands,
  non-determinacy and formal derivation of programs, 1975); in 1982 conjunctivity is graded and proved construct by
  construct, wp over non-empty collections and wlp over all (EWD813: About predicate transformers in general, 1982;
  EWD816: Weakest preconditions, liberal and not, 1982; EWD835: Lecture notes "Predicate transformers" (Draft), 1982).
  The excluded miracle is never dropped; no continuity requirement was found (an absence).
- EWD372 turns down three candidate constructs: one that negates a transformer, for breaking the excluded miracle;
  one that takes the conjunction of two transformers, for breaking disjunction; and one that takes the disjunction of
  two transformers, for breaking conjunction (stated). A transformer that may break the excluded miracle is used once
  as a reasoning aid inside a proof about recursion, never as a statement (stated). The oracle reads the rejected
  disjunction as today's angelic choice, and a wp that is an existential over a name as that same disjunction taken
  over the name's values (inferred); nothing read readmits it.
- No manuscript read treats useful miracles, infeasible specifications, angelic choice, the refinement calculus,
  specification statements, or Back, Morris, Morgan or Nelson (an absence).
- Names for fixed values: universal for fixed quantities (EWD413); the existence of values for an inner call's free
  names, possibly depending on the outer ones, is a proof obligation at the call, not part of a statement's wp
  (EWD372, stated; the second half is the oracle's reading); a name defined by an equation over ghost strings is
  introduced in post-assertions (EWD550: A more formal treatment of a less simple example, 1976, stated), and that it
  appears nowhere outside assertions is observed; fresh names for substitution are bound universally (EWD821, EWD835). No program text introduces a local
  fixed-but-unknown name (an absence).
- On notation and tools (stated): a new construct means a new way of building transformers, and only those that keep
  the required properties are allowed (EWD372); the deliverable is program, specification and proof, and Hoare's
  original inference rules are to be absorbed into the predicate calculus or proved as theorems (EWD1060: Predicate
  Calculus and Program Semantics (course introduction), 1989).
  None addresses a checker offering a local existential name (an absence).
- EWD1060's introduction asks whether a triple whose postcondition is a conjunction is equivalent to the pair of
  triples for its conjuncts, and whether that extends to universal quantification, without answering there (stated).
  The oracle notes that the equivalence holds exactly when wp is conjunctive, so a non-conjunctive statement would
  make proving a postcondition conjunct by conjunct unsound (inferred).

## Analysis

Claude's reading of the round, 2026-11-30.

- The four entries agree on meaning and differ on representation: two declare (Morgan's `con`, Dijkstra's block
  constants), EWD372 makes free variables a separate kind without a declaration, and the rest rely on convention. A
  builder can follow either: a separate kind lets it refuse a constant in code, which Morgan requires before code;
  convention cannot tell a constant from a program variable the program happens not to assign.
- A program value assigns its variables freely, so the TypeScript surface's answer (unassignable parameters) does not
  carry over. Specification statements are where the need shows first: Morgan's initial variable exists for
  statements that change their own inputs, and M001 builds specification statements and checks partly refined
  programs against them (first-slice spec, story 57).
- What `check` does follows from the settled meaning. Every decider treats a constant as universally quantified:
  the rule decider keeps it as a free symbol; z3 gets it as an unconstrained symbol, so a satisfying assignment of
  the negated obligation is a counterexample that includes the constants' values; domain checks and sampling generate
  its values with the state's. The interpreter needs values to run: from the precondition's equations where they fix
  the constant, otherwise supplied by the caller. This is Claude's design, not a source's.
- Morgan's `con` block declares a constant mid-program with an existential wp and costs wp its distribution over
  conjunction (Ch.23 §23.3.5). Nothing M001 checks needs one; leaving it out departs from Morgan and is recorded as
  such.
- Row 5 round, Claude's reading. The sources split along one line. Dijkstra (EWD372 onward, _A Discipline of
  Programming_ Ch.4, _Predicate Calculus and Program Semantics_ Ch.7) and Gries (Ch.7) admit no statement whose wp
  fails conjunctivity, and EWD372 rejects, by its formula, a construct that takes the disjunction of two transformers;
  that an existential over a name amounts to that construct is the EWD oracle's inference. Where they need a name for
  a value established partway, they keep it in assertions or proof obligations, pinned by an equation or read for
  every value (EWD372, EWD550, Gries Ch.9 §9.2); a name for the final answer, fixed from the start, stays out of
  guards (Gries Ch.16 §16.4). Morgan uses the existential `con` block freely during development, always removes it
  before code, and notes its conjunctivity cost once without discussing it. M001 already takes one of Morgan's
  departures, miracles in specification statements, confined to developments.
- The conjunctivity cost is concrete for a checker. If the simplifier or a decider splits a postcondition into
  conjuncts, which conjunctivity licenses, that split is unsound inside an unpinned `con` block (EWD1060's question
  and the oracle's answer); whether M001's published laws include the split is not yet decided.
- The two readings coincide when an equation in the block's precondition pins the constant: the existential then
  collapses by the one-point rule to substituting the pinned expression, which distributes over conjunction and keeps
  the excluded miracle (the Morgan and Gries oracles' inference, checked by Claude). A block whose constant is set
  from an expression on entry is therefore conjunctive and feasible. It is Morgan's block with his most-used law
  applied at once, it matches the book's block constant set by one initialising statement (_A Discipline of
  Programming_ Ch.10) except that code may not read it (row 1), and it does Gries's pinned segment name as a
  construct. The unpinned, freely chosen constant is the only part Dijkstra's rule excludes.
- Naming: Morgan's "logical constant" is a source term and free to use. Ticket 38 already chose `entry` for a starting
  value on the TypeScript surface, so the same word in the builder keeps one name per concept.

## Comments

## Answer

Decided by Lars on 2026-11-30, one row at a time; each ruling is quoted in the brief's row.

1. **A logical constant is a kind of its own in the `calculus` builder**, apart from program variables: refused as
   an assignment target and anywhere in code (statements and guards), allowed in predicates, invariants and
   specifications. An obligation that names one holds for every value of it, and substitution for a program variable
   leaves it untouched. "T43R1: OK".
2. **A specification statement names a changed variable's starting value with `entry(x)`**, allowed only in its
   postcondition, meaning a fresh logical constant equated with `x` in the precondition (Morgan Ch.8 §8.2), with
   Morgan's wp for the statement (Ch.23 §23.3.2). "T43R2: OK".
3. **Vocabulary.** The glossary gains "logical constant" and "entry value", each with its _Avoid_ list; the builder
   names are `constant('X')` and `entry(x)`; in `gcl` text both enter as holes, with no new keyword and no `x0`
   convention. "T43R3: OK".
4. **Logical constants ship in M001**: the builder kind, `entry` in specification statements, `check` treating
   constants as holding for every value in every decider (the rule decider keeps a free symbol, z3 an unconstrained
   symbol, domain checks and sampling generate its values), and the interpreter taking their values from the
   precondition's equations or from the caller. "T43R4: OK".
5. **No `con` block.** Morgan's unpinned, existential `con` block is out entirely, recorded as a departure from
   Morgan: Dijkstra and Gries admit no statement whose wp fails conjunctivity. No pinned block is planned either: a
   value established partway through is named by a local variable assigned once, as Dijkstra copies inputs into
   working variables. "T43R5: OK", after Lars asked "What would Dijkstra and other oracle sources recommend?", "Is
   the question whether leave it out entirely or defer it to a later milestone?", "What would Dijkstra do?" and "Is
   E compatible with other ticket decisions across the composition map?".

What this changes:

- M001's scope and success criteria gain rows 1, 2 and 4, and M001's open question on logical constants closes.
  Under gsd-path that is a change to an approved roadmap, so the roadmap goes back to Lars for approval.
- The spec places logical constants in step 1, and `GLOSSARY.md` gains the two terms.
- The `calculus` docs credit Morgan for the logical constant and the initial variable, and record leaving out the
  `con` block as a departure from Morgan with Dijkstra's and Gries's reason (Claude's note, for the milestone's docs).
