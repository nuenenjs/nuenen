# Spec: the wider subset, control, arithmetic and calls

Label: `ready-for-agent`

Written on 2026-11-30 by Claude from the composition map (`tracker/composition/map.md`), its resolved tickets and the
design spec (`tracker/composition/spec.md`), which this spec does not replace. It covers step 4 of the design spec's
order of work: wider control and arithmetic, calls through contracts, lexicographic variants, and `notation`. Where
the two differ, the design spec wins and this spec gets corrected. It assumes everything [the first
slice](../first-slice/spec.md) (steps 1 to 3) delivers. Lars, 2026-11-30, approving Claude's recommendations that
steps 4, 5 and 6 get one spec each and that this spec's test seams are the two the first slice already uses: "1-2:
OK".

## Problem Statement

After the first slice, a TypeScript developer can prove a function only if it is written in a very small subset:
`while`, a braced `if`, one `return` at the end, and integer arithmetic without division. Real integer code does not
look like that. It divides and takes remainders, rejects bad input with a guard clause at the top, counts with a
`for` loop, chains `else if`, picks a value with `c ? a : b`, leaves a search loop as soon as it finds its answer, and
calls other functions, in the same file or imported from another. Each of these is refused today, so the developer
must rewrite working code into a shape the checker accepts before getting any result, and a function that calls
another cannot be proved at all. Some loops also end for a reason no single decreasing number captures, such as a
server that drains a queue while its retry count may rise. And a library developer who builds program values directly
has only the typed builder, which is verbose next to the guarded command notation the method is written in.

## Solution

The verifiable subset grows. `lower` admits truncating `/` and `%` on `bigint` with their definedness conditions,
`else if`, the counted `for`, `throw` as abort, a `return` outside loops (so guard clauses at the top of a body), one
exit per loop by `break` or `return`, and the conditional expression as a whole right side. Each new form lowers to
the guarded commands the calculus already has, so `check` gains no new statement kind. A call to a contracted
function is proved through the callee's contract alone: the caller proves the callee's precondition for the arguments
and assumes its postcondition for a fresh result. `nuenen check` reads an imported callee's contract from its `.ts`
source, and each proved result names every callee and its standing, so "verified" holds for everything a function
rests on. A loop's `variant` call takes one or more arrow functions, compared lexicographically, and a refuted step
says which component failed to fall. The `notation` package adds the `gcl` tagged template, an ASCII notation for the
same program values with holes that carry values, never text.

## User Stories

### Arithmetic

1. As a TypeScript developer, I want `/` and `%` on `bigint` admitted, so that integer code that divides can be proved
   as written.
2. As a TypeScript developer, I want `/` and `%` read as JavaScript runs them, truncating toward zero, so that the
   proof is about the arithmetic that runs.
3. As a TypeScript developer, I want every division and remainder to carry the obligation that its divisor is not
   zero, so that a missing precondition comes back refuted at the zero divisor instead of being proved on an
   unspecified value.
4. As a TypeScript developer, I want the docs to say where truncating and Euclidean division disagree, so that I state
   the sign preconditions my function needs.

### Wider control

5. As a TypeScript developer, I want `else if` admitted, so that a chain of cases needs no nesting by hand.
6. As a TypeScript developer, I want guard clauses at the top of a function admitted, so that early input checks stay
   readable and still prove.
7. As a TypeScript developer, I want a `return` anywhere outside a loop admitted, with every path required to meet the
   postcondition, so that early returns are proved, not refused.
8. As a TypeScript developer, I want one exit per loop, by `break` or by `return`, so that a search loop can stop where
   it finds its answer.
9. As a TypeScript developer, I want the loop's invariant needed only at the loop head, not at the exit, so that an
   exit costs no second invariant.
10. As a TypeScript developer, I want a second exit from one loop, a labelled `break` and `continue` refused with their
    positions and the reason, so that I know the exit belongs in the loop condition.
11. As a TypeScript developer, I want the counted `for` admitted, with its invariant and variant at the head of its
    body as for `while`, so that a counting loop needs no rewrite.
12. As a TypeScript developer, I want assignment to a `for` counter inside its body refused, so that the counter moves
    only in the update clause.
13. As a TypeScript developer, I want a `throw` after the boundary check read as abort, so that a throw is proved
    unreachable under the precondition or reported as refuted.
14. As a TypeScript developer, I want `c ? a : b` admitted as the whole operand of a `return`, an assignment or an
    initialiser, with a branch that may itself be a `?:`, so that a value choice reads as I would write it.
15. As a TypeScript developer, I want a `?:` anywhere else (inside a larger expression, a guard, a call's argument, a
    contract call) refused with its position, so that I know to lift it to a whole right side.
16. As a TypeScript developer, I want only the condition and the chosen branch of a `?:` to need be defined, so that the
    proof agrees with how JavaScript evaluates it.
17. As a TypeScript developer, I want a `?:` whose branches differ in type refused, so that one name never holds both a
    `bigint` and a `boolean`.

### Calls through contracts

18. As a TypeScript developer, I want a call to a contracted function in the same module proved through the callee's
    contract, so that I can prove a function that calls another without inlining it.
19. As a TypeScript developer, I want a call to a function imported from another `.ts` module proved the same way, so
    that calls are useful beyond one file.
20. As a TypeScript developer, I want the caller to prove the callee's precondition with my arguments, and the failure
    reported at the call's position, so that a bad argument is found where it is passed.
21. As a TypeScript developer, I want a bare package import, an import that resolves to a `.d.ts`, a default or
    namespace import, and an import cycle refused with their reasons, so that I know which calls cannot be read.
22. As a TypeScript developer, I want a callee contract that names anything but the callee's parameters and its result,
    or whose predicates do not lower, refused, so that the caller never assumes a postcondition it cannot read.
23. As a TypeScript developer, I want a recursive call refused until recursion ships, so that no function is proved by
    assuming its own contract without a variant.
24. As a TypeScript developer, I want every proved result with a call to list "each callee meets its contract" as a
    premise, naming each callee by module and name with its standing, so that I see what the proof leans on.
25. As a reviewer, I want a function called verified only when every obligation is proved and every callee is verified
    in a fresh manifest, so that "verified" holds for everything the function rests on.
26. As a TypeScript developer, I want a missing or stale callee manifest to make the caller not verified without
    failing the command, so that I can check a caller before its callees.
27. As a TypeScript developer, I want a stale manifest of a file the command was given to still fail the command, so
    that a proof never outlives its own code.
28. As a reviewer, I want each function's manifest to record each callee once, with its relative module path, exported
    name, contract digest and standing, so that a change to a callee's contract makes the caller's manifest stale.
28a. As a library developer, I want a call through a contract as a statement of the calculus, so that a program value I
    build directly can call a contracted function and `check` proves it by the same rule.

### Lexicographic variants

29. As a TypeScript developer, I want one `variant` call to take one or more arrow functions, the first the most
    significant, so that a loop whose termination needs a tuple can be proved.
30. As a TypeScript developer, I want one arrow to mean today's variant, so that existing loops do not change.
31. As a TypeScript developer, I want each component required to be a natural number while the invariant and a guard
    hold, with no upper limit, so that the order is well founded.
32. As a TypeScript developer, I want a `variant` call with no argument, an argument that is not an arrow written in
    place, or a second `variant` call in one loop refused, so that a loop has exactly one variant.
33. As a TypeScript developer, I want a refuted step to report the state before and after it, each component's value in
    both, and the component to blame (the first that changed, which rose, or that none fell), so that I see why the
    tuple failed to decrease.
34. As a TypeScript developer, I want a refuted bound to report the component that went negative, so that I know which
    part of the tuple needs a stronger invariant.

### The `gcl` notation

35. As a library developer, I want a `gcl` tagged template that builds the same program values as the builder, so that
    I can write a program in the method's notation.
36. As a library developer, I want `if`/`fi`, `do`/`od` with `[]` between guarded commands, `:=` with several names,
    blocks with declared locals, assertions, and the specification statement, so that the notation covers what the
    builder does.
37. As a library developer, I want the words `and`, `or`, `not`, `cand`, `cor`, the arrows for implication,
    consequence and equivalence, and the quantifiers `forall`, `exists`, `count`, `sum` and `prod`, so that predicates
    read as the method writes them.
38. As a library developer, I want a mix of connectives in one chain, a chain of implications, and a quantifier without
    its range refused, so that no grouping is ever guessed.
39. As a library developer, I want each repetition to carry its invariant and variant in labelled braces before `do`,
    and a `do` without them refused, so that every loop in the notation is checkable.
40. As a library developer, I want ASCII only in the notation's code, with each symbol the books print refused and the
    ASCII form named, so that I can type every program.
41. As a library developer, I want one published, tested table from each ASCII form to one symbol, so that docs and
    comments can show the symbols consistently.
42. As a library developer, I want holes to carry values (a statement, an expression, a `bigint`, a `boolean`, a
    subrange type, a variant), never a string or a `number`, so that no text is ever spliced into a program.
43. As a library developer, I want each hole checked against its position's kind as a Standard Schema object, and my
    own schema joined through a `checked` wrapper, so that a bad hole fails with an issue that names its index.
44. As a library developer, I want each call site parsed once, so that a template in a loop costs one parse.
45. As a library developer, I want a syntax error to carry its text part and offset, thrown on the first call at a bad
    site, so that I find the mistake at once.
46. As a TypeScript developer, I want a lint rule that parses each `gcl` template's text and reports at the error's
    source column, so that I see a notation error in my editor.
47. As a library developer, I want a name used both as an integer and as a boolean reported at its second use, so that
    a kind error never reaches the checker.

### Summed variants and whole-trace tests

48. As a library developer, I want a summed variant for a repetition of several guarded commands, built from one
    measure per command with positive weights, so that a loop whose commands each make their own progress can be
    proved to end.
49. As a library developer, I want a summed variant to give each command the obligations that its own measure falls by
    at least one and that no other command raises it, so that a refutation names the command at fault.
50. As a library developer, I want sampled tests to offer whole traces as a second mode beside each guarded command's
    own obligations, so that a test can run a program value from a generated entry state to its end.

## Implementation Decisions

- Packages changed in this step: `lang-typescript` (the wider subset, the contract reader, the callees' contracts as
  an argument to `lower`), `calculus` (the call statement, lexicographic variants and their obligations), `check` (the
  lexicographic report and premise 7), `cli` (resolving imports, the manifest's callee records, "verified"), `contracts` (the arity of
  `variant`), `testing` (the agreement test over the new forms), and `lint-calculus` (the `gcl` text rule). Built in
  this step: `notation`. Dependencies follow the design spec's table; `notation` depends on `calculus` and a Standard
  Schema validator chosen by the user.
- Every new source form lowers to statements the calculus already has. The calculus gains no new statement kind for
  `else if`, `?:`, the counted `for` or `throw`. One acceptance function still serves `lower` and the `verifiable`
  rule, so the rule widens exactly as `lower` does.

### Arithmetic

- Truncating `/` and `%` on `bigint` lower to the calculus's truncating `quot` and `rem`, which match JavaScript
  (ticket 09, "The number model"). Each emits its definedness condition, the divisor not zero, in guards as well as
  assignments. Under the weakest liberal precondition an undefined expression counts as success (EWD835, per ticket
  09), so a partial-correctness result never rules out division by zero.
- In the `gcl` notation `/` is exact division and `div` and `mod` are Euclidean (ticket 31, "The `gcl` grammar"); in
  TypeScript `/` is truncating. The docs of both say so where the two meet (Claude's note).
- Still refused: compound assignment, `++` and `--`, `number` literals, bitwise operators and `**`.

### Wider control

- `else if` lowers to a nested alternative.
- A `return` outside any loop takes the rule of ticket 41, "Loop exits", form 1: the weakest precondition takes a
  second postcondition for a return, the function's postcondition with the result replaced by the returned value; a
  statement with no `return` ignores it; and the body must establish the function's postcondition on every path. A
  guard clause at the top of a body is this form. `lower` may check the rule against the equivalent body that moves the
  statements after each guarded `return` into an `else` branch, which gives the same precondition (Claude's inference,
  ticket 41).
- One exit per loop, by `break` or `return`, takes ticket 41's form 2: the variant is positive while the guard holds;
  on the path that goes round, the body keeps the invariant and lowers the variant; the exit path establishes the
  loop's postcondition after a `break` and the function's after a `return`, with the exit condition defined; and the
  invariant with the negated guard gives the goal. The invariant is needed at the loop head only. A second exit from
  one loop, a labelled `break` and `continue` stay refused.
- The rules of both forms are this repository's own, not a source's; the docs say the verifier departs from Gries,
  who grants no exit, and credit the sources ticket 41's answer names (Roberts, Soloway, Bonar and Ehrlich, Knuth,
  Morgan, Huisman and Jacobs) for the grounds.
- Ticket 41 leaves the step for each form to the roadmap. This spec places both in step 4: form 1 because step 4's
  guard clauses need it, form 2 because it is wider control and ticket 35's search functions need it (Claude's
  placement). The roadmap may move form 2 to a later milestone without changing anything else here.
- The counted `for` lowers to its initialiser followed by a repetition whose body ends with the update. Its `invariant`
  and `variant` calls sit at the head of its body, as for `while`. Assignment to the counter inside the body is
  refused. With an exit, the update runs only on the path that goes round, so the variant must fall across the body
  and the update together (Claude's reading).
- A `throw` after the boundary check lowers to abort, whose weakest precondition is false, so a reachable `throw` is
  refuted. The boundary check's own throws stay the precondition, as in the first slice.
- The conditional expression `?:` follows ticket 40, "The conditional expression": it stands only as the whole operand
  of a `return`, of an assignment or of a `const` or `let` initialiser, and a branch may itself be a `?:`. `lower`
  writes the two-guard alternative, the condition and its negation, with one assignment under each; a nested `?:`
  becomes a nested alternative. The rule is the alternative's (_A Discipline of Programming_ Ch.5, and EWD372, per
  ticket 40): the condition defined, and under each guard the weakest precondition of its assignment. Only the
  condition and the chosen branch need be defined. Both branches have one type, `bigint` or `boolean`. Anywhere else
  it is refused with its position.
- Still refused: `do...while`, `switch`, destructuring other than the swap, an `if` without braces.

### Calls through contracts

- The call rule is the value-parameter form of _The Science of Programming_ Ch.12 (per tickets 19 and 30): the caller
  proves the callee's precondition with the arguments substituted, and assumes the callee's postcondition for a fresh
  result name with the parameters replaced by the arguments. Its two conditions hold in the subset because parameters
  are never assigned and only the fresh result name is written back (Claude's inference, ticket 30).
- `calculus` gains the call statement the design spec lists among its statements: a call through a contract, holding
  the callee's precondition and postcondition over its parameters and result, the arguments and the fresh result name.
  Its weakest precondition is the rule above. `lower` writes each admitted call as this statement, and a library
  developer can build one directly; `check` proves it as it proves any statement.
- A callee's contract is its `requires` and `ensures` calls and its boundary check. It may name only the callee's
  parameters and its result, and its predicates must lower; otherwise the call is refused. This is narrower than Ch.12
  and is this project's choice (ticket 30).
- `lang-typescript` gains a function that reads a contract from a module tree and a function node. `lower` takes the
  contracts of the callees as an argument, so `lang-typescript` and `check` still read no files. A callee in the same
  module is read from the same tree.
- `cli` resolves each named import of a call with TypeScript's module resolution and the project's tsconfig, parses the
  callee's file, and reads its exported function's contract. A bare package import, an import that resolves to a
  `.d.ts`, a default or namespace import, and an import cycle are refused with their reasons (ticket 30, "Calls across
  modules and the callee's standing").
- A recursive call, direct or through a cycle, is refused in this step; recursion is step 6 and call cycles stay
  refused after it (ticket 39, "Mutual recursion").
- Where a call may stand in an expression is not decided by any ticket. Claude's reading, to confirm in
  `pstack:architect`: as for `?:`, a call stands as the whole operand of a `return`, an assignment or an initialiser,
  and a call anywhere else is refused with its position, so each call gets one fresh result name and no evaluation
  order inside an expression matters.
- Premise 7: every proved result with a call adds "each callee meets its contract", listing each callee by module and
  name with its standing: verified, or not verified with the reason (an obligation refuted, unknown or refused; checked
  only, outside the subset; no manifest; a stale manifest).
- Verified: a function is verified when every obligation is proved and every callee is verified in a fresh manifest
  (the glossary's Verified). A missing or stale callee manifest makes the caller not verified and does not fail the
  command; a stale manifest of a file in the command's input still fails it.
- The manifest records, per function, each callee once however many calls it makes: the callee's relative module
  path, exported name, contract digest and standing. A caller's manifest is stale when its own source digest or a
  callee's contract digest changes.
- The vocabulary, the manifest's contents and the stale-manifest behaviour are this project's own (ticket 30).

### Lexicographic variants

- One `variant` call takes one or more arrow functions, the first the most significant (ticket 29, "The variant call
  for a lexicographic variant"). One arrow is the first slice's variant. The arity check for contract calls reads "one
  or more arrow arguments" for `variant` only.
- `lower` refuses a `variant` call with no argument, an argument that is not an arrow written in place, and more than
  one `variant` call in a loop. The subset gains no array literal.
- The calculus's variant ranges over tuples of natural numbers under the lexicographic order. The loop theorem of
  _Predicate Calculus and Program Semantics_ Ch.9 holds for any well-founded order (per the design spec). Obligation 4
  becomes every component a natural number while the invariant and a guard hold, with no upper limit; obligation 5
  becomes a lexicographic decrease on each step.
- A refuted step reports the state before and after it, each component's value in both, and the component to blame:
  the first whose value changed, which rose, or, if none changed, that nothing fell. A refuted bound reports the
  component that went negative.
- `contracts` runs a multi-arrow `variant` at the check level `'all'` as it runs a single one.

### Summed variants and whole-trace tests

- A summed variant is a program value: a function that combines one measure per guarded command, with positive
  weights. It emits the cross-command obligations rather than adding the measures: each command's measure falls by at
  least one under that command and does not rise under any other (ticket 08, "How programs and predicates are
  written", EWD592 as that ticket cites it; the combining function is the ticket's design). It reaches TypeScript
  source only through `notation`'s variant hole and the builder; `lower` writes no summed variant.
- `testing` gains whole traces as a second property-test mode beside each guarded command's own obligations (the
  design spec, `testing`). This spec adds only the mode's existence; its generators and how far a trace runs are left
  to `pstack:architect`.
- Both items come from the charter's statement of step 4's decided part; Claude added them to this spec on
  2026-11-30 after the roadmap gate found them missing.

### The `notation` package

- The `gcl` tag follows ticket 31's grammar: statements `skip`, `abort`, concurrent assignment with `:=`, the
  specification statement, `if`/`fi` and `do`/`od` with `[]` between guarded commands, blocks that declare each local
  with its initial value, and assertions in braces; expressions with the words `and`, `or`, `not`, `cand`, `cor`, the
  arrows for implication, consequence and equivalence, relations, `+`, `-`, `*`, exact `/`, `div`, `mod`, `quot`,
  `rem`, and the quantifiers `forall`, `exists`, `count`, `sum` and `prod`. Its text is this project's own, built
  fresh from the ticket's grammar.
- Rules beyond the grammar, from ticket 31: one connective per chain; no chain of implications; a chain of
  equivalences is associative and is not read pairwise, and the docs declare the difference from a relation chain; a
  relation chain points one way and `!=` does not chain; a repetition carries its invariant and then its variant in
  labelled braces immediately before `do`, and a `do` without them is refused; a quantifier needs its range and its
  dummies are integers; an assertion is a statement separated by `;`; an integer has no suffix and no sign; there are
  no comments.
- Refused, each with the form to write: `&&`, `||`, `!`, `==`, `%`, an integer suffix, any backslash, and any
  non-ASCII character. The symbols the books print are refused in code; one published table, backed by a tested
  function, maps each ASCII form to one symbol for comments and docs (Lars, 2026-11-24: "Code syntax should use ASCII.
  Comments and documentation may use Unicode.").
- A name's kind, integer or boolean, follows from where it appears, and a name used as both is an error at its second
  use. This check runs after parsing.
- Holes stand for a statement, an expression or a type. A statement hole takes a builder statement; an expression hole
  takes a `bigint`, a `boolean` or a builder expression, a variant value included, which carries a summed or a
  lexicographic variant; a type hole takes a subrange type. A hole never takes a string or a `number`. Each position's
  kind check is a published Standard Schema object, so its failures are Standard Schema issues whose path is the hole's
  index; a user's own schema joins through a `checked` wrapper that takes the schema and the value.
- The tag caches each call site's parse tree in a weak map under the template's strings array and fills the holes into
  the cached tree on each call. One `parse` function reads the raw text parts; a position is a text part's index and an
  offset in it. A syntax error carrying that position is thrown on the first call at a bad site, and nothing is cached
  for it.
- The `lint-calculus` rule for `gcl` text selects the tag by name, runs the same `parse` on the raw text parts, and
  reports at the text part's start plus one plus the offset.
- Values the tag builds go through the `calculus` builder, so there is still one representation.

## Testing Decisions

- A good test drives a package through its public entry point and asserts what a user observes: per-obligation
  results, refusals with positions and reasons, premises, callee standings, manifest contents and exit codes. It never
  asserts an internal data structure, a private function or the order of internal calls.
- The seams are the two the first slice already uses (Lars, 2026-11-30: "1-2: OK"), plus `notation`'s own, below:
  1. **`npx nuenen check` on a source file**, with the result read per obligation. Acceptance fixtures here:
     - division: a function proved with `/` and `%` under a sign precondition, and the same function without its
       divisor precondition refuted at a zero divisor;
     - control: a guard clause, an early `return` inside an `if`, `else if`, a counted `for`, a search loop with one
       `break` and one with one `return`, a `?:` as each of the three whole right sides and nested, and a reachable
       `throw` refuted;
     - calls: a caller proved through a same-module callee; a caller whose argument breaks the callee's precondition,
       refuted at the call; a caller across two modules, verified with fresh manifests and not verified, with the
       command still passing, when the callee's manifest is missing or stale; a stale manifest of an input file failing
       the command; a callee's contract change making the caller's manifest stale; premise 7 listing each callee once
       with its standing; a program value built with the call statement, proved and, with a bad argument, refuted;
     - lexicographic variants: a two-component loop proved; a step where the first changed component rises, refuted
       with both states, each component's values and that component named; a step where nothing changes, refuted
       with "nothing fell"; a component that goes negative, refuted as a bound.
  2. **The acceptance function of `lang-typescript`**, which returns a refusal with its position. One test per refusal
     this step adds or keeps: a second exit from one loop, a labelled `break`, `continue`, assignment to a `for`
     counter, `?:` inside a larger expression, a guard, a call's argument and a contract call, `?:` branches of two
     types, a call outside a whole right side (if `pstack:architect` confirms that reading), a recursive call, a bare
     package import, a `.d.ts` import, a default and a namespace import, an import cycle, a callee contract naming
     anything but its parameters and result, a `variant` call with no argument, with a non-arrow argument, and twice in
     one loop, compound assignment and a `number` literal still refused.
- The `verifiable` rule must agree with `lower` on every fixture of seam 2, as in the first slice; it calls the same
  acceptance function.
- The agreement test of `testing` runs the real function and the interpreter on the lowered value for each new form,
  as for the first slice's forms; it is driven through seam 1's fixtures.
- `notation` is tested through a third seam, its own public behaviour: the `gcl` tag returns a program value, or
  throws a parse error that names its position. Its parser, hole checks and parse cache are reached only through the
  tag. Lars, 2026-11-30, approving Claude's recommendation of this seam over testing the tag through the other two:
  "1: OK".
- Every package tests with Vitest 5 in a Node.js project and a Browser Mode project on Playwright's headless Chromium;
  `cli` runs only in Node.js. StrykerJS with its Vitest runner mutation-tests each changed package once per checkpoint.
- Prior art: ticket 31's spike of the grammar's parser, 18 of 18 tests passing on Node.js 26.13.0, which builds a plain
  tree and has no kind check; ticket 35's table of refusal codes, whose R1 (by ticket 41's forms), R5 (by ticket 40),
  R7, R8 and R9 this step lifts.

## Out of Scope

- Step 5: read-only arrays (`readonly bigint[]` and `ReadonlyBigInt64Array`), bounded `forall` and `exists` contract calls, and the
  verdict on whether the subset is useful beyond integer algorithms (ticket 18, "Arrays in the calculus and the
  verifiable subset"; ticket 37, "Useful beyond integer algorithms"; ticket 38, "Mutable array parameters").
- After step 5's verdict, with no step yet: element assignment into local arrays (ticket 32, "Element assignment").
- Step 6: `print` and the use of the symbol table in printed output, the LemmaScript exporter with Dafny and Lean
  beside it (ticket 33, "The LemmaScript exporter and a second prover"), and direct recursion with a `variant` among the
  opening contract calls (ticket 19, "Recursion and unbounded choice"; ticket 34, "The recursion rule's unsourced
  half").
- Mutual recursion and call cycles, refused in the first version (ticket 39, "Mutual recursion").
- Several exits from one loop, labelled `break` and `continue` (ticket 41, "Loop exits", form 3, not taken).
- A conditional expression as a form of its own, anywhere an expression may stand (ticket 40, "The conditional
  expression", left open).
- A callee contract that names initial or final values beyond its parameters and result (ticket 30).
- Bitwise operators, `**`, and `number | bigint` parameters, which are findings of the real-world run, and that run
  itself, in M006 after step 5's verdict (ticket 35, "Real-world programs for the verifier").
- The lint run on real code bases and its count of admitted and refused exits (ticket 36, "Real code bases for the
  lint run"), and the structured-programming `lint` package, which has [its own spec](../structure-lint/spec.md).
- Never planned, as in the design spec: `number` arithmetic, mutable objects and aliasing, classes, `this`, closures
  over mutable state, `async`, exceptions as control flow, `any`, casts and the non-null `!`.
- Parsing TypeScript in a browser; floating point; exact decimals (ticket 28, "Exact decimals"); unbounded choice; the
  TLA+ exporter; language models; the Claude Code plugin, on [its own map](../claude-plugin/map.md).

## Further Notes

- Ticket 41 leaves the step for its two forms to the roadmap; this spec places both in step 4 (see Implementation
  Decisions). The roadmapper may move form 2.
- Risks carried from the design spec: the lowering is unverified and grows with every construct this step adds; the
  agreement test and the allowlist limit the risk but do not remove it.
- Claims about Dijkstra's and other authors' methods in this spec rest on the oracle answers cited in the design spec
  and tickets 09, 19, 29, 30, 31, 40 and 41; this spec adds none.
