# Derivation and test-driven development

Type: grilling
Status: proposed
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
   state (measured in "Spike: a weakest-precondition calculator and a solver"); the test API writes it out as a
   runnable test. This is testing in the sources' sense: it shows a bug exists.
2. **A postcondition is a property test, not a proof.** The test API samples the precondition's domain and checks
   the postcondition (measured in "Spike: one contract, three surfaces"). The packages label such a result as checked,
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
