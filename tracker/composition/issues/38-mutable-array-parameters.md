# Mutable array parameters

Type: prototype
Status: resolved
Blocked by: 32

## Decision brief

Written 2026-11-28 by Claude from this ticket's own body; last revised 2026-11-28. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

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
6. Changing an array argument in place has a sound rule in the sources, and it carries a condition. Hoare 1971
   requires of every call that each changed argument is distinct from the other changed arguments and occurs in none
   of the read-only ones (p.106). Gries's hypothesis is narrower: the arguments passed by reference are disjoint from
   one another and from the arguments copied back; its read-only inputs are copied, so they fall outside it (Ch.12
   §12.3). Under each source's condition, changing in place and copying in and out behave alike (Hoare 1971,
   pp.112-115; Gries Ch.12 §12.3; Morgan Ch.11 §11.8). All per the oracle, stated.
7. No source treats the in-place form as required. Morgan reasons with copying parameters; it gives passing by
   reference a meaning as plain substitution, calls it dangerous, and accepts it where aliasing is absent (Ch.11
   §11.8); _A Discipline of Programming_ has no procedures (Preface, Ch.27). Per the oracle, stated.
8. In every source that proves programs, the entry value is a name outside the program: Gries (Ch.6), Morgan (Ch.5
   §5.3.1, Ch.8), EWD372, Nipkow (§3), von Oheimb (§3.1), America and de Boer (§3). The two sources whose assertions
   run have an operator, Meyer's `old` (pp.42-43) and Rosenblum's entry-state operator (§II-A). Per the oracle,
   stated. That none of the proving sources has an operator is an absence observed in the parts read, and the
   grouping into proving and running sources is Claude's.
9. An entry value that a running check reads needs a copy of the contents. Rosenblum says so for data behind a
   pointer (§III-A.5, per the oracle, stated); the spike measured the copy.
10. TypeScript alone cannot keep a `BigInt64Array` parameter unchanged (measured), so whatever marks a typed array as
    read-only, `lower` enforces it.
11. The store answers the four questions; no further entry is proposed. Three things no entry analyses are an array
    passed together with one of its elements, overlapping sections as separate arguments, and a frame over part of an
    array. Each is an absence the oracle observed in what it read: all three in Hoare 1971, the first in Morgan's
    Ch.11 and in the six chapters of Gries that were read (the rest were not), and the informal treatment
    of sections in Gries Ch.16. Gries gives the rule for two elements (Ch.12 §12.3).

### The reframing

The question reads as one yes or no. It is four choices that can be taken apart: whether to admit the form and when;
how a program marks a parameter as changed; what names the entry value; and how distinct arrays are guaranteed, in
the proof and at a call from outside the subset. A yes to the first with no answer to the other three is not a design
(Claude's reading).

### What the decision turns on

Two things that were decided for other reasons now pull against the in-place form.

- **The marker.** Step 5 already types a read-only typed array parameter as plain `BigInt64Array`
  ([ticket 32](32-element-assignment.md), body). If the type annotation carried the choice, that type would have to
  flip to mean "changed", and every step 5 program with it. For `bigint[]` nothing flips: read-only is already
  written `readonly bigint[]`.
- **The entry value.** In a proof it is a free name. As a run-time guard it is a copy, which costs more than the
  operation it guards on a typed array (measured: 5 to 50 times an in-place reverse) and is the very copy the
  in-place form exists to avoid.

### What each source gives

Every row is one oracle answer of 2026-11-28, detailed under `## Oracle round`, and each is gated before a row goes
to Lars. Eight verification tools are compared under `## Prior art`; they are not sources and are not gated.

| Source                                     | Changing an argument                                                                                      | Entry value                                                          | Distinct arguments                                                                                   |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Hoare, _Procedures and Parameters_ (1971)  | Two lists in the declaration: changed, and the rest; address passing favoured for arrays                  | No device                                                            | Distinct names required of every call; easy to test; a breaking call left undefined                  |
| Gries, _The Science of Programming_        | Four kinds; reference favoured for arrays                                                                 | A name never used in the program                                     | Hypothesis of the reference rules; two elements disjoint when their indices differ                   |
| Morgan, _Programming from Specifications_  | Copying kinds; reference called dangerous, sound without aliasing; sorts change a global in the frame     | A zero-subscripted logical constant                                  | Changed arguments differ; aliasing is the danger of reference                                        |
| _A Discipline of Programming_              | No procedures; a block marks each inherited name changeable or constant                                   | Never-assigned constants; none found for arrays in the chapters read | No aliasing between names found in the chapters read; an array is one variable, not subscripted ones |
| _Hints on Programming Language Design_     | A call should show which parameters carry values in, out, or both                                         | Silent                                                               | One variable for two parameters breaks disjointness; who enforces that, left open                    |
| _Notes on Data Structuring_                | No parameter mechanism discussed; selective update is efficient for large values                          | No notation                                                          | Sharing must stay invisible; never update a shared part                                              |
| Dahl and Hoare                             | Arrays by reference; prefers the array to belong to the object that changes it                            | No device                                                            | Never discussed                                                                                      |
| _Notes on Structured Programming_          | A level's shared variable; a parameter picks among variables of a type                                    | No device                                                            | Silent                                                                                               |
| EWD manuscripts (12 of 43)                 | No call rule with parameters; EWD340 would ban two or more results through parameters                     | Free variables; never-assigned constants                             | Not found                                                                                            |
| Meyer (1992)                               | One example's postcondition promises a change to an argument; no rule given                               | `old`, cost not discussed                                            | Silent                                                                                               |
| Rosenblum (1995)                           | Assertion classes for changed and for unchanged reference arguments                                       | An operator; contents need a copy                                    | One example requires two pointers to differ, without a reason                                        |
| von Oheimb (1999)                          | One value parameter; changes reach the caller through the result and globals (the oracle's reading)       | An auxiliary value holding the entry state                           | Silent                                                                                               |
| Nipkow (2002)                              | No parameters                                                                                             | An auxiliary state                                                   | Not treated                                                                                          |
| America and de Boer (1990)                 | No parameters                                                                                             | A variable outside the program text                                  | Not treated                                                                                          |
| Huisman and Jacobs (2000)                  | None changed                                                                                              | Silent                                                               | Silent                                                                                               |
| _The Emperor's Old Clothes_                | Silent; a general remark: a feature left out can be added later, one admitted too early cannot be removed | Silent                                                               | Silent                                                                                               |
| _Predicate Calculus and Program Semantics_ | No procedures, parameters or arrays found in the index or the chapters read                               | A quantified variable, no named device                               | Not found in the chapters read; each variable is one coordinate of the state                         |
| Spike (not gated)                          | Read-only markers in TypeScript 6.0.3                                                                     | Cost of the copy                                                     | A sound check for two typed views, and its cost                                                      |

### What only Lars can decide

Each row gives the effect of the two array forms. `BigInt64Array` is the default form.

1. **Whether to admit the in-place form, and when.**
   - (a) Not in the first version. The rows below record the intended design, and the form is built after the
     read-only array steps have shipped and [ticket 37, "Useful beyond integer
     algorithms"](37-useful-beyond-integer-algorithms.md) has its verdict.
   - (b) In the first version, as a step after element assignment.
   - (c) Never; arrays are changed only as locals.
   - Sources: no entry requires the form (settled item 7), several give it a sound rule (item 6), and _The Emperor's
     Old Clothes_ holds, of language features in general, that one left out can be added later once it is understood,
     while one brought in before it is understood can never be taken out (per the oracle, stated). The lecture does
     not speak of parameters; applying its remark to this decision is the oracle's inference.
     Lars's own position is settled item 2.
   - Array forms: no difference.
   - Recommendation: (a). It costs nothing now, and (b) adds a marker, an entry-value name and a distinctness rule
     to the first version's public surface before any consumer has asked for them (Claude's reading).
   - Ruling: (a). Lars, 2026-11-28, on the recommendation: "T38R1: OK".
2. **What marks a parameter as changed.**
   - (a) The type annotation alone. `bigint[]` may be stored into and `readonly bigint[]` may not. For a typed
     array the plain `BigInt64Array` would have to mean "changed", so step 5's read-only programs would need a new
     read-only type of Nuenen's own, and their existing annotation would change meaning.
   - (b) A contract call among the opening ones, `modifies(a)`. Types stay as step 5 has them, and a parameter not
     named there is never stored into.
   - (c) Both: `modifies(a)`, and for a plain array the type must also be `bigint[]`, which TypeScript demands
     anyway for a store.
   - (d) Added 2026-11-28 on Lars's question "Could/should we add a `ReadonlyBigInt64Array` type?": the type
     annotation alone, as in (a), with a read-only typed array type of Nuenen's own. `ReadonlyBigInt64Array` and
     `readonly bigint[]` are read-only; plain `BigInt64Array` and `bigint[]` may be stored into. Step 5 would
     annotate its read-only typed array parameters with the new type from the first version, and the first version
     would refuse a plain `BigInt64Array` parameter, so that the plain type stays free to mean "changed" later.
     Measured (spike, probe 3, TypeScript 6.0.3): a type derived from the standard one refuses the element store
     and the five mutating methods, hides the buffer, returns read-only views, is not assignable back to
     `BigInt64Array`, and accepts an ordinary typed array from a caller with no conversion. It is a compile-time
     check only; `lower` still enforces it.
   - Sources: Hoare 1971 separates changed parameters from the rest in the declaration; _A Discipline of
     Programming_ marks each inherited name changeable or constant in the block's heading, for the reader's sake
     (Ch.10); _Hints_ §10 wants a call to show which parameters carry values out. All per the oracle, stated. That
     JavaScript cannot mark this at the call is Claude's observation. `modifies` as a word is prior art's, not a
     source's.
   - Prior art: a contract clause naming the changed arrays in Dafny, ACSL, Why3 and Theorem; the parameter's type
     or mode in SPARK and Verus.
   - Array forms: this is the row where they differ. With `bigint[]` alone, (a) would need no new word.
   - Recommendation: (c). It keeps every step 5 program unchanged in both forms and puts the mark in the function's
     opening lines. Hoare 1971 puts it in the declaration's parameter lists and Dijkstra in the block's heading; a
     contract call is this project's analogue of both, not either source's form.
   - Ruling: (d), with no run-time-enforced variant for now. Lars, 2026-11-28, on that recommendation: "T38R2: OK.
     `readonly bigint[]` is also not enforced at runtime so `ReadonlyBigInt64Array` matches its precedence." The
     recommendation above, (c), predates option (d) and is superseded by it.
3. **What names the entry value of a changed array in `ensures`.**
   - (a) A named constant bound at entry by a contract call, for example `const a0 = entry(a)`, which the body never
     assigns and only contract calls may read.
   - (b) An operator in `ensures`, `old(a)`.
   - (c) No name: a function with `modifies(a)` may state only what holds of the final array.
   - Sources: every proving source uses a name outside the program (settled item 8); the two with running assertions
     use an operator (Meyer, Rosenblum). Ticket 20 dropped `old`.
   - Prior art: the proving tools read all use `old` and erase it, against the sources; SPARK's entry value is a
     constant declared at entry, which is (a)'s shape.
   - Cost: in the proof, none. As a running guard, one copy of the array per call until a production build removes
     the contract calls (measured; rough ratios in the spike). Under (c) a sort could not say that its result is a
     reordering of its input.
   - Array forms: the copy costs about 5 to 50 times the guarded operation on `BigInt64Array` and about 1.3 to 2
     times on `bigint[]` (measured, one run).
   - Recommendation: (a). It is the sources' device, it keeps ticket 20's decision against `old`, and the copy is
     a line of its own that a reader can see. _A Discipline of Programming_ Ch.11 asks that a costly copy not look
     as cheap as a scalar assignment, and meets that by admitting no general array copy at all; a call named for the
     entry value is weaker than that, and whether its name signals the cost well enough is a judgement (Claude's).
   - Ruling: (a). Lars, 2026-11-28, on the recommendation: "T38R3: OK".
4. **How distinct arrays are guaranteed.**
   - (a) A condition on every function with `modifies`: each changed array parameter shares no storage with any
     other array parameter. `lower` proves it at each call inside the subset, and a guard checks it at entry for
     calls from outside.
   - (b) A function with `modifies` takes exactly one array parameter, so there is nothing to compare.
   - (c) An explicit `requires` that the programmer writes, with a predicate of Nuenen's for it.
   - Sources: (a) adapts Hoare 1971's condition (p.106). Gries's hypothesis (Ch.12 §12.3) covers the changed
     arguments only, so comparing a changed array with a read-only one follows Hoare, not Gries. Hoare's condition is
     about variable names at a call, covers every changed parameter, and is called easy to test in that form. (a)
     restates it as "no shared storage", limits it to array parameters and checks it per function; that translation
     is this project's, and the storage check is not the easy one (the spike's first version was wrong). (b) is
     stricter than any source. Hoare 1971 would leave a breaking call undefined; a guard that throws is this
     project's own choice, in line with _Hints_ §2 and §10 (all per the oracle; the comparison is Claude's).
   - Prior art: SPARK, Verus and Why3 check it statically at every call, as (a) does inside the subset; Dafny,
     ACSL and Theorem leave it to a precondition, as (c) does; none takes (b), and none guards at run time.
   - Array forms: for `bigint[]` the guard is `a !== b`. For `BigInt64Array` it compares buffers and byte ranges,
     because two views can share storage (measured: about 20 ns against 2 ns).
   - Open inside (a): whether that guard stays in production builds, where the proof does not reach callers outside
     the subset.
   - Recommendation: (a), written by `lower` and not by the programmer, so that it cannot be forgotten.
   - Ruling: (a), and the guard stays in production builds. Lars, 2026-11-28, on the two recommendations: "T38R4:
     OK" and "The guard in production builds: OK".

| Round | Rows    | Why                                                                         |
| ----- | ------- | --------------------------------------------------------------------------- |
| 1     | 1       | If Lars answers (c), the other rows fall away                               |
| 2     | 2, 3, 4 | Independent of each other; each stands whether row 1 is answered (a) or (b) |

### What belongs to other tickets

[Ticket 20, "The shape of contract calls"](20-the-shape-of-contract-calls.md) owns the contract vocabulary, which an
entry-value name would extend. [Ticket 30, "Calls across modules and the callee's
standing"](30-calls-across-modules-and-the-callees-standing.md) owns what a call from outside the subset may assume.
Ticket 10's run-time layer owns checks where `lower` does not run.

## Errata

- "A round on every store entry is still owed" (body, What is known): replaced by the count of the round held, since
  five entries were left unasked on purpose. Brief: no claim depended on it. 2026-11-28.
- "Not checked against the installed version" and "to be measured in a spike" (body, Candidate answer): both
  measured on TypeScript 6.0.3 and Node.js 26.13.1 and removed; the first proposal's type-annotation marker is
  superseded by brief row 2, because plain `BigInt64Array` already means read-only in step 5. 2026-11-28.

- Hoare 1971 gate, round 1 (brief rows 2 and 4, source table): row 4 no longer presents option (a) as the paper's
  condition or its ease of testing as covering a storage check; row 2 names the contract call as this project's
  analogue; the table says address passing is favoured, not required. Body: unchanged, it already said so.
  2026-11-28.

- Morgan gate, round 1 (brief items 7 and 11, source table; body, Morgan block): "defines only copying parameters
  and rejects passing by reference" became a warning the book lifts where aliasing is absent; "reference has none"
  is marked an observed absence; item 11 credits Morgan only with the element case; the body notes that the exchange
  step is written in call form. 2026-11-28.

- Gries gate, round 1 (brief items 6, 8 and 11, row 4; body, Gries block): Gries's hypothesis covers the changed
  arguments only, so the read-only half of the condition is credited to Hoare 1971 alone; "never an operator" and
  the array-with-element absence are limited to the parts read; "the language does not enforce it" is marked an
  inference. 2026-11-28.
- _A Discipline of Programming_ gate, round 1 (source table, row 3; body, its block): the outer-constant rule gets
  its scope condition; the finer mark is a hedged aside, not something found "worth having"; only Ch.14 inherits a
  size constant; "none for arrays" and "not a topic" are limited to the chapters read; row 3 no longer says a
  visible copy is what Ch.11 asks. 2026-11-28.

- _Hints_ gate, round 1 (row 2, source table; body, its block): the remark about JavaScript is marked as Claude's;
  the table no longer reads as if the paper prescribed a compile-time check for distinct arguments; "proposes no
  scheme of its own" is an observed absence. 2026-11-28.

- Dahl and Hoare gate, round 1 (body, its block): "the only in-place update of an array parameter" is limited to
  the one given a body, and the rejected sketch in §3.1 is named; the preference for the attribute route is credited
  to §3.1 alone, not to §4.2. Brief: unchanged, its table row does not carry either claim. 2026-11-28.
- _Notes on Data Structuring_ gate, round 1 (source table; body, its block): who carries the sharing restriction, and
  why no language rule is proposed, are marked as the oracle's inferences; the table cell keeps the "large values"
  condition. 2026-11-28.
- _Notes on Structured Programming_ gate, round 1 (body, its block): the eight queens procedure restores its flag
  arrays and counter, not the array of column positions. Brief: unchanged. 2026-11-28.
- Meyer gate, round 1 (source table): the cell no longer reads as a rule the article gives; it names the one example,
  as the body's block already did. Body: unchanged. 2026-11-28.
- von Oheimb gate, round 1 (source table; body, its block): the missing arrays, heap and reference parameters are an
  observed absence, not a stated exclusion; the result is named as a second channel to the caller; the call rule
  keeps the caller's locals except the one receiving the result; "each one by hand" is an inference and "no frame
  rule" an observed absence. 2026-11-28.
- Rosenblum gate, round 1 (body, its block): the missing cost figure, the missing reason for distinct pointers, the
  missing assertion class and the silence on overlap are observed absences, not stated; comparing an entry copy is
  the example's method, not a requirement of the paper. Brief: unchanged. 2026-11-28.
- EWD manuscripts gate, round 1 (source table; body, its block): the table cell is narrowed to EWD340's ban on two or
  more results through parameters; EWD413's capital letters are a pattern seen, not a stated convention; EWD550's
  ghost variable is a history device and is withdrawn as an entry-value device; the two absences are marked and
  limited to the 12 read. 2026-11-28.
- America and de Boer gate, round 1 (source table; body, its block): the invariance rule's side condition covers
  every variable occurring in the body, not only the assigned ones (the body said "written", which was wrong); the
  conclusion about what a body may change is an inference; "logical variable" is this ticket's label; "no dedicated
  notation" is an observed absence. 2026-11-28.
- Huisman and Jacobs gate, round 1 (body, its block): "no changed array arguments" and "never applied to arrays" are
  observed absences; that the store lacks the memory-model report is this repository's note, not the paper's.
  Brief: unchanged. 2026-11-28.
- _The Emperor's Old Clothes_ gate, round 1 (row 1, source table): the timing remark keeps both halves of its
  condition and is marked as a general remark about language features, with its use for this decision marked as the
  oracle's inference. Body: unchanged, its block already said so. 2026-11-28.
- _Predicate Calculus and Program Semantics_ gate, round 1 (source table; body, its block): both absences in the
  table are limited to the index and the chapters read, and so is the body's "never says it". 2026-11-28.
- All blocks (body): "stated as absent" became "an absence the oracle observed", since the source does not state its
  own silence. 2026-11-28.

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
  and proved it with a distinctness premise (measured). Its consults were the starting point; the round of
  2026-11-28 below asked sixteen entries the four questions and names the five it did not ask.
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

- **An executed entry value needs a copy.** Contract calls run as guards until a production build removes them
  (ticket 20, "The shape of contract calls"), so an `ensures` that reads the entry value of a changed array must
  copy it at entry. One run, median of 9 rounds, while another session was using the machine, so the ratios are
  rough: an in-place reverse of a `BigInt64Array` took 6 ns, 370 ns and 36 µs at 10, 1,000 and 100,000 elements, and
  291 ns, 2.5 µs and 187 µs with a `slice` first (about 50, 7 and 5 times). For `bigint[]` the same pairs were 12
  against 26 ns, 1.0 against 1.3 µs, and 85 against 138 µs (about 2.1, 1.3 and 1.6 times). In the proof the entry
  value costs nothing: it is a second array symbol (ticket 32's spike, part 3).

## Oracle round (2026-11-28)

One call per entry, each asked the same five things: parameter kinds, the name of the entry value, aliasing between
arguments, read-only against changeable with efficiency, and anything else on changing an array argument in place.
Stated and inferred are the oracle's marks unless a clause says otherwise.

**_Hints on Programming Language Design_** (whole entry read).

- Parameter kinds: it compares FORTRAN's parameters with ALGOL 60's value and name parameters, rates the value
  parameter highest, and faults FORTRAN because a call does not show which parameters carry values in, out, or both
  (§10, stated). It proposes no scheme of its own and never says which kind may change an array argument (both absences
  observed on a full read);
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
  against safety or ranks them (an absence the oracle observed; that it sees no conflict while updates are explicit and variables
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
- Entry value: no device (an absence the oracle observed; no example needs one). That the adaptation rule's extra variables could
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
  the call discharges the hypothesis (stated); that the language therefore does not enforce it is an inference. A whole array passed together with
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
  (§11.4.1, stated). Passing by reference is given a meaning as plain substitution, called dangerous, and
  accepted where aliasing is absent (§11.8, stated). Each copying kind also has a
  weakest-precondition meaning (Ch.23 §23.3.8, stated); that section gives none for reference, an absence the
  oracle observed.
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
- Rearranging programs: none declares a procedure with the array as a parameter. The exchange of two elements is
  written in call form with the sequence as an argument, but it is defined as an assignment to the sequence, not as
  a declared procedure (the gate's observation). The sort's frame holds the sequence, a logical constant
  records the collection of its elements, and the heap sort's sift procedure takes two index bounds by value while
  the sequence is a global named in its frame (Ch.10 §10.1, §10.7, Ch.12 §12.5, stated). That the book's pattern is a
  global in the frame plus value indices is the oracle's inference.

**Rosenblum, _A Practical Approach to Programming With Assertions_ (1995)** (whole paper read; the fault tables in
§IV are garbled in the conversion).

- Entry value: an operator applied to an expression, which is then evaluated in the state the function had at entry
  (§II-A, stated). Each use is compiled into a temporary filled at the very start of the body (§II-C, stated).
  Applied to a pointer it saves the pointer, not the data behind it; to keep the data, the writer of the assertion
  applies it to an expression that makes a copy, and the tool frees that memory at exit (§III-A.5, stated). That the
  writer therefore decides how much is saved is the oracle's inference. The paper's overall claim is
  negligible overhead (§IV, §V, stated). It gives no cost figure for the operator alone and does not discuss copying
  a large array (both absences the oracle observed).
- Changed arguments: the paper classifies interface assertions, among them a postcondition relating the exit value
  of a reference argument to its entry value, a frame assertion that a reference argument or a global is left
  unchanged, and range constraints on indices (§III-A.2, §III-A.5, §III-A.6, stated). The paper contrasts
  proof systems with run-time checking, which needs frame conditions written out explicitly (§III-A.5, stated); its
  one example does so by comparing an entry copy with the data at exit, which the paper does not make a requirement. Its sort returns a separate array, so it shows no postcondition for an array sorted in
  place (the oracle's inference).
- Aliasing: one example's precondition requires its two pointers to differ (§II-A, stated). The paper gives no
  reason, has no assertion class for distinct arguments, and is silent on overlapping storage (absences the oracle
  observed; §III-A.8 searched).
- Field data: all 19 faults found after release in one system were interface faults; assertions caught 8 and
  unwritten ones could have caught 6 more (§IV, stated). None is described as a function wrongly changing an array
  it was handed (an absence the oracle observed).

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
  A changeable outer variable may be inherited as changeable or as constant; an outer constant only as constant,
  when the inner block lies wholly inside the variable's active scope (an inner block that gives the variable its
  first value may hold it as changeable while the outer level holds it constant; stated). The book's rearranging
  programs inherit their array as changeable (Ch.13, Ch.14, stated); Ch.14 also inherits the size as a constant,
  while Ch.13 reads the size from the array's own bound (the gate's correction). That an inherited name is the nearest thing to a parameter, bound by name, is the oracle's inference.
- Read-only: a block may inherit a variable to look at only. Two reasons: a reader hunting for what changed a
  variable can skip every block that holds it as a constant, and inside the block the fixed input is part of what
  the block achieves (Ch.10, stated). Dijkstra calls the two-way mark somewhat arbitrary and mentions, as
  something that might be of use, a finer mark that names which changing operations a block may use, with constant
  as the case that permits none (Ch.10, stated; a hedged aside, not an endorsement).
- Entry value: quantities held fixed are program names the program never assigns, with capital-letter constants
  carrying inputs (Ch.8, Ch.10, stated). For arrays no named entry value was found in the chapters read; Ch.13 and
  Ch.14 state their postconditions in prose (stated as found). Rearranging programs change the array only by
  exchanging two elements, which keeps the collection of contents without naming the original (Ch.13, Ch.14, stated;
  that this is the finer mark at work is the oracle's inference).
- Aliasing: the book gives up the view of an array as a set of subscripted variables, because the assignment rule
  cannot tolerate doubt about whether two targets coincide; the whole array is one variable changed through named
  operations (Ch.11, stated). Every name in a block has one meaning and listed names differ (Ch.10, stated). That two
  names can therefore never denote one array is the oracle's inference. No discussion of aliasing between names was
  found in the chapters read (18 were not read); Ch.11's doubt over coinciding targets is the same problem in
  substance, for subscripted variables.
- Copying: no general array assignment, because it would make a possibly huge copy look as cheap as a scalar
  assignment; arrays are built by small steps whose costs are assumed roughly alike (Ch.11, stated).

**Hoare, _Notes on Data Structuring_** (whole monograph read).

- Parameters: no section discusses parameter mechanisms for structured values or compares updating an argument in
  place with returning a new value (an absence the oracle observed, §2.2, §6.1, §8.1, §9, §11, §12 searched). Nearest: a recursive
  procedure changes two non-local set variables and must leave them as it found them, saving and restoring what it
  removes (§11.1, stated).
- Entry value: no notation (an absence the oracle observed). Every update is written as a new whole value computed from the old one (§6.1, §12.4,
  §12.6, stated).
- Sharing: a choice of representation only, never visible in the program. A jointly held copy must not be
  selectively updated; in principle all values are disjoint, and sharing must be avoided wherever the shared part
  might be updated through one of its holders (§2.3, §6.2, §9.1, stated). The monograph words the
  restriction impersonally; that it falls on whoever chooses the representation is the oracle's inference. It proposes
  no language rule against aliasing (an absence the oracle observed); that the reason is an abstract language without
  references is the oracle's inference.
- Efficiency: assignment copies the whole value in concept; for large values, selective updating is the standard
  efficient operation, and whole-value operations are to be replaced by it as a design step (§2.2, §8, §8.1, §6.1,
  stated). However small the part updated, the whole variable gets a new value in concept (§2.2, §6.1, stated).

**Dahl and Hoare, _Hierarchical Program Structures_** (whole monograph read).

- Access to a changed array: three routes. As a parameter: arrays pass by reference by default, and the opening
  matrix product writes into an array it received, the only in-place update of an array parameter that the text gives a body, and
  one with no conditions attached (§2.2, stated; §3.1 calls the same mode "by name", unreconciled). §3.1 also sketches,
  as a heading without a body, a free-standing procedure that would record into a count array passed to it, and rejects
  it. As an attribute of the object whose own procedures change it: the route the text prefers, and it calls a
  free-standing procedure that receives the data an artificial split (§3.1, stated). §4.2 makes its recursive
  procedure an attribute too, for a different reason, so that the detach acts on the right object (the reviewer's
  reading). Through a reference or a non-local variable (§3,
  §4.1, stated). No read-only marking and no rule on what a procedure may do to an array parameter (an absence the oracle observed).
- Entry value: no device. A recursive rearranging procedure promises to hand the array back as it received it
  (§4.2, stated).
- Sharing: two objects are built over one array that the class only reads, without comment (§3.1, stated). What a
  procedure may assume when two parameters denote one array is never discussed, the matrix product included (an absence the oracle observed).
- Copying against in place: never weighed.
- That the monograph's model is "a changed array belongs to an object, and only that object's procedures change it"
  is the oracle's inference.

**Dijkstra's EWD manuscripts** (12 of 43 read in full, chosen from the index: EWD372, EWD835, EWD413, EWD418,
EWD472, EWD550, EWD563, EWD340, EWD303, EWD361, EWD636, EWD1300; the other 31 not read).

- Procedures with parameters: none of the 12 gives a call rule for them (an absence the oracle observed). EWD372: A
  simple axiomatic basis for programming language constructs, 1973, limits its recursion to a procedure with neither
  parameters nor locals, acting on the shared state (stated). EWD550: A more formal treatment of a less simple
  example, 1976, builds on procedures without parameters that communicate through global variables (stated).
  EWD340: The humble programmer, 1972, doubts ALGOL 60's parameter mechanism as costly and hazardous, and gives
  forbidding a procedure that hands back two or more results through its parameters as a rule a language can enforce
  mechanically (stated).
- Entry value: a free variable that keeps one value across a precondition and its postcondition, logical only
  (EWD372, stated); quantities never assigned (EWD413: The formal treatment of some small examples, c. 1974,
  stated); some of its examples name given values with capital letters, a pattern seen and not a stated convention.
  EWD550's ghost variable records the input consumed during a call, so it is a history device and not a name for an
  entry value. No operator for an old value in the 12 read (an absence the oracle observed).
- Aliasing: not found in the 12.
- In place against a new value: not weighed in the 12 read (an absence the oracle observed). EWD413 rearranges a row with the exchange of two elements as its only
  changing operation (stated).
- That these texts model a state-changing procedure as a statement on global variables is the oracle's inference.

**von Oheimb, _Hoare Logic for Mutual Recursion and Local Variables_ (1999)** (whole paper read; the call rules,
the rule for locals and the consequence rule were proofread against the PDF).

- Parameters: one, by value, and one result (§2, stated). No arrays, heap, pointers or reference parameters appear;
  the paper leaves the type of values open and lists no exclusions (an absence the oracle observed). A procedure
  changes what its caller sees through two channels, the result assigned to a variable the caller names and the
  global variables (the oracle's reading).
- Entry value: assertions take an auxiliary value and the state, the auxiliary value may be the whole entry state,
  and the paper calls that essential because the postcondition can then relate start and end states (§3.1, stated).
- Aliasing: silent; under call by value it cannot arise (the oracle's reading).
- Unchanged: the call rule itself keeps the caller's locals, except the one that receives the result (§3.3, stated).
  A global left unchanged is stated with an auxiliary variable, as one example triple shows (§3.1, stated); that each
  such global needs its own statement by hand is the oracle's inference. No frame rule (an absence the oracle
  observed).

**Huisman and Jacobs, _Java Program Verification via a Hoare Logic with Abrupt Termination_ (2000)** (whole paper
read; the text layer is not proofread).

- Changed array arguments: none (an absence the oracle observed across the paper). Its one verified method takes no
  parameters, reads two array fields and writes only its locals, as its listing shows (§7). The paper defers its
  memory model to a separate report (§3.1, stated); the store does not hold that report (a note from this
  repository).
- Entry value, aliasing, what stays unchanged: silent on all three (§3 to §8 searched).
- Early exits: each kind of abrupt outcome carries the state at the moment of exit and has its own postcondition on
  it (§4.1, §5, stated). That a function which changes an array in place and then leaves early owes a statement
  about the partly changed array is the oracle's inference; the paper does not apply the idea to arrays
  (an absence the oracle observed).

**Dijkstra, _Notes on Structured Programming_** (all 17 sections read; the flowchart figures not opened).

- Access to a changed array: the array is a variable of an outer level that the refinements of that level's actions
  use directly, without parameters (§9, §17, stated). In the layered example an instruction's declaration names its
  parameter types, and the actual parameter is written only when there is a real choice among variables of a type;
  there a line operation receives one element of a page array and changes it (§13, stated). No rule on value against
  reference passing (an absence the oracle observed; that parameters are a notation for picking among variables is the oracle's
  inference).
- Entry value: no device (an absence the oracle observed). §7 compares the state at an action's start and end without notation.
- Aliasing: silent. Nearest: an operation must produce exactly its specified effect and nothing else, said in reply
  to an objection that a print operation might secretly change the page (§13, stated).
- Copying against in place: not weighed. The eight queens procedure changes global arrays; it restores the column and
  diagonal flag arrays and the queen counter before it returns, and overwrites the array of column positions without
  resetting it (§17; that this amounts to a contract is the oracle's inference).

**Nipkow, _Hoare Logics for Recursive Procedures and Unbounded Nondeterminism_ (2002)** (whole paper read).

- Parameters: none; a call runs the body on the caller's whole state, which is left abstract (§2, stated). No
  reason is given for leaving parameters out (an absence the oracle observed).
- Entry value: assertions take an auxiliary state and the program state, quantified once over precondition and
  postcondition together, so a precondition records an entry value that the postcondition compares against (§3,
  stated). Its worked example states that a counter is unchanged across a recursive call in exactly that way (§1.1,
  §4.4, stated).
- Aliasing, frames, arrays, heap: not treated (an absence the oracle observed).

**America and de Boer, _Proving Total Correctness of Recursive Procedures_ (1990)** (whole paper read; formulas
garbled in the conversion and rebuilt by the oracle from the prose).

- Parameters: none; a body changes what its caller sees by assigning to shared variables (§1, §2, stated).
- Entry value: a variable absent from the program text, set equal to the program variable in the precondition and
  used in the postcondition (§3, §5, stated). "Logical variable" is this ticket's label for it; in the paper's
  semantics it is an ordinary state variable that the program leaves untouched. No dedicated notation (an absence the
  oracle observed).
- Unchanged: an invariance rule carries across a call any formula whose free variables are disjoint from every
  variable occurring in the body, read or assigned (§1, §2.2, §3, stated). That what a body may change is therefore
  bounded by the variables it names is an inference from that side condition.
- Aliasing, arrays, heap: not discussed (an absence the oracle observed). Its distinctness conditions are about
  variable names in formulas (stated).

**Hoare, _The Emperor's Old Clothes_ (1981)** (whole lecture read; it has no section numbers).

- Parameter passing, procedures changing arguments, two names for one variable: silent on all three (an absence the oracle
  observed). Nearest: the
  dominance of references is listed among the mistakes of one language design, without detail, and another design
  is faulted for leaving the programmer to control unexpected interactions between features (stated).
- Restriction against efficiency: subscript checks stayed on in production because customers refused an option to
  turn them off; compulsory declarations were kept because their redundancy guards against costly errors; errors
  should be impossible to commit or caught at compile time, even at the price of longer programs (stated).
- Timing: a feature left out can be added once its design and consequences are understood, and one included before
  that can never be taken out; his own compiler began with a small subset and relaxed restrictions only when that
  broke no design principle (stated). That this is a model for refusing changed array parameters first and admitting
  them once a sound rule is found is the oracle's inference.

**Dijkstra and Scholten, _Predicate Calculus and Program Semantics_** (Ch.0, 1, 2, 6, 7, 9, 10, 11, 12 and the
subject index read; Ch.3, 4, 5, 8 not read; formulas partly corrupted in the conversion).

- Procedures, parameters, arrays, aliasing: absent; the subject index has no entry for any of them, and no reason is
  given (an absence the oracle observed).
- State: each variable is one coordinate of the state space, and an assignment leaves every variable other than its
  target unchanged (Ch.1, Ch.7, stated). That the assignment rule is sound only while names are independent
  coordinates is the oracle's reading; the chapters read do not say it.
- Entry value: no named device. A quantified variable pins a starting value in the repetition theorem (Ch.9) and
  stands for the old value in the strongest postcondition of an assignment (Ch.12, stated).

**Not asked**, because none bears on arrays, parameters or shared storage by its subject (Claude's judgement from the
titles and from earlier rounds, not a finding): De Millo, Lipton and Perlis (1979); Pollack (1997); Roberts (1995);
Soloway, Bonar and Ehrlich (1983); Knuth (1974). The body's earlier line that every store entry is owed a round is
retired by this one.

## Run-time enforcement of a read-only array (2026-11-28)

Asked by Lars on row 2: "Should we make a runtime-enforced variant of `ReadonlyBigInt64Array` and if so, what should
it be named? What do oracles say about runtime immutable enforcement?" Four entries were asked again, and each
answer passed its gate the same day.

Measured (spike, probe 4, Node.js 26.13.1, one run, rough):

- `Object.freeze` throws on a typed array that has elements.
- A `Proxy` that refuses writes makes reading 1,000 elements about 65 times slower, and a method bound to the target
  still writes through it unless each mutating method is blocked by name.
- A defensive copy makes the same read about 5 times slower, and protects the caller's array, not the promise.
- The language proposal for immutable array buffers is at stage 2.7 (its own README, read 2026-11-28). This Node.js
  has it behind `--js-immutable-arraybuffer`; with the flag, a store into a view of such a buffer and `fill` both
  throw a `TypeError`. Without the flag the methods do not exist, so a published package cannot rely on it.

Per the oracle:

- None of the four has read-only as a declared attribute or type of data (an absence each oracle observed over a
  full read). For _Hints_, the lecture and Meyer, what follows is the source's position on checks in general, and
  applying it to read-only arrays is inference. Rosenblum is the exception: its frame class is a run-time check that
  a function leaves an argument passed by reference unchanged, so it applies directly, and only the step from C
  pointers to JavaScript typed arrays is inference.
- _Hints on Programming Language Design_: notation should leave little room for a mistake or let the compiler catch
  it; what the compiler cannot catch must be cheap to detect at run time; no error may have an effect that the
  language cannot explain (§2, stated). Checking should be as strict in production as in debugging (§3.2, stated).
  That the order is "impossible to write, then the compiler, then a cheap run-time check" is the oracle's inference.
- _The Emperor's Old Clothes_: the compiler rejects what it can, and whatever it accepts must behave predictably;
  subscript checks ran on every access and stayed on in production at the customers' wish; every accepted program
  should end in a result or in an error report that can be understood in terms of the source program (stated). That
  a failed check should therefore halt the program is the oracle's inference. No cost is measured (an absence the
  oracle observed).
- Meyer: run-time monitoring is a compile option per class, with preconditions as the default level, and its main
  purpose is debugging (p.46, stated); a function used in an assertion must change nothing, as a demand on the
  programmer (p.45, stated). For a library cluster released for general use it advises keeping precondition
  monitoring on while client code is still young, which is one reason preconditions are the default level (p.46,
  stated). Beyond that it gives no policy for production (an absence the oracle observed over the whole article).
- Rosenblum: for run-time checking, a frame condition must be written out, and its example compares an entry copy
  with the data at exit (§III-A.5, stated); assertions can stay in shipped software, with the level chosen at run
  time (§I, §II-B, §II-C, stated). It never mentions a compiler-enforced read-only rule (an absence the oracle
  observed).

Claude's reading: inside the subset `lower` already refuses every store into a read-only parameter, which is the
sources' first two levels, so a run-time variant would guard nothing that a verified function can do. What it could
guard is code outside the subset, which the type cannot bind and the proof does not reach.

## Prior art (2026-11-28)

A researcher agent read each tool's own documentation or source on 2026-11-28; the full notes, with versions, links
and what was not read, are in `.scratch/research/38-mutable-array-prior-art.md`. Nothing here comes from the store, so
no gate applies. "Inferred" marks the researcher's reading where the documentation does not say it outright. Prior art
is inspiration where the sources are silent and yields to them where they speak (Lars, earlier ruling).

| Tool                   | Marks a changed array                                                  | Entry value                                                                                | Two arguments sharing storage                                                                               | Unchanged elements                                         |
| ---------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Dafny                  | `modifies a`; without the clause nothing may be written                | `old(a[..])`, specification only (no run-time copy, inferred)                              | No rule found in the chapters searched; the caller proves `a != b`; a slice is a value, never a view        | In `ensures`, a range compared with its `old`              |
| SPARK                  | Parameter modes: `in` is immutable, `in out` and `out` are not         | `A'Old`, a constant declared at entry when the postcondition is enabled (a copy, inferred) | A static rule at every call (reference manual 6.4.2), which counts overlapping slices                       | In the postcondition, with `'Old`; no clause per element   |
| ACSL (Frama-C)         | `assigns t[0..n-1]`                                                    | `\old(e)`; what the run-time checker stores for it was not found                           | The caller proves a `\separated` precondition; ranges make partial overlap expressible (inferred)           | By definition: everything outside `assigns` keeps `\old`   |
| Why3                   | `writes {a}`                                                           | `old a`, logical only (inferred from the ghost contents field)                             | A typing restriction: mutable arguments are implicitly not aliased; a one-array variant is its own function | In `ensures`, a quantified comparison with `old`           |
| Verus                  | Rust's `&mut [T]` against `&[T]`                                       | `old(x)` and `final(x)`, specification only                                                | Rust's borrow rules, at every call; partial overlap covered because a slice borrows the array (inferred)    | In `ensures`, relating `old` and `final`                   |
| Theorem for TypeScript | `modifies(...)` in the body, opt-in; shown for objects, not for arrays | `old(expr)`; contracts exist for static proof only                                         | The solver explores aliasing; the caller adds `requires(from !== to)`; two arrays not addressed             | `modifies` per object; a whole-array comparison with `old` |
| Whiley                 | Arrays are values; a change the caller sees goes through a reference   | None in the 2014 specification; a later proposal adds an operator                          | Values cannot alias                                                                                         | A property the programmer writes over old and new          |
| LemmaScript            | Arrays are values; an element store reassigns the local                | `old` only in a hand-edited companion file                                                 | Not addressed (value semantics)                                                                             | By hand in the companion file                              |

What it adds to the four rows (Claude's reading):

- Row 2. A contract clause that names the changed arrays is the common form (Dafny, ACSL, Why3, Theorem); SPARK and
  Verus use the parameter's type or mode. Both of option (c)'s halves have precedent. `modifies` is Dafny's and
  Theorem's word.
- Row 3. Every tool that proves uses an operator, `old`, and erases it. That is the opposite of the sources' device, a
  name outside the program, and the sources win. The one tool whose entry value can run, SPARK, declares a constant at
  entry, which is option (a)'s shape, and pays a copy when the check is enabled (inferred).
- Row 4. Three answers exist. A static rule at every call, which also covers overlapping slices (SPARK, Verus, Why3):
  option (a) inside the subset. A precondition the caller proves (Dafny, ACSL, Theorem): option (c). Value arrays
  with no sharing at all (Whiley, LemmaScript): what Nuenen has today. No tool read takes option (b), and none of
  them guards a call from unverified code at run time, which is the part of (a) that is Nuenen's own.
- Only JavaScript's typed arrays, among the languages read, have views that share storage without the type saying
  so; Dafny, Why3, Whiley and TypeScript's `slice` all copy. The buffer and byte-range guard has no precedent in
  these tools.

## Candidate answer (Claude's proposal of 2026-11-28, written before the oracle round)

Kept as first written, for the record; the brief's rows replace it.

- No array type of Nuenen's own. The parameter's type annotation carries the choice: `readonly bigint[]` is never
  stored into and names its entry value; `bigint[]` may be stored into in place. Read-only stays the default.
- TypeScript's standard library has no read-only typed-array type, so a `BigInt64Array` parameter needs another
  marker: a type alias of Nuenen's or a contract call. Open.
- Two `BigInt64Array` views can share one buffer while being different objects, so distinctness is a comparison of
  buffers and ranges, where for `bigint[]` it is `a !== b`.

## Answer

Decided by Lars on 2026-11-28, one row at a time; each ruling is quoted in the brief's row.

1. **The in-place form is not in the first version.** Its design is recorded here and built after the read-only array
   steps have shipped and [ticket 37, "Useful beyond integer algorithms"](37-useful-beyond-integer-algorithms.md),
   has its verdict. "T38R1: OK".
2. **The type annotation marks a changed parameter, with a read-only typed array type of Nuenen's own.**
   `ReadonlyBigInt64Array` and `readonly bigint[]` are read-only; plain `BigInt64Array` and `bigint[]` may be stored
   into. There is no `modifies` contract call and no run-time-enforced variant. "T38R2: OK. `readonly bigint[]` is
   also not enforced at runtime so `ReadonlyBigInt64Array` matches its precedence."
3. **The entry value is a named constant bound at entry by a contract call**, for example `const a0 = entry(a)`,
   which the body never assigns and only contract calls read. "T38R3: OK".
4. **Distinct arrays are a condition that `lower` writes.** A changed array parameter shares no storage with any
   other array parameter; `lower` proves it at each call inside the subset, and a guard checks it at entry for calls
   from outside. The guard stays in production builds. "T38R4: OK" and "The guard in production builds: OK".

What this changes in the first version, although the in-place form itself waits:

- Step 5 annotates a read-only typed array parameter as `ReadonlyBigInt64Array`, and `lower` refuses a parameter
  annotated with the plain `BigInt64Array`, so that the plain type stays free to mean "changed" later. Callers still
  pass an ordinary `BigInt64Array`. The spec's step 5 and ticket 32's Errata say so.
- The packages export `ReadonlyBigInt64Array`. Which package exports it is not decided here (Claude's note); it
  belongs with the package table of [the spec](../spec.md).

What waits for the in-place form: the `entry` contract call, which extends the vocabulary of
[ticket 20, "The shape of contract calls"](20-the-shape-of-contract-calls.md); the storage condition and its guard;
and a storage check for typed arrays that compares buffers and byte ranges and treats an empty view as overlapping
nothing (the spike's corrected check).

Not asked of Lars and left open: a frame over part of an array, an array passed together with one of its elements,
and overlapping sections as separate arguments, which no entry analyses (settled item 11); whether one function
should accept both array forms; and a run-time-enforced array, which becomes cheap if the language's immutable array
buffers ship without a flag (`ImmutableBigInt64Array` is the name recorded for it).

On TypeScript versions, asked alongside row 2 (measured 2026-11-28): the read-only type behaves the same on
TypeScript 6.0.3 and on the 7.1 beta, neither has a built-in read-only typed array, and a floor of 7.1 is not possible
while typescript-eslint accepts only versions below 6.1. The spec's plan for a 7.1 parser adapter stands.
