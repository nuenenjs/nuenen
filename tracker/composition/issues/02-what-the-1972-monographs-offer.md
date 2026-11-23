# What the 1972 monographs offer the design

Type: research
Status: resolved
Blocked by:

## Question

What do the three monographs of _Structured Programming_ (1972) say that bears on this design: program structure and
the levels of abstraction, what testing can and cannot establish, how correctness is argued, the control structures a
program should be limited to, data types as the source treats them, and (in Dahl and Hoare's monograph) classes,
coroutines and simulation? Asked of the `oracle`, one call per entry, with answers in its own words and its
stated-versus-inferred marks.

## Answer

Three oracle consults, 2026-11-22, one per entry. Each oracle's full answer, condensed, is in
`.scratch/research/oracle-1972-*.md` (git-ignored). Below, **stated** is what the oracle reports the source says;
**inferred** is the oracle's or Claude's reading, marked by whose.

**Notes on Structured Programming** (Dijkstra; oracle confidence 88/100)

- Stated (§3): sampling a program's behaviour cannot establish its correctness; how far correctness can be shown
  depends on the program's internal structure, so a program must be built so that its correctness can be argued.
- Stated (§4, §5, §7): the reasoning tools are enumeration, induction and abstraction; programs are composed from
  concatenation, selection and repetition, each with one entry and one exit, so each construct can be read as one
  action; repetition is argued by induction over an invariant. Free jumps are rejected because they leave no useful
  way to describe how far a run has progressed.
- Stated (§9, §10, §12, §14, §15): programs are built in levels, each a program for a machine the levels below
  provide, deciding as little as possible at each step and postponing representation choices.
- Stated (§6): proofs assume exact arithmetic; on a real machine the program's operations must be given axioms, for
  integers exact arithmetic over a bounded range; a tolerant equality on reals broke transitivity.
- Stated (among §7, §9, §11 to §14, as the oracle groups them): the names of a program's parts belong in the program, not in comments. The source does not discuss
  proof checkers or automated verification.
- Inferred (oracle): run-time contracts would count as a form of testing, useful as a safety net and for diagnosis,
  not as evidence of correctness; lint rules for single entry and single exit fit §7; a machine-proposed invariant
  checked mechanically would likely be acceptable, but an invariant found after the code reverses the method, in
  which the invariant guides construction.

**Notes on Data Structuring** (Hoare; oracle confidence 88/100)

- Stated (§2): a type is a set of values with axiomatised operations; each value has one type, known from the text;
  cardinalities compose per structuring method (product multiplies, tagged union adds, and so on), and are at most
  countably infinite because stored values are finite.
- Stated (§2.1, §3): arbitrary reals cannot be stored, only stood for; a subrange is its own type, entered through a
  checked conversion, with successor and predecessor undefined at its ends.
- Stated (§1.3, §5): errors are best made impossible by the language, next detected by the compiler, last checked at
  run time; case analysis on a union's tag makes a wrong-variant access unwritable.
- Stated (§9): data shapes match program shapes: product to compound statement, union to case analysis, array to
  bounded loop, sequence to while loop, recursive type to recursion.
- Inferred (oracle): `bigint` fits the unbounded integer and a bounded integer is a subrange behind a checked
  conversion; refusing `NaN`, the infinities and `-0` follows the checked conversion and one meaning per value; the
  source does not discuss IEEE 754.

**Hierarchical Program Structures** (Dahl and Hoare; oracle confidence 90/100)

- Stated (§3, §4, §6, §7): classes as lasting objects with typed references; coroutines and semicoroutines; prefixing
  as subclassing; chains of prefixed classes as levels of abstraction.
- Stated (§6.2, §7.3, per a later oracle review of 2026-11-23): class invariants proved by induction, every operation
  preserving them, holding whenever control is outside the class. Clients can reach the representation in that
  language; the guarantee holds while user code keeps the discipline of not assigning it directly.
- Stated (§7.1 to §7.3): simulation runs processes as coroutines in pseudo-parallel under a scheduler; active phases
  take no simulated time, and a sequencing set orders processes by reactivation time. No guarded-command
  nondeterminism, true concurrency or model checking. The oracle's reading: it showcases the hierarchy idea as an
  application layer.
- Inferred (oracle): JavaScript generators correspond to semicoroutines; a scheduler with a virtual clock over
  generator processes, checking invariants between steps, is testing; replacing its fixed tie-break with a search over
  every enabled step makes it a small explicit-state model checker, with processes as guarded commands.

**What this means for the map** (Claude's inference)

- The packages' claims must keep run-time checking and proof apart: a contract checked at run time is reported as a
  check, never as a proof (feeds ticket 10, "Compile time and run time" and ticket 11, "Dijkstra and language models").
- The lint subset has a sourced core: one entry and one exit per construct (feeds ticket 12, "The structured-programming lint
  subset").
- The number model has sourced support for `bigint` as the integer, checked conversions into bounded ranges, and
  reals only as symbols (feeds ticket 09, "The number model").
- Contracts as named program values, not comments, has a sourced echo in §12 of Dijkstra's notes (feeds ticket 08, "How programs
  and predicates are written").
- Simulation and model checking connect through scheduling choices as nondeterminism, which is Claude's and the
  oracle's bridge, not the sources' (feeds ticket 13, "Simulation and TLA+").
- The calculus itself (weakest preconditions, guarded commands, derivation) is not in these works; it waits on ticket 01, "Admit
  the later works".
