# Simulation and TLA+

Type: grilling
Status: proposed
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
   seeded choice ("How programs and predicates are written", point 7). For a small state space the same interpreter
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
