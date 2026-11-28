# The LemmaScript exporter and a second prover

Type: prototype
Status: resolved
Confirmed: Lars, 2026-11-28, row 1 (see `## Answer`).
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-28. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. The exporter exists in the spec's step 6 (`spec.md`, `lang-typescript`); this ticket decides when, not whether.
   It is a package feature, not the deferred plugin, so the map's Out of scope list does not cover it.
2. LemmaScript 0.6.11 (MIT) reads `//@` comments on TypeScript and emits both Dafny and Lean; `bigint` maps to the
   unbounded integer. Measured and read, Answer.
3. Dafny 4.11.0 runs on this machine from an unpacked x64 zip under emulation, with no install: the integer square
   root verified in about 5 s warm, and an off-by-one variant was refuted at the right clause. Measured, Answer.
4. No Windows ARM64 build exists for Dafny, Lean 4 or elan. Measured from the release pages.
5. The exporter is built in step 6, pinned, with Dafny, and first serves this project's tests. Lars, 2026-11-23: "When
   to build the exporter: OK".
6. Lean 4.34.0 with Velvet 2 and Mathlib also runs here with no install and every cache in the spike folder: the
   linear search proved with the default two-line proof, the bisection with one hint, and the broken variant was not
   proved. About 13 GB on disk, 20 to 40 s per function. Measured, Answer (The Lean round trip).
7. The sources do not settle row 1: no store entry discusses a second, independent prover, how far a
   machine-checked proof may be trusted, or the weight of prover tooling against assurance. Per the oracle, Answer (The oracle round); each entry's silence covers
   the parts the oracle read, which the Answer names. The row stays with Lars.
   The second round (2026-11-28) changes this for two of the three points: Pollack's report argues for an independent
   re-check of a formal proof by a small checker and says how far a machine-checked proof can be trusted. The row
   still stays with Lars: no source says to add a second prover or not to.
8. An unproved step may still be true (Morgan Ch.21 §21.3, stated; Gries Ch.23, a reported result). That a positive
   check separates the two cases (Morgan's feasibility check; a counterexample in Gries Ch.3) is the oracle's
   inference. So Lean's result is reported as "not proved", never "refuted".

### What the decision turns on

| Lean beside Dafny in step 6                                            | Dafny only; Lean with the plugin                  |
| ---------------------------------------------------------------------- | ------------------------------------------------- |
| One check that shares neither Z3 nor this project's SMT encoding       | Every proof in steps 4 to 6 rests on Z3           |
| 13 GB per checkout, 10 minutes cold setup, an opt-in target and CI job | Nothing more to install or keep up now            |
| "Not proved" cannot tell a wrong program from a weak proof             | Dafny's errors and `check`'s counterexamples only |

### What each source gives

| Source                                     | Position                                                                        | Gated               |
| ------------------------------------------ | ------------------------------------------------------------------------------- | ------------------- |
| Spike, `.scratch/spikes/33-lemmascript/`   | Both round trips work here; Lean needs `.toNat` on the variant                  | No                  |
| LemmaScript repository and npm, 2026-11-23 | 0.6.11, MIT, both backends, Dafny 4.11.0 and Lean 4.34.0                        | No                  |
| Dafny, Lean and elan release pages         | Windows builds are x64 only                                                     | No                  |
| EWD manuscripts                            | Silent on a second prover; modest programming languages preferred (EWD340)      | Yes: pass (round 2) |
| _Notes on Structured Programming_          | Silent; a proof holds only relative to what it assumes of the operations (§6)   | Yes: pass (round 1) |
| _A Discipline of Programming_              | Silent in the parts read; confidence from a short argument (Ch.0, Ch.1)         | Yes: pass (round 2) |
| _Predicate Calculus and Program Semantics_ | Silent in the parts read; a strict format settles what is a proof (Ch.0)        | Yes: pass (round 2) |
| Gries, _The Science of Programming_        | Silent in the parts read; test after deriving; an unproved program may be right | Yes: pass (round 2) |
| Morgan, _Programming from Specifications_  | Silent on provers in the parts read; a stuck step is unproved or false (Ch.21)  | Yes: pass (round 2) |
| Hoare, _Hints_                             | Silent on the four questions; two compilers that disagree diagnose nothing      | Yes: pass (round 2) |
| Hoare, _The Emperor's Old Clothes_         | Silent on a second prover; trust in results rests on the compiler (p.3)         | Yes: pass (round 2) |
| Hoare, _Notes on Data Structuring_         | Silent; machine checking of proofs as a future hope (§12)                       | Yes: pass (round 1) |
| Rosenblum, _Programming With Assertions_   | Silent on a second prover, proof trust; verification impractical at scale (V)   | Yes: pass (round 4) |
| Meyer, _Applying "Design by Contract"_     | Silent on provers and proof trust; weighs only how much run-time checking       | Yes: pass (round 2) |
| Dahl and Hoare, _Hierarchical Structures_  | Silent on provers; compile-time checks preferred to run-time ones (§3)          | Yes: pass (round 3) |

Second round, 2026-11-28 (Answer, The second oracle round):

| Source                                            | Position                                                                    | Gated               |
| ------------------------------------------------- | --------------------------------------------------------------------------- | ------------------- |
| Pollack, _How to Believe a Machine-Checked Proof_ | For an independent re-check by a small checker of an explicit derivation    | Yes: pass (round 2) |
| De Millo, Lipton and Perlis (1979)                | Against trusting machine verification at scale; concedes small algorithms   | Yes: pass (round 3) |
| EWD manuscripts, the twelve added                 | Sceptical of mechanical verification; trust in a proof a person reads       | Yes: pass (round 2) |
| Prior art, `.scratch/research/`                   | Kernel re-check of an untrusted search is the pattern; a second SMT is rare | No                  |

### What only Lars can decide

1. **The Lean backend in step 6.** (a) Beside Dafny, as an opt-in Nx target and its own CI job outside `npm run check`;
   the exporter writes the default proof, and a function Lean does not prove is reported as "not proved by Lean";
   (b) Dafny only in step 6, Lean when the plugin can write proof hints. Recommendation: (a), with three conditions
   from the second round (Claude's inference): Lean stays opt-in and is never the reason a program counts as proved;
   Dafny and `check`'s own tests are not dropped because Lean passed; the report says the result covers `print` and
   LemmaScript's translation, not this project's lowering.
   - Decided: (a) with the three conditions. Lars, 2026-11-28: "T33R1 Step 6 Lean backend: OK".

Round 1 holds this one row.

### What belongs to other tickets

- Plugin ticket 01, [The plugin's shape](../../claude-plugin/issues/01-the-plugins-shape.md): how the plugin calls the
  exporter, and whether it writes Lean proof hints.

## Errata

- Lean without a machine-wide install: was inferred and untried; now measured to work (Answer, Dafny and Lean on
  Windows 11 ARM64). Why: this ticket's Lean-probe commit.
- Mathlib's cache size: was "several GB, not measured"; now 448 MB downloaded and 6.4 GB of build output, 13 GB for
  the whole spike (Answer, The Lean round trip). Why: this ticket's Lean-probe commit.
- The oracle: was "not asked: the question is about tools, not the sources' content"; now every store entry was asked
  four questions about row 1 (Answer, The oracle round). Why: Lars's rule of 2026-11-23 that the oracle is consulted
  on every question before it reaches him.
- "No entry discusses a second, independent prover or how far a machine-checked proof may be trusted": was true of
  the twelve entries of the first round; now Pollack's report covers both (Answer, The second oracle round; brief
  item 7). Why: Lars admitted more sources on 2026-11-27.
- `lake build` of the Lean output: was "not run"; now run for all three functions (Answer, The Lean round trip). Why:
  this ticket's Lean-probe commit.
- Recommendation: was Dafny only with Lean after the plugin map; now Lean beside Dafny in step 6 as an opt-in target
  (Answer, Recommendation; brief row 1). Why: this ticket's Lean-probe commit.

## Question

Step 6 of [the spec](../spec.md) names a LemmaScript exporter, so a program proved here can get a second proof in
Dafny or Lean. Which LemmaScript version does it target, what does the round trip look like for the integer square
root, and do Dafny or Lean run on this machine (Windows 11 on ARM64) well enough for the exporter's tests? Who uses the
exporter before the Claude Code plugin exists, and does that justify building it in this program or after the plugin's
map resolves?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (item 6b), after Lars's ruling "Opening the wayfinder
tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- The spec decides the exporter exists and lists the plugin as its user; the plugin waits on its own map
  (`tracker/claude-plugin/map.md`).
- Ticket 16, "How far proof reaches ordinary TypeScript", and the prior-art survey (`.scratch/research/prior-art.md`
  §1.4) name LemmaScript among the verifiers whose approach this project shares.
- Lars likes LemmaScript (map, Notes).
- The spike runs under lars-mode's prototype playbook in `.scratch/spikes/33-lemmascript/`.

## Answer

**Confirmed by Lars, 2026-11-28.** Row 1 is (a): Lean runs beside Dafny in step 6 as an opt-in Nx target and its own
CI job outside `npm run check`, under three conditions: Lean is never the reason a program counts as proved; Dafny and
`check`'s own tests are not dropped because Lean passed; the report says the result covers `print` and LemmaScript's
translation, not this project's lowering. Lars, on that recommendation: "T33R1 Step 6 Lean backend: OK".

Owed at step 6's build (Claude's note, not measured): the spike's three functions show `bigint` mapping to the
unbounded integer, but not how LemmaScript translates a `BigInt64Array` parameter or its 64-bit element range. Until
that is measured, the exporter is known to cover `bigint[]` programs only.

Run by Claude on 2026-11-23. The measured part is settled; Lars confirmed building the exporter in step 6, and whether
the Lean backend joins it there is product direction, so that part of the recommendation waits for Lars.

### What LemmaScript is today

- **Version** [measured]: npm `latest` is `lemmascript` 0.6.11, published 2026-11-22; 0.6.8 to 0.6.11 came out within
  eleven days, and the clone's `main` moved 13 commits between 2026-11-21 and 2026-11-23. The README still calls it a
  Tech Preview. **Licence** [measured]: MIT.
- **Input** [read, from its README, SPEC.md and SUBSET.md]: ordinary TypeScript in its own subset, with `//@ requires`,
  `//@ ensures` (`\result` for the return value), `//@ invariant`, `//@ decreases` and `//@ type` comments. The
  annotation language has `forall(k, P)` and `exists(k, P)`. `bigint` maps to the unbounded integer in both backends,
  literals are carried exactly past 2^53, and `bigint /` lowers to a truncating division function (`JSTruncDiv`).
  `number` is an ideal integer or an exact real, never a double.
- **Output** [read, then measured for the integer square root]: both. `lsc gen --backend=dafny` writes `<name>.dfy.gen`
  (always regenerated) and `<name>.dfy` (the copy a person or agent adds proof steps to; its diff from the `.gen` file
  must be additions only); `lsc check` then runs `dafny verify`. `lsc gen --backend=lean` writes `<name>.def.lean` (a
  Velvet method) and, where needed, `<name>.types.lean`; the proof lives in a hand-written `<name>.proof.lean`, built
  with `lake build` inside a project that imports LemmaScript's Lean library, which needs Velvet 2 (branch `lemma2`)
  and Mathlib at Lean 4.34.0.
- **Toolchain pins** [measured, from its repository]: its reusable CI workflow installs Dafny 4.11.0; `lean-toolchain`
  says `leanprover/lean4:v4.34.0`.

### How a program value maps to its input

The exporter would start from what `print` (step 6) already produces: a function in this project's subset with its
specification. It then rewrites the contract calls as LemmaScript comments: precondition to `//@ requires`,
postcondition to `//@ ensures` with the result renamed to `\result`, each loop's invariant to `//@ invariant` and its
variant to `//@ decreases` [inferred from the spec's `print` and the spike]. Per construct [inferred from LemmaScript's
SPEC.md, not run]:

| This project's construct              | In LemmaScript's input                                     |
| ------------------------------------- | ---------------------------------------------------------- |
| `bigint` values and literals          | The same; unbounded integer in Dafny and Lean              |
| Truncating `quot`                     | `bigint /`, lowered to `JSTruncDiv`                        |
| Euclidean `div` and `mod`             | No direct form; refused, as `print` already refuses it     |
| Bounded quantifier in a specification | `forall(k, lo <= k && k < hi ==> P)` and the `exists` form |
| `cand` and `cor`                      | `&&` and `\|\|`, which short-circuit in both backends      |
| Nondeterministic choice               | Resolved by `print` before export                          |
| Concurrent assignment                 | Temporaries, as `print` writes it                          |
| Subrange types, quantifier in code    | Refused, as `print` refuses them                           |

So the exporter is a thin step after `print`: comment text from a specification it already holds, and the refusals
`print` already makes. Users never write the comments; the spec's reading of Lars's preference ("LemmaScript is liked,
annotation comments are not") holds.

### The round trip for the integer square root

Three functions written fresh for the spike in `.scratch/spikes/33-lemmascript/src/`: `isqrt.ts` (upward linear
search), `isqrtBinary.ts` (bisection, uses `bigint /`), and `isqrtBroken.ts` (the guard uses `<` where `<=` is needed,
so a perfect square returns one too few). All three state the same specification: `n >= 0n` before, and
`r >= 0n && r * r <= n && n < (r + 1n) * (r + 1n)` after.

| Step                                   | Result [measured]                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------ |
| `lsc gen --backend=dafny` (via `npx`)  | All three translated, exit 0, 7.0 to 8.0 s each, mostly `npx` start-up               |
| `dafny verify` on `isqrt.dfy`          | 1 verified, 0 errors, exit 0; 11.7 s cold, 5.5 s warm                                |
| `dafny verify` on `isqrtBinary.dfy`    | 2 verified (the method and `JSTruncDiv`), 0 errors, exit 0; 5.6 s, then 4.6 s        |
| `dafny verify` on `isqrtBroken.dfy`    | 0 verified, 1 error at the clause `n < (res + 1) * (res + 1)`, exit 4; 5.9 s, 4.2 s  |
| `lsc gen --backend=lean` on `isqrt.ts` | `isqrt.def.lean` written: a Velvet method with the same contract, invariant, variant |

The broken variant shows the check can fail, and Dafny names the clause that fails. The generated Dafny keeps the
contract and the loop's annotations one for one and turns `bigint` into `int` [measured: `isqrt.dfy.gen`]. The Lean
round trip follows in its own section.

Two caveats [inferred]:

- Dafny's verifier also discharges its conditions with Z3, as this project's `smt` package does. The second proof is
  independent in its translation of the TypeScript and its verification-condition generator (Boogie), not in its
  solver. The Lean route is independent of Z3 and of this project's encoding (next section).
- The spike called the unpacked `Dafny.exe` with the arguments `lsc check` passes (`verify --unicode-char:true`, read in
  `tools/src/dafny-commands.ts`) instead of running `lsc check`, because `lsc` looks for `dafny` on PATH and the
  spike changes no PATH.

### Dafny and Lean on Windows 11 ARM64

- **Dafny** [measured]: 4.11.0 (the latest release, 2025-08-25, and the one LemmaScript pins) ships macOS ARM64,
  macOS x64, Ubuntu x64 and Windows x64 zips; no Windows ARM64 build. The Windows zip (66 MB, 147 MB unpacked) holds a
  self-contained .NET 8 `Dafny.exe` and Z3 4.12.1 and 4.14.1, all x86-64. Unpacked into
  `.scratch/spikes/33-lemmascript/dafny/` it runs under Windows's x64 emulation with no install, no global dotnet tool
  and no PATH change. Running its `Dafny.dll` on the machine's ARM64 .NET runtime instead fails, because the folder's
  host library is x64.
- **Lean 4** [measured from the release page]: 4.34.0 (the version LemmaScript pins; 4.36.0 is the newest stable)
  ships `windows.zip` (850 MB) and `windows.tar.zst` (589 MB), x64 only; ARM64 builds exist for Linux and macOS.
  elan 4.4.0 has a Windows x64 build only. The Lean route runs without a machine-wide install [measured, next
  section]: the zip unpacked into the spike folder, `lake.exe` ran from it with no elan, and every cache was redirected
  there per command.

### The Lean round trip

Run by Claude on 2026-11-23 after Lars's ruling on the Lean probe (below), in the heavy-lock slot 22:11 to 22:25.

**Setup** [measured]. Lean 4.34.0's Windows zip unpacked to `toolchain/` (3.1 GB); `lean.exe` and `lake.exe` are
x86-64 and run under emulation. LemmaScript (at `0716641`) and Velvet 2 (branch `lemma2`, at `22ed782`) were cloned
side by side under `leanproj/`, as LemmaScript documents. `lake` cloned the nine Lean dependencies (691 MB) in 116 s.
`XDG_CACHE_HOME`, `LAKE_CACHE_DIR` and `MATHLIB_CACHE_DIR` pointed into the spike folder for each command; nothing was
written to `~/.cache` or `~/.elan`, and PATH was not changed. Velvet itself depends on no Mathlib; LemmaScript's Lean
library imports a few Mathlib modules.

| Step                                              | Result [measured]                                                                                   |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `lake exe cache get` (Mathlib's prebuilt files)   | 8,908 files, 448 MB downloaded, exit 0 in 76 s, plus 133 s building the `cache` tool first          |
| `lake build LemmaScript` (Velvet and the library) | Exit 0 in 95 s under emulation; the folder now holds 13 GB, 6.4 GB of it Mathlib's build output     |
| `isqrt`: generated def plus a 2-line proof        | Proved, exit 0, 31 s including the def; the proof is the default `velvet_vcgen [isqrt] with finish` |
| `isqrtBinary`: the same default proof             | Not proved: `finish` failed on the initialisation of `n < hi * hi`, that is `n < (n + 1) * (n + 1)` |
| `isqrtBinary`: one hint added                     | Proved, exit 0, 21 s: the sign of `n * n` handed to `grind` closes the one nonlinear goal           |
| `isqrtBroken`: the default proof                  | Not proved, exit 1, 37 s: `finish` failed on the third postcondition clause, as Dafny reported      |

Four findings:

- **The variant must be a natural number for Lean** [measured]. `lsc gen --backend=lean` emits `decreasing n - r * r`
  on `Int` and Lean rejects it with a type mismatch; written `(n - r * r).toNat` in the TypeScript, the Lean def
  builds, and the Dafny backend drops the `.toNat` (`decreases (n - (r * r))`), so one source serves both. The
  exporter writes `.toNat` on every integer variant.
- **Proofs are files the exporter writes, not ones Lean writes** [measured, read in SPEC_LEAN.md]. `lsc gen` writes
  only the def; the `.proof.lean` file is the user's. The default proof (`velvet_vcgen [<name>] with finish`, two
  lines) closed the linear search; the bisection needed one hint, because `grind` does not reason about products of
  variables.
- **Lean does not say "refuted"** [measured]. The broken variant and the unhinted bisection fail the same way: `finish`
  names the goal it could not close and prints the assignment `grind` tried, which for the nonlinear goals was not a
  real counterexample. A Lean result is "proved" or "not proved"; telling a wrong program from a weak proof needs
  this project's own check or Dafny.
- **Independent of Z3 and of this project's encoding** [read, SPEC_LEAN.md; inferred for the kernel]. Velvet 2
  generates its conditions inside Lean and discharges them with `grind`, with no external Z3 or cvc5, and the kernel
  checks the proof term. A function that this project's check and Lean both prove has a proof that depends on neither
  Z3 nor this project's lowering to SMT.

### Who uses the exporter before the plugin

- **This project's own tests** [inferred]. The spec's first risk is that the lowering is unverified and grows with
  every construct. A second translation of the same printed TypeScript, by a tool this project did not write, is a
  differential check on the lowering and on `check`: a function `check` proves and Dafny refutes, or the reverse, points
  at a defect in one of them. The examples gallery and the agreement test of step 3 are the natural callers.
- **A package user who wants a second opinion** [inferred]: someone who already uses LemmaScript or Dafny, or who
  wants a proof whose trust base is not this project's code. The prior-art survey measured about 42,600 weekly
  downloads for `lemmascript`, without knowing who they are.
- **The plugin** later, as the spec says; its map leaves open how it calls the exporter
  (`tracker/claude-plugin/map.md`, Not yet specified).

### Recommendation

Lars confirmed the first half (Lars's rulings, row 1): the exporter is built in step 6, pinned to an exact LemmaScript
version, and used first as a differential check in this project's own tests, with Dafny.

**Proposed, after the Lean probe:** the Lean backend joins step 6 beside Dafny, as an opt-in Nx target and its own CI
job, outside `npm run check`. The exporter writes the default two-line proof file for each function; a function Lean
proves counts as proved a second time, one it does not prove is reported as "not proved by Lean", never as refuted,
and hints are added by hand (later by the plugin) where a function matters.

- For: the composition gains the one check that shares nothing with `check` and `smt`: not Z3, not this project's
  lowering, not its encoding of the obligations. The spike measured it working here without an install, and the
  default proof closed the linear search with no hint.
- Against: about 13 GB on disk per checkout; a cold setup took about 5 minutes of downloads and clones and 5 minutes
  of cache and library build, then 20 to 40 s per function under emulation; proofs that need hints are written by hand until the plugin exists;
  a "not proved" says nothing about which of the program or the proof is wrong; one more pinned toolchain (Lean
  4.34.0, Velvet's `lemma2` branch, Mathlib) that moves with LemmaScript.
- The other choice: Dafny only in step 6 and Lean with the plugin. It saves the disk and the CI time now, and leaves
  every proof in steps 4 to 6 resting on Z3.

### Rerun

From `.scratch/spikes/33-lemmascript/` (Git Bash):

```sh
npm install --no-audit --no-fund lemmascript@0.6.11
curl -sSL -o dl/dafny.zip https://github.com/dafny-lang/dafny/releases/download/v4.11.0/dafny-4.11.0-x64-windows-2022.zip
unzip -q dl/dafny.zip -d dafny
npx lsc gen --backend=dafny src/isqrt.ts
dafny/dafny/Dafny.exe verify --unicode-char:true src/isqrt.dfy
```

Repeat the last two lines for `isqrtBinary` and `isqrtBroken`. The spike folder is git-ignored and kept as evidence.

The Lean round trip, from the same folder; it is heavy work, so take the shared-machine lock first:

```sh
curl -sSL -o dl/lean-4.34.0-windows.zip https://github.com/leanprover/lean4/releases/download/v4.34.0/lean-4.34.0-windows.zip
unzip -q dl/lean-4.34.0-windows.zip -d toolchain
git clone https://github.com/midspiral/LemmaScript.git leanproj/LemmaScript
git clone --branch lemma2 https://github.com/namin/velvet.git leanproj/velvet
export XDG_CACHE_HOME="$PWD/cache" LAKE_CACHE_DIR="$PWD/cache/lake" MATHLIB_CACHE_DIR="$PWD/cache/mathlib"
cd leanproj/LemmaScript
../../toolchain/lean-4.34.0-windows/bin/lake.exe exe cache get
../../toolchain/lean-4.34.0-windows/bin/lake.exe build LemmaScript
```

Then copy the three `.ts` files into `examples/` with `.toNat` on each `decreases`, run `npx lsc gen --backend=lean` on
each, add the `.proof.lean` files and a `Spike33` library naming them to `lakefile.lean` (all kept in the spike), and
run `lake.exe build «isqrt.proof»` and the same for the other two.

### The oracle round, per question (2026-11-27)

Asked by Claude under Lars's rule that every row is checked against the oracle before it reaches him. Each store entry
got the same four questions about row 1: (Q1) a second check of a proof or a proved program by independent means; (Q2)
machine-checked proof beside proof a person writes and reads, and how far to trust the former; (Q3) what a failed proof
attempt means; (Q4) the cost of verification machinery against the confidence it buys, and where confidence comes
from. Everything below is per the oracle, in its words restated; "stated" is the source's claim, and each inference is
marked as the oracle's or Claude's. A "silent" covers the parts the oracle read, which each paragraph names.

**No entry discusses a second, independent prover, how far a machine-checked proof may be trusted, or the weight of
prover tooling against the assurance gained.** All twelve are silent on those three points as asked. Several weigh
other costs (human proof effort, run-time checks, a debugging compiler), noted per entry. What they do hold:

- **Dijkstra's EWD manuscripts** (all 18 read).
  - Q1: silent. EWD372 (1973) puts two demands on a proof: it rests on axioms, and a person can produce, verify and
    follow it. EWD550 (1976) has Dijkstra re-examine his own earlier correctness argument, find it barely persuasive
    and rebuild it: a re-check by the same author, not an independent one. EWD413 (c. 1974) prefers a guard under
    which a mistake elsewhere shows as non-termination over a quiet wrong result. Per the gate's reviewer, EWD372's
    acknowledgements credit a colleague with finding a gap in a first proof: an instance of an independent human
    check, which the manuscript does not discuss as a method.
  - Q2: EWD340 (1972) states that some rules can be enforced by machine through the language, that others would need
    an automatic theorem prover, and that Dijkstra has no proof one can exist, so those stay the programmer's
    discipline. EWD418 (1973 per the store's index; the manuscript closes with a 1974 date) says the calculus deepened his doubt about automatic programming, because a loop needs
    invention. EWD473 (1975) says formal manipulation is settled in method and beyond dispute in whether it was carried
    out correctly, and that people need mechanical aids for large amounts of it (its example of such an aid is pencil
    and paper, per the gate's reviewer). The oracle's inference, a stretch on that example: this fits mechanical
    checking, yet the entry always places confidence in a proof a person finds persuasive.
  - Q3: silent on the claim itself. EWD418 and EWD472 (1975) show a failed candidate naming what is missing: guards
    that do not cover every state, or a guard set too narrow for the invariant to give the postcondition at exit.
    The oracle's inference: in the source's method a failed obligation points at one missing piece, which says far
    more than a bare "not proved".
  - Q4: EWD340, EWD361 (1973) and EWD372 state that running cases can expose faults but cannot establish that none
    remain, and that only a persuasive proof built with the program raises confidence much. EWD340 prefers small,
    systematic programming languages, which it calls the programmer's basic tool; EWD667 (c. 1978) notes that a new
    interface can add work on both sides; EWD473 says, of how many assumptions one unit of reasoning should take in,
    to stop once an addition gains less than it costs. Carrying those remarks to a second prover is the oracle's
    extrapolation.
- **_Notes on Structured Programming_** (whole entry read).
  - Q1: silent. §8 sets aside comparing programs written separately by different authors; §10 aims at reusing one
    correctness argument across versions. The oracle's inference: the method rests on one convincing argument.
  - Q2: silent on provers. §11 declares attempts to automate equivalence proofs outside the book's scope. §6 states
    that a proof holds only relative to the properties it assumes of the primitive operations, which should be stated
    like axioms; a proof for idealised arithmetic says nothing about a machine without those properties. The oracle's
    inference: the risk sits in the encoding, and a second prover with a different encoding tests that gap.
  - Q3: silent. §4.2 reads a long proof of a simple loop as a warning about difficulty, not about wrongness.
  - Q4: §3 gives the testing remark and the argument that N parts each right with chance p are all right with chance
    about p to the N. §4.2 calls a full formal proof for every simple loop impractical and relies on named theorems.
- **_A Discipline of Programming_** (foreword, preface, Ch.0, Ch.1, Ch.26, Ch.27 read; Ch.2 to Ch.25 not opened).
  - Q1: silent. Ch.27 names redundancy (proofreading, doing the work twice) as the guard for getting a text into a
    machine unchanged, a concern the book sets aside; it is not about the proof.
  - Q2: silent. Ch.27 calls formal proof secondary to keeping programs understandable.
  - Q3: silent. Ch.26 requires a finite machine to stop recognisably when a run outgrows it; the link to a prover is
    an analogy the book does not draw (the oracle's inference).
  - Q4: Ch.0 and Ch.1 rest confidence on a short argument whose length does not grow with the number of computations.
- **_Predicate Calculus and Program Semantics_** (Ch.0, Ch.4, Ch.7, Ch.9, Ch.10 and the index read).
  - Q1: silent. Ch.0 says a strict format lets two proofs of one theorem be compared by their texts; it gives the
    comparison no purpose. Ch.10 rebuilds the loop's semantics operationally and reports agreement with Ch.9's definition; the oracle's
    inference is that this is in effect a second route, never offered as a check.
  - Q2: Ch.0 states that a strict format makes a proof more trustworthy because whether a text is a proof is settled
    against fixed criteria, and notes in passing that mechanical proof verification stresses this aspect.
  - Q3: silent. Ch.7 accepts a real machine that reports when it has not succeeded (overflow detection).
  - Q4: silent on prover tooling. Ch.7 weighs how little one overflow test tells against the pressure on implementors
    to drop it, and asks for dedicated hardware; Ch.0 reports that strict-format proofs came out short and easy to
    check. Both concern a run-time check and human proof effort, not prover tooling.
- **_The Science of Programming_** (preface, Part 0, Ch.2, Ch.3, Ch.6, Ch.13, Ch.14, Ch.23 read; 17 chapters and
  the 4 appendices unread).
  - Q1: silent on a second proof. Ch.13 and Part 0 state that errors still happen with proofs, that mistakes in
    mathematical proofs are common and program proofs no exception, and advise testing thoroughly after a careful
    derivation: a second check by a different means, running the program (the oracle's reading).
  - Q2: Ch.23 records the 1970s positions (only a verifier gives a formal proof; mechanical proofs are useless for
    their detail or unreadable) and takes a middle course, a proof developed with the program that mixes formality
    and common sense.
  - Q3: Ch.23 reports a relative-completeness result: when a program cannot be proved in such a system, the cause is
    not the language's rules but something else, such as the incompleteness of any axiomatisation of the integers.
    Ch.3 shows, for propositional puzzles, a stalled proof suggesting a state in which to look for a counterexample.
    The oracle's inference: the book separates "wrong" from "not proved" by a checked counterexample.
  - Q4: Part 0 tells a story whose narrators lean toward keeping run-time assertion checks on in production. Silent
    on tooling.
- **Morgan, _Programming from Specifications_** (front matter, Ch.1, Ch.2, Ch.6, Ch.19, Ch.21 and the index read).
  - Q1: silent on a second prover. Ch.19 reports that a case study's code was converted by hand to another language
    and tested; testing found two errors, one made in the conversion (a multiple assignment split into two sequential
    ones) and one from a single mistake in the derivation, found by re-checking the refinement steps.
  - Q2: no position on provers. Ch.2 §2.1 keeps proof obligations few and adopts no particular deduction system.
  - Q3: addressed. Ch.21 §21.3 separates two cases of a stuck step: the step is true and no proof was found (the
    approach is too hard or the person proving lacks the skill), or the step is false (a hypothesis that is too weak
    is the likely cause, and a stronger invariant the usual fix). It links the two to a feasible and an infeasible loop body (Ch.1
    §1.7, Ch.6 §6.5, Ch.21 §21.2). §21.3 also calls the failed attempt useful, because it reveals what was missing.
    The oracle's inference: the failed attempt starts the diagnosis, and a separate positive check classifies it.
  - Q4: Ch.19 puts confidence in the development history, each step justified by a named law, and keeps testing.
    Ch.2 §2.1 leaves feasibility checks out of most steps, weighing the proof effort against the harm an infeasible
    step can do (none to the code, only lost time): a weighing of human proof effort, not of tooling.
- **Hoare, _Hints on Programming Language Design_** (the store's whole copy read).
  - Q1: silent on a second check of a proof (§12 names a simple proof rule as a feature's highest praise). §3.2
    argues against a separate checking compiler beside the standard one: the two often differ in reliability, nothing guarantees they agree on a subtly wrong program, and a disagreement gives the
    programmer no help in finding the fault. The oracle's inference: that is about two implementations, and if it
    carries over it warns that a disagreement alone diagnoses nothing.
  - Q2 and Q3: silent. §2 wants the compiler fully reliable, so surprises can be blamed on the user's program.
  - Q4: §3.2 weighs the price of a large debugging package against the errors it catches and argues for keeping
    checks on in production; §3.4 calls optimising compilers usually bulky and unreliable. That is a weighing of
    debugging and checking tools, not of prover tooling. The oracle's inference: the stance favours light, reliable tooling; applying it to a prover is extrapolation.
- **Hoare, _The Emperor's Old Clothes_** (whole entry read; page numbers are the store copy's markers).
  - Q1: silent on a second check of a proof. p.8 covers the axiomatic approach to proving programs, and Turing's
    assertions, which let a checker who is not the programmer verify a routine piece by piece: an independent human
    check, not a second one (per the gate's reviewer). p.3 defends the redundancy of compulsory declarations as a
    guard against costly errors, even at the price of longer programs. The oracle's inference: Hoare accepts a real
    cost for mechanical error catching.
  - Q2: silent on provers. p.3 states that unless the compiler is known correct no program's results can be trusted.
    The oracle's inference: a program is only as trustworthy as its tools; extending that to a solver is its reading.
  - Q3: silent.
  - Q4: p.11 says reliability needs designs kept as simple as possible. The oracle's inference: the lecture holds two themes that pull
    apart here, paying for redundant error detection and added complexity costing reliability.
- **Hoare, _Notes on Data Structuring_** (whole entry read).
  - Q1: silent. §12 gives axioms to remove, or rule out, misunderstanding of the informal descriptions: a check on
    the meaning of the types, not on a proof.
  - Q2: §12 states that the axioms are not for proving non-trivial programs directly, since such proofs would be far
    too long; they yield the known laws an informal proof leans on. It adds that computers might one day check such
    proofs, which would first need stronger formal proof languages and decision procedures. Silent on trust. The
    oracle's reading: machine checking is a future hope here, neither compared with human proof nor called enough.
  - Q3: silent.
  - Q4: §1.2 names three conditions of success (the axioms fit the real world, the program is free of error relative
    to them, the running cost is acceptable) and wants near-certainty before coding, the costliest stage.
- **Rosenblum, _A Practical Approach to Programming With Assertions_** (whole entry read).
  - Q1: silent on a second proof. Section III allows that an assertion hard to make simpler than its function may
    still be useful: a mismatch between the two would point to an incomplete grasp of the requirement behind both.
  - Q2: silent on trust. The introduction offers two uses of high-level specifications together, generated run-time
    checks and static consistency analysis, as the practical alternative to machine proof. Section V puts assertion
    checking forward for large systems, where it finds verification does not yet scale. The oracle's inference: a
    judgment about practicality, not about how trustworthy a machine-checked proof is.
  - Q3: silent.
  - Q4: for assertion tooling only. Among the introduction's reasons for the low use of earlier assertion tools is
    their poor fit with existing development tools; Sections IV and V measure executables a few percent larger with
    no slowdown anyone noticed.
- **Meyer, _Applying "Design by Contract"_** (whole entry read).
  - Q1: silent. The article argues against the caller and the routine both testing one condition, because the
    redundant test adds complexity. The oracle's inference: that argument is about code inside the program and does
    not carry over to a checker outside it, in either direction.
  - Q2 and Q3: silent. A run-time assertion violation always means a bug, with a named party at fault; the oracle
    notes that this is the unambiguous meaning a "not proved" result lacks.
  - Q4: for run-time monitoring only: checking levels are chosen per class, and a mature library may drop its
    postcondition checks while its preconditions stay checked.
- **Dahl and Hoare, _Hierarchical Program Structures_** (whole entry read). Silent on Q1 to Q3, and on prover
  tooling under Q4. On Q4 otherwise, per the gate's reviewer: confidence rests on informal invariant arguments, and §3 prefers compile-time to
  run-time checks, a checking trade-off and not prover tooling. Its
  correctness arguments (§5.2, §6.2, §7.3) are informal and written for a reader; §6.2 and §7 value a layer by how
  well it resists misuse. The oracle advises that neither side of the row cite this entry.

**Bearing on row 1** (Claude's inference throughout). The sources do not settle the row: none argues for or against a
second prover, so the choice stays product direction. Three points sharpen it:

- For (a): _Notes on Structured Programming_ §6 makes a proof hold only relative to what it assumes of the
  operations, and _The Emperor's Old Clothes_ p.3 ties trust in a program's results to its compiler; carrying the
  second to the tools that carry a proof is Claude's extension. Those are the risks a prover sharing neither Z3 nor
  this project's encoding addresses. Morgan's Ch.19 error, a multiple assignment mistranslated by hand, is the kind of
  defect in `print` and the lowering that a second translation would catch.
- Against (a): EWD340 prefers modest programming languages, and _Hints_ and _The Emperor's Old Clothes_ prefer
  simple, reliable language tools; applying either to a prover is Claude's extrapolation. _Hints_ §3.2 warns that two
  compilers which disagree leave the programmer without a diagnosis.
- On the report wording: Morgan's Ch.21 §21.3 states that an unproved step may be true, and Gries's Ch.23 reports a
  result implying the same for a program. Each book also shows a positive check that separates the cases
  (feasibility in Morgan; a counterexample in Gries's Ch.3, for propositional puzzles); that the cases are separated
  this way is the oracle's inference. It supports reporting "not proved by Lean", never "refuted", and leaving
  refutation to `check`'s counterexamples and Dafny, as the proposal already does.

### The second oracle round, on the admitted sources (2026-11-28)

Lars admitted more sources for this row (Lars's rulings, 2026-11-27). The curator stored twelve more EWD manuscripts,
De Millo, Lipton and Perlis's article and Pollack's report; Knight and Leveson's article was not acquired, and EWD360
exists only as a scan (`references/oracle-store.md`). The three were asked the first round's four questions.
Everything below is per the oracle, restated, with the same marks as the first round. This round retires the first
round's headline for two of its three points: the store now holds a source on an independent second check and on how
far a machine-checked proof may be trusted (Pollack). No entry weighs the cost of prover tooling against assurance; De
Millo, Lipton and Perlis weigh verification effort in general against engineering reliability.

- **Pollack, _How to Believe a Machine-Checked Proof_ (1997)** (whole entry read). Independent checking is the
  paper's central proposal.
  - Q1: §1.1 splits belief in a formal proof into two questions: is the object a derivation under the logic's rules,
    and does the final formula mean what its author says. The first is settled by running the proof again through a
    separate, small checker. That checker takes a fully explicit derivation and confirms each step against the rules;
    it does no search and uses no decision procedure or heuristic; its source should be small beside the proofs it
    judges and simple enough for a person to read and believe. §3.2 adds that a prover's script of instructions is
    not a proof: the tool can write the whole derivation out, and the approach needs it to. §1.1 and §3.2 say what
    independence means: the proof can be run through a different checker, the compiler, operating system and hardware
    under a checker can be exchanged, and a defect in the checking program survives a change of platform, so §3.2
    puts validating the checking program first, by verifying it or by using other trusted simple checkers. §3.4 admits it is very doubtful in practice that two tools implement the same logic, so sharing a
    proof needs a common syntax or translations one can believe. §1.2 and §3.4 accept De Millo, Lipton and Perlis's
    view that social processes give a proof its credibility and reject their claim that a machine-checked proof can
    only be taken blindly: independent checking is how that process works on formal proofs.
  - Q2: §1 and §2 rest belief on a person's understanding, with certainty out of reach for formal and informal
    mathematics alike; with a machine check the person understands the checker instead of the proof. §3.4 holds that
    a formal proof can earn more confidence than a journal proof. The limits: only a person can judge whether the
    formal statement and its definitions mean what is claimed (§1.1, §3.3); in the author's opinion, verifying the
    platform does not reach his philosophical goal of putting belief in a machine-checked proof on the footing of a
    conventional one, though it does improve reliability (§3.2.2); a footnote in §1.1 reports another researcher's
    remark about one prover, that a checker larger than the proofs it checks is a doubtful gain. §1.2 expects
    automated proof search to make formal mathematics practical; §1.1 and §3.2 are where search is kept out of the
    part that earns trust.
  - Q3: silent. The oracle's inference: the design avoids the question, because a simple checker handed an explicit
    derivation either accepts it or names the offending step, while a search that gives up says nothing.
  - Q4: §3.4 builds trust from readers repeating the check when unsure and from many competent people doing so
    separately. The weights it does weigh are the size of the trusted code beside the proofs (§1.1, §3.2.1), the cost
    of expanding tactics into full proofs (§3.2.1) and the size of derivations (§4.1). Silent on tooling cost in
    engineering terms and on when a second check is worth its cost.
  - The oracle's inference: the paper's second check is "re-check the certificate", not "search for the proof again
    with a different prover". The paper is about proof assistants and does not discuss SMT solvers.
- **De Millo, Lipton and Perlis, _Social Processes and Proofs of Theorems and Programs_ (1979)** (whole entry read).
  - Q1: the article states that errors in proofs are corrected by other mathematicians, and tells of two groups whose
    calculations about one object contradicted each other, neither finding the other's flaw, until a third,
    independent proof tipped the balance. It draws two lessons: one proof alone adds little confidence, and a proof
    made of calculation can still be wrong. Several independent proofs of one theorem build belief. It adds that a
    program matching its specification is worth something only if the two were arrived at separately. Once designers
    believe a structure provably right they tend to strip out its redundancy. Silent on a second mechanical prover;
    one clause admits that a verifier's verdict could itself come from a fault in the verifier.
  - Q2: strongly against. A formal verification cannot be read or communicated, so it is taken on blind faith or
    rejected; a fully automatic verifier is ruled out by the size of formal derivations; a verifier's verdict says
    nothing about how reliable the program is or within what limits it works. The article concedes that
    verifications of small textbook algorithms are comparable to mathematical proofs and get read; it disputes that
    this scales to production systems. The oracle's inference: small integer programs sit inside the conceded area.
  - Q3: the article pictures a verifier that keeps rejecting a real program because the program is flawed. It also
    tells of a numerical algorithm that had no proof for years, worked well and was later shown superior by an
    informal proof. The oracle's inference: "not provable then" did not mean wrong. Silent on telling the cases
    apart.
  - Q4: resources are finite and formal detail wastes them; confidence should come from social processes, use and
    engineering practice. The oracle's inference: the authors would probably see a second prover as buying more
    formal certainty where they want confidence from people and from use.
- **Dijkstra's EWD manuscripts, the twelve added** (all twelve read: EWD303, EWD450, EWD524, EWD563, EWD574, EWD581,
  EWD627, EWD636, EWD638, EWD720, EWD1012, EWD1219; the curator chose them by title, and EWD581 bears on nothing here).
  - Q1: silent on a second, independent method or prover. EWD638 (c. 1978) is Dijkstra's reply to De Millo, Lipton
    and Perlis: he accepts that mathematicians communicating is essential to mathematics and rejects their conclusion
    that program proofs are never communicated and judged by peers. EWD563 (c. 1976) treats a proof as a reflection of its
    author's own understanding. The oracle's inference: Dijkstra's second check is a person reading
    the proof, not a second tool.
  - Q2: EWD450 (1975) is sceptical: it observes that automatic provers and verifiers had managed toy problems and
    doubts that this will scale, and it finds proving correctness mechanically after the fact condescending in
    flavour. EWD563 rejects the notion
    that a proof cannot be relied on unless a machine has checked it, since a proof expresses understanding, and
    judges the proofs he had seen from mechanical systems harshly. EWD574 (1976) concludes that bare code is the
    wrong starting point for verification: the programmer should hand over the invariants and lemmas with the code.
    EWD636 (1977) is about systems that transform one program into another from a library of transformations: it
    argues that the derivation paths between programs are likely to be long and hard to find, so success is
    unlikely, and it accepts that the routine formal labour of such a system's second stage can be mechanised.
    EWD720 (c. 1979) notes that mathematicians who put understanding first are inclined to reject a proof millions
    of steps long. Silent on whether a checker is sound and on how far its verdict can be trusted.
  - Q3: silent. EWD638 says some statements have no proof or only impossibly long ones, and that the task is to
    arrange arguments so short proofs exist. EWD1219 (c. 1995) sets out an algebra of having a proof, in which
    proving a disjunction does not mean a proof of either part. The oracle's inference: these fit the view that "not
    proved" is no evidence of a wrong program; Dijkstra does not draw it.
  - Q4: EWD720 judges a tool's cost against the size of the job: inside a question it leaves open, it holds that
    cost growing quadratically or worse disqualifies a tool meant to scale by orders of magnitude. EWD303 (c. 1971) takes confidence from reasoning about a program's structure. EWD638 says a correctness
    proof can raise confidence dramatically. Silent on the cost of a second checker. The oracle's inference: the
    manuscripts lean against tooling weight added for a second machine verdict.

**Bearing on row 1 after the second round** (Claude's inference throughout). The row is still product direction: no
source says "add a second prover" or "do not". The round changes what each option means:

- The two candidate checks differ in kind by Pollack's measure. Dafny's verdict is a solver's search result with no
  derivation to re-check, the same kind of evidence as `check`'s own. Lean's result is a proof term that a kernel
  checks (this ticket, The Lean round trip, inferred for the kernel), which is close to Pollack's small checker
  re-checking an explicit derivation. So the Lean route adds the kind of evidence Pollack argues earns trust, and a
  second SMT-backed prover does not.
- Pollack's doubt that two tools implement the same logic applies here: the Lean route checks the program as
  LemmaScript translates it, so a proof by Lean is evidence about `print` plus that translation, not about this
  project's lowering. That is the differential check the ticket already describes, with its limit stated.
- Dijkstra places confidence in a proof a person understands (EWD563, EWD720; EWD450 by Claude's reading, since it
  criticises mechanical verification after the fact without speaking of a reader) and wants the invariants handed
  over with the code (EWD574). This project already hands the invariants over: the program value carries its
  invariants and variants, and `print` shows them. De Millo, Lipton and Perlis place confidence in community
  processes, use and engineering practice, and deny that one proof alone adds much. In the twelve manuscripts read
  and in the article, neither gives a machine verdict weight of its own, though EWD636 accepts mechanising routine
  formal steps. That argues for keeping Lean an opt-in extra and never the reason a program counts as proved.
- De Millo, Lipton and Perlis's warning about stripping redundancy once something is believed proved argues against
  dropping `check`'s own tests or Dafny because Lean passed.

### Prior art on a second prover (2026-11-28)

A researcher agent surveyed how established verifiers use a second prover or checker; its file is
`.scratch/research/second-prover-prior-art.md`, with each claim marked read or inferred and its URL. In short:

- **A second SMT solver as a soundness cross-check has almost no prior art** [read]. Why3, SPARK, Frama-C/WP and
  Sledgehammer run several provers for coverage: the first success settles the goal. Dafny, F\* and Viper rest on Z3
  alone.
- **An untrusted search re-checked by a small kernel or certificate checker is the established pattern** [read]:
  Sledgehammer's proof reconstruction, CoqHammer, SMTCoq, certificate checkers for solver proofs, and CompCert's
  translation validators. The Lean route is that pattern [inferred by the researcher].
- **The documented gains are side effects** [read]: reconstruction and fuzzing found soundness bugs in several SMT
  solvers, Z3 among them.
- **Every tool words one prover's failure as "not established"**, per prover; "false" needs a counterexample [read].
  That matches "not proved by Lean".
- The researcher's conditions for option (a) [inferred]: opt-in and outside the default check, a status per prover,
  an expectation that some true goals stay unproved, a statement that LemmaScript's shared front end is not covered,
  and pinned versions.

Per Lars's rule the oracle takes priority and prior art is inspiration. Here the two agree: Pollack's small checker
re-checking an explicit derivation is the pattern prior art uses (Claude's inference).

### Lars's rulings

- 2026-11-23, row 1: "When to build the exporter: OK" (Dafny-only in step 6, pinned to an exact LemmaScript version,
  first used as a differential check in this project's tests).
- 2026-11-23, row 2: "The Lean probe: Run it now. You proposed skipping "until the plugin map takes up the Lean route".
  Could the composition not benefit from a Lean route?" The probe runs before this ticket resolves. It ran the same
  day (The Lean round trip, above).
- 2026-11-27, on the oracle round leaving row 1 open: "The sources don't settle the row: Should the oracle curator
  research additional sources?" Claude proposed a targeted search of the EWD archive, Pollack's _How to Believe a
  Machine-Checked Proof_ (1997), a prior-art pass, and as optional De Millo, Lipton and Perlis's _Social Processes and
  Proofs of Theorems and Programs_ (1979) and Knight and Leveson's N-version experiment (1986). Lars: "1: OK
  including the two optional sources."
- 2026-11-27, row 1 (the Lean backend in step 6): "2: Wait for the sources." The row stays open until the new entries
  have been asked the round's four questions.
