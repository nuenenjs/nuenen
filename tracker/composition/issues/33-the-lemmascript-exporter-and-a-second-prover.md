# The LemmaScript exporter and a second prover

Type: prototype
Status: proposed
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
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

### What the decision turns on

| Lean beside Dafny in step 6                                            | Dafny only; Lean with the plugin                  |
| ---------------------------------------------------------------------- | ------------------------------------------------- |
| One check that shares neither Z3 nor this project's SMT encoding       | Every proof in steps 4 to 6 rests on Z3           |
| 13 GB per checkout, 10 minutes cold setup, an opt-in target and CI job | Nothing more to install or keep up now            |
| "Not proved" cannot tell a wrong program from a weak proof             | Dafny's errors and `check`'s counterexamples only |

### What each source gives

| Source                                     | Position                                                       | Gated |
| ------------------------------------------ | -------------------------------------------------------------- | ----- |
| Spike, `.scratch/spikes/33-lemmascript/`   | Both round trips work here; Lean needs `.toNat` on the variant | No    |
| LemmaScript repository and npm, 2026-11-23 | 0.6.11, MIT, both backends, Dafny 4.11.0 and Lean 4.34.0       | No    |
| Dafny, Lean and elan release pages         | Windows builds are x64 only                                    | No    |
| Oracle                                     | Not asked: the question is about tools, not the sources        | -     |

### What only Lars can decide

1. **The Lean backend in step 6.** (a) Beside Dafny, as an opt-in Nx target and its own CI job outside `npm run check`;
   the exporter writes the default proof, and a function Lean does not prove is reported as "not proved by Lean";
   (b) Dafny only in step 6, Lean when the plugin can write proof hints. Recommendation: (a).

Round 1 holds this one row.

### What belongs to other tickets

- Plugin ticket 01, [The plugin's shape](../../claude-plugin/issues/01-the-plugins-shape.md): how the plugin calls the
  exporter, and whether it writes Lean proof hints.

## Errata

- Lean without a machine-wide install: was inferred and untried; now measured to work (Answer, Dafny and Lean on
  Windows 11 ARM64). Why: this ticket's Lean-probe commit.
- Mathlib's cache size: was "several GB, not measured"; now 448 MB downloaded and 6.4 GB of build output, 13 GB for
  the whole spike (Answer, The Lean round trip). Why: this ticket's Lean-probe commit.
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

No oracle consult: the question is about tools, not the sources' content.

### Lars's rulings

- 2026-11-23, row 1: "When to build the exporter: OK" (Dafny-only in step 6, pinned to an exact LemmaScript version,
  first used as a differential check in this project's tests).
- 2026-11-23, row 2: "The Lean probe: Run it now. You proposed skipping "until the plugin map takes up the Lean route".
  Could the composition not benefit from a Lean route?" The probe runs before this ticket resolves. It ran the same
  day (The Lean round trip, above).
