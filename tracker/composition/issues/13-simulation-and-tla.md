# Simulation and TLA+

Type: grilling
Status: resolved
Resolved: Lars, 2026-11-23: "I don't know much about the domain so use the oracle's recommendations for the interview
round." The answer as revised after the oracle reviews stands.
Blocked by: 02, 03

## Question

Do simulation as Simula did it and model checking with TLA+ belong in this effort: as a package, as a plugin skill, as
inspiration only, or out of scope? If in, what do they share with guarded commands, which are themselves
nondeterministic state transitions?

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor.

**What the sources give** (stated, per the oracle): Dahl and Hoare's monograph runs simulation as coroutines in
pseudo-parallel under a scheduler with a simulated clock, and proves class invariants by every operation preserving
them while clients cannot reach the representation (§7.1 to §7.3 for simulation; the
oracle gives no section for invariants). It has no guarded-command nondeterminism and no model
checking. The guarded-command manuscripts admit nondeterminacy on purpose and leave its resolution to a machine or a
later refinement (EWD418, EWD472). The oracle's inference: replacing a scheduler's fixed tie-break with a search over
every enabled step turns a simulator into a small explicit-state model checker, with processes as guarded commands.

**Proposal** (Claude's design):

1. **In the core, an interpreter that is also a simulator.** Running a program value chooses among true guards with a
   seeded choice (ticket 08, "How programs and predicates are written", point 7). For a small state space the same interpreter
   can enumerate every choice and check the invariant in every reached state: bounded, exhaustive exploration, reported
   with its bound and never as a proof.
2. **Random exploration through fast-check's model-based commands**, where each guarded command is a command whose
   `check` is its guard (research, measured mapping). Shrunk counterexample traces come with it.
3. **Class invariants in the contracts package later:** an invariant value checked after each public method, with the
   representation in private fields, following the monograph's pattern (stated) in JavaScript terms (Claude's design).
4. **TLA+ stays outside the npm packages.** TLC needs Java. An exporter from a program value to a TLA+ module, read with
   pstack's `statechart` skill, belongs to the plugin's fog. A guarded command maps to an action and the repetition's
   termination to a state the checker would call deadlock unless a stutter step is added (research, inferred mapping).
5. **Generators as semicoroutines** (the oracle's inference) are not needed by the core, so they stay out.

What changes for a consumer: nothing beyond the interpreter's seeded choice and an optional exhaustive mode.

## Revised after the oracle reviews (2026-11-23)

Two oracle reviews, on Dahl and Hoare's monograph (confidence 85/100) and on the EWD manuscripts (80/100; condensed in
`.scratch/research/oracle-review-13-simulation-dahl-hoare.md` and `oracle-review-13-simulation-ewd.md`), change the
proposal as follows.

- **Corrections:** the monograph gives invariants in §6.2 (the two-way list) and §7.3 (the job shop's machine group).
  Clients can reach a class's representation in that language; the invariants hold only while user code keeps a
  discipline (§6.2, stated), so JavaScript private fields enforce what the source left to discipline (the oracle's
  inference).
- **Not a simulator.** In the monograph, simulation means processes, a simulated clock, queues and measurement
  (§7.1, §7.3, stated); a seeded choice among guards has none of these. The core's interpreter is called an
  interpreter with choice strategies. A real simulation layer (processes, a sequencing set by reactivation time,
  hold, wait and activate, nondeterminism only at equal-time ties, reporters and histograms) is a possible later
  package above the core, not part of the first slice.
- **Choice strategies:** uniform among true guards, never the first in the text (guard order means nothing, EWD418,
  EWD472, stated); the seed always printed; a many-seeds mode; adversarial and exhaustive modes for small state spaces.
  A run is documented as one resolution among many: it finds errors and never certifies correctness (EWD361, EWD340,
  stated).
- **Exhaustive mode checks termination, not only the invariant.** Termination is judged over all choice sequences
  (EWD597, stated). With a variant given, every explored transition checks that it falls and stays at or above its
  lower limit; a reachable cycle through states where a guard holds is reported as possible non-termination; a state
  where no guard of an alternative holds is reported as an abort; the longest path is reported.
- **Property tests target per-command obligations first.** The loop theorem splits into local obligations per guarded
  command (invariant and guard keep the invariant and lower the variant; invariant and any guard keep the variant
  non-negative; EWD418, EWD472, stated). The test API generates states satisfying the invariant and one guard, runs
  that command once and checks those, reporting the obligation that broke. Trace-based fast-check commands become a
  secondary mode: random command sequences model neither the repetition's end nor the alternative's abort (the
  oracle's inference).
- **Generators come back, internally.** Generators are semicoroutines, and the monograph uses semicoroutines for lazy
  enumeration of every alternative with backtracking (§4.2, §5.1, §5.2, stated); that is the shape exhaustive
  exploration needs (the oracle's inference). They drive the exhaustive mode internally and are not public API.
- **Invariants over groups of objects.** The monograph's list invariant spans many objects at once (§6.2, stated), so
  the later invariant support can state one invariant over cooperating objects, checked at the exit of the outermost
  public call (operations call each other), failing at once.
- **TLA+ unchanged:** the deadlock mapping is supported in substance: all guards false is the goal for a sequential
  repetition and a deadlock for cooperating processes (EWD418, EWD472, stated).
