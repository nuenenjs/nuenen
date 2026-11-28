# Mutable array parameters

Type: prototype
Status: open
Blocked by: 32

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

## Candidate answer (Claude's proposal, no oracle round yet)

- No array type of Nuenen's own. The parameter's type annotation carries the choice: `readonly bigint[]` is never
  stored into and names its entry value; `bigint[]` may be stored into in place. Read-only stays the default.
- TypeScript's standard library has no read-only typed-array type (not checked against the installed version), so a
  `BigInt64Array` parameter needs another marker: a type alias of Nuenen's or a contract call. Open.
- Two `BigInt64Array` views can share one buffer while being different objects, so distinctness is a comparison of
  buffers and ranges, where for `bigint[]` it is `a !== b` (Claude's inference from the language; to be measured in a
  spike).
