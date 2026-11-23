# How far proof reaches ordinary TypeScript

Type: prototype
Status: proposed
Blocked by:

## Question

The first spec limited proof to programs written as values and gave ordinary functions run-time contracts only. Lars,
2026-11-23: "How certain are you of this? Did you research prior art? Did you consult Fabel 5.2? Did you run for
example an /arena or a /swarm?" On the route from a verified program to an application: "Ask the oracle." How far
should proof reach ordinary JavaScript and TypeScript, and how does a verified algorithm reach an application?

## Answer (2026-11-23)

Proof reaches ordinary TypeScript in a verifiable subset. A new `source` package lowers a function's syntax tree to
the same program value the builder makes, and the calculus decides its obligations. Results read "proved, of the
lowered model" and list their premises. Verified code ships as written. A program value ships as printed source that
is proved again. The interpreter is a development tool. Derivation comes first. The design is written into
[`spec.md`](../spec.md), sections "What can be proved" to "Derivation comes first" and the `source` package.

The status is `proposed`: the design sets product direction, and the sources settle only the delivery route, so the
reach of proof waits for Lars.

**What Lars is choosing between:**

| Option                                                     | What it gives                                                          | What it costs                                                                                                                       |
| ---------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| A. Proof for program values only, as the first spec had it | One trusted representation; nothing translated                         | Ordinary code gets run-time checks and sampled tests only; a proved value needs printing to ship                                    |
| B. Proof for TypeScript in a subset as well (recommended)  | Ordinary functions in the subset get proof results and ship as written | Two new packages (`source`, `cli`); a lowering that is tested, not proved, and grows with every construct; premises on every result |

Claude recommends B, because the prior art and the spike show the subset is reachable, and the oracle consults favour
running the text that was proved.

How it was decided:

- **Prior art.** `.scratch/research/prior-art.md` §1.4 already listed esverify, Theorem, LemmaScript, tolean and
  Thales, which prove JavaScript or TypeScript subsets by reading the source. The first spec did not apply it.
- **Arena.** Three candidates (Opus, Fable, Sonnet) answered the same brief, and a Fable cross-judge scored them 21,
  28 and 23 of 30. The judge and the top-scored candidate are the same model, which weakens the score. All three chose
  the same shape, which counts for more. The Fable candidate became the base, with grafts from the other two. Record: `.scratch/arena/verification-reach/` (`SYNTHESIS.md`, `judge.md`, three candidates).
- **Spike** (measured, Node.js 26.13.0, `.scratch/spikes/08-source-lowering/lower-spike.mts`): an integer square root
  written as an ordinary TypeScript function was proved from its source by z3 (5 of 5 obligations). With an
  off-by-one guard, two obligations were refuted with concrete states. A loop `break` and a `number` literal were refused with their line.
  The judge reran it with the same results. The TypeScript 7.1 beta API returned a walkable tree (42 nodes).
- **Oracle** (two consults, with the oracle's confidence at 80 and 82 of 100, `.scratch/research/oracle-reach-notes-*.md`): claims about a
  program's computations rest on its own text (EWD372); the text's structure should mirror the computation's (Notes
  on Structured Programming §7); EWD413 carries a proved program to new variables through stated coupling relations,
  from which Claude infers that a translation needs its own correctness argument; running a program is no
  stronger evidence than testing (EWD372); proving finished code is the wrong order (EWD361, EWD340); nondeterminism
  may be removed later (EWD472). Both consults favour running the text that was proved over an unverified
  translation. That a source subset fits only if programs are derived in it is the oracle's inference.
- **Interrogation** (`pstack:interrogate`, three adversaries, every finding rerun and reproduced,
  `.scratch/interrogate/verification-reach/REPORT.md`): nine root causes where the spike proved code that broke its
  contract, threw or ran forever. Examples: an early `return` lowered as an assignment, a shadowing `let`, ignored
  parameter annotations, a generated name captured by a user local (an endless loop proved terminating), contract
  calls matched by name. Of the boundary guards tried, only a `typeof` check closed the type premise, and the
  first-slice subset refused that guard. That a bundler keeps the verified text is untested, because no bundler was
  installed. The spec now lists each root cause as a requirement of `lower`, makes the boundary check plain code that
  `lower` accepts, and lists the bundler claim as a risk.
- **Oracle review gates** on the spec as it stood then: _A Discipline of Programming_ pass, _The Science of
  Programming_ pass. Notes on Structured Programming and the EWD manuscripts asked to scope one negative claim and two
  citations, which the spec now does. All five entries the spec cites gated it again after review round 1; the spec and
  tickets carry their fixes.

What changes for a consumer: ordinary functions in the subset get proof results, not only run-time checks. An
exported verified function keeps a boundary check of plain code, which removing contract calls never touches.
