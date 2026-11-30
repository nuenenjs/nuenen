# Map: the package composition

Label: `wayfinder:map`

## Destination

A spec of what Nuenen builds first: the npm packages, their boundaries and
dependencies, the representation of programs and predicates, the number model, how checking works at compile time and
at run time in Node.js and the browser, the role of language models, and the toolchain. It is ready for
`pstack:architect` to turn into types and signatures, and every claim it makes about Dijkstra's or another author's
method rests on an oracle answer. Proposed by Claude on 2026-11-22; Lars confirms or redraws it. Reached on
2026-11-23 as [`spec.md`](spec.md), after Lars resolved the proposals with the oracle's recommendations. Narrowed on
2026-11-23 to the packages: the Claude Code plugin has [its own map](../claude-plugin/map.md) (Lars: "Extract a
second map for the Claude plugin"). Turned into build specs on 2026-11-23: [the first slice](../first-slice/spec.md)
(steps 1 to 3) and [the structured-programming lint package](../structure-lint/spec.md).

## Notes

- Domain: Dijkstra's methods (structured programming, weakest preconditions and predicate transformers, guarded
  commands, formal program derivation) brought to JavaScript and TypeScript. Vocabulary: `GLOSSARY.md`.
- Skills every session reads: `lars-mode`; `mattpocock-skills:domain-modeling` for words and ADRs; the ticket-type
  rules in `references/agent-workflow.md`, Wayfinder. A question about a source goes to the `oracle` agent, never to
  the web.
- Lars's directions for this effort (2026-11-21 and 2026-11-22, his words in the session, summarised): it runs in
  Node.js and the browser; Babel or Vite plugins, a custom runtime on `node:vm`, Anthropic's Sandbox Runtime (`srt`) or
  something else, Web Workers and Wasm are all on the table; a runtime agent with structured output and tool use, such
  as the browser's Prompt API with a polyfill and a server-side small-model fallback, a "System One" model in the
  browser and on the server, and the browser's task APIs; lint rules for a JavaScript subset in the spirit of JSLint,
  and JSCheck; simulation as in Simula; TLA+ and pstack's formal-verification and statechart skills; the relation to
  test-driven development and the Transformation Priority Premise; `BigInt` instead of treating `number` as an integer
  or a real; Bombadil and Antithesis as prior art; LemmaScript is liked, annotation comments are not; and a
  combination of a production API, ESLint rules and a test API.
- Toolchain is decided after the packages (Lars, 2026-11-22: "Before you decide on the toolchain, we should decide on
  the packages and plugins though."). His standing preferences: Nx, TypeScript and ESLint, on current pre-releases;
  the Node.js built-ins (`node:test`, `node:assert/strict`, `node:bench`) unless something speaks for Vitest and its
  `bench` fixture, for example Vitest Browser Mode; StrykerJS with lz-node-test's runner, plugins and mutators.
- Input, not a decision: a Command Code session ran a five-candidate design arena on 2026-11-22 without oracle access.
  Its synthesis is `.scratch/arena/SYNTHESIS.md` (git-ignored; overlap
  check against the store: clean). Tickets weigh it as one proposal among others.
- Also input, not a decision: the same Command Code session built six packages on its branch
  `design/arena-proposals` and finished its planned work at `37b0907` on 2026-11-22 (Lars: "The Command Code branch
  has completed its planned work"). It is not merged: Lars, 2026-11-23: "The Command Code branch should only serve as
  inspiration. The wayfinder map will steer our direction." Archived on 2026-11-23 as the tag
  `archive/command-code-arena` and the branch deleted (Lars: "Preserve the branch: OK", "Switch the main checkout back
  to main: OK"); its soundness fixes and ADRs are harvested into [the first slice](../first-slice/spec.md).
- This effort's AFK run of 2026-11-22 logs its calls in [`decision-log.md`](decision-log.md).
- On 2026-11-23 each of the six proposals was put to the oracle (eight consults, Lars: "For each of the proposals, ask
  the oracle"). Each proposal's "Revised after the oracle review" section supersedes its first answer where they
  differ; the gists below describe the first answers. The reviews are condensed in
  `.scratch/research/oracle-review-*.md`.

## Decisions so far

- Ticket 05, [Toolchain facts](issues/05-toolchain-facts.md): TypeScript 7.0.2 is `latest` and 7.1 is in beta, and the
  workspace now lints through typescript-eslint's experimental tsgo backend on 7.1 beta and type-checks with 7.1 beta;
  ESLint 10.15 has no next major; `node:bench` arrived in Node.js 26.9 and runs reliably from 26.12, so the workspace
  requires 26.12 and published packages require Node.js 26 (Lars); StrykerJS can mutate under Vitest Browser Mode
  (Lars, against its docs); lz-node-test is pinned from a checkout, not npm.

- Ticket 15, [Compare with the Command Code branch](issues/15-compare-with-the-command-code-branch.md): the two agree on every
  core decision; recommendation: the branch's tested packages as the base, grafting this map's division operators,
  `gcl` notation, thunk contracts, seeded interpreter, fast-check sampler and QuickJS sandbox; lint default and
  nonlinear terms open for Lars. Updated at the finished branch `37b0907`: a trial merge into `main` had no conflicts
  and passed 20 of 21 tasks on the new toolchain, the 21st needing the oracle store. Superseded on 2026-11-23: the
  branch is inspiration only, and the packages follow [`spec.md`](spec.md).

- Ticket 10, [Compile time and run time](issues/10-compile-time-and-run-time.md) (resolved 2026-11-23): types check shapes,
  ESLint checks structure and notation, a check command and the test API decide obligations, run-time guards check
  runs and erase; no compiler plugin, no custom runtime, the solver optional, QuickJS as the optional sandbox.

- Ticket 04, [Runtime AI and execution platforms](issues/04-runtime-ai-and-execution-platforms.md) (narrowed to execution):
  QuickJS in Wasm is the measured sandbox for both runtimes; `node:vm` escapes; Workers give parallel checking; z3 is
  39 MB of Wasm (40 MB unpacked) and one check at a time per instance.

- Ticket 03, [Verification and testing prior art](issues/03-verification-and-testing-prior-art.md): specifications as values,
  fast-check as the solver-free checker, bundler erasure without compiler plugins, type-level parsing only for string
  literals, Standard Schema for validating tag holes.
- Ticket 08, [How programs and predicates are written](issues/08-how-programs-and-predicates-are-written.md) (resolved
  2026-11-23): programs and predicates as data with a typed builder; a `gcl` tag desugaring to it with schema-validated
  holes and an ESLint rule for its text; call-shaped contracts for ordinary functions; no comments.
- Ticket 12, [The structured-programming lint subset](issues/12-the-structured-programming-lint-subset.md) (resolved
  2026-11-23): one entry and one exit per construct, boolean guards, strict by default with named opt-ins; structure rules
  and semantic rules in two packages.
- Ticket 13, [Simulation and TLA+](issues/13-simulation-and-tla.md) (resolved 2026-11-23): a seeded interpreter that can also
  explore every guard choice in small state spaces; fast-check for random exploration; TLA+ export only in the plugin.

- Ticket 01, [Admit the later works](issues/01-admit-the-later-works.md): 13 EWD manuscripts admitted as one collection; three
  books and four scanned manuscripts wait on conversions from Lars. Since then, on 2026-11-23: the four manuscripts,
  EWD1060 and all three books were admitted (`references/oracle-store.md`).
- Ticket 06, [Spike: one contract, three surfaces](issues/06-spike-one-contract-three-surfaces.md): one contract value serves
  production checks, a lint rule and sampled tests, but function predicates cannot be proved, and TypeScript cannot
  see a tagged template's text; the proof surface needs programs as data. Narrowed by ticket 16, "How far proof
  reaches ordinary TypeScript": a closure cannot be proved, but its source can, inside a subset.
- Ticket 16, [How far proof reaches ordinary TypeScript](issues/16-how-far-proof-reaches-ordinary-typescript.md) TypeScript in
  a verifiable subset is proved through the `lang-typescript` package and ships as written; the `cli` package installs
  the `dijkstra` command (renamed `nuenen` by ticket 27). Confirmed by Lars.
- Ticket 17, [Check the spec against the three books](issues/17-check-the-spec-against-the-three-books.md): the spec agrees
  with the books; five refinements folded in; "variant" stays.
- Ticket 18, [Arrays in the calculus and the verifiable subset](issues/18-arrays-in-the-calculus-and-the-subset.md): read-only
  `bigint` arrays proved in a spike; `BigInt64Array` accepted as a second read-only form (Lars).
- Ticket 19, [Recursion and unbounded choice](issues/19-recursion-and-unbounded-choice.md): no source in the store gives a
  recursion rule; both stay out of the first slice.
- Ticket 21, [Test runner, browser testing and benchmarks](issues/21-test-runner-browser-testing-and-benchmarks.md): Vitest 5 in
  Node.js and Browser Mode.
- Ticket 22, [Mutation-testing setup](issues/22-mutation-testing-setup.md): StrykerJS with its Vitest runner, one config file
  per environment, a never-cached `mutate` target.
- Ticket 23, [The solver in a browser](issues/23-the-solver-in-a-browser.md): z3 works on an isolated page; it stays optional,
  loaded on demand.
- Ticket 24, [The cost of `bigint`](issues/24-the-cost-of-bigint.md): 6.7 to 20 times `number` on two of three
  algorithms; the number model stays.
- Ticket 20, [The shape of contract calls](issues/20-the-shape-of-contract-calls.md) `requires`, `ensures`,
  `invariant`, `variant`, `forall`, `exists`; no `old`, parameters unassignable; `ensures` a statement; the check
  level `nuenenRuntimeChecks` (renamed by ticket 27) removes calls in production builds. Confirmed by Lars.
- Ticket 25, [Publishing and documentation](issues/25-publishing-and-documentation.md) one fixed version
  while 0.x, Conventional Commits, docs for newcomers and AI coding agents. Confirmed by Lars.
- Ticket 07, [Spike: a weakest-precondition calculator and a solver](issues/07-spike-wp-calculator-and-solver.md): programs as
  data give weakest preconditions that z3 proves or refutes in Node.js, with counterexamples replayable as tests;
  simple nonlinear obligations prove in milliseconds and hard ones run out the time budget; the solver is
  an optional add-on of 39 MB of Wasm (40 MB unpacked) that needs a cross-origin-isolated page in the browser.
- Ticket 09, [The number model](issues/09-the-number-model.md) (resolved 2026-11-23): `bigint` is the integer, `number` enters
  through a checked conversion with named refusals, bounded integers are ranges with obligations, Euclidean and
  truncating division under distinct names, reals only as solver symbols, no floating point in the first slice.
- Ticket 14, [Derivation and test-driven development](issues/14-derivation-and-test-driven-development.md) (resolved
  2026-11-23): a refuted obligation is the next failing test; sampled postconditions are labelled checked, never proved;
  derivation comes before code and joins the lz-tdd cycle at the failing test; the premise and derivation are
  analogous, a plugin concern.

- Ticket 27, [The package family's name and mark](issues/27-the-package-familys-name-and-mark.md): packages named
  `@nuenen/<name>`, after Dijkstra's village, with Dijkstra in each README's first line; the command `nuenen`; the
  check level `nuenenRuntimeChecks`; the mark a turquoise-and-white split-window bus front with a Bombe drum as its
  badge, drawn when the documentation site needs it, after a trademark check. Confirmed by Lars.

- Ticket 02, [What the 1972 monographs offer the design](issues/02-what-the-1972-monographs-offer.md): sourced support for
  structured control (one entry, one exit), testing as not proof, levels of abstraction, `bigint`-like unbounded
  integers with checked conversions, reals only symbolic, class invariants, and simulation by coroutines; no calculus.

- Ticket 29, [The variant call for a lexicographic variant](issues/29-the-variant-call-for-a-lexicographic-variant.md)
  (resolved 2026-11-23): one `variant` call takes one or more arrow functions, most significant first; a refuted step
  reports both states, each component's values and the first component that changed and rose. Confirmed by Lars.

- Ticket 30, [Calls across modules and the callee's standing](issues/30-calls-across-modules-and-the-callees-standing.md)
  (resolved 2026-11-23): `nuenen check` reads a callee's contract calls from its `.ts` source through the resolved
  import; a call adds premise 7 naming each callee and its standing; "verified" holds transitively; a stale or missing
  callee manifest makes the caller not verified without failing the command; the manifest records each callee once per
  function with its contract digest. Confirmed by Lars.

- Ticket 31, [The `gcl` grammar](issues/31-the-gcl-grammar.md) (resolved 2026-11-24): `if`/`fi` and `do`/`od` with
  `[]` between guarded commands, `:=`, the words `and`, `or`, `not`, `cand`, `cor`, the arrows `==>`, `<==`, `<==>`,
  quantifier words, invariant and variant in braces before `do`; ASCII only in code, the symbols allowed in comments
  and docs through one tested table; the specification statement `x: [pre, post]`; holes take the notation's own kinds
  plus a `checked(schema, value)` wrapper. Confirmed by Lars.

- Ticket 32, [Element assignment](issues/32-element-assignment.md) (resolved 2026-11-28): stores go in place into a
  local array only, a `bigint[]` grown with `push` or a zero-filled `BigInt64Array`, with no spread copy and no `with`
  store; a function may return either array form with `ensures` over the result; `push` and `pop` ship with element
  assignment on `bigint[]`, slicing and the other copy-returning methods are refused; each store is proved in range
  and also checked at run time. Parameters stay unassignable. Both array forms stay, the typed one by default, and
  each later question says where `bigint[]` would change an option. Confirmed by Lars.

- Ticket 43, [Logical constants](issues/43-logical-constants.md) (resolved 2026-11-30): a logical constant is a kind
  of its own in the builder, `constant('X')`, refused in code and read in every obligation as holding for every
  value; a specification statement's postcondition names a starting value with `entry(x)`, after Morgan's initial
  variable; both ship in M001, with every decider and the interpreter. There is no `con` block: Dijkstra and Gries
  admit no statement that fails conjunctivity, so a value established partway is a local assigned once, a recorded
  departure from Morgan. The glossary gains "logical constant" and "entry value". Decided by Lars row by row.

## Not yet specified

Graduated on 2026-11-23 into tickets 16 to 26. Ticket 28, [Exact decimals](issues/28-exact-decimals.md), opened on
2026-11-23, waits for the first slice to ship.

- Mitigating the Lean costs that ticket 33, "The LemmaScript exporter and a second prover", measured, deferred by Lars
  on 2026-11-30 ("*Later* (deferred item), look into mitigating the Lean issues"): keep the 13 GB setup opt-in, but
  have it locally on this machine and in CI; research running Lean natively on Windows on ARM64, locally and in CI;
  and when the plugin, which writes proof hints, is built. Lars expects nothing can change what a failure says.
  Measured 2026-11-30: Dafny 4.11.0 runs natively on this machine as the `dafny` .NET tool (an ARM64 executable on the
  ARM64 .NET SDK) with z3 4.12.6's `arm64-win` release, verifying a probe and refuting its wrong method; the release
  zip of Dafny is x64 only. Lean 4.36.0 and elan 4.4.0 publish `linux_aarch64` builds but no Windows ARM64 build, so
  native Lean here means an ARM64 Linux container or WSL2 (not yet run); a Windows ARM64 build from source has no
  upstream issue or release and is unmeasured.
  Plan, Lars, 2026-11-30, on Claude's recommendations ("1-2: OK"): after M001's define phase, first check whether
  LemmaScript's Lean output needs Mathlib, whose prebuilt cache may not match a fork build; only if a native Lean still
  pays off, install MSYS2 with its ARM64 clang packages, build Lean on a local branch of a lean4 clone with MSYS2's
  ARM64 toolchain in place of lean-llvm, and fork lean4 under Lars's account once that build works.

Opened on 2026-11-23 for the parts of steps 4 to 6 that the Nuenen program's charter waits on (Lars: "Opening the
wayfinder tickets: OK"):

- Ticket 29, [The variant call for a lexicographic variant](issues/29-the-variant-call-for-a-lexicographic-variant.md).
- Ticket 30, [Calls across modules and the callee's standing](issues/30-calls-across-modules-and-the-callees-standing.md).
- Ticket 31, [The `gcl` grammar](issues/31-the-gcl-grammar.md).
- Ticket 32, [Element assignment](issues/32-element-assignment.md).
- Ticket 33, [The LemmaScript exporter and a second prover](issues/33-the-lemmascript-exporter-and-a-second-prover.md).
- Ticket 34, [The recursion rule's unsourced half](issues/34-the-recursion-rules-unsourced-half.md).
- Ticket 35, [Real-world programs for the verifier](issues/35-real-world-programs-for-the-verifier.md).
- Ticket 36, [Real code bases for the lint run](issues/36-real-code-bases-for-the-lint-run.md) (Lars: "Bars that need
  your call later: Can we resolve these as wayfinder map tickets after these tickets?").
- Ticket 37, [Useful beyond integer algorithms](issues/37-useful-beyond-integer-algorithms.md) (same ruling).

- Ticket 33, [The LemmaScript exporter and a second prover](issues/33-the-lemmascript-exporter-and-a-second-prover.md)
  (resolved 2026-11-28): the exporter is built in step 6, pinned to LemmaScript, with Dafny; Lean runs beside it as an
  opt-in Nx target and CI job outside `npm run check`, never the reason a program counts as proved, reported as "not
  proved by Lean" and as covering `print` and LemmaScript's translation only. Whether the exporter handles a
  `BigInt64Array` is owed at step 6's build. Confirmed by Lars.

- Ticket 34, [The recursion rule's unsourced half](issues/34-the-recursion-rules-unsourced-half.md) (resolved
  2026-11-28): recursion ships at step 6, crediting EWD372 for assuming the function's own contract at a call and
  Morgan Ch.13 for the falling variant, with the soundness argument and the locals clause credited as ticket 39
  narrowed them, and a note that Dijkstra gave no termination rule for recursion; the variant is a `variant` call among the opening
  contract calls, after `requires`; direct recursion only, and a recursive function without a variant is refused.
  Confirmed by Lars.

- Ticket 37, [Useful beyond integer algorithms](issues/37-useful-beyond-integer-algorithms.md) (resolved
  2026-11-28): step 5's verdict is yes when the subset proves a fixed list of ten programs over read-only arrays and
  refutes a faulty variant of each, in both array forms, with no `unknown` and no obligation at the 10 s timeout; the
  report gives invariant reworks, contract lines against code lines and median solver time. The run on ticket 35's
  real functions follows the verdict, and a threshold, if any, is set afterwards to the share it proves. If the
  verdict is no, the packages ship for integer programs, the array steps wait, and a ticket decides on the cause. The
  bar is this project's own; no store entry gives one. Confirmed by Lars.

- Ticket 35, [Real-world programs for the verifier](issues/35-real-world-programs-for-the-verifier.md) (resolved
  2026-11-28): the verifier is measured on 20 published npm functions, once, in M006, after step 5's verdict; the
  share proved becomes a baseline that later runs must not fall below. The ported MIT functions are fixtures in the
  private fixtures project with a `NOTICE`, each reported as a port with its edits and the origin of its contract;
  the one LGPL-3.0 function is a pinned development dependency with a port in its own LGPL-licensed folder. The setup
  is reproducible for CI and contributors. Bitwise operators, `**` and `number | bigint` parameters are findings of
  the run; `?:` goes to ticket 40. Confirmed by Lars.

- Ticket 36, [Real code bases for the lint run](issues/36-real-code-bases-for-the-lint-run.md) (resolved
  2026-11-28): the lint rules are run on four code bases, this workspace's tooling, the packages' own source, and
  `eemeli/yaml` and `colinhacks/zod` fetched at pinned commits by a committed script and never committed. The run
  records counts, a judged sample of up to 20 reports per rule and code base in four classes, and what each named
  opt-out removes. It is a recorded result that fails only when a rule throws, repeated in CI as a report. The
  workspace adopts `@nuenen/lint` in the milestone that builds it. The ban on a loop `break` stays, documented with
  both Gries's and Morgan's treatment; reopening it is ticket 41's question. Confirmed by Lars.

- Ticket 39, [Mutual recursion](issues/39-mutual-recursion.md) (resolved 2026-11-28): call cycles stay refused in
  the first version. When they are admitted, every function in a cycle carries a `variant` of the same length,
  compared lexicographically, with a rank as a constant component; a narrowing chosen by this project of Nipkow
  2002, §5.2. The docs credit the termination order to Nipkow 2002, §5.2, and parameters, locals and the call-effect
  clause to von Oheimb 1999, §3.3; only joining the two is this project's own. Confirmed by Lars.
- Ticket 38, [Mutable array parameters](issues/38-mutable-array-parameters.md) (resolved 2026-11-28): changing an
  array parameter in place is not in the first version, and its design is recorded. The type annotation marks it:
  `ReadonlyBigInt64Array`, a compile-time type of Nuenen's own, and `readonly bigint[]` are read-only, and the plain
  types may be stored into, so step 5 uses `ReadonlyBigInt64Array` and refuses a plain `BigInt64Array` parameter from
  the first version. The entry value is a constant bound by an `entry` contract call. `lower` writes a no-shared-storage
  condition, proves it inside the subset and guards it at entry, in production builds too; an adaptation of Hoare
  1971's condition on a call's arguments. Decided by Lars row by row.
- Ticket 40, [The conditional expression](issues/40-the-conditional-expression.md) (resolved 2026-11-28): the subset
  takes `c ? a : b` at step 4, only as a whole right side: the operand of a `return`, of an assignment or of an
  initialiser. `lower` writes the two-guard alternative with one assignment per guard, so the calculus gets no new
  form, only the condition and the chosen branch need be defined, and both branches have one type. No store entry
  gives a conditional expression a rule or objects to one; the rule used is the two-guard alternative's. An expression
  form of its own stays open. Decided by Lars row by row.
- Ticket 41, [Loop exits](issues/41-loop-exits.md) (resolved 2026-11-29): the verifier admits a `return` outside
  loops, with a second postcondition for the return, and one exit per loop by `break` or `return`, with the invariant
  needed at the loop head only; a second exit, a labelled `break` and `continue` stay refused. The lint follows: one
  exit per loop is allowed and a second is reported. Grounded in Roberts, Soloway, Bonar and Ehrlich, Knuth, Morgan and
  Huisman and Jacobs; it departs from Gries, and the docs say so. The rules are this project's own. Ticket 36's run
  counts admitted and refused exits apart, and the roadmap sets the step. Decided by Lars row by row.

Opened on 2026-11-28 from ticket 32 (Lars: "T32R2 follow-up: OK"):

- Ticket 38, [Mutable array parameters](issues/38-mutable-array-parameters.md).

Opened on 2026-11-28 from ticket 35 (Lars: "T35R4: OK"):

- Ticket 40, [The conditional expression](issues/40-the-conditional-expression.md).

Opened on 2026-11-28 from ticket 36 (Lars: "T36R5: OK"):

- Ticket 41, [Loop exits](issues/41-loop-exits.md).

Opened on 2026-11-30 from the step 5 spec (Lars: "2: OK"):

- Ticket 42, [Shared memory under a read-only array](issues/42-shared-memory-under-a-read-only-array.md).

Opened on 2026-11-30 from M001's intent (Lars: "2: OK. Open, prepare, and claim that ticket now."):

- Ticket 43, [Logical constants](issues/43-logical-constants.md).

## Out of scope

- Ticket 11, [Dijkstra and language models](issues/11-dijkstra-and-language-models.md): deferred by Lars on 2026-11-22 until the
  core packages exist; the AI parts of the runtime research left with it.
- Ticket 26, "The plugin's shape": ruled out by Lars on 2026-11-23 under the same deferral; the plugin waits until the
  packages are designed, built and verified. Moved to the Claude Code plugin map as its ticket 01,
  [The plugin's shape](../claude-plugin/issues/01-the-plugins-shape.md).
