# Arrays in the calculus and the verifiable subset

Type: prototype
Status: resolved
Resolved: Claude, 2026-11-23. The spike answers the question, and the representation follows the sources. The
contract call names wait on ticket 20, "The shape of contract calls". Provisional: the subset it extends comes from
ticket 16, "How far proof reaches ordinary TypeScript", proposed until Lars confirms it. The section on typed arrays is a
proposal for Lars.
Blocked by: 17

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
  copy (both books).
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

**Typed arrays (proposed, for Lars).** Lars, 2026-11-23, while this ticket was open: "Using the Wasm types would also
be an option", then "What I meant was _JavaScript typed arrays_". Measured on Node.js 26.13.0 (probes and benchmarks
in `.scratch/spikes/21-test-runner/src/typed.bench.ts`, results in `.scratch/spikes/21-test-runner/RESULTS.md`, both
git-ignored):

| Property                              | `readonly bigint[]`          | `BigInt64Array`                                                     |
| ------------------------------------- | ---------------------------- | ------------------------------------------------------------------- |
| Holes and non-`bigint` elements       | possible at run time         | impossible: zero-filled, a `number` store throws                    |
| Boundary guard                        | one pass over the elements   | constant time (below)                                               |
| Element range                         | unbounded                    | -2^63 to 2^63 - 1, a fact the proof gets for free                   |
| Linear search over 1000, last element | 69k to 70k searches a second | 20k searches a second, 3.4 to 3.5 times slower                      |
| Writing an element out of range       | not applicable               | wraps modulo 2^64 without an error                                  |
| Length fixed during the call          | yes                          | no if its buffer is resizable (measured: a length of 3 shrank to 1) |
| Aliasing                              | through other references     | also through `subarray` and the shared buffer                       |

The guard must not use `instanceof`. A Proxy of a real `BigInt64Array`, and an object made with its prototype, both
pass `instanceof` (measured). The typed-array `Symbol.toStringTag` getter, called on the argument, returns
`'BigInt64Array'` for the real one and rejects both fakes. A second check refuses a resizable or growable buffer.

Recommendation:

- Keep `readonly bigint[]` as the first form, because its reads are faster.
- Accept `BigInt64Array` as a second read-only form when the caller wants the run-time guarantees. Its guard is the
  tag getter plus the fixed-length check. Its result gets the element range as a premise, and the "no holes" premise
  drops out.
- Element assignment into a `BigInt64Array` needs a proved range obligation on every value written. Otherwise it
  wraps without an error, which _A Discipline of Programming_ Ch.26 rules out (per the oracle).
- `Int32Array` and the other `number` typed arrays stay out, because the subset has no `number`. They also wrap and
  truncate on writes without an error (measured: 2^31 stored as -2^31, and 1.5 stored as 1).

The spike named the variant call `decreases`. The proposed name is `variant` (ticket 20, "The shape of contract calls").
