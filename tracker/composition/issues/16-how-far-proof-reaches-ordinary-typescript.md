# How far proof reaches ordinary TypeScript

Type: prototype
Status: resolved
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. The subset is reachable: the spike proved an ordinary TypeScript integer square root from its source, and refuted
   an off-by-one version with concrete states. Prior art (esverify, LemmaScript and others) proves subsets the same way.
2. The delivery route, inferred by the oracle consults and Claude from EWD372 (claims rest on the program's own text):
   verified code ships as written, a program value ships as printed source that is proved again, and the interpreter
   stays a development tool.
3. Derivation comes first: proving finished code is the wrong order (EWD361, EWD340).
4. The boundary check is plain code that `lower` accepts and that bundlers keep (bundler spike).

### What the decision turns on

| If Lars chooses                    | Ordinary functions get                      | The project takes on                                               |
| ---------------------------------- | ------------------------------------------- | ------------------------------------------------------------------ |
| A. Proof for program values only   | Run-time checks and sampled tests           | Nothing translated; a proved value must be printed to ship         |
| B. Proof for the TypeScript subset | Proof results, with premises, shipped as is | `lang-typescript` and `cli`; a lowering that is tested, not proved |

The cost of B is the lowering: the interrogation found nine ways it proved broken code, each now a requirement.

### What each source gives

| Source                                                      | Position                                                                              | Gated |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----- |
| EWD manuscripts (EWD372, EWD361, EWD340, EWD413, EWD472)    | Claims rest on the text; derive first; EWD413 argues one change of representation out | Yes   |
| Two oracle consults on those manuscripts                    | Favour running the proved text over an unverified translation                         | No    |
| _Notes on Structured Programming_ §7                        | The text's structure should mirror the computation's                                  | Yes   |
| _A Discipline of Programming_, _The Science of Programming_ | Passed the spec as it stood                                                           | Yes   |
| Arena (three candidates)                                    | All three chose B's shape                                                             | No    |
| Source-lowering spike, interrogation, bundler spike         | B is reachable; nine root causes fixed as requirements; bundlers keep the text        | No    |

That every translation needs its own argument is Claude's inference from EWD413. _The Science of Programming_ Ch.13
treats expressing an abstract program in a target language as normal practice. The reach of proof is left open.

### What only Lars can decide

All three rows were decided on 2026-11-23; the answers are under `## Answer`.

1. **A or B.** Recommendation: B. The oracle consults favour running the proved text, and B is the option that proves
   the text that runs. Lars chose B.
2. **The result wording "proved, of the lowered model"**, with premises listed on each result. Public vocabulary.
   Recommendation: keep it; plain "proved" would hide premise 3. Lars kept it.
3. **The package names.** Public vocabulary. Decided: `@nuenen/lang-typescript` (one package that reads the subset now
   and prints it later) and `@nuenen/cli`, which installs the `nuenen` command.

Round table: row 1 first; rows 2 and 3 matter only under B.

### What belongs to other tickets

- [Ticket 20, "The shape of contract calls"](20-the-shape-of-contract-calls.md): call names, `ensures`, and how
  production builds remove contract calls.
- [Ticket 18, "Arrays in the calculus and the verifiable subset"](18-arrays-in-the-calculus-and-the-subset.md):
  typed arrays.

## Errata

- The delivery route (brief item 2, the sources table, row 1, and the body's status line): the manuscripts ground it,
  and the route is the consults' and Claude's inference, not something the sources settle. Commit: "docs(tracker):
  brief ticket 16 and record the bundler spike".
- The package names (brief row 3 and the body's answers to Q3a and Q3b): the packages are now `@nuenen/lang-typescript`
  and `@nuenen/cli`, and the command is `nuenen`, after ticket 27 renamed the family. Commit: "docs(tracker): brief
  ticket 27 and name the family @nuenen".

## Question

The first spec limited proof to programs written as values and gave ordinary functions run-time contracts only. Lars,
2026-11-23: "How certain are you of this? Did you research prior art? Did you consult Fabel 5.2? Did you run for
example an /arena or a /swarm?" On the route from a verified program to an application: "Ask the oracle." How far
should proof reach ordinary JavaScript and TypeScript, and how does a verified algorithm reach an application?

## Answer (2026-11-23)

Proof reaches ordinary TypeScript in a verifiable subset. A new `lang-typescript` package lowers a function's syntax tree to
the same program value the builder makes, and the calculus decides its obligations. Results read "proved, of the
lowered model" and list their premises. Verified code ships as written. A program value ships as printed source that
is proved again. The interpreter is a development tool. Derivation comes first. The design is written into
[`spec.md`](../spec.md), sections "What can be proved" to "Derivation comes first" and the `lang-typescript` package.

Confirmed by Lars on 2026-11-23. The EWD manuscripts ground the delivery route, which the oracle consults and Claude
infer from them; the sources leave the reach of proof open, so Lars decided it. His answers to the decision brief:

- Option B and the result wording: "Q1: OK" and "Q2: OK".
- The package for TypeScript: he asked "Which names would align well with prior art and conventions?", then of
  `dijkstra-typescript`, "Dijkstra and TypeScript _what_?", then whether one or two packages were recommended. To the
  recommendation of one package named `lang-typescript` in the family, after CodeMirror's `@codemirror/lang-*`
  packages: "Q3a: OK". The package was called `source` until then. It is now `@nuenen/lang-typescript`.
- The command-line package: to a `cli` package installing a command named after the family, with `check` as a
  subcommand, after `@angular/cli` (`ng`), `esverify` and `lemmascript` (`lsc`): "Q3b: OK". It is now `@nuenen/cli`,
  which installs the `nuenen` command.

**What Lars is choosing between:**

| Option                                                     | What it gives                                                          | What it costs                                                                                                                                |
| ---------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Proof for program values only, as the first spec had it | One trusted representation; nothing translated                         | Ordinary code gets run-time checks and sampled tests only; a proved value needs printing to ship                                             |
| B. Proof for TypeScript in a subset as well (recommended)  | Ordinary functions in the subset get proof results and ship as written | Two new packages (`lang-typescript`, `cli`); a lowering that is tested, not proved, and grows with every construct; premises on every result |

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
- **Bundler spike** (measured 2026-11-23, Node.js 26.13.0, `.scratch/spikes/16-bundler/RESULT.md`): contract functions
  annotated `#__NO_SIDE_EFFECTS__` on their declarations, called from an integer square root with a `typeof` boundary
  check and a loop. Rollup 4.68.8 and Vite 8.3.8 removed all four contract calls. esbuild 0.28.2 ignored the
  declaration annotation inside a function body and its `pure` option; it removed all four only with
  `/* @__PURE__ */` at each call. In every build the boundary check and the loop came through, and every bundle ran
  correctly. Where calls stay, the contracts run in production, which is safe only because predicates are free of side
  effects. Premise 5 now rests on a measured bundler result for Rollup and Vite; esbuild's call-site annotation is a
  question for ticket 20, "The shape of contract calls".
- **Oracle review gates** on the spec as it stood then: _A Discipline of Programming_ pass, _The Science of
  Programming_ pass. Notes on Structured Programming and the EWD manuscripts asked to scope one negative claim and two
  citations, which the spec now does. All five entries the spec cites gated it again after review round 1; the spec and
  tickets carry their fixes.

What changes for a consumer: ordinary functions in the subset get proof results, not only run-time checks. An
exported verified function keeps a boundary check of plain code, which removing contract calls never touches.
