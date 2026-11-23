# Arrays in the calculus and the verifiable subset

Type: prototype
Status: resolved
Resolved: Claude, 2026-11-23. The spike answers the question, and the representation follows the sources. The
contract call names come from ticket 20, "The shape of contract calls", and the subset it extends from ticket 16, "How
far proof reaches ordinary TypeScript"; Lars confirmed both on 2026-11-23. The section on typed arrays was decided by
Lars on 2026-11-23, answering the decision brief: "1: OK", for option (b), `BigInt64Array`.
Blocked by: 17

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It covers only the section on typed
arrays; the rest of the ticket is resolved. It adds no finding and settles nothing that the body does not. The brief is
a cache of the ticket: where the two differ the body wins, except where a correction here names the body claim it
retires. Both directions are listed under `## Errata`.

### What is already settled

1. `readonly bigint[]` is the first array form, proved by the spike. Per call, guard plus search, neither form wins
   everywhere (measured, table below): the plain array's guard reads every element, and a typed read allocates a
   `bigint`.
2. A write into a typed array must never wrap silently. _A Discipline of Programming_ Ch.26 condemns a machine that
   carries on with a wrong result and asks for an explicit refusal at run time; that a wrap is such a result is the
   oracle's inference. _Notes on Data Structuring_ §3.2 and §12.1 treat out-of-range values as errors (per the
   oracle). Whether a write is checked at run time or proved in range is decided with element assignment, after step 5.
3. `Int32Array` and the other `number` typed arrays stay out: the subset has no `number` (ticket 9, "The number model"),
   and they wrap and truncate on writes (measured).
4. The guard of a typed-array parameter uses the `Symbol.toStringTag` getter and refuses a resizable or growable
   buffer; `instanceof` is fooled by a Proxy and by an object made with the prototype (measured). The fixed length
   enforces what both books assume, that nothing outside the program changes the array (per the oracle).
5. The store suffices: _Notes on Data Structuring_ and _A Discipline of Programming_ answer at confidence 75 to 92,
   so no work is proposed for curation.

### What the decision turns on

| Form                | Run-time guarantees                   | Guard         | Element range |
| ------------------- | ------------------------------------- | ------------- | ------------- |
| `readonly bigint[]` | none; holes and non-`bigint` possible | one full pass | unbounded     |
| `BigInt64Array`     | no holes, only `bigint`, zero-filled  | constant time | -2^63..2^63-1 |
| `BigUint64Array`    | as `BigInt64Array`                    | constant time | 0..2^64-1     |

Guard plus `indexOf` per call, typed rate over plain rate, median of 6 alternating runs (body, "Guard plus search"):

| Elements | Hit at the start | Full scan                              |
| -------- | ---------------- | -------------------------------------- |
| 16       | 0.83             | 0.84 to 0.90, no measurable difference |
| 1,000    | 2.75             | 0.40 to 0.43                           |
| 100,000  | 465              | 0.86 to 0.90, no measurable difference |

The plain guard makes every call at least linear in the array's length, so an algorithm that reads few elements (an
early hit, a binary search) loses its advantage at the boundary; the typed guard keeps it (Claude's reading).

### What each source gives

| Source                        | Position                                                                                      | Gated |
| ----------------------------- | --------------------------------------------------------------------------------------------- | ----- |
| _Notes on Data Structuring_   | Bounded element subranges allowed; abstract type apart from its storage; range errors checked | Yes   |
| _A Discipline of Programming_ | A bounded machine must refuse, never continue wrongly (Ch.26); no bounded-element arrays      | Yes   |
| Spikes of tickets 18 and 21   | The table above; the guard probes                                                             | No    |

Hoare makes the element range part of the type; treating both forms as one abstract array with a range premise is this
project's choice, which the body declares.

### What only Lars can decide

1. **Which typed arrays the subset accepts as read-only parameters.** Options: (a) none, only `readonly bigint[]`;
   (b) `BigInt64Array`; (c) `BigInt64Array` and `BigUint64Array`. It is public surface: the accepted forms become
   `lower`'s tests and the docs. All three agree with the sources, and none is required by them:
   - (a) fits _A Discipline of Programming_ most directly, whose semantics knows only unbounded integers.
   - (b) and (c) are backed by _Notes on Data Structuring_ §6 (a subrange element type) and _Hints on Programming
     Language Design_ §2 and §3.2 (cheap run-time checks: a constant-time guard against a pass over every element),
     with the slower full scans the programmer's own choice (§3.4).
   - (c) adds `BigUint64Array` with no named use; Hoare's §3.1 argues against adding a form because the combination
     exists (Claude's application of the oracle's DEC64 answer).

   Recommendation: (b). It was (c), for a reason of cost alone; add `BigUint64Array` when a caller needs it. The
   end-to-end benchmark strengthens (b) over (a): without a typed form, no exported function over an array can beat
   linear time per call.

Round table: one row, round 1.

### What belongs to other tickets

- Element assignment, for both array forms: after step 5 of the spec's order of work.

## Errata

- Writes into a typed array (brief item 2; body, recommendation and "What follows"): "needs a proved range obligation"
  claimed _A Discipline of Programming_ Ch.26 for a choice the book does not make. The book asks for an explicit
  refusal at run time; a proof is this project's option, decided with element assignment. Commit: "docs(tracker):
  brief ticket 18's typed arrays".
- Element bounds (body, typed-array sources): unbounded integers are credited to Ch.26, the element claim marked as
  inference, and Ch.11's aborts include a stated bound limit. Commit: "docs(tracker): brief ticket 18's typed arrays".
- Element update (body, "What the sources say"): for _A Discipline of Programming_, the definedness term comes from
  Ch.4. Commit: "docs(tracker): brief ticket 18's typed arrays".
- One abstract array (body, "What follows"): "fits Hoare's split" became "adapts", since Hoare types the bounded form
  separately. Commit: "docs(tracker): brief ticket 18's typed arrays".
- The recommendation (brief row 1; body, recommendation): (c) became (b) after Lars asked which options the oracle
  supports; the cost argument for `BigUint64Array` was not a sourced one. Commit: "docs(tracker): recommend
  `BigInt64Array` alone for ticket 18".
- Read cost (brief item 1 and the decision table): "reads 3.4 to 3.5 times faster" measured the search alone; per call
  with the guard, neither form wins everywhere. Commit: "docs(tracker): measure guard plus search for ticket 18".

## Question

Without arrays the verifiable subset proves integer algorithms only, and the spec makes arrays the step that decides
whether the subset is useful. How do the sources treat arrays in the calculus (assignment to an element, the domain
of an index)? How should the calculus represent them? How does the subset admit a read-only `bigint` array when
JavaScript indexes with `number`? Does a spike prove a small array algorithm from TypeScript source?

## Answer

**What the sources say** (per the oracle, condensed in `.scratch/research/oracle-books-2026-11-23.md`):

- An array is one variable whose value is a function from a contiguous block of integers. Its bounds belong to the
  value (_A Discipline of Programming_ Ch.11; _The Science of Programming_ Ch.5). An empty array still has a position
  (_A Discipline of Programming_ Ch.11).
- Reading an element is defined only for an index within the bounds. That condition joins the expression's
  definedness condition with a conditional and (_A Discipline of Programming_ Ch.4 and Ch.11; _The Science of
  Programming_ Ch.9).
- Assigning one element assigns the whole array a changed copy: same bounds, a new value at one index. Its weakest
  precondition is the index range, then definedness, then the postcondition with the array replaced by the changed
  copy (both books; in _A Discipline of Programming_ the Ch.11 rule has the range and the postcondition, and the
  definedness term comes from the general assignment rule of Ch.4).
- _A Discipline of Programming_ also has operations that move or resize an array's domain, and it presents them
  before the single-element update. This project plans them after element assignment (Claude's choice).

**Spike.** `.scratch/spikes/18-arrays/` (git-ignored; `REPORT.md` there). Measured on Node.js 26.13.0 with z3, and
re-run by Claude with the same verdicts:

- `indexOf(a: readonly bigint[], x: bigint): bigint` returns the first index of `x` or `-1n`. All 10 obligations
  were proved, including the index-in-range obligations for the guard and for the contracts. Solver time for all 10
  together was 264 to 559 ms per run, with `z3-solver` 5.4.1.
- With the guard `i <= BigInt(a.length)`, three obligations were refuted. The counterexample is an empty array with
  `x = 2` and `i = 0`. Replayed against the real function, it returned `1` after reading `a[0]` out of range.
- A guard that reads the element before testing the range was refuted, although JavaScript returned the right
  answer. Reading past the end gives `undefined`. Definedness is stricter than what JavaScript happens to do, and the
  sources call for that.
- The correct function agreed with `Array.prototype.indexOf` on 1000 of 1000 random inputs.

**Decision for the calculus.** An array is a value with a length. The solver encoding is SMT's array theory with a
length constant. Read-only arrays need only reads and the range condition. Element assignment later becomes a
`store` with no change of encoding. Every read adds `0 <= e < length` to the definedness condition. `&&` and `||`
record their left-to-right order there.

**Decision for the subset.** These forms are accepted, and they become tests of `lower`:

- A parameter typed `readonly bigint[]`.
- A read written exactly `a[Number(e)]`, with `e` a `bigint` expression.
- The length written exactly `BigInt(a.length)`.
- Bounded `forall` and `exists` over half-open `bigint` ranges.

`lower` refuses each of these with its position: a `bigint` index without `Number`, a bare `a.length`, element
assignment, a mutable array parameter, array methods, and an alias such as `let b = a`. TypeScript alone allows a bare
`a.length`, a mutable parameter and an alias, so `lower` must refuse those three itself.

**New premises for a result over arrays.** Each goes on the result's premise list:

- An array's length is at most 2^32 - 1 (ECMAScript), so `Number(i)` is exact for every index in range.
- At run time the array has no holes and every element is a `bigint`. The boundary guard of an exported function
  checks this, as it checks `typeof` for scalars. Checking costs one pass over the array.
- Nothing changes the array during the call. `readonly` is a compile-time type only.

**Element assignment, later.** It adds substitution over array reads, mutable parameters and with them aliasing, and
quantified invariants over changed arrays, whose solver cost is not measured. It stays after step 5.

**Typed arrays (decided by Lars, 2026-11-23: "1: OK", for `BigInt64Array` as a second read-only form;
`BigUint64Array` waits for a caller who needs it).** Lars, 2026-11-23, while this ticket was open: "Using the Wasm types would also
be an option", then "What I meant was _JavaScript typed arrays_". Measured on Node.js 26.13.0 (probes and benchmarks
in `.scratch/spikes/21-test-runner/src/typed.bench.ts`, results in `.scratch/spikes/21-test-runner/RESULTS.md`, both
git-ignored):

| Property                              | `readonly bigint[]`          | `BigInt64Array`                                                                                 |
| ------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------- |
| Holes and non-`bigint` elements       | possible at run time         | impossible: zero-filled, a `number` store throws                                                |
| Boundary guard                        | one pass over the elements   | constant time (below)                                                                           |
| Element range                         | unbounded                    | -2^63 to 2^63 - 1, a fact the proof gets for free                                               |
| Linear search over 1000, last element | 69k to 70k searches a second | 20k searches a second, 3.4 to 3.5 times slower (search only, no guard; see "Guard plus search") |
| Writing an element out of range       | not applicable               | wraps modulo 2^64 without an error                                                              |
| Length fixed during the call          | yes                          | no if its buffer is resizable (measured: a length of 3 shrank to 1)                             |
| Aliasing                              | through other references     | also through `subarray` and the shared buffer                                                   |

The guard must not use `instanceof`. A Proxy of a real `BigInt64Array`, and an object made with its prototype, both
pass `instanceof` (measured). The typed-array `Symbol.toStringTag` getter, called on the argument, returns
`'BigInt64Array'` for the real one and rejects both fakes. A second check refuses a resizable or growable buffer.

Recommendation:

- Keep `readonly bigint[]` as the first form, because its reads are faster.
- Accept `BigInt64Array` as a read-only form when the caller wants the run-time guarantees. `BigUint64Array`, with its
  own range (measured 2026-11-23, below), waits for a caller who needs it. Its guard is the
  tag getter plus the fixed-length check. Its result gets the element range as a premise, and the "no holes" premise
  drops out.
- Element assignment into a `BigInt64Array` needs a proved range obligation on every value written. Otherwise it
  wraps without an error. _A Discipline of Programming_ Ch.26 condemns carrying on with a wrong result (per the
  oracle; that a wrap is one is the oracle's inference). The book's remedy is an explicit refusal at run time; a
  proved obligation is this project's choice, weighed against a checked store when element assignment is designed.
- `Int32Array` and the other `number` typed arrays stay out, because the subset has no `number`. They also wrap and
  truncate on writes without an error (measured: 2^31 stored as -2^31, and 1.5 stored as 1).

**Guard plus search** (measured 2026-11-23 on Node.js 26.13.0, after Lars asked whether to spike and benchmark the
options before deciding; `.scratch/spikes/18-typed-guard/`, `RESULTS.md` there, git-ignored). Each call runs the
boundary guard and then `indexOf`, and checks its result; `node:bench`, 6 runs alternating which side goes first, on a
machine with 3.8 of 12 cores busy. Typed rate over plain rate, medians:

| Elements | Hit at the start | Last element | Miss |
| -------- | ---------------- | ------------ | ---- |
| 16       | 0.83             | 0.84         | 0.90 |
| 1,000    | 2.75             | 0.40         | 0.43 |
| 100,000  | 465              | 0.86         | 0.90 |

- At 16 elements and on full scans of 100,000 the ranges overlap: no measurable difference.
- Full scans of 1,000: the typed array is slower; the plain array's range is wide under the load (16k to 86k a
  second).
- Early hits: the typed array is faster by the cost of the plain guard, which reads every element.
- Limiter: `bigint` allocation. Both forms allocate a loop counter per step, as the subset's `a[Number(i)]` form
  requires; a typed read allocates one more per element (20,000 full scans of 1,000: 388 GC events plain, 617
  typed). The time gap is larger than the GC gap, so the rest is inferred to be the typed-array read path.

**What the sources say about typed arrays** (oracle, 2026-11-23):

- _Notes on Data Structuring_ (whole work read; confidence 90, 92 and 80 on the three questions):
  - An array is a mapping from an index type to an element type, and the element type may be a bounded subrange of
    the integers (§6). Stated.
  - The abstract type is kept apart from its stored representation; a program relies only on the axioms, and the
    representation is chosen for efficiency (§1.2, §2.3, §6.2). Stated.
  - Hoare makes the element range part of the type, so a `BigInt64Array` would be its own array type over a subrange,
    not the same type as an array of unbounded integers. Treating it as one abstract value with a range fact is this
    project's choice (the oracle's reading).
  - A value converted into a subrange is range-checked, and the axioms give no value outside the range (§3.2, §12.1).
    Wraparound never appears; out-of-range values are errors to check or rule out. Stated, with the conclusion that a
    proof would need every stored value proved in range drawn by the oracle.
- _A Discipline of Programming_ (Ch.26, Ch.11 and Ch.10 read; confidence 92, 80 and 75):
  - A bounded machine may refuse to continue, but the refusal must be explicit; a machine that carries on with a wrong
    result is unfit for use (Ch.26). Stated. That a silent wrap modulo 2^64 is such a wrong result is the oracle's
    inference; the book never names overflow.
  - Integer values are unbounded (Ch.26, stated); that an integer array's elements are unbounded too is the oracle's
    inference, since Ch.11 offers integer and boolean arrays with no element subranges. Ch.11 aborts on domain errors,
    and its closing remark also lets an implementation abort past a stated limit on the bounds.
  - Only the program's own statements change its variables and an array's domain (Ch.10, Ch.11). Built into the rules,
    not stated as a ban (the oracle's reading). A buffer resized from outside has no counterpart.

What follows (Claude's reading of the two answers):

- A read-only `BigInt64Array` adapts Hoare's split: this project treats it as one abstract array with two
  representations, where Hoare would type the bounded form separately. Reads need nothing new;
  the element range is one more premise.
- A write into a typed array must not wrap. Both books call for a check: a run-time refusal (_A Discipline of
  Programming_ Ch.26) or a range test on conversion (_Notes on Data Structuring_ §3.2). A proved obligation, which
  removes the check, is this project's option; element assignment decides between them.
- The fixed-length check in the guard enforces the premise both books assume: nothing outside changes the array.
- `BigUint64Array` behaves the same with the range 0 to 2^64 - 1 (measured on Node.js 26.13.0: storing `-1n` gives
  2^64 - 1, storing 2^64 gives `0n`, a `number` store throws a `TypeError`, and the tag getter rejects a Proxy and an
  object made with its prototype, both of which pass `instanceof`). Accepting it costs a second range constant, not a
  second code path.
- The store suffices for this section: two entries answer at confidence 75 to 92, and no work is proposed for
  curation.

The spike named the variant call `decreases`. The decided name is `variant` (ticket 20, "The shape of contract calls").
