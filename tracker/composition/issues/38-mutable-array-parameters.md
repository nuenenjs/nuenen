# Mutable array parameters

Type: prototype
Status: claimed
Blocked by: 32

## Decision brief

Written 2026-11-28 by Claude from this ticket's own body; last revised 2026-11-28. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

First draft, before the oracle round: every cell marked "gap" is a question not yet sent.

### What is already settled

1. Stores go only into a local array the function makes and returns; parameters stay unassignable. Lars, 2026-11-28,
   on [ticket 32, "Element assignment"](32-element-assignment.md): "T32R1: OK", "T32R2: OK".
2. Mutable array parameters are not ruled out. Lars, 2026-11-28: "Personally, I am generally in favor of
   read-only/immutable arrays and OK with them as a limitation in Nuenen but performance-sensitive programs may call
   for mutable arrays which is a reason to not rule them out."
3. Array questions default to `BigInt64Array`, and say where `bigint[]` changes an option. Lars, 2026-11-28.
4. A distinctness premise makes the aliased program provable and fast; without it the obligation is refuted, as
   JavaScript's own run is (measured, ticket 32's spike, part 3).
5. `old` is not in the contract vocabulary, because unassignable parameters name the entry value
   ([ticket 20, "The shape of contract calls"](20-the-shape-of-contract-calls.md)).

### The reframing

The question reads as one yes or no. It is four choices that can be taken apart: whether to admit the form at all and
when; how a program marks a parameter as changed; what names the entry value; and how distinct arrays are guaranteed,
in the proof and at a call from outside the subset. A yes to the first with no answer to the other three is not a
design (Claude's reading).

### What the decision turns on

| Choice             | Forms on the table                                                                            | Gap                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Admit, and when    | Never; later, after the read-only steps ship; in the first version                            | Whether any source treats the in-place form as required, optional or a risk      |
| Marking the change | The type annotation (`readonly bigint[]` against `bigint[]`); a type alias; a contract call   | What the sources' parameter kinds are; what TypeScript offers for a typed array  |
| The entry value    | `old(a)`; a never-assigned name bound at entry; a second, read-only parameter                 | What each source uses, and what it costs at run time (a copy of the contents)    |
| Distinct arrays    | A rule on the call's arguments in `lower`; a `requires`; a run-time check; refuse two mutable | What each source's rule is; what a sound run-time check on two typed views costs |

### What each source gives

Gap: no entry has been asked the four questions. Ticket 32's consults give a starting position for seven entries
(its table, gated there for ticket 32's claims, not for these): Gries names entry values by never-used identifiers
and states disjointness as a rule's hypothesis; _Hints on Programming Language Design_ prefers in place for large
data and wants variables disjoint; Morgan's value parameters are local copies; Rosenblum notes that the entry value of
a pointer needs a copy of the contents; Dahl and Hoare change fixed local arrays in place and return none.

### What only Lars can decide

Rows are not written yet: each waits for its gap above. Expected rows (Claude's guess at the shape, not a finding):
whether and when to admit the form; the marker; the entry-value name; the distinctness rule; the fork between
`BigInt64Array` and `bigint[]`.

### What belongs to other tickets

[Ticket 20, "The shape of contract calls"](20-the-shape-of-contract-calls.md) owns the contract vocabulary, which an
entry-value name would extend. [Ticket 30, "Calls across modules and the callee's
standing"](30-calls-across-modules-and-the-callees-standing.md) owns what a call from outside the subset may assume.
Ticket 10's run-time layer owns checks where `lower` does not run.

## Question

[Ticket 32, "Element assignment"](32-element-assignment.md) admits stores only into a local array that the function
makes and returns; parameters stay unassignable, as
[ticket 20, "The shape of contract calls"](20-the-shape-of-contract-calls.md) decided. Should a function also be able
to store into an array parameter in place? If so:

- How does a consumer program choose between a read-only and a mutable array parameter?
- What names the entry value of a changed array in `ensures`, now that ticket 20 dropped `old`?
- How is aliasing between two array parameters refused, in the proof and for callers outside the subset?
- How do `bigint[]` and `BigInt64Array` differ here, and does the difference change which forms are offered?

Opened by Claude on 2026-11-28 while resolving ticket 32, after Lars's "T32R2 follow-up: OK" on the recommendation to
give this question a ticket of its own.

## What is known

- Lars, 2026-11-28: "Personally, I am generally in favor of read-only/immutable arrays and OK with them as a
  limitation in Nuenen but performance-sensitive programs may call for mutable arrays which is a reason to not rule
  them out." He also asked whether data types or package APIs should let a consumer program choose between mutable and
  immutable arrays.
- Lars, 2026-11-28, on the two array forms: "while we default to the `BigInt64Array` we already made, the choice is
  kept open in `bigint[]` significantly changes the option or a recommendation of a ticket/row/question.", corrected
  the same day: "\"the choice is kept open **in case** ...\" is what I meant". This ticket is one where the array form
  may change an option.
- Ticket 32's brief lists the in-place form with its sources and prior art, and its spike refuted an aliased program
  and proved it with a distinctness premise (measured). Its consults are the starting point; a round on every store
  entry is still owed for the four questions above.
- Mutable array parameters are additive to ticket 32's decisions: no program that returns a local array would change
  (Claude's inference).

## Spike (2026-11-28)

`.scratch/spikes/38-mutable-array-parameters/`, on Node.js 26.13.1 and TypeScript 6.0.3. All measured.

- **Marking a plain array.** `readonly bigint[]` refuses an element store and every mutating method, and is not
  assignable to `bigint[]`.
- **Marking a typed array.** The standard library has no read-only `BigInt64Array` type, and `readonly BigInt64Array`
  is a compile error. `Readonly<BigInt64Array>` refuses an element store but still accepts `fill`, `set`, `sort`,
  `reverse` and `copyWithin`, and is assignable to a plain `BigInt64Array` parameter. An interface of Nuenen's own
  with a read-only index signature and `length` refuses the store, accepts a `BigInt64Array`, and is not assignable
  back to one. So for a typed array the type checker alone does not keep a read-only parameter unchanged; `lower`
  would have to refuse the mutating methods and the escape itself (the last clause is Claude's inference).
- **Shared storage.** Two `subarray` views of one `BigInt64Array` are different objects, and a store through one
  shows through the other; so does a store through a `Uint8Array` over the same buffer. `slice` copies. Adjacent
  views of one buffer share nothing. For `bigint[]`, two names share storage exactly when `a === b`.
- **A sound check for typed arrays** compares the buffers and then the byte ranges, and must treat an empty view as
  overlapping nothing; the first version of the check got that case wrong. It cost 20 ns a call against 1.7 ns for
  `a === b` (one run of 5 million calls each, so a rough figure, not a benchmark).

## Oracle round (2026-11-28)

One call per entry, each asked the same five things: parameter kinds, the name of the entry value, aliasing between
arguments, read-only against changeable with efficiency, and anything else on changing an array argument in place.
Stated and inferred are the oracle's marks unless a clause says otherwise.

**_Hints on Programming Language Design_** (whole entry read).

- Parameter kinds: it compares FORTRAN's parameters with ALGOL 60's value and name parameters, rates the value
  parameter highest, and faults FORTRAN because a call does not show which parameters carry values in, out, or both
  (§10, stated). It proposes no scheme of its own (stated) and never says which kind may change an array argument;
  that the complaint presupposes parameters that carry results out is the oracle's inference.
- Entry value: silent.
- Aliasing: distinct variables must never share storage, and references break that promise (§8, stated). Passing one
  variable for two formal parameters of one call breaks disjointness; standard FORTRAN forbids it, and implementations
  seldom enforce the ban at compile time or at run time (§10, stated). Errors should be impossible to write or caught
  by the compiler, and otherwise cheap to detect at run time, with the procedure interface checked most strictly at
  compile time (§2, §10, stated). Which of these handles the passed-twice case it does not say (the oracle's
  inference: forbidden by the language, enforcement wanted). Overlap with a non-local variable and parts of one array
  passed separately: not addressed.
- In place: updating is cheaper for large operands because the result reuses an operand's storage, and such updates
  deserve their own notation (§6, stated). Checks stay in production (§3.2, stated). It never sets in-place updating
  against safety or ranks them (stated as absent; that it sees no conflict while updates are explicit and variables
  disjoint is the oracle's inference).
- Also: a procedure's effect on its parameters should be easy to see and hard to get wrong (§10, stated); a feature
  should leave no trap that a compiler cannot catch (§12, stated).

**Hoare, _Procedures and Parameters: An Axiomatic Approach_ (1971)** (whole paper read; it has no section numbers,
so the oracle cites printed pages; the rules on p.106, the recursion and adaptation rules and three appendix rules were
checked against the PDF, the rest of the scan conversion was not).

- Parameter kinds: two, written as two lists in the declaration. One list holds the variables the body may change,
  the other everything else the body uses; at a call the first takes variable names and the second any expressions
  (p.105, stated). The call rules are an invocation rule, a substitution rule and an adaptation rule (p.106, p.110,
  stated). The rules say nothing specific about arrays.
- Entry value: no device (stated as absent; no example needs one). That the adaptation rule's extra variables could
  serve as logical constants for it is the oracle's inference.
- Aliasing: the substitution rule is unsound when a variable occurs more than once among the arguments. Every changed
  argument must be distinct from the others and occur in none of the read-only argument expressions (p.106, with a
  counterexample on p.107; the appendix builds the condition into its conventions; stated). Non-local variables get
  no separate condition: the paper assumes every non-local variable of the body is a parameter, and claims that costs
  no generality (stated). The condition is called easy to test, and a language standard should leave a call that
  breaks it with undefined effect (stated); who checks, and when, it does not say (that a compiler could, because
  changed arguments are plain names, is the oracle's inference). Two elements of one array, or an array with one of
  its elements: not analysed. Its closing remark joins two existing disciplines, standard FORTRAN's distinct changed
  parameters and the ALGOL 60 subset's rule that a changed parameter is an unsubscripted identifier (p.115, stated).
- In place: under the distinctness condition, copying a changed argument in and out and passing its address behave
  alike, so an implementation may choose per procedure and per parameter type; the address methods are favoured for
  arrays, to avoid the copy (pp.112-115, stated). The paper's argument is that easy proofs and efficient code go
  together when the programmer keeps the discipline (p.102, stated).
- Silent on: which elements of an array a body leaves unchanged; pointers; run-time checks.

**Gries, _The Science of Programming_** (Ch.5, 6, 9, 12 with its exercises, 16 and 18 read in full; 18 of 27 parts
unread, among them Ch.19, 20 and 22; the Ch.12 theorem formulas are garbled in the conversion and were rebuilt by the
oracle from the prose and worked examples).

- Parameter kinds: four, value, value-result, result and reference (Ch.12, stated). A value array is changed only
  as a private copy. A call means: copy the value and value-result arguments in, run the body, copy the value-result
  and result parameters back, left to right (stated). The general call rule (Theorem 12.2.1) allows an array element
  as a changed argument; a simpler rule (12.2.12) needs the changed arguments to be distinct plain identifiers and
  carries an unchanged predicate across the call (stated). The chapter is optional, assumes no recursion, and the rest
  of the book does not use it formally (stated).
- Entry value: an identifier that never occurs in the program, fixed in the precondition and used in the
  postcondition; logical only, never a program variable, with no run-time cost mentioned (Ch.6, Ch.12, stated). The
  author finds the extra name a nuisance for value parameters and relaxes the rule under conditions (Ch.12 §12.4),
  and writes one invariant in English to avoid naming the array's starting value (Ch.18, stated). That the cost it
  cares about is clutter is the oracle's inference.
- Aliasing: with copying kinds the general rule needs no distinctness, because the copy back is a multiple
  assignment whose meaning for repeated or overlapping targets is already defined (Ch.9, Ch.12, stated). With
  reference parameters the body's proof presumes its parameters occupy separate locations, and the rules take
  disjointness of the changed arguments as a hypothesis, with a notation for it: distinct identifiers are disjoint,
  and two elements of one array are disjoint exactly when their indices differ (Ch.12 §12.3, stated). Whoever proves
  the call discharges the hypothesis; the language does not enforce it (stated). A whole array passed together with
  one of its elements is not treated in the chapters read (that the two overlap under the notation is the oracle's
  inference). Several exercises pose aliased calls without solutions.
- Read-only: no attribute for a reference that must not change. What exists is the value kind, which copies, and a
  specification word for variables the program must leave alone (Ch.6, stated). §12.4 lets a postcondition mention a
  value parameter when the body never assigns to it and its writes leave the value arguments untouched (stated).
- Efficiency: copying costs memory and time that grow with the argument; a reference costs a constant at the call
  and an indirection at each access. For arrays the book favours the reference, as a faster stand-in for
  value-result that is valid only under the disjointness conditions (Ch.12 §12.3, stated).
- Rearranging programs: specified by a permutation of the entry value plus a shape condition (Ch.6, Ch.16, stated).
  A procedure that exchanges two equal-length sections takes the array by reference and the bounds by value; that
  the sections do not overlap and the rest is unchanged is assumed informally (Ch.16, stated). Quicksort and the
  section swap pass the whole array plus bounds, so the disjointness conditions are never exercised on them (Ch.18;
  the remark is the oracle's).

**Morgan, _Programming from Specifications_** (Ch.5, 6, 8, 10, 11, 12, 13 and 23 read in full; Ch.9 on sequence
types and Ch.16 on modules among the 19 parts not read; the conversion is unchecked against page images).

- Parameter kinds: value, result and value-result, each defined as a local block with a fresh local variable and a
  copy in, out, or both (Ch.11 §11.2, §11.4.1, §11.6, stated). A changed argument must be a plain variable
  (§11.4.1, stated). Passing by reference is shown and rejected (§11.8, stated). Each copying kind also has a
  weakest-precondition meaning; reference has none (Ch.23 §23.3.8, stated).
- Entry value: a zero-subscripted name in a postcondition, defined as shorthand for a fresh logical constant fixed in
  the precondition; logical, not code, and allowed in postconditions only (Ch.5 §5.3.1, Ch.8 §8.1 to §8.3, Ch.6
  §6.2.3, stated).
- Aliasing: formals may not repeat, and under result passing the arguments must differ from one another, because of
  the copy out (§11.4.1, stated; that this carries over to value-result is the oracle's inference). The laws' side
  conditions keep the other changed variables apart from formal and argument (stated). By reference is called
  dangerous: with one variable passed for two reference formals, a valid reordering of the body changes the outcome;
  aliasing also arises when the argument is a global the body uses (§11.8, stated). Without aliasing, reference
  coincides with value-result, and the book relies on that for practical use (§11.8, stated). An element as a changed
  argument, or an array with one of its elements: not treated.
- Efficiency: reference tends to run faster and is what most languages offer (§11.8, stated). Nothing on the cost of
  copying a large array at a call.
- Rearranging programs: none takes the array as a parameter. The sort's frame holds the sequence, a logical constant
  records the collection of its elements, and the heap sort's sift procedure takes two index bounds by value while
  the sequence is a global named in its frame (Ch.10 §10.1, §10.7, Ch.12 §12.5, stated). That the book's pattern is a
  global in the frame plus value indices is the oracle's inference.

**Rosenblum, _A Practical Approach to Programming With Assertions_ (1995)** (whole paper read; the fault tables in
§IV are garbled in the conversion).

- Entry value: an operator applied to an expression, which is then evaluated in the state the function had at entry
  (§II-A, stated). Each use is compiled into a temporary filled at the very start of the body (§II-C, stated).
  Applied to a pointer it saves the pointer, not the data behind it; to keep the data, the writer of the assertion
  applies it to an expression that makes a copy, and the tool frees that memory at exit (§III-A.5, stated). That the
  writer therefore decides how much is saved is the oracle's inference. No cost figure for the operator alone; the
  paper's overall claim is negligible overhead (§IV, §V, stated), and it does not discuss copying a large array.
- Changed arguments: the paper classifies interface assertions, among them a postcondition relating the exit value
  of a reference argument to its entry value, a frame assertion that a reference argument or a global is left
  unchanged, and range constraints on indices (§III-A.2, §III-A.5, §III-A.6, stated). Proof systems usually derive
  frame conditions; run-time checking needs them written out, as a comparison of the entry copy with the data at
  exit (§III-A.5, stated). Its sort returns a separate array, so it shows no postcondition for an array sorted in
  place (the oracle's inference).
- Aliasing: one example's precondition requires its two pointers to differ; the paper gives no reason, has no
  assertion class for distinct arguments, and is silent on overlapping storage (§II-A, §III-A.8, stated as found).
- Field data: all 19 faults found after release in one system were interface faults; assertions caught 8 and
  unwritten ones could have caught 6 more (§IV, stated). None is described as a function wrongly changing an array
  it was handed (stated as absent).

**Meyer, _Applying "Design by Contract"_ (1992)** (whole article read, sidebars included; it has no section numbers,
so the oracle cites journal pages).

- Entry value: `old`, allowed in postconditions only, meaning the value an expression had when the call began; the
  one example applies it to an integer attribute (pp.42-43, p.45, stated). What it may be applied to, what it costs
  at run time, and whether it keeps a reference or a copy: silent.
- Changed arguments: a routine works on the object the call is made on, yet the example's postcondition also
  promises a change to the object passed as argument (p.42, stated). That a contract may therefore promise a change
  reached through an argument is the oracle's inference; the article states no rule. A function used inside an
  assertion must change nothing (p.45, stated).
- Aliasing: silent. The example's precondition asks only that the argument is not void, and does not exclude the
  argument being the object itself (the oracle's observation).
- What stays unchanged: silent; no frame clause.
- Failure partway: after an exception a routine must restore the class invariant, not the state it had at entry;
  restoring the entry state is called impractical where efficiency matters (p.43, pp.49-51, stated). That an
  in-place change may then be left half done but consistent is the oracle's inference.

**Dijkstra, _A Discipline of Programming_** (Preface and Ch.8, 10, 11, 13, 14, 26, 27 read in full; Ch.0 to 7, 9,
12 and 15 to 25 not read, so absences hold for the chapters read; the conversion is not proofread).

- No procedures: the language leaves them out on purpose (Preface, Ch.27, stated). Their place is taken by an inner
  block that lists every name it uses, with two marks on each: where the name comes from (private, inherited and
  first given a value here, or inherited already holding one) and whether this block may change it (Ch.10, stated).
  A changeable outer variable may be inherited as changeable or as constant; an outer constant only as constant
  (stated). The book's rearranging programs inherit their array as changeable and its size as constant (Ch.13, Ch.14,
  stated). That an inherited name is the nearest thing to a parameter, bound by name, is the oracle's inference.
- Read-only: a block may inherit a variable to look at only. Two reasons: a reader hunting for what changed a
  variable can skip every block that holds it as a constant, and inside the block the fixed input is part of what
  the block achieves (Ch.10, stated). Dijkstra calls the two-way mark somewhat arbitrary and finds a finer mark
  worth having, one that names which changing operations a block may use, with constant as the case that permits
  none (Ch.10, stated).
- Entry value: quantities held fixed are program names the program never assigns, with capital-letter constants
  carrying inputs (Ch.8, Ch.10, stated). For arrays no named entry value was found in the chapters read; Ch.13 and
  Ch.14 state their postconditions in prose (stated as found). Rearranging programs change the array only by
  exchanging two elements, which keeps the collection of contents without naming the original (Ch.13, Ch.14, stated;
  that this is the finer mark at work is the oracle's inference).
- Aliasing: the book gives up the view of an array as a set of subscripted variables, because the assignment rule
  cannot tolerate doubt about whether two targets coincide; the whole array is one variable changed through named
  operations (Ch.11, stated). Every name in a block has one meaning and listed names differ (Ch.10, stated). That two
  names can therefore never denote one array is the oracle's inference; the book never discusses aliasing as a topic.
- Copying: no general array assignment, because it would make a possibly huge copy look as cheap as a scalar
  assignment; arrays are built by small steps whose costs are assumed roughly alike (Ch.11, stated).

**Hoare, _Notes on Data Structuring_** (whole monograph read).

- Parameters: no section discusses parameter mechanisms for structured values or compares updating an argument in
  place with returning a new value (stated as absent, §2.2, §6.1, §8.1, §9, §11, §12 searched). Nearest: a recursive
  procedure changes two non-local set variables and must leave them as it found them, saving and restoring what it
  removes (§11.1, stated).
- Entry value: no notation. Every update is written as a new whole value computed from the old one (§6.1, §12.4,
  §12.6, stated).
- Sharing: a choice of representation only, never visible in the program. A jointly held copy must not be
  selectively updated; in principle all values are disjoint, and sharing must be avoided wherever the shared part
  might be updated through one of its holders (§2.3, §6.2, §9.1, stated). The restriction falls on whoever chooses
  the representation; the monograph proposes no language rule against aliasing because its abstract language has no
  references (stated).
- Efficiency: assignment copies the whole value in concept; for large values, selective updating is the standard
  efficient operation, and whole-value operations are to be replaced by it as a design step (§2.2, §8, §8.1, §6.1,
  stated). However small the part updated, the whole variable gets a new value in concept (§2.2, §6.1, stated).

**Dahl and Hoare, _Hierarchical Program Structures_** (whole monograph read).

- Access to a changed array: three routes. As a parameter: arrays pass by reference by default, and the opening
  matrix product writes into an array it received, the only in-place update of an array parameter in the text and
  one with no conditions attached (§2.2, stated; §3.1 calls the same mode "by name", unreconciled). As an attribute
  of the object whose own procedures change it: the route the text prefers, and it calls a free-standing procedure
  that receives the data an artificial split (§3.1, §4.2, stated). Through a reference or a non-local variable (§3,
  §4.1, stated). No read-only marking and no rule on what a procedure may do to an array parameter (stated as
  absent).
- Entry value: no device. A recursive rearranging procedure promises to hand the array back as it received it
  (§4.2, stated).
- Sharing: two objects are built over one array that the class only reads, without comment (§3.1, stated). What a
  procedure may assume when two parameters denote one array is never discussed, the matrix product included (stated
  as absent).
- Copying against in place: never weighed.
- That the monograph's model is "a changed array belongs to an object, and only that object's procedures change it"
  is the oracle's inference.

## Candidate answer (Claude's proposal, no oracle round yet)

- No array type of Nuenen's own. The parameter's type annotation carries the choice: `readonly bigint[]` is never
  stored into and names its entry value; `bigint[]` may be stored into in place. Read-only stays the default.
- TypeScript's standard library has no read-only typed-array type (not checked against the installed version), so a
  `BigInt64Array` parameter needs another marker: a type alias of Nuenen's or a contract call. Open.
- Two `BigInt64Array` views can share one buffer while being different objects, so distinctness is a comparison of
  buffers and ranges, where for `bigint[]` it is `a !== b` (Claude's inference from the language; to be measured in a
  spike).
