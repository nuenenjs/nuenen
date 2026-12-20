# Real-world programs for the verifier

Type: research
Status: resolved
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-28. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### 1. What is already settled

1. The store holds no npm code and no licence terms, so the set and the licences come from the npm registry and the
   packages' published files. The store does bear on method. All 14 entries were asked on 2026-11-28 (The oracle
   round): one entry asks for controlled studies, on larger systems with several developers, of run-time assertion use, not of
   proof (Rosenblum §V) and another holds that verification has not
   reached them (De Millo, Lipton and Perlis; that real systems are their standard of evidence is the oracle's
   inference); EWD361 and Gries report that proving a
   program written beforehand went badly or is too hard, and _A Discipline of Programming_ prescribes building proof
   and program together; several entries test sameness of programs by
   specification or predicate transformer, from which Claude infers that a port is the same program only as far as
   it meets the same contract; no entry, in the parts read, gives a meaning to bit
   operations on integers; and one entry gives a meaning to an expression that chooses a value.
2. Real-world functions in the right shape exist under permissive licences: 19 functions from 7 MIT packages, plus one
   LGPL-3.0 function as a measure-only case (Answer, The proposed set) [measured: registry metadata and the published
   files, read on 2026-11-23].
3. None of the 20 passes the first-slice subset unmodified; every one needs a port or a later step (Answer, The
   proposed set) [inferred from the spec's subset list against each function's source; no verifier exists yet].
4. Code from npm is bound by its licence, not by the firewall's writing rules (this ticket, What is known). A port of a
   licensed function is a modified copy and keeps the licence's conditions (Answer, Licences) [inferred: the ordinary
   reading of the MIT and Apache-2.0 texts; not legal advice].

### 2. What the decision turns on

Copying real code into fixtures buys tests that run on real functions forever, at the cost of a notice file and a
licence mix in the repository. Measuring only buys a clean tree, at the cost of a run that needs the packages fetched
again each time.

| Licence of the source   | Fixture allowed?           | What it costs                                                  |
| ----------------------- | -------------------------- | -------------------------------------------------------------- |
| MIT, ISC, BSD-2, BSD-3  | Yes, ported or not         | Copyright line and licence text kept in a fixtures `NOTICE`    |
| Apache-2.0              | Yes                        | Licence text, a "changed" note on each ported file, any NOTICE |
| CC0-1.0, Unlicense      | Yes                        | Nothing required; credit given as a courtesy                   |
| LGPL-3.0, GPL, unstated | Measure only (recommended) | Copying puts copyleft files in the repository                  |

### 3. What each source gives

None of the rows of this first table is gated by `oracle-reviewer`; all come from the open web or downloaded files.

| Source                                    | What it gives                                                          |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| npm registry search and `latest` metadata | Versions and declared licences of the candidates [measured]            |
| Published tarballs, read, not run         | Each function's source, size and refusal codes [measured by reading]   |
| `extra-bigint` GitHub repository          | The TypeScript source its tarball lacks, at a pinned commit [measured] |
| Licence texts (MIT, Apache-2.0, LGPL-3.0) | What a fixture must carry [inferred reading; not legal advice]         |

Second round, 2026-11-28, from the store (The oracle round). "Stated" and "inference" are the oracle's marks.

| Entry                                                | What it gives for this ticket                                                                                                                | Gated               |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| De Millo, Lipton and Perlis (1979)                   | A specification written from the code proves little; stated. Real systems as the evidence; the oracle's inference                            | Yes: pass (round 2) |
| Rosenblum (1995)                                     | Asks for larger controlled studies, with several developers, of run-time assertion use (§V), and reports one study with counts (§IV); stated | Yes: pass (round 2) |
| Dijkstra, _Notes on Structured Programming_ (1972)   | No step from a small case to a much larger one; equivalence by overall result; stated                                                        | Yes: pass (round 2) |
| Dijkstra, _A Discipline of Programming_ (1976)       | Why it derives small, familiar programs formally; proof built with the program; conditional conjunction; stated                              | Yes: pass (round 2) |
| Dijkstra, EWD manuscripts (20 of 43 read)            | Proving existing programs disappointed (EWD361); equivalence judged by specifications (EWD1012); stated                                      | Yes: pass (round 3) |
| Gries, _The Science of Programming_ (1981)           | A program written beforehand is too hard to verify; one type per parameter; stated                                                           | Yes: pass (round 2) |
| Morgan, _Programming from Specifications_ (1994)     | Equality as refinement both ways; fitting a target language is a refinement; stated                                                          | Yes: pass (round 2) |
| Hoare, _Hints on Programming Language Design_ (1973) | Names the conditional expression; against implicit conversion; stated                                                                        | Yes: pass (round 2) |
| Hoare, _The Emperor's Old Clothes_ (1981)            | Names the conditional expression; users kept run-time checks on; stated                                                                      | Yes: pass (round 1) |
| Pollack (1997)                                       | A translation into a formal language needs a reader's judgement; stated                                                                      | Yes: pass (round 2) |
| Meyer (1992)                                         | Experience with libraries, no counts; subclass arguments; stated                                                                             | Yes: pass (round 2) |
| Dijkstra and Scholten (1990)                         | Equal statements have equal predicate transformers; total expressions; stated                                                                | Yes: pass (round 1) |
| Dahl and Hoare (1972)                                | References to a class or its subclasses; a subclass test is available; stated                                                                | Yes: pass (round 2) |
| Hoare, _Notes on Data Structuring_ (1972)            | A value-yielding case discrimination; tagged unions; no operators on bits; stated                                                            | Yes: pass (round 2) |

### 4. What only Lars can decide

1. **The set.** (a) The 20 functions of the Answer's table; (b) a smaller set of the 10 marked "core"; (c) a different
   set. Recommendation: (a), since each step's rows are few and the refusal counts need breadth.
   - Decided: (a), all 20 functions. Lars, 2026-11-28: "T35R1: OK".
2. **Fixtures or measure only.** (a) Ported MIT functions become fixtures in the private fixtures project, with a
   `NOTICE` there, and the LGPL one stays measure-only; (b) measure every function only, from pinned tarballs in
   `.scratch/`, and record counts. Recommendation: (a). It keeps the ported functions as permanent regression tests at
   the price of one notice file; a fixtures project is never published (audit C1), so no package's `ATTRIBUTION.md`
   changes. After the oracle round, with two conditions (Claude's inference): each fixture is named and reported as a
   port and lists its edits, and each contract records whether it came from the package's documentation or tests, or
   was written from the body.
   - Decided: (a), fixtures with a `NOTICE` and the two conditions. Lars, 2026-11-28: "T35R2: OK", and with it: "The
     fixtures setup should be reproducible for CI and contributor purposes. `.worktreeinclude` may be used to copy
     fixtures for subagents/sessions with separate worktreees." Claude's reading: the committed fixtures are
     reproducible by being in git; the measure-only function, and any tarball a run reads, is fetched by one
     committed script that pins each version and checks the registry's `dist.integrity`, so CI and a contributor get
     the same files from a fresh clone; `.worktreeinclude` lists the fetched, git-ignored files so a worktree gets
     them without a second fetch.
   - The repository's licence is now chosen: MIT (Lars, 2026-11-28: "Nuenen should use an MIT license."). The
     fixtures' MIT notices sit in an MIT repository; the body's "not yet chosen" (Licences) is retired, see Errata.
3. **When and how the measure runs.** (a) One recorded run in M006, whose result feeds step 5's written verdict
   (audit C7); (b) a baseline run after M003 plus the M006 run; (c) a gated milestone deliverable with a reach
   threshold. Recommendation: (a). A baseline after M003 would mostly count refusals this ticket already predicts, and
   a threshold would turn a measurement into a pass/fail number nobody has a basis for. The oracle round supports
   running it (Rosenblum asks for larger controlled studies of run-time assertion use, which Claude reads as support for measuring
   any such tool on real code; De Millo, Lipton and Perlis argue that verification has
   not reached them) and predicts a low count of unmodified functions,
   which the report presents as the expected result for code written without contracts.
   - Decided: one recorded run in M006, after step 5's ten-program verdict (ticket 37, "Useful beyond integer
     algorithms", row 1); the share it proves becomes the baseline, and a later run that proves fewer functions fails
     the check. The M006 run itself cannot fail on a threshold. Lars, 2026-11-28: "T35R3: OK", on option (c) as
     Claude reworded it after ticket 37. With it: "We need a LGPL function fixture that runs both in CI and
     `npm run check` while being license-compliant.", which opens row 5 and retires "measure only" for that function.
4. **Gaps the set exposes.** Bitwise operators (`&`, `|`, `>>`, `<<`) and `**`, the conditional expression `?:`, and
   `number | bigint` parameters appear in most candidates, and no step plans them. (a) Record them as the run's
   findings only; (b) open a ticket now on whether step 4 takes any of them. Recommendation: (a); the M006 run gives
   the counts a ticket would need. The oracle round found no entry that gives bit operations on integers a meaning
   or a parameter two basic types without a tag (class references in Dahl and Hoare and in Meyer may denote
   subclass objects), so the store argues for neither; `?:` has a source (Hoare's value-yielding
   case discrimination) and is the first candidate if a ticket follows.
   - Decided: the split. Bitwise operators with `**`, and `number | bigint` parameters, are recorded as findings of
     the M006 run; `?:` gets a ticket now,
     [ticket 40, "The conditional expression"](40-the-conditional-expression.md). Lars, 2026-11-28: "T35R4: OK".
5. **The LGPL-3.0 function as a fixture.** Opened by Lars's requirement under row 3. The function is the integer
   square root of `bigint-isqrt` 0.3.2, which ships JavaScript, so only a port can be proved, and a port is a modified
   copy that the LGPL covers [Claude's reading of the licence; not legal advice]. (a) The package becomes a pinned
   development dependency, and a test runs the verifier on the installed, unmodified file and asserts its refusals;
   the port is committed in a folder of its own in the private fixtures project under LGPL-3.0, with the LGPL and
   GPL texts, the original copyright line and a header naming the origin and the changes; the root `LICENSE` and
   `README` say that this one folder is LGPL-3.0. (b) The dependency and the test on the unmodified file only, no
   port. (c) The dependency, and a port built at test time by a committed script into a git-ignored folder.
   Recommendation: (a). `npm ci` installs the pinned package from the lockfile with its integrity hash, so CI,
   `npm run check` and a fresh clone get the same file; the package has no install scripts and no dependencies
   [measured: registry metadata, 2026-11-28]. The port replaces a call to `Math.sqrt`, which the subset never admits,
   so its header lists that edit. This retires "measure only" for row 20 of the set.
   - Decided: (a). Lars, 2026-11-28: "T35R5: OK".

Round 1: rows 1 and 2 (no prerequisite). Row 3 depends on row 2 only for where the fixtures live. Row 4 stands alone.

### 5. What belongs to other tickets

- Ticket 30, [Calls across modules and the callee's standing](30-calls-across-modules-and-the-callees-standing.md):
  how `abs` called from `gcdPair` reaches its contract when the two live in one module of a package.
- Ticket 32, [Element assignment](32-element-assignment.md): functions that build arrays (`properDivisors`, the
  windowed branch of `pow`) are refused until then.
- Ticket 34, [The recursion rule's unsourced half](34-the-recursion-rules-unsourced-half.md): recursive candidates
  (`gcd` in the `gcd` package, `binomial`) wait on it.

## Question

Every program the records name is synthetic, written for a test, a spike or a benchmark. Which real code would show how
much of practice the verifiable subset reaches? Candidates are small integer and array functions in published npm
packages (integer square root, gcd, searches). Which packages and functions, under which licences, may be copied into
fixtures, and which may only be measured with the findings recorded? How is "reach" measured: functions checked
unmodified, functions that pass after a port to the subset, and the refusals that block the rest?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (section C, recommendation C8), after Lars's ruling
"Opening the wayfinder tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- The fixtures named so far are the integer square root pair, the harvested required tests, ticket 7's programs,
  ticket 18's `indexOf`, and ticket 24's three benchmark algorithms, all synthetic.
- Step 5 asks whether the subset is useful beyond integer algorithms (spec, Order of work); real programs would help
  answer that.
- Example programs are written fresh, never copied from the store's sources (AGENTS.md, What you write); code copied
  from npm packages is bound by its licence instead.
- Choosing the set of programs and its licences is product direction, so the answer is a proposal until Lars confirms
  it.

## Answer

Confirmed by Lars, 2026-11-28, one row at a time: "T35R1: OK", "T35R2: OK", "T35R3: OK", "T35R5: OK", "T35R4: OK".
The decisions, which win over the research text below where the two differ:

1. **The set.** All 20 functions of the table.
2. **Fixtures.** The ported MIT functions are fixtures in the private fixtures project with a `NOTICE`. Each fixture
   is named and reported as a port and lists its edits, and each contract records whether it came from the package's
   documentation or tests or was written from the body. The setup is reproducible for CI and contributors from a
   fresh clone; `.worktreeinclude` may carry fetched, git-ignored files into a worktree.
3. **The run.** One recorded run in M006, after step 5's ten-program verdict. The share it proves becomes the
   baseline, and a later run that proves fewer functions fails the check. No threshold exists before that run.
4. **The gaps.** Bitwise operators with `**`, and `number | bigint` parameters, are findings of the run. `?:` goes to
   ticket 40, "The conditional expression".
5. **The LGPL-3.0 function.** A pinned development dependency, tested unmodified, and a port in a folder of its own
   under LGPL-3.0 with the licence texts and a header naming the origin and the changes. It is no longer measure-only.

The repository is MIT-licensed (Lars, 2026-11-28).

Researched by Claude on 2026-11-23. Method: npm registry search and metadata (`registry.npmjs.org`), each candidate's
published tarball read in a session scratch folder outside the repository, and one TypeScript source read from its
GitHub repository where the tarball ships only JavaScript. No package code was run: running downloaded code was not
permitted in this session, so every verdict on a function's behaviour below is a hand trace, marked inferred. No
third-party code is in this repository; the ticket names functions and signatures only.

### The subset each step admits (spec, `lang-typescript`)

- Step 2 (first slice): annotated `bigint` and `boolean` parameters and results, `const` and `let`, `+ - * < <= > >=
=== !== && || !`, plain `=`, the swap, braced `if` with or without `else`, `while`, one `return` at the end, and the
  boundary check of an exported function.
- Step 4 adds truncating `/` and `%`, guard clauses, `throw` as abort, the counted `for`, `else if`, and calls through
  contracts. Step 5 adds `readonly bigint[]`, `BigInt64Array` and bounded quantifiers. Step 6 adds recursion.
- Never planned: `number` arithmetic, mutable objects, closures over mutable state, casts, and the rest of the spec's
  list. Not mentioned by any step [measured: the spec lists them nowhere]: bitwise operators, `**`, the conditional
  expression `?:`, rest parameters, a `null` or union result, and an object result.

### Refusal reasons used below

| Code | Refusal                                                                                          | Lifted at                                     |
| ---- | ------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| R1   | `return` before the end                                                                          | ticket 41 (step set by the roadmap)           |
| R2   | parameter or result not annotated `bigint`/`boolean` (incl. JS)                                  | never (port)                                  |
| R3   | `number \| bigint` union parameter or a `null`/union result                                      | no step                                       |
| R4   | compound assignment, `++`, `--`                                                                  | never (port)                                  |
| R5   | `?:` conditional expression                                                                      | no step                                       |
| R6   | braceless `if`/`for`/`while`, `do...while`, comma sequences                                      | never (port)                                  |
| R7   | `/` or `%`                                                                                       | step 4                                        |
| R8   | `for`, `else if`, guard clause, `throw` past the boundary check                                  | step 4                                        |
| R9   | call to another function                                                                         | step 4 (one module); ticket 30 across modules |
| R10  | bitwise operators or `**`                                                                        | no step                                       |
| R11  | arrays, rest parameters, element reads                                                           | step 5                                        |
| R12  | callback parameter (comparator), `Math`, `toString`, `Number` outside ticket 18's accepted forms | never                                         |
| R13  | recursion                                                                                        | step 6                                        |
| R14  | object result or array mutation                                                                  | never / ticket 32                             |

"Port" means the construct has an equivalent in the subset, so a port removes the refusal without changing behaviour.

R1 was "never (port)" until 2026-11-29, when ticket 41, "Loop exits", admitted a `return` outside loops and one exit
per loop. All ten R1 rows fall inside those forms, so from the step that admits them the run proves those functions
unported where no other refusal applies; the baseline counts them from that run on.

### The proposed set

All versions are the npm `latest` on 2026-11-23 [measured]. Lines are the function as published, counted by eye
[measured, approximate]. "Core" marks the 10 kept if Lars takes the smaller set.

| #   | Package @ version, file                                     | Function and signature                                               | Licence  | Lines | Refused unmodified for                | Step after a port              | Core |
| --- | ----------------------------------------------------------- | -------------------------------------------------------------------- | -------- | ----- | ------------------------------------- | ------------------------------ | ---- |
| 1   | `extra-bigint` 1.4.1, `index.ts` (GitHub, commit `0573d7e`) | `factorial(n: bigint, k: bigint = 0n): bigint`                       | MIT      | 7     | R1, R4, R6, R8, default argument      | 2                              | yes  |
| 2   | `@sundaeswap/bigint-math` 0.6.3, `src/BigIntMath.ts`        | `sign(value: bigint)`                                                | MIT      | 9     | R1, R2 (no result type)               | 2                              | yes  |
| 3   | same                                                        | `abs(value: bigint)`                                                 | MIT      | 6     | R1, R2, R9                            | 2 (inlined), 4                 |      |
| 4   | `bigint-mod-arith` 3.3.1, `src/ts/max.ts`                   | `max(a: number \| bigint, b: number \| bigint): number \| bigint`    | MIT      | 3     | R3, R5                                | 2                              |      |
| 5   | `extra-bigint` 1.4.1, `index.ts`                            | `gcdPair(x: bigint, y: bigint): bigint` (module-private)             | MIT      | 10    | R7, R9                                | 4 unmodified                   | yes  |
| 6   | same                                                        | `floorDiv(x: bigint, y: bigint): bigint`                             | MIT      | 4     | R5, R7                                | 4                              | yes  |
| 7   | same                                                        | `sqrt(x: bigint): bigint \| null` with `sqrtPos`                     | MIT      | 13    | R1, R3, R9, R10, R12 (in `log2`)      | 4                              | yes  |
| 8   | same                                                        | `aliquotSum(x: bigint): bigint`                                      | MIT      | 6     | R4, R6, R7, R8, R9                    | 4                              |      |
| 9   | `bigint-mod-arith` 3.3.1, `src/ts/toZn.ts`                  | `toZn(a: number \| bigint, n: number \| bigint): bigint`             | MIT      | 10    | R3, R5, R7, R8                        | 4                              |      |
| 10  | `bigint-mod-arith` 3.3.1, `src/ts/gcd.ts`                   | `gcd(a: number \| bigint, b: number \| bigint): bigint` (binary gcd) | MIT      | 28    | R1, R3, R4, R6, R8, R9, R10           | 4                              |      |
| 11  | `bigint-mod-arith` 3.3.1, `src/ts/egcd.ts`                  | `eGcd(a: number \| bigint, b: number \| bigint): Egcd`               | MIT      | 27    | R3, R7, R8, R14                       | refused (R14)                  |      |
| 12  | `@noble/curves` 2.4.0, `src/abstract/modular.ts`            | `mod(a: bigint, b: bigint): bigint`                                  | MIT      | 5     | R5, R7, R8                            | 4                              | yes  |
| 13  | same                                                        | `pow(num: bigint, power: bigint, modulo: bigint): bigint`            | MIT      | ~50   | R1, R4, R8, R10, R11, R14             | 4 (square-and-multiply branch) | yes  |
| 14  | same                                                        | `invert(number: bigint, modulo: bigint): bigint`                     | MIT      | 23    | R6, R7, R8, R9                        | 4                              |      |
| 15  | `@sundaeswap/bigint-math` 0.6.3, `src/BigIntMath.ts`        | `rootNth(value: bigint, k = 2n)` and `sqrt(value: bigint)`           | MIT      | 16    | R2, R4, R7, R8, R10, `number` counter | 4 (k fixed at 2)               | yes  |
| 16  | `binary-search-bounds` 2.0.5, `search-bounds.js`            | `ge(a, y, c, l, h)`                                                  | MIT      | 9     | R2, R6, R10, R11, R12                 | 5                              | yes  |
| 17  | `is-sorted` 1.0.5, `index.js`                               | `checksort(array, comparator)`                                       | MIT      | 9     | R1, R2, R4, R8, R11, R12              | 5                              | yes  |
| 18  | `@sundaeswap/bigint-math` 0.6.3, `src/BigIntMath.ts`        | `max(...values: bigint[])`                                           | MIT      | 16    | R1, R2, R3, R4, R11                   | 5                              |      |
| 19  | `sorted-array-functions` 1.3.0, `index.js`                  | `indexOf(list, value, cmp)`                                          | MIT      | 22    | R1, R2, R11, R12                      | 5                              |      |
| 20  | `bigint-isqrt` 0.3.2, `main.js` (measure only)              | `sqrt(value)`                                                        | LGPL-3.0 | 27    | R1, R2, R6, R10, R12                  | 4                              |      |

Notes per row [inferred from reading each function unless marked]:

- Row 5 is the one candidate that should pass a step 4 check with its body unchanged: plain `while`, `%`, a swap
  through a `const`, one `return`, and calls to `abs` that step 4 can take through a contract. It is not exported, so
  it needs no boundary check; checking it alone needs only contract calls added at the top.
- Row 6 needs `y !== 0n` as a precondition, so its unmodified form should come back refuted at `y = 0n` (definedness of
  `/`), a real finding about an undocumented precondition.
- Row 15 looks wrong for every `n` one less than a square: by hand trace from `n = 3n`, the estimates alternate between
  1 and 2 until the iteration limit runs out, and the function returns `2n`; `8n` alternates between 2 and 3. If the
  trace holds, the check refutes `sqrt` with a counterexample, which is the strongest case for real programs this
  research found. Measured only by hand; confirm by running it in the M006 run before reporting it upstream.
- Row 13's windowed branch builds a `number[]` and an array table (R11, R14); the port keeps the square-and-multiply
  branch. Its postcondition needs modular exponentiation in the specification, so `unknown` from the solver is a
  likely and useful outcome.
- Row 11 returns an object, which no step plans; it stays a refusal and counts as one.
- Rows 16, 17 and 19 ship JavaScript only, so "unmodified" cannot reach the command at all (R2); they are port-only.
  Row 16 is the closest fit of the three: one `while`, one `return` at the end.
- Row 20 is measure-only for its licence (below), and also calls `Math.sqrt` (R12).
- Considered and left out: `@stdlib/math-base-special-gcd` 0.3.2 (Apache-2.0, `number` only, duplicates row 10),
  `bigint-gcd` 1.0.46 (public-domain dedication, a 660-line Lehmer gcd, too large), `gcd` 0.0.1 (MIT, recursive on
  `number`, a candidate once step 6 lands), `binary-search` 1.3.6 (CC0-1.0, duplicates row 16),
  `@harmoniclabs/bigint-utils` 1.0.1 (Apache-2.0, `log2` built on `Math.clz32` and `toString`), `evm-maths` 7.0.1
  (MIT, fixed-point `number` scales). The registry searches run (bigint sqrt, isqrt, bigint gcd, bigint modpow, bigint
  log2, bigint math) turned up no digit-sum or counting function on `bigint`; no search aimed at those was run, so row 8
  stands in for counting.

### How reach is measured

Each function is checked at three levels, and the run records the level it reached and every refusal code it met:

1. **Unmodified.** The published TypeScript, with only contract calls (and, for an exported function, the boundary
   check) added at the top of the body. The logic is untouched. JavaScript-only sources are recorded as refused (R2).
2. **Ported.** The smallest rewrite that removes each refusal marked "port", one listed edit per refusal code. The
   contract is the same as at level 1.
3. **Refused.** What still blocks the function after the port, by code.

The run reports per step: how many functions are proved, refuted (with the counterexample replayed), unknown, or
refused, at levels 1 and 2; and the refusal codes counted twice, once by every occurrence and once by the first code
that blocks each function. A refuted unmodified function counts as reach, because the verifier said something true about
real code.

Predicted counts for the proposed set at step 5 [inferred, before any run]: 1 function reaches level 1 (row 5); 17
more reach level 2; row 11 stays refused for R14; row 20, measure-only, is ported in `.scratch/` and counted the same
way. R10 (bitwise operators and `**`, which no step plans) appears in 6 of the 20.

### Licences: what may be copied and what may only be measured

[Inferred from the licence texts; not legal advice.]

- **MIT, ISC, BSD-2-Clause, BSD-3-Clause.** A function may go into a fixture, verbatim or ported. The copyright line
  and the licence text go with it. One `NOTICE` file in the fixtures project, with one section per package (name,
  version, source file, copyright line, licence text), plus a one-line header in each fixture file naming the package,
  version and function, meets this. A port is still a copy for this purpose.
- **Apache-2.0.** May go into a fixture with the licence text, a note in each ported file saying it was changed, and
  the package's own `NOTICE` text if it has one.
- **CC0-1.0, Unlicense, public-domain dedications.** No conditions. Credit the package in the `NOTICE` anyway.
- **LGPL-3.0, GPL, or no stated licence.** Measure only. Copying would put copyleft files, with the GPL and LGPL texts,
  into a repository whose own licence is not yet chosen [measured: no `LICENSE` file and no `license` field at the root
  on 2026-11-23].
- **Measuring only** needs no permission under any of these licences: the run fetches the pinned tarball into
  git-ignored `.scratch/`, checks it, and records names, signatures, refusal codes, counts and counterexample inputs,
  none of which carries the package's code.
- The fixtures project is private and never published (audit C1), so no package's `ATTRIBUTION.md` changes;
  `ATTRIBUTION.md` stays for the store's works. If the repository is public on GitHub, the fixtures are still
  distributed there, which is why the `NOTICE` is kept regardless.

### Which milestone runs it

Recommendation: one recorded run in M006, after the read-only arrays land, because the set needs `/`, `%`, `for`,
calls (step 4, M005) and arrays (step 5, M006) before most of it can reach level 2. The run is a scope item of M006
with a written result, not a gate: its numbers feed step 5's verdict on usefulness (audit C7), and no threshold is
proposed because nothing yet says what a good reach is. The ported functions that prove join the fixtures project as
ordinary tests in the milestone that admits their constructs (rows 1 to 4 can join in M002 or M003, rows 5 to 15 in
M005, rows 16 to 19 in M006).

A baseline run after M003 is possible but would mostly confirm the refusals this ticket predicts; it is left as an
option for Lars.

Pinning: each run fetches the exact versions above, checks each tarball against the registry's `dist.integrity`, and
uses the GitHub commit named for `extra-bigint`, whose tarball has no TypeScript source.

## The oracle round (2026-11-28)

Lars's rule of 2026-11-28 sends every question of a ticket to every store entry before it reaches him. The research
above asked none, on the ground that the store holds no npm code. That ground covers the packages and the licences
only. Three questions of this ticket are questions of method, and each of the 14 entries was asked all three:

1. How should a method or a checking tool be tried: on small examples written for the purpose, or on programs that
   exist in practice?
2. What happens to a program that does not fit the restricted notation, and is a rewritten program the same program?
3. Does the source give a meaning to a conditional expression, to bit operations, shifts or exponentiation, and to a
   parameter of more than one type?

Each finding is marked "stated" (the source says it, by the oracle's report) or "the oracle's inference". Every "not
covered" holds for the parts the oracle read, which each entry names. Several entries are unproofread conversions, so
an absence in the store is not proof of an absence in print.

### Trying a method on real programs

- **De Millo, Lipton and Perlis, _Social Processes and Proofs of Theorems and Programs_ (1979)**, whole article read.
  Stated: checking a program against a specification means something only when the two were arrived at independently,
  which is easy for small programs written for the purpose and not how real development goes (p.275); real
  specifications are long and change often (pp.275-276); the authors grant that algorithms and model programs can be
  verified, and reject the step from there to production systems (pp.277-278); the authors see no grounds to
  expect a verification to carry over to a modified program (p.278). The oracle's inference: their implied standard of evidence is real, working,
  changing systems.
- **Rosenblum, _A Practical Approach to Programming With Assertions_ (1995)**, whole paper read. Stated: one reason
  assertions see little use is that it is poorly understood which kinds catch faults, in part because case studies
  on real systems are missing (§I); the paper reports its own tool on real C systems, with counts of annotated regions, assertions and faults
  found (§IV); it calls for studies on larger systems with several developers (§V). The oracle's reading: a call for
  more evidence, not a warning about small examples.
- **Dijkstra, _Notes on Structured Programming_ (1972)**, whole monograph read. Stated: the examples must be small
  beside the programs the author has in view, and he refuses the step from a small case to a much larger one said
  to be built alike, because sizes far apart are not comparable (§2); skill at one size is no assurance at a far larger
  one (§10); how far a program can be shown correct depends on how it is built (§3). Programs that already exist in
  production: not covered.
- **Dijkstra, _A Discipline of Programming_ (1976)**, 11 of 29 parts read (Foreword, Preface, Ch.0, 1, 4, 8, 10, 11,
  12, 26, 27). Stated: the formal derivations of small programs are not a claim that such programs should be built
  that way; they serve to practise the formalism and to show what it can make rigorous (Ch.8); what share of
  computing tasks the formal system can handle is outside the book's scope (Ch.26); proof and program are built
  together, the proof slightly ahead, and not program first (Ch.27); none of the book's programs was run (Preface).
  No criterion for trying the method on existing programs, in the parts read.
- **Dijkstra, the EWD manuscripts**, 20 of 43 read. Stated: EWD563 (c. 1976) defends experiments on small programs as
  practical, calls the conclusion that formal techniques suit only small programs an oversimplification, and reports
  an experiment of the author's own on a less simple program, which he concedes is still not large; EWD361 (1973) reports that attempts to prove existing programs correct
  were disappointing, the proofs too long to convince, and that developing proof and program together works much
  better; EWD303 (c. 1971) and EWD340 (1972) restrict attention to programs shaped to fit their proof; EWD574 (1976)
  suggests, through pointed questions, that bare code is too poor a basis to verify from; EWD1012 (c. 1988) concedes
  that scaling up is a problem and answers that operational reasoning breaks down sooner. The oracle's inference:
  none of the 20 lays out a way to try a method on a body of existing programs, and the evidence in them is mostly
  programs the author derived (EWD563 and EWD574 also refer to work by others).
- **Gries, _The Science of Programming_ (1981)**, front matter, Ch.4, 9, 12, 13, 18 to 23 and Appendix 2 read.
  Stated: the preface accepts that the approach had so far been shown on short problems and denies that this is a
  reason to set it aside; verifying a program written beforehand is too hard, and the proof should grow with the
  code (Ch.13); the history chapter records the same lesson (§23.1). Applying the method to existing code: not
  covered.
- **Morgan, _Programming from Specifications_ (1994)**, all but Ch.8, 13, 16, 20 and Appendices A and B read. Stated:
  the method is justified by a model and a check of each law against it (Ch.23), and the case studies were picked for
  being familiar (preface); the one practical trial reported is a hand transliteration of one case study's code into
  a real language, tested, with two errors found, one of them a slip in the derivation (Ch.19); the book concludes
  that rigour makes errors rarer and that testing stays necessary (Ch.19). Existing or industrial code: not covered.
- **Hoare, _The Emperor's Old Clothes_ (1981)**, whole lecture read. Stated: his first compiler implemented a
  restricted subset and its users rarely complained (p.3); users offered the choice to turn off run-time subscript
  checks declined it, from experience of such errors in live use (p.2). Small examples against existing programs:
  not covered.
- **Hoare, _Hints on Programming Language Design_ (1973)**, whole memo read. Stated: the memo advises the designer of one
  feature to write several example programs that weigh it against alternatives, and the designer of a language to
  leave out the designer's own ideas that have not been tried (§12). Small examples against existing programs: not covered.
- **Pollack, _How to Believe a Machine-Checked Proof_ (1997)**, whole paper read. Its subject is trust in a checked
  proof, not a programming method. Stated: a proposal must be feasible for real formal proofs that someone checks
  (§1, §4). It reports no trial of its own proposal.
- **Meyer, _Applying "Design by Contract"_ (1992)**, whole article read. Stated, without counts: experience with the
  Eiffel libraries is cited for strict preconditions, and precondition checks in released library classes caught
  errors in newer callers. Small examples against real programs: not covered.
- **Dijkstra and Scholten, _Predicate Calculus and Program Semantics_ (1990)**, Ch.0, 3, 7, 10 and the subject index
  read. Not covered in those parts; the authors judge their calculus by the proofs it yields (Ch.0, stated).
- **Dahl and Hoare, _Hierarchical Program Structures_ (1972)**, whole monograph read. Not covered as a question of
  method. The oracle's inference: every example is written to show a language mechanism, and none is offered as
  evidence from a large existing program.
- **Hoare, _Notes on Data Structuring_ (1972)**, whole monograph read. Small examples against existing programs: not
  covered. Stated: the axioms are not meant for direct use in proving any program of real substance, large or not, whose
  proofs would grow far too long; they serve to derive the laws of each data type, which proofs then use informally (§12).

### A program that does not fit, and whether its port is the same program

None of the entries, in the parts read, says what to do with an existing program that does not fit a restricted
notation. What they give is a test for "the same program", and a few positions near the question:

- _Notes on Structured Programming_, stated: two programs that reach the same overall result are equivalent on that
  ground alone, and comparing them pays off only where their computations break into steps that pair up (§8).
- _A Discipline of Programming_ (Ch.4) and _Predicate Calculus and Program Semantics_ (Ch.7), stated: mechanisms,
  or statements, with the same predicate transformers are equal. The oracle's inference in both: a rewrite is the
  same program exactly when its transformers agree; neither book applies this to code written elsewhere.
- EWD1012, stated: in the postulational method, what makes two program texts equivalent is that no specification
  tells them apart. EWD524 (1975), stated: certification could exclude programs that are unverifiable by the way they
  were written. EWD340, stated: the change in programming practice that the lecture foresees will meet opposition,
  among others from people attached to the programs they already have.
- Gries, stated: a transformed program should be readable without retracing the steps and should have a correctness
  argument of its own (§18.3). The oracle's inference: a rewritten program is a new artefact that needs its own
  proof.
- Morgan, stated: two programs are equal when each refines the other (Ch.3); fitting code to a target language may
  need a further refinement, and the book's one example of it is a proper refinement, not an equality (Ch.18); where the target's division can abort, only the assignment guarded by
  an assumption of a non-zero divisor counts as code (Ch.6 §6.7).
- Hoare, _Notes on Data Structuring_, stated: the notation is for design and documentation, and the programmer turns
  an abstract program into a concrete one by hand, which may rework data layout and algorithm (§1.4); a program
  rewritten for another data representation is described as the same algorithm seen abstractly (§7.3). The oracle's
  reading: one algorithm under two representations, not the same program text.
- Pollack, stated: whether a formal statement means the informal claim is a question a machine cannot settle; the
  reader judges it from the logic in use, the outstanding assumptions and the definitions the statement depends on
  (§1.1, §3.3). Some formal representations of one concept are not equivalent and have different theorems, and one
  can prove how they relate and then move between them (§4.2). The oracle's inference: each translation needs its own
  justification; the paper does not say this of programs.
- De Millo, Lipton and Perlis, stated: verifiability should not dominate the design of languages or software
  (abstract, p.279). The oracle's inference: the article leans against bending real code to fit a verifier.

### The three constructs of row 4

| Construct              | What the entries give, in the parts read                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Conditional expression | One entry gives an expression that chooses a value a meaning. Stated: Hoare's case discrimination has a form that yields a value, its limbs expressions of one type, each selector value met exactly once; an if-then-else that yields a value is used in his axioms without a rule of its own (_Notes on Data Structuring_ §3.1, §12). Stated: conditional conjunction, and in two of them conditional disjunction, as Boolean connectives with a meaning (Gries §4.1 and §9.1; _A Discipline of Programming_ Ch.4; EWD835, 1982). Stated: Hoare's _Hints_ names ALGOL 60's conditional expression (§6) and, among statement structures, extends ALGOL 60's conditional notation into a case construction (§7); his lecture names the conditional expression and builds a case expression on it (_The Emperor's Old Clothes_ p.4); that he approves of the conditional expression is the oracle's inference. Stated: Dahl and Hoare's programs use one, with no rule given (§3.1, §5.1, §6.2). Stated: expressions must be total (_Predicate Calculus and Program Semantics_ Ch.7); that a total conditional expression would not break this is the oracle's inference.                                                                                                                                                                                                                                                                                               |
| Bit operations, shifts | No entry gives them a meaning as operators on integers. Stated: Hoare leaves operators on single bits out of his notation on purpose, so that the choice of representation can wait, and uses shifts and masks only to represent packed records, arrays and sets, whose abstract operations have axioms (_Notes on Data Structuring_ §4, §6.2, §7). Stated: Gries's list of integer operators has no operator on bits (Appendix 2). Stated: halving and doubling are done by integer division and multiplication (Gries §19.1 and §19.3; _A Discipline of Programming_ Ch.8; Morgan Ch.6 §6.2). Stated: a high-level language should let the programmer ignore bit patterns (EWD524).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Exponentiation         | Stated: used in formulae and assertions, absent from the operator lists, and programmed by a loop where needed (Gries Appendix 2 and §19.1; _A Discipline of Programming_ Ch.8; EWD413, c. 1974). Stated: Morgan's sample list of functions has no power operator, the book allows any arithmetic function, and its code squares directly (Ch.6 §6.1 and §6.2, Ch.7).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Mixed-type parameter   | Stated: each parameter or variable has one type (Gries §12.1; EWD372, 1973). Stated: the notation of _Notes on Structured Programming_ §13, which its author calls experimental, declares each variable and parameter with one type and does not address several types. Stated: _A Discipline of Programming_ wants to avoid functions whose argument may be of several types for as long as possible (Ch.11), and leaves open a private variable whose type differs between activations of its block, provided the same operations are defined on each type (Ch.10). Stated: Morgan has a tagged union, taken apart by a tagged alternative (Ch.15). Stated: Hoare gives each value one type, makes a union a tagged type of its own, calls use under the wrong alternative a serious error, proposes a discrimination a compiler can check, and recommends tags as the norm, to be left out only in exceptional cases (_Notes on Data Structuring_ §2, §5). Stated: Hoare rejects implicit conversion between types (_Hints_ §11). Stated: in Meyer, a routine's argument may be attached to an instance of any descendant class, with rules on redefined contracts. Stated: in Dahl and Hoare a reference may denote an object of its declared class or of a subclass, a simple variable holds one type, the language offers a test of which subclass an object belongs to, and an assignment to a narrower class is checked only at run time (§2.1, §3, §6, §6.2). |

### What the round changes

All of this subsection is Claude's inference from the findings above.

- **The measure is worth running, and its design is ours.** Rosenblum asks for controlled studies on larger systems with several developers (§V), De Millo,
  Lipton and Perlis argue that verification has not reached such systems, and _Notes on Structured Programming_ warns
  against carrying a result from a small case to a much larger one. None of the parts read gives a procedure for
  trying a method on existing programs, so the three levels of this ticket credit no source.
- **Level 1 will be low, and that is the expected result.** EWD361 reports that proving existing programs went
  badly, Gries Ch.13 calls verifying a program written beforehand too hard, and _A Discipline of Programming_ Ch.27
  prescribes building proof and program together. The prediction of 1 function
  in 20 at level 1 agrees with them. The report should present the level 1 count as what these authors would
  expect of code written without contracts, and the refusal counts as the finding.
- **A level 2 result is about the port.** By the tests above, a port is the same program as the published function
  only as far as it meets the same contract or has the same transformer. The run's report should therefore say
  "the port of `f` is proved", never "`f` is proved", and each port's fixture should list its edits. Where the run
  may execute package code, comparing port and original on sample inputs is cheap added evidence.
- **Where the contract comes from matters.** After De Millo, Lipton and Perlis (p.275), a check says little when the
  specification was written from the code. A contract for a function of the set should come from the package's
  documentation or its tests where they exist, and the run should record which contracts were written from the body.
- **Row 4.** The entries give no meaning to bit operations on integers, and where they let a value be of more than
  one kind they tag it, provide a test of its class, or bind the routine called to the object's class as Meyer
  does (_A Discipline of Programming_ Ch.10 alone leaves open, untagged, a
  private variable whose type differs between activations of its block), so nothing in the store argues for a step that adds bitwise operators or `number | bigint`; a port by `/`,
  `%` and `*` follows the sources' own practice. A TypeScript union narrowed by `typeof` resembles the checked
  discrimination that _Notes on Data Structuring_ proposes, with the run-time type in the place of the tag; that
  likeness is ours and no entry states it. Claude's note on
  the language, to be confirmed by a test when the port is written: on a negative `bigint`, `>>` rounds down and `/`
  truncates, so the port is exact only under a precondition of a non-negative operand. The conditional expression is
  the one gap a source supports: _Notes on Data Structuring_ gives a value-yielding discrimination a meaning, and
  `&&` and `||`, which the first slice already takes, are the conditional connectives that Gries and EWD835 define (_A Discipline of Programming_ defines the
  conjunction only).
  Recording the gaps as the run's findings still stands; if a ticket follows,
  `?:` is the first candidate.

## Errata

- 2026-11-28, at resolution: the research text keeps three statements that Lars's answers retire. "Measure only" for
  row 20 (the set's table, Licences, How reach is measured): retired by row 5. "No threshold is proposed" and "its
  numbers feed step 5's verdict" (Which milestone runs it): retired by row 3 and by ticket 37, "Useful beyond
  integer algorithms", row 1; the run follows the verdict and its share becomes an enforced baseline. The brief's
  "What the decision turns on" table lists LGPL-3.0 as measure only: retired by row 5 for this one function.

- 2026-11-28, after the Rosenblum gate had passed: the brief said three times, and the body
  once under What the round changes, that Rosenblum asks for case studies on real systems. Repaired to what §V asks
  for: controlled studies, on larger systems with several developers, of how to use run-time assertions, not of
  proof. "Real systems" belongs to the §I diagnosis, not to the §V request. Carrying that to a proof tool is Claude's reading. Found by the gate on ticket
  37, "Useful beyond integer algorithms"; the body's Rosenblum bullet under Trying a method on real programs already had
  it.

- 2026-11-28: the body (Licences) says the repository's own licence is not yet chosen. Retired: Lars chose MIT on
  2026-11-28, and the root `LICENSE` records it. The reason for keeping the LGPL-3.0 function measure-only stands: a
  copy would put a copyleft file in an MIT repository.

- 2026-11-28: the brief's settled item 1 said the store does not bear on this ticket and that no oracle was
  consulted. Retired: the store does not bear on the packages or the licences, and it does bear on how reach is
  measured, on what a port proves and on the gaps of row 4 (The oracle round). The body's research section is
  unchanged; its method paragraph still describes the first round only.
- 2026-11-28, from the gates of the oracle round, each claim repaired before its entry passed: Rosenblum's reason
  for the low use of assertions was overstated; De Millo, Lipton and Perlis were given a flat claim on modified
  programs and a standard of evidence that is the oracle's inference; _Notes on Structured Programming_ §13 was cited
  as a one-type rule; _A Discipline of Programming_ had Ch.10 and Ch.11 merged and Ch.27 hardened; EWD563, EWD574,
  EWD1012 and EWD340 lost hedges or their object; Gries's halving was cited to the wrong place; Hoare's _Hints_ §12
  lost its advisory mood; Morgan was credited with a loop for powers and a general rule on target languages; Pollack
  lost two hedges; Dahl and Hoare were given a test-first rule; _Notes on Data Structuring_ lost an exception on
  untagged unions.
