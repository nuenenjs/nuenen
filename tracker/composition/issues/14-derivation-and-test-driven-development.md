# Derivation and test-driven development

Type: grilling
Status: resolved
Resolved: Lars, 2026-11-23: "I don't know much about the domain so use the oracle's recommendations for the interview
round." The answer as revised after the oracle review stands.
Blocked by: 01

## Question

How do formal derivation and test-driven development meet in the packages and the plugin: a counterexample as the
next failing test, a postcondition as a property test, the Transformation Priority Premise (`lz-tdd:lz-tpp`) beside
derivation steps? What does the source say about testing, and what is this repository's own inference?

## Answer (proposed, 2026-11-22; Lars confirms)

Prepared by Claude with the oracle as advisor; the consult on the manuscripts is condensed in
`.scratch/research/oracle-ewd-calculus.md` (git-ignored).

**What the sources say** (stated, per the oracle):

- Testing can reveal errors but never establish that none remain; confidence needs proof (Notes on Structured
  Programming §3; EWD340; EWD361).
- The order matters: choose the structure of the proof first and fit the program to it, rather than write a program
  and verify it afterwards (EWD340, EWD361). An invariant found after the code reverses the method (oracle's
  inference).
- Derivation has a fixed skeleton once an invariant and a variant are invented: establish the invariant, then add
  guarded steps, each vetted by computing its weakest precondition against the invariant, the leftover becoming its
  guard, and checking the variant falls, until the invariant and the falsity of every guard give the goal. Inventing
  the invariant and the variant is the creative part, found by weakening the goal (EWD413, EWD418, EWD472).
- Efficiency comes later, by adding redundant variables or changing representation, in orderly steps (EWD413).
- Claude's inference, not an oracle answer: test-driven development and the Transformation Priority Premise both
  postdate every work in the store, and no consult was asked about them.

**How they meet in the packages** (Claude's proposal):

1. **A counterexample is the next failing test.** When an obligation is refuted, the checker returns a concrete
   state (measured in ticket 07, "Spike: a weakest-precondition calculator and a solver"); the test API writes it out as a
   runnable test. This is testing in the sources' sense: it shows a bug exists.
2. **A postcondition is a property test, not a proof.** The test API samples the precondition's domain and checks
   the postcondition (measured in ticket 06, "Spike: one contract, three surfaces"). The packages label such a result as checked,
   never as proved.
3. **Two loops, one cycle.** Derivation runs before code: specification, invariant and variant, then steps, each
   checked. Test-driven development runs on code: a failing test, the smallest change, a refactoring. They join at the
   failing test: a refuted obligation or a failed contract feeds the lz-tdd cycle, and a passing cycle's code can be
   checked against its specification.
4. **The Transformation Priority Premise and derivation steps are analogous, not the same** (Claude's inference).
   Both move in small, ordered steps from a simple program toward a general one. The premise orders transformations of
   code by complexity and is driven by examples; a derivation step is driven by the specification and is justified by
   a calculation. A plugin skill could offer both: the premise when only examples exist, derivation when a
   postcondition does. This belongs to the plugin's fog, not to the core packages.

What changes for a consumer: nothing in the core API; it settles the wording of results (proved, refuted with a
counterexample, checked by sampling, unknown) and the test API's output.

## Revised after the oracle review (2026-11-23)

The oracle's review on the EWD manuscripts (seven read in full, confidence 80/100; condensed in
`.scratch/research/oracle-review-14-derivation.md`) supports the sourced claims above, adds that the calculus is a set
of rules, not an algorithm, and that first attempts are often incomplete (a guard shortfall calls for another
alternative; EWD418, EWD472, stated), and changes the proposal as follows.

- **Repair is a recalculation, not a patch.** A refuted obligation is reported both as a counterexample state and as
  a predicate: the part of the weakest precondition the guards do not cover. The next step is to recompute a guard or
  strengthen the invariant; the counterexample test stays as a regression record. In the manuscripts a failed
  obligation decides the next step by calculation, not by running (EWD413, EWD418, EWD472, stated); that a
  counterexample stands for a class of states, so fixing one state is the wrong repair, is the oracle's inference.
- **The cycle is reordered.** Specification (inputs as constants), invariant (by weakening the goal), variant, then
  steps, each with its weakest precondition computed, the leftover becoming its guard, until the invariant and no
  guard give the goal; then efficiency (EWD413, stated). Tests come after the specification and invariant. Checking
  code after it passes stays available but is labelled the weaker route (EWD340, EWD361: proving a finished program
  is the backwards order). Derivation is offered, not required for every program (EWD413; EWD418, EWD472 call the
  calculus one tool, stated).
- **"Checked by sampling" is defined narrowly:** partial correctness on the sampled states that terminated;
  termination is reported separately and stays unknown without a variant argument (termination is part of
  correctness, EWD418, EWD472; the definition is the oracle's inference).
- **The Transformation Priority Premise analogy is narrowed.** Derivation has stated local preferences (the weaker
  guard, constant-to-variable generalisation, one variable per step, a guaranteed decrease; EWD413) but no ranking by
  complexity; inventing the invariant and variant stays human work (EWD472; EWD418's doubts about automatic
  programming, stated). The oracle's inference is that the analogy fails at its start: a program designs a class of
  computations (EWD361), while the premise starts from code right for one example. So when only examples exist, the
  plugin skill first writes a postcondition from them, before code, rather than reaching for the premise.
- **Terminology:** "bound function" is not the manuscripts' term; the glossary settles one name for the decreasing
  function (variant, as used so far).
