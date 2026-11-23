# Real-world programs for the verifier

Type: research
Status: proposed
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### 1. What is already settled

1. The store does not bear on this ticket: it holds no npm code and no licence terms, so no oracle was consulted and no
   `oracle-reviewer` gate applies. Every finding below comes from the npm registry and the packages' published files.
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

None of these rows is gated by `oracle-reviewer`; all come from the open web or downloaded files.

| Source                                    | What it gives                                                          |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| npm registry search and `latest` metadata | Versions and declared licences of the candidates [measured]            |
| Published tarballs, read, not run         | Each function's source, size and refusal codes [measured by reading]   |
| `extra-bigint` GitHub repository          | The TypeScript source its tarball lacks, at a pinned commit [measured] |
| Licence texts (MIT, Apache-2.0, LGPL-3.0) | What a fixture must carry [inferred reading; not legal advice]         |
| The store                                 | Declines: holds no npm code or licence terms; no consult made          |

### 4. What only Lars can decide

1. **The set.** (a) The 20 functions of the Answer's table; (b) a smaller set of the 10 marked "core"; (c) a different
   set. Recommendation: (a), since each step's rows are few and the refusal counts need breadth.
2. **Fixtures or measure only.** (a) Ported MIT functions become fixtures in the private fixtures project, with a
   `NOTICE` there, and the LGPL one stays measure-only; (b) measure every function only, from pinned tarballs in
   `.scratch/`, and record counts. Recommendation: (a). It keeps the ported functions as permanent regression tests at
   the price of one notice file; a fixtures project is never published (audit C1), so no package's `ATTRIBUTION.md`
   changes.
3. **When and how the measure runs.** (a) One recorded run in M006, whose result feeds step 5's written verdict
   (audit C7); (b) a baseline run after M003 plus the M006 run; (c) a gated milestone deliverable with a reach
   threshold. Recommendation: (a). A baseline after M003 would mostly count refusals this ticket already predicts, and
   a threshold would turn a measurement into a pass/fail number nobody has a basis for.
4. **Gaps the set exposes.** Bitwise operators (`&`, `|`, `>>`, `<<`) and `**`, the conditional expression `?:`, and
   `number | bigint` parameters appear in most candidates, and no step plans them. (a) Record them as the run's
   findings only; (b) open a ticket now on whether step 4 takes any of them. Recommendation: (a); the M006 run gives
   the counts a ticket would need.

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

## Answer (proposed)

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
| R1   | `return` before the end                                                                          | never (port)                                  |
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
