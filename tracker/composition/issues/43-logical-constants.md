# Logical constants

Type: grilling
Status: claimed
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

### The reframing

Gap: whether the question is one decision or three (representation in `calculus`, meaning in `check`, milestone).

### What the decision turns on

Gap: whether M001's specification statements and partly refined programs can be stated without logical constants.

### What each source gives

Gap: the oracle round below (Gries, Morgan, the EWD manuscripts, _A Discipline of Programming_).

### What only Lars can decide

Gap: rows follow the oracle round.

### What belongs to other tickets

- Ticket 38, [Mutable array parameters](38-mutable-array-parameters.md): the `entry` call on the TypeScript surface.
- Ticket 34, [The recursion rule's unsourced half](34-the-recursion-rules-unsourced-half.md): a variant compared with
  its initial value at a recursive call.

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

## Comments
