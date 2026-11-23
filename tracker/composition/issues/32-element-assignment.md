# Element assignment

Type: prototype
Status: proposed
Proposed: Claude, 2026-11-23, from the spike below, five oracle consults and a prior-art survey. Parameters stay
unassignable, so ticket 20, "The shape of contract calls", is unchanged; the two new subset forms are public surface
and wait for Lars.
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles nothing
that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. The solver can afford element assignment: eight programs with quantified invariants over a changing array, and
   their bugged variants, decided every obligation in a median of 10 to 50 ms (spike, measured).
2. A store's index range, and a `BigInt64Array` element's range, are proved as obligations. _The Science of
   Programming_ Ch.9 puts the range in the weakest precondition and _Hints on Programming Language Design_ §2 prefers
   catching errors before the run (per the oracle). Whether a run-time check stays as well is row 4.
3. No array parameter becomes mutable, so ticket 20's unassignable parameters stand and name the entry value, as
   Gries Ch.12 and Dijkstra Ch.8 name entry values with quantities the program never assigns (per the oracle).
4. Aliasing is refused: a store goes only into a fresh local array, and `lower` keeps refusing `let c = b`. Hoare §8
   and §10 want variables disjoint (per the oracle); the spike refuted the aliased case and proved it with a
   distinctness premise.
5. A loop obligation may assume only precondition facts about names the body never assigns (spike, measured: without
   that rule an aliased program was proved that JavaScript breaks).

### What the decision turns on

Ways to make the local array that a function changes and returns:

| Form                                                                                            | Sources                                                                                                                                                                                                                                                                                               | Prior art                                      | Cost                                                                                             |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Spread copy `[...a]`, `new BigInt64Array(a)`                                                    | Withheld by Dijkstra Ch.11: a copy priced like its size, written as if it were cheap                                                                                                                                                                                                                  | LemmaScript copies freely                      | One pass                                                                                         |
| Empty, grown by `push`; zero-filled `BigInt64Array`                                             | Empty start follows Dijkstra Ch.11; the zero fill is Claude's extension, its cost hidden                                                                                                                                                                                                              | Not surveyed                                   | One pass                                                                                         |
| No local array; mutate parameters                                                               | Hoare §6 favours in place for large data, §8 and §10 value disjointness; Gries Ch.12                                                                                                                                                                                                                  | Theorem, SPARK, Dafny, ACSL                    | No copy                                                                                          |
| Value-style store `b = b.with(Number(i), v)`, or a first store `a.with(...)` from the parameter | Same meaning as the element change in both books; Dijkstra Ch.11 withholds it as a computed whole-array assignment and prices the element change like a primitive (that it runs in place is the oracle's inference); Gries Ch.5 writes the element form in programs and says no fresh array is needed | LemmaScript rewrites `arr[i] = v` to this form | One pass per store: a fill of 1,000 runs at 0.020 (plain) and 0.005 (typed) of the in-place rate |

The third row reopens ticket 20 and is not offered now. The fourth row's solver cost equals the in-place store's: its
obligations are the same SMT text (measured).

### What each source gives

| Source                                          | Position                                                                                                                                                                               | Gated               |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| _The Science of Programming_                    | Range in the wp (Ch.9); entry values by never-used names; disjointness as a rule hypothesis; `with` is its meaning of element assignment, programs write the element form (Ch.5, Ch.9) | Yes: pass (round 3) |
| _Hints on Programming Language Design_          | Catch before the run, check cheaply otherwise; disjoint variables; in place for large data                                                                                             | Yes: pass (round 4) |
| _A Discipline of Programming_                   | Arrays as values; no array-to-array copy, so no `with` form; the element change costs like a primitive; grow and shrink at the ends as base operations                                 | Yes: pass (round 5) |
| Spike, `.scratch/spikes/32-element-assignment/` | Solver cost, proved versus checked ranges, aliasing, push, pop and slice; run-time cost of `with`, of the checks and of copying                                                        | No                  |
| Prior art (eight tools)                         | Copy-as-value (LemmaScript) or in place with `old` and an aliasing rule (the rest)                                                                                                     | No                  |

### What only Lars can decide

1. **The local array form and its store.** Options: (a) the spread copy `[...a]` and `new BigInt64Array(a)`, then
   in-place stores; (b) a local that starts empty and grows with `push`, or a zero-filled
   `new BigInt64Array(Number(n))`, then in-place stores `b[Number(i)] = v`; (c) (a) and (b) both; (d) value-style
   stores `b = b.with(Number(i), v)`, where the first store may start from the parameter (`a.with(...)`), so no
   separate copy form is needed. Public surface: the accepted forms become tests of `lower` and the docs.
   - (d) has the calculus's own meaning (Gries Ch.5 and Ch.9 define element assignment as the whole array altered at
     one index; Dijkstra Ch.11's element change means the same, per the oracle), the same solver cost (measured:
     identical SMT text), and an index check for free (`with` throws `RangeError`, measured). Against it: Dijkstra
     Ch.11 withholds a whole-array assignment with a computed right side and assumes the one-element change costs
     about as much as a primitive (that it runs in place is the oracle's inference); Gries Ch.5 keeps the altered array for reasoning and the element form for programs (per the
     oracle). Measured: each `with` copies the array, so a fill loop is quadratic: 0.75 (plain) and 0.18 (typed) of
     the in-place rate at 10 elements, 0.020 and 0.005 at 1,000, and about 8 s and 21 s for a whole fill of 100,000
     (from the per-store rate, inferred). `with` also wraps a `BigInt64Array` element silently (measured).
   - Recommendation: (b). Its empty start follows Dijkstra Ch.11.
     The zero-filled typed array is Claude's extension and hides a cost in its length, as the copy does; it is offered
     because a `BigInt64Array` cannot grow. (a) departs from Ch.11, for a shorter program, and would be declared as this
     project's choice.
2. **The array return type.** Options: (a) a function may return `bigint[]` or `BigInt64Array`, with `ensures` over
   the result; (b) no array returns, so a changed local array serves only a `bigint` result. Recommendation: (a);
   without it, element assignment cannot express fill, reverse or partition.
3. **The order of the array operations.** Options: (a) element assignment, then `push` and `pop`, then slicing, as the
   question proposed; (b) element assignment with `push` and `pop` together, slicing refused; (c) element assignment
   alone, the rest later. Recommendation: (b): under row 1 (b) the local array is built with `push`, Dijkstra Ch.11
   gives the end operations their own rules, and in the chapters the oracles read neither book offers an array slice as
   a value (Gries's sequences, a separate type, can drop a prefix). Under row 1 (d) the order would not change:
   `with` stores need no `push` to start a local, but slicing stays out for the same reason, and the other
   copy-returning methods both array forms have (`toReversed`, `toSorted`; `toSpliced` on `Array` only, measured)
   are hidden copies of the same kind.
4. **A run-time refusal on every store, besides the proof.** Options: (a) proof only, no check emitted, as the spike
   measured; (b) proof plus a check on every store that throws on an index or element out of range; (c) the check
   alone. For the `BigInt64Array` element range, a capacity limit, _A Discipline of Programming_ Ch.26 holds an
   explicit refusal by the machine essential and treats relying on a capacity proof over a machine that does not check
   as a burden that makes it unfit (per the oracle). For the index, Ch.26 does not speak (Ch.11 treats a store outside
   the domain as an abort, a failed precondition); the check there is Claude's extension, in line with _Hints_ §3.2,
   which keeps checks in production (per the oracle). An in-place store refuses neither (measured); `with` refuses the
   index but wraps the element (measured), so under row 1 (d) only the element check is emitted. Measured cost of the
   check on an in-place fill: 0.69 to 0.75 of the unchecked rate on `bigint[]` (index check) and 0.55 to 0.65 on
   `BigInt64Array` (index and element), about 5 to 7 ns a store at 1,000 elements. Recommendation: (b). The proof
   reports the bug before the run; the check is the refusal.

Round table: rows 1, 2 and 4 in round 1; row 3 follows row 1, since (b) there needs `push`.

### What belongs to other tickets

- Mutable array parameters, an entry-value name and a disjointness check: a future ticket reopening
  [ticket 20, "The shape of contract calls"](20-the-shape-of-contract-calls.md).
- The run-time route where `lower` does not run: [ticket 10, "Compile time and run time"](10-compile-time-and-run-time.md).

## Errata

- The check's cost (brief row 4; body, part 2): "not measured" retired; measured in part 5. Commit: pending, as
  below.
- Slicing (verdict item 5; body, part 4): "likely as cheap, not measured" retired; measured at 14 ms against the push
  loop's 96 ms. Commit: pending, as below.
- Copy cost (body, the form): "the loop costs the same pass" retired; both are linear and the push loop is about 30
  times slower than the spread (measured). Commit: pending, as below.
- Dijkstra on the element change's cost (brief, both tables and row 1 (d); body, part 5): "expects it in place" became
  the book's cost assumption (about a primitive's cost), with "in place" marked the oracle's inference. Commit:
  pending, as below.
- Solver timeouts (body, parts 1 and 3): "one `unknown`" became 3 of 28 solves of the may-alias obligation, over four
  runs. Commit: pending, as below.

- Gries's element assignment (body, oracle consults): "a changed copy" became a changed array value, with the book's
  note that an implementation need not copy. Commit: pending, the coordinator's commit of this ticket.
- Slices in the sources (brief row 3; verdict item 5; body, part 4): "neither book" is scoped to the chapters the
  oracles read, and Gries's sequence suffix and unread Part III are named. Commit: pending, as above.
- Hoare on affordable checks (body, oracle consults): §3.4 no longer cited as stated; only §2 makes the link. Commit:
  pending, as above.
- Hoare on disjointness (brief, "turns on" table): "demand" became "value". Commit: pending, as above.
- Hoare §10 and §6 (body, oracle consults): the rule is seldom enforced by static or run-time checks, not
  only seldom by compilers; §6's view of expressions with structured results is recorded, and the negative is limited to
  procedures. Commit: pending, as above.
- Ch.26 (brief item 2 and new row 4; verdict item 2; body, part 2 recommendation): "proof meets Ch.26" retired; Ch.26
  favours a checking machine, so the recommendation is proof plus a run-time check, put to Lars as row 4. Commit:
  pending, as above.
- Ch.26's scope (brief row 4; verdict item 2; body, part 2 and the bearing paragraph): credited for the element-range
  check only; the index check is Claude's extension under _Hints_ §3.2. Commit: pending, as above.
- Zero-filled `BigInt64Array` (brief, "turns on" table and row 1; verdict item 3; body, the form): no longer credited
  to Ch.11; declared Claude's extension with a hidden cost. Commit: pending, as above.

## Question

Step 5 of [the spec](../spec.md) admits read-only arrays (`readonly bigint[]` and `BigInt64Array`). Ticket 18, "Arrays
in the calculus and the verifiable subset", planned element assignment after step 5 and left open whether a store is
checked against a proved range at run time or proved as an obligation. What does element assignment cost the solver
when loop invariants quantify over an array that changes, and which of the two choices does a spike support? Which
array parameters become mutable, and how is aliasing between two parameters refused or handled? After that, which
operations that move or resize an array's domain (push, pop, slicing) are worth admitting?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (items 5e and 5f), after Lars's ruling "Opening the
wayfinder tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- Ticket 18: read-only arrays proved in a spike (`indexOf`, 10 of 10 obligations); element assignment is planned after
  step 5; the checked-store or proved-range choice is open; resizing operations come after element assignment
  (Claude's choice).
- The spec lists the solver cost of quantified invariants over changed arrays as an unmeasured risk.
- Parameters are unassignable in the subset (ticket 20, "The shape of contract calls"), so a mutable array parameter is
  a change to that rule.
- The spike runs under lars-mode's prototype playbook in `.scratch/spikes/32-element-assignment/`.

## Answer (proposed)

**Verdict.**

1. Element assignment is cheap for the solver. Over eight programs whose loop invariants quantify over an array that
   changes, and their seven buggy variants, every obligation was decided in a median of 10 to 50 ms, and a whole
   program in a median of 90 to 190 ms (measured).
2. Prove the index range of a store as an obligation, the same way ticket 18 proves the range of a read. Prove the
   element range of a `BigInt64Array` store as an obligation too. A run-time check bought nothing for the proof of the
   index in the three programs, and JavaScript gives no check for free (measured). The oracle adds a run-time refusal
   on top: _A Discipline of Programming_ Ch.26 favours a machine that checks its capacity (the element range), and
   _Hints_ §3.2 keeps checks in production, so the recommendation is proof plus a check on every store; the index check
   is Claude's extension of the same reading (brief row 4).
3. No array parameter becomes mutable. Element assignment applies only to a local array that the function makes and
   then returns. A fresh local array cannot alias anything, and the parameter keeps naming the entry value, as ticket
   20 needs (measured on the programs; the design reading is Claude's). The oracle changes how the local array is made:
   _A Discipline of Programming_ Ch.11 withholds copying one array into another, so the recommended local array starts
   empty and grows with `push` (or starts as a zero-filled `BigInt64Array`, Claude's extension), not as a spread copy
   `[...a]` (see "The form this recommends").
4. Mutable parameters with a distinctness precondition are affordable for the solver later (measured). They need an
   entry-value name, which ticket 20 dropped, and a disjointness check at the boundary. That makes them a decision of
   their own.
5. `push` and `pop` on a local `bigint[]` cost what a store costs (measured). _A Discipline of Programming_ Ch.11 gives
   growing and shrinking at either end rules of their own, beside the element change (per the oracle), so they come
   with element assignment, not after it. A slice costs the solver less than the push loop that builds the same section
   (14 ms against 96 ms, measured), but in the chapters the oracles read neither book offers an array slice as an
   operation, and Ch.11 withholds the copy it makes.
6. The value-style store `b = b.with(Number(i), v)` has the calculus's meaning and the in-place store's solver cost,
   but each store copies the array, so a fill loop is quadratic (measured, part 5). It stays an option for Lars in
   brief row 1; the recommendation remains the in-place store.

**The spike.** `.scratch/spikes/32-element-assignment/` (git-ignored): `calc.ts` is ticket 18's calculus extended with
`a[i] := e` as `a := store(a, i, e)`, the value-style `a := src.with(i, e)`, `push`, `pop` and `slice`. `run.ts` holds
the programs and the replays; `STORE_FORM=with` writes every store in the value style. Logs:
`run-before-with.log` (the run part 1's table and parts 2 to 4 report), `run.log` (the same programs plus the two
section programs), `run-with.log` (all stores as `with`), and `run-pre-in-loop-obligations.log` (the unsound first run
described below). `fill.bench.ts`, `runs/` and `bench-summary.md` hold the run-time benchmark of part 5. The programs are built as
guarded commands by hand, with no TypeScript lowering, because the question is the solver's cost and the semantics.

- Rerun: `cd .scratch/spikes/32-element-assignment && npm install && node run.ts 7`. Seven runs take 20 to 30 s of
  wall time in one Node.js process.
- Conditions: Node.js 26.13.0 and `z3-solver` 5.4.1 (high-level API) on Windows 11 ARM64. Each obligation got a fresh
  solver with a 10 s timeout, and the calls ran one at a time. `killThreads` ran at the end. Machine load was not
  recorded.
- The encoding: SMT arrays. Each array has its length as a scalar `<a>_length` with `0 <= length <= 2^32 - 1`.
  - A store substitutes `store(a, i, e)` for `a` in the postcondition. Reads under the substitution become
    `select(store(...), k)`.
  - Definedness of a read stays as in ticket 18: the index must lie in `0 .. length - 1`.
  - A local `b` starts as the parameter's elements. The parameter `a` names the entry value in the invariant and the
    postcondition.

**1. Solver cost** (measured; obligations proved, then the median and range of the total per run over 7 runs):

| Program                                                        | Obligations | Total per run, median (range) | Slowest obligation, median |
| -------------------------------------------------------------- | ----------- | ----------------------------- | -------------------------- |
| fill `b[lo..hi)` with `x`, the rest unchanged                  | 7 of 7      | 146 ms (116 to 350)           | under 50 ms                |
| reverse `b`, three quantified conjuncts in the invariant       | 7 of 7      | 112 ms (99 to 118)            | under 50 ms                |
| partition step around a pivot, two guarded steps, with swaps   | 9 of 9      | 119 ms (104 to 137)           | under 50 ms                |
| increment every element of a `BigInt64Array`, headroom premise | 7 of 7      | 145 ms (116 to 156)           | under 50 ms                |
| `reverseInto(a, b)`, `a` mutable, arrays distinct              | 7 of 7      | 140 ms (106 to 173)           | under 50 ms                |
| push every element of `a` onto an empty `b`                    | 7 of 7      | 94 ms (72 to 109)             | under 50 ms                |
| pop `b` down to `m` elements                                   | 7 of 7      | 90 ms (83 to 109)             | under 50 ms                |

- `run-before-with.log` had 124 obligation rows, each solved 7 times, and gave no `unknown`. The slowest median for
  one obligation was 50.2 ms, and the slowest single solve took 234.5 ms (measured).
- Every `unknown` came from one obligation, the may-alias heap obligation of part 3: it hit the 10 s timeout once in
  7 solves in three of the four runs that include it (3 of 28 solves) and was refuted in the other 25 (measured). A
  refutation that needs a witness array from the solver is the case most likely to time out (Claude's reading of one
  obligation).
- The partition postcondition leaves out "b is a permutation of a". Bounded quantifiers over integers cannot state
  it; measuring it needs a multiset or counting encoding that this spike does not build. A sorting routine needs it, so it is the next solver risk for arrays (inferred).
- Making the obligations fail was checked on purpose. Each bug below was refuted, with a counterexample at the size of
  an empty array or one or two elements (measured).

**A soundness trap found by the spike** (measured). The first run let every loop obligation assume the whole
precondition. That includes the elements of an array the body changes. Under that rule the aliased `reverseInto` was
proved 7 of 7, although JavaScript turns `[1, 2, 3]` into `[3, 2, 3]` where the contract promises `[3, 2, 1]`.

- A loop obligation holds in every state the loop reaches. So it may assume only the part of the precondition about
  names the body never assigns. Facts about an array the body changes must be carried by the invariant.
- With that rule the aliased case is refuted (below), and the other verdicts did not change.
- Ticket 20's unassignable parameters make the split automatic: every precondition fact about a parameter may be
  assumed everywhere (Claude's reading). A mutable parameter would need the lowering to make the split itself.

**2. A store proved in range, or checked at run time.** Both modes ran on an off-by-one bug in each program.

- In the proving mode the range is part of the store's weakest precondition.
- In the checking mode the lowering would emit a check that throws, and the proof assumes the range after the check.
  That gives a weaker result: proved unless it throws.

| Bug                                                 | Range proved                                  | Range checked at run time                     |
| --------------------------------------------------- | --------------------------------------------- | --------------------------------------------- |
| fill, guard `i <= hi`                               | refuted: 4 obligations                        | refuted: invariant definedness, postcondition |
| reverse, `j` starts at `n`                          | refuted: entry; `a.length = 0`                | refuted: the same obligation                  |
| partition, swap before lowering `j`                 | refuted: the swapping step                    | refuted: the same obligations                 |
| `BigInt64Array` increment, no headroom precondition | refuted, counterexample `a[0] = 2^63 - 1`     | proved, so it throws at run time instead      |
| Solver time, the three index bugs                   | 109 to 159 ms per program (medians, measured) | 107 to 140 ms per program                     |

- For the index, the checked store bought nothing in these programs (measured). Each stored index is also read in the
  same step, or named by an invariant whose definedness is proved, so the bug is refuted either way. A program that
  stores at an index it never reads or describes would differ; none of the three does, and none is planned (inferred).
- JavaScript does not check a store (measured on Node.js 26.13.0):
  - A plain array stored at its length grows to length 4 with no error.
  - A plain array stored at `-1` gains a property named `-1` and keeps length 1.
  - A `BigInt64Array` stored at its length ignores the write.
  - A `BigInt64Array` given 2^63 stores -2^63.

  A checked store is therefore emitted code on every write, and the proof would then hold only "unless it throws".

- For the element range of a `BigInt64Array`, the proving mode moves the problem into the contract. The counterexample
  names the element that overflows, and the developer adds a headroom precondition (7 of 7 proved, measured). The
  checking mode proves the program as written and reports nothing until a `RangeError` at run time.
- What each mode reports to a developer:
  - Range proved: a refuted obligation at compile time, with a counterexample (an empty array, or a one-element array
    holding 2^63 - 1). No code is added to the function.
  - Range checked: the same refutations for the index bugs here. For an element range, a proof that holds unless the
    function throws, plus a check on every store at run time.
- Recommendation: prove both ranges as obligations, and keep a check on every store that throws when a range fails.
  - The proof matches ticket 18's reads and _The Science of Programming_ Ch.9, where the range of an element
    assignment is a conjunct of its weakest precondition (per the oracle, below). It follows _Hints on Programming
    Language Design_ §2, which wants errors caught before the run where possible (per the oracle, below).
  - For the `BigInt64Array` element range the check answers _A Discipline of Programming_ Ch.26: a bounded machine
    must refuse explicitly rather than carry on with a wrong result, and a machine that does not check, relying on a
    separate proof that the computation fits, is the burdensome route the chapter calls unfit (per the oracle's gate
    of this ticket). JavaScript wraps silently there (measured above). Ch.26 concerns capacity, not an index outside
    the domain, which Ch.11 treats as an abort; checking the index too is Claude's extension, in line with _Hints_
    §3.2, which keeps checks in production rather than removing them once a program is believed correct (per the
    oracle).
  - The measurement alone pointed to the proof without a check; the check is added because the sources take priority.
    Its cost is measured in part 5: a fill runs at 0.69 to 0.75 of the unchecked rate on `bigint[]` and 0.55 to 0.65
    on `BigInt64Array`. Lars decides it as brief row 4.
- Where `lower` does not run, as in `testing` outside the subset, there is no proof; the run-time route there belongs
  to ticket 10's run-time layer, not to this ticket.

**3. Aliasing** (measured). `reverseInto(a, b)` writes `a[k] := b[n - 1 - k]` with `a` mutable and `b` read only.
The entry value of `a` is a ghost `a0`.

- Distinct arrays: 7 of 7 proved.
- Aliased, the call `reverseInto(x, x)`: "each step keeps the invariant" is refuted. JavaScript agrees: `[1, 2, 3]`
  becomes `[3, 2, 3]`.
- A heap encoding, where `a` and `b` are references into one map of arrays that may be equal:
  - Without a distinctness premise, the same obligation is refuted; the counterexample makes the two references equal.
  - With `ra != rb` as a premise, 3 of 3 are proved, at 40 ms per run (median; range 39 to 55). That is less than the
    may-alias form's 68 ms, and the may-alias form had every timeout (part 1).
- So requiring distinctness keeps the obligations decidable, and fast (measured). Refusing aliasing outright costs the
  solver nothing at all.
- Enforcing distinctness at run time is harder than the proof (measured, then inferred). Two `subarray` views of one
  `BigInt64Array` are different objects over one buffer, so a boundary check `a !== b` misses a partial overlap. A
  sound check compares buffers and byte ranges (inferred, not built).
- Mutable parameters also need a name for the entry value in `ensures`. Ticket 20 dropped `old` because unassignable
  parameters name it. Gries names entry values with extra identifiers that the program never uses (per the oracle,
  below).

**The form this recommends for element assignment** (Claude's design reading of the measurements and the oracle):

- A function may store into a local array that it makes and returns. The parameter stays read only and names the entry
  value, so `ensures` relates the result to the parameter with no `old`, as all programs above do.
- The local array starts empty, `const b: bigint[] = []`, and grows with `b.push(e)`, or it starts as a zero-filled
  `new BigInt64Array(Number(n))`. The zero fill is Claude's extension, offered because a typed array cannot grow; like
  the spread copy, it hides work in proportion to its length behind a short expression, which Ch.11's rule of listed
  constants is meant to keep visible (per the oracle's gate). Then it changes by `b[Number(i)] = e`. A function that needs the parameter's elements first
  pushes them in a loop, which the push program above proved at 94 ms (measured).
- Why not the spread copy `[...a]` or `new BigInt64Array(a)`: _A Discipline of Programming_ Ch.11 withholds assigning
  one array to another, because the copy costs time in the array's size while looking as cheap as a scalar
  assignment, and it builds arrays from empty by small changes instead (per the oracle, stated). The spread copy is
  that hidden copy. The loop shows the pass but is slower: both are linear, and the push loop copied 58 million
  elements a second against the spread's 1.7 billion at 1,000 elements, and 67 million against 2.1 billion at
  100,000, about 30 times slower (measured, part 5). This is a conflict with
  LemmaScript's value arrays (prior art, below), and the oracle takes priority.
- `lower` keeps refusing aliases (`let c = b`) and stores into parameters. A local array is fresh, so no two names
  share it.
- In-place mutation of a caller's array (sorting or reversing in place) waits. _Hints on Programming Language Design_
  §6 prefers in-place updates of large operands for efficiency, and §8 and §10 want variables disjoint and two
  parameters never bound to one variable (per the oracle). Mutable parameters therefore need an entry-value name and a
  disjointness rule, which together reopen ticket 20.

**4. Operations that resize the domain** (measured).

- With the length as a substitutable scalar, `push` (store at the length, then the length plus one, with a
  `length < 2^32 - 1` obligation) and `pop` (length above zero, then the length minus one) proved at the cost of a
  store: 94 and 90 ms per program. They apply only to a local `bigint[]`; a `BigInt64Array` has a fixed length.
- Slicing into a fresh array is encoded as a new array name with the section's length and elements, plus the
  obligation `0 <= lo <= hi <= length`. Taking a section by `slice` proved in one obligation at 14 ms per run (median;
  range 6 to 22); building the same section with a push loop proved 7 of 7 at 96 ms (88 to 98) (measured, `run.log`).
  JavaScript's `slice` does not refuse a bad range: `slice(2, 1)` of three elements returns an empty array and
  `slice(0, 9)` returns all three, both without an error (measured), so the range obligation does real work. In the chapters the oracles read, neither
  book has an array slice as a value: _The Science of Programming_ uses array sections in assertions (its Part III,
  not read, works with sections in programs, and its sequence type can drop a prefix), and a slice is a copy, which
  _A Discipline of Programming_ Ch.11 withholds (per the oracle).
- Order recommended: element assignment together with `push` and `pop` on local arrays, since the local array is built
  with `push`. Slicing stays out; a program writes the loop that pushes the section's elements.

**5. The value-style store `with(i, v)`, and the cost of the checks** (added 2026-11-23 after Lars: "Add with(i, v) to
ticket 32 as an option before you decide its four rows: OK").

- What JavaScript offers (measured by the coordinator on Node.js 26.13.0): `Array.prototype` and
  `BigInt64Array.prototype` both have `with`, `toReversed` and `toSorted`; `toSpliced` is on `Array` only.
  `BigInt64Array#toSorted()` returns a new `BigInt64Array`. `with` with an index out of range throws `RangeError` on
  both forms. `new BigInt64Array([1n]).with(0, 2n ** 63n)[0]` is `-9223372036854775808n`, a silent wrap.
- Solver cost (measured): `b := b.with(i, e)` is encoded as `b := store(b, i, e)`, exactly as the in-place store. With
  every store of the spike's programs written that way (`STORE_FORM=with`), all 124 obligations hash to the same SMT
  text as the in-place encoding (124 of 124 identical; the hash told apart 112 distinct queries, so it discriminates).
  Verdicts were identical (16 refuted in each), and the totals per program differed only by run-to-run noise
  (`run.log` against `run-with.log`).
- Run-time cost (measured; `fill.bench.ts`, `node:bench`, 6 runs alternating the order of the variants, the median
  rate of each run, then the median and range over runs; each sample checks that the fill happened). A fill loop
  with a `bigint` counter, as the subset writes it. Rates are stores a second:

  | Elements | Form            | In place           | In place, checked | `with`                    |
  | -------- | --------------- | ------------------ | ----------------- | ------------------------- |
  | 10       | `bigint[]`      | 16.7M (16.7 to 20) | 12.5M (0.75)      | 12.5M (0.75)              |
  | 10       | `BigInt64Array` | 16.7M (14.3 to 17) | 9.1M (0.55)       | 3.0M (0.18)               |
  | 1,000    | `bigint[]`      | 88M (82 to 96)     | 61M (0.69)        | 1.7M (0.020)              |
  | 1,000    | `BigInt64Array` | 80M (77 to 91)     | 51M (0.64)        | 0.36M (0.005)             |
  | 100,000  | `bigint[]`      | 83M (79 to 96)     | 59M (0.71)        | 12k (0.00014), 20 stores  |
  | 100,000  | `BigInt64Array` | 70M (55 to 84)     | 45M (0.65)        | 4.8k (0.00007), 20 stores |

  In brackets after a checked or `with` rate: its ratio to the in-place rate. At 10 elements the rates sit at the
  timer's resolution and are coarse. `with` copies the whole array on every store, so its rate falls in proportion to
  the size and a fill is quadratic; at 100,000 only 20 stores were timed, and a whole fill would take about 8 s on
  `bigint[]` and 21 s on `BigInt64Array` (from the per-store rate, inferred). The check costs about 5 ns a store on
  `bigint[]` and 7 ns on `BigInt64Array` at 1,000 elements (from the medians).

- What each form needs for the row 4 checks: an in-place store needs both checks emitted, since JavaScript refuses
  neither; `with` checks the index itself but wraps a `BigInt64Array` element, so the element check stays ours
  (measured above).
- Copying a parameter (`copy.bench.ts`, 6 alternating runs, elements a second): the spread `[...a]` against a push loop
  with a `bigint` counter. Push loop: 8.3 to 10M at 10, 57 to 62M at 1,000, 60 to 69M at 100,000. Spread: 1.7G
  (0.87 to 2.0G) at 1,000 and 2.1G (0.45 to 2.4G) at 100,000; at 10 elements a spread was below the clock's
  precision in 4 of 6 runs and 50M in the other 2.
- What the sources say (per the oracle; two consults, below): both books give element assignment the meaning of
  `with`, a whole array altered at one index. Dijkstra Ch.11 withholds the program form, a whole-array assignment with
  a computed right side, assumes the one-element change costs about as much as any primitive, and rejects simulating
  it by copying through a second array as inefficient; that the change runs in place is the oracle's inference. Gries Ch.5 keeps the altered array as notation for
  reasoning, has programs write the element form, and says the implementation need not build a fresh array.
- Reading (Claude's): `with` is the calculus's meaning written as the program, which is attractive, but it is the
  form Dijkstra withholds, and the measurement shows the cost he warns of. The in-place store `b[Number(i)] = v` on a
  fresh local is the book's element change. So `with` is offered as option (d) in brief row 1, not recommended.
- Rerun: `node --experimental-bench --bench fill.bench.ts` (and `copy.bench.ts`) six times, with `BENCH_ORDER=reverse`
  on every second run, output into `runs/` (`copy-runs/`), then `node summarise.ts`. Node.js 26.13.0, Windows 11
  ARM64, one Node.js process at a time; machine load was not recorded.

**What follows for the roadmap** (Claude's reading):

- Element assignment, `push` and `pop` on local arrays can join the roadmap after step 5. They need no change to
  ticket 20.
- Two new accepted forms become tests of `lower`: a local array that starts empty (or zero-filled) and is returned,
  and an array return type with `ensures` over it. The partition and reverse programs above are candidate tests.
- `lower` refuses the spread copy, `new BigInt64Array(a)`, and slicing, each with its position.
- Mutable array parameters stay out until a ticket decides the entry-value name and the disjointness check. The
  solver cost is not the obstacle.

**Oracle consults** (five, 2026-11-23, one entry each, recorded in Claude's words).

_The Science of Programming_ (read Ch.5, Ch.9, Ch.12, Ch.23 and Appendix 2; confidence 85 on items 1 and 2, 75 on
items 3 and 4):

- Element assignment is an assignment of the whole array to a changed array value; the book describes the effect, and
  an implementation need not build a fresh array (Ch.5). Its weakest precondition is the index in
  range, then the expression defined, then the postcondition over the changed array, joined conditionally. The book's
  worked examples usually leave the range conjunct out. Nothing in the chapters read advises on run-time subscript
  checks (Ch.9; the range conjunct is stated, the absence of advice is over a partial read).
- Procedures pass arrays as value, value-result and result parameters, and later by reference as the cheaper form for
  arrays. Entry values are named by extra identifiers that the program never uses and that appear free in the
  specification; there is no `old` operator (Ch.12, stated; calling them ghost names is the oracle's word).
- A procedure body may not use globals (stated), so it cannot alias a global (which follows). For reference parameters, the proof rules take
  as a hypothesis that the arguments share no storage with one another. Distinctness is a condition of the rule, not a
  ban in the language (Ch.12, stated). Two elements of one array are disjoint exactly when their indices differ
  (Ch.12, stated).
- Array sections appear as notation in assertions, not as commands. Assignment keeps an array's domain. Growing and
  shrinking belong to a separate sequence type, which has catenation and dropping a prefix (Ch.5, Appendix 2, stated).
  No command shrinks an array at the end or takes a slice as a value, in the parts read.

_Hints on Programming Language Design_ (whole work read; confidence 85):

- Subscript checks are never named. The general position: catch errors at compile time where possible; make the rest
  detectable cheaply at run time, never with an effect only the machine explains (§2, stated). Checks used while
  debugging should not be removed for production (§3.2, stated). Object code should be fast enough that checks are
  affordable (§2, stated); §3.4 argues against overhead in general.
- Aliasing appears as the disjointness of variables: updates name their target, so one variable cannot change another
  (§8, stated). Assignable references give that up (§8, stated). Passing one variable to two parameters is a defect
  that breaks disjointness; FORTRAN forbids it, but neither compile-time nor run-time checking usually enforces the rule (§10,
  stated). That the work wants
  such aliasing forbidden and enforced is the oracle's reading.
- Copying versus sharing arrays is not discussed directly. For large operands an update in place is more efficient,
  since one operand's space holds the result (§6, stated). §6 also welcomes expressions whose results are whole
  vectors, matrices or lists as a good direction, at a cost in efficiency (stated), which bears on brief row 2.
  A procedure returning a structured value is not addressed.

_A Discipline of Programming_ (read Ch.8, Ch.10, Ch.11, Ch.13, Ch.14 and Ch.15; confidence 85, item 2 a negative
finding over those chapters):

- An array is one variable whose value is a function on a run of consecutive integers. Every change gives the whole
  variable a new value derived from the old one, even a change at one index (Ch.11, stated). That implementations
  update in place under value semantics is the oracle's inference.
- The book withholds assigning one array variable to another: a copy costs time in the domain's size and would look as
  harmless as a scalar assignment. An array may be assigned only a constant written as a lower bound and a list of
  values, and arrays are expected to start empty and grow by small cheap changes (Ch.11, stated).
- The changes with their own rules are shifting the domain, extending at either end, removing at either end (which
  needs a non-empty array, or the program aborts), swapping two elements and changing one element. Popping a value off
  either end is defined from those (Ch.11, stated).
- No device names an array's entry value in a formula; the array programs of Ch.13 to Ch.15 state that relation in
  prose. For scalars, Ch.8 fixes quantities the program never assigns and relates the result to them (stated). The
  book has no array parameters and does not discuss two names for one array (stated as not found).

Two more consults, on the value-style store `b := b.with(i, v)` (2026-11-23, after Lars added it as an option):

_A Discipline of Programming_ (read Ch.11, Ch.26 and Ch.27; confidence 88):

- The meaning matches the book's one-element change, whose weakest precondition is the index in the domain (or an
  abort) and the postcondition over a new value equal to the old except at one index (Ch.11, stated; the match with
  `with` is the oracle's inference).
- The book withholds the program form: a whole-array assignment with a computed right side. Its objection is cost, not
  logic: a copy is expensive for a large domain and should not look as cheap as a scalar assignment, so only listed
  constants may be assigned (Ch.11, stated).
- All the array operations, the one-element change included, are assumed to cost about the same as any primitive,
  whatever their arguments; simulating a one-element change by moving elements through a second array is rejected as
  inefficient (Ch.11, stated). That the change is expected in place without a copy is the oracle's inference. Costs
  belong to an implementation and stay apart from correctness (Ch.26, stated).
- No operation builds a new array from another with one point changed; the value differing at one point exists only
  in the definitions' reasoning (Ch.11, stated).

_The Science of Programming_ (read Ch.5 and Ch.9; confidence 92 on the meaning, 70 on cost and on whole-array
assignment):

- Element assignment is defined as assigning the whole array its value altered at one index, so `with` is exactly the
  book's meaning; its weakest precondition is the index in range, the value defined, and the postcondition over the
  altered array (Ch.5, Ch.9, stated).
- The altered-array notation is for reasoning; programs write the element form (Ch.9, stated). The meaning fixes no
  mechanism: an implementation may overwrite the one cell, and building a fresh array is unnecessary (Ch.5, stated).
  Neither chapter analyses cost.
- Under the function reading a whole-array assignment is an ordinary assignment, needing only matching types (Ch.5,
  Ch.9; the oracle's inference). This differs from Dijkstra Ch.11, which withholds it.

How the consults bear on the answer (Claude's reading): the stored range as an obligation follows Gries Ch.9 and
Hoare §2; the entry value named by the never-assigned parameter follows Gries Ch.12 and Dijkstra Ch.8; refusing
aliasing follows Hoare §8 and §10; the run-time check on the element range follows Dijkstra Ch.26 and Hoare §3.2, and on the index Hoare §3.2 alone; distinctness would be a hypothesis of the rule as in Gries Ch.12; building the
local array from empty, and refusing the spread copy, slicing and the value-style `with` store, follows Dijkstra Ch.11,
where Gries Ch.5 and Ch.9 would allow a whole-array assignment and so does not settle it alone.

## Prior art

Consulted 2026-11-23 after the oracle consults, as inspiration where the sources are silent; Lars, 2026-11-23: "Generally,
oracle takes priority over aligning with prior art, especially where they conflict. When the oracle doesn't hold an
opinion, consider prior art as inspiration." Marked read (a page or a local clone read today) or background (Claude's
knowledge, not re-read today).

| Tool                              | Copy and return, or change in place                                                                                                                                                                                                                                        | Aliasing                                                                                                                                                                                                        | Source                                                                                |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| LemmaScript (TypeScript to Dafny) | A TypeScript array becomes a Dafny value sequence; `arr[i] = v` is rewritten as `arr = arr.with(i, v)`, a new value. An array field changed in a method needs a hand-written length-preservation `ensures` with `old` in the Dafny file. `perm(a, b)` states a reordering. | None to handle: arrays are values                                                                                                                                                                               | Read: local clone at `0716641` (2026-11-23), `SPEC.md` around the array rows and §2.8 |
| Theorem (TypeScript, Z3)          | Mutation of object parameters switches to a heap of Z3 arrays, with `old()` for entry values and `modifies(...)` as a frame                                                                                                                                                | The solver explores aliasing; its own example is refuted with two equal references and proves once `requires(a !== b)` is added. That is the result part 3 measured                                             | Read: `github.com/theoremts/theorem` README, "Verified mutation"                      |
| esverify (JavaScript, Z3)         | Immutable arrays only; mutable objects and arrays are on its to-do list                                                                                                                                                                                                    | Not reached                                                                                                                                                                                                     | Read: `github.com/levjj/esverify` README                                              |
| Dafny                             | `seq` is a value type; `array` is a reference type on the heap. A method lists what it changes in `modifies` and names entry values with `old`                                                                                                                             | Heap framing: a method may change only what `modifies` lists, so a caller's other arrays are untouched                                                                                                          | Read: the Dafny guide, framing section; `old` and `fresh` from background             |
| SPARK                             | `in out` parameters change in place; an `in` parameter of a by-copy type may be copied                                                                                                                                                                                     | Refused statically: two mutable parameters never alias; a mutable and an immutable one alias only when the immutable one is passed by copy; the same rules against globals. Pointers follow an ownership policy | Read: SPARK user's guide 5.1, "Absence of Interferences" and the ownership policy     |
| Why3                              | Mutable record fields and arrays change in place; contracts list `writes`                                                                                                                                                                                                  | Region typing refuses aliasing it cannot track statically; an `alias` clause declares an argument shared with the result                                                                                        | Read: Why3 syntax reference, the effect clauses; region typing from background        |
| Frama-C ACSL                      | C arrays change in place through pointers; `assigns` frames them, `\old` names entry values                                                                                                                                                                                | `\separated(p, q)` is a precondition the caller must prove; `\valid` covers the index range                                                                                                                     | Background (the fetched overview page names neither)                                  |
| Verus, Prusti, Creusot (Rust)     | `&mut` borrows change in place; `old(...)` (Verus, Prusti) or the prophecy `^x` (Creusot) names the value before or after                                                                                                                                                  | Rust's borrow checker forbids two live mutable references, so the verifier never sees aliasing                                                                                                                  | Background (the Prusti page fetched was a 404)                                        |

What Claude takes from it, where the oracle is silent:

- Two tools that start from TypeScript went opposite ways. LemmaScript treats arrays as values and accepts copies
  freely; the oracle (Dijkstra Ch.11) withholds hidden array copies, so this ticket keeps the value semantics but not
  the free copy. Theorem changes parameters in place over a heap and needed `old` and `modifies`, which confirms that
  in-place mutation brings an entry-value name with it.
- Every tool that allows in-place mutation keeps aliasing out by a rule, either a precondition the caller proves
  (ACSL, Theorem) or a static refusal (SPARK, Why3, Rust). That agrees with Gries's disjointness hypothesis and with
  Hoare's call for disjoint variables, which take priority.
