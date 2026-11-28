# The conditional expression

Type: grilling
Status: resolved
Blocked by: 35

## Decision brief

Written 2026-11-28 by Claude from this ticket's own body; last revised 2026-11-28. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

Folded after the oracle round of 2026-11-28 on seven entries. Each of the seven passed its
`oracle-reviewer` gate on round 2, after the repairs under `## Errata`.

### What is already settled

Items 5 to 8 are Claude's resolutions from the round (the sources settle them or leave nothing to choose); each oracle
mark is kept.

1. `?:` gets a ticket of its own, and the other two gaps of that row are findings of the run. Lars, 2026-11-28, on
   [ticket 35, "Real-world programs for the verifier"](35-real-world-programs-for-the-verifier.md): "T35R4: OK".
2. A port removes the refusal by rewriting the expression as `if`/`else` with an assignment, so `?:` blocks no function
   for good (ticket 35).
3. The first slice already takes `&&` and `||`, which stop early and so mean the conditional connectives
   ([ticket 31, "The GCL grammar"](31-the-gcl-grammar.md)); they guard partial terms
   ([ticket 09, "The number model"](09-the-number-model.md)).
4. One entry gives a value-choosing expression a meaning: Hoare's case discrimination in _Notes on Data Structuring_
   yields a value, its limbs expressions of one type and each selector value met exactly once (§3.1, per the
   oracle, stated; gated in ticket 35); his axioms use an if-then-else that yields a value (§12, stated by use). _Hints_
   counts the conditional expression among the advances over assembly code (§6, stated). _The Emperor's Old Clothes_
   names it (p.4, stated; gated in ticket 35); that the lecture approves of it is the oracle's inference there. Dahl and Hoare's programs use one with no rule
   (stated).
5. No entry asked gives a conditional expression a rule, a definedness condition or a word on nesting, and none objects
   to one (an absence each oracle observed, within the parts it read; see the table).
6. The rule exists for the statement form. For an alternative of two commands whose guards negate each other, the
   weakest precondition is "the guard and the first command's, or its negation and the second's" (_A Discipline of
   Programming_ Ch.5; EWD372, 1973, which states it for the if-then-else statement; stated). In this repository's notation, for `x = c ? a : b` lowered to that
   alternative with one assignment per guard: `wp = D(c) cand ((c ∧ wp(x := a, R)) ∨ (¬c ∧ wp(x := b, R)))`, where `D`
   is the domain condition that Ch.4 of the same work puts in front of a guard (stated). Writing the lowered form's rule
   out is Claude's step.
7. Only the condition and the chosen branch need be defined, once the expression is lowered to that alternative: a
   command whose guard is false places no demand through its statement (_A Discipline of Programming_ Ch.4, stated).
   This is also what JavaScript runs, and what `&&` and `||` already mean in the first slice (item 3). _Predicate
   Calculus and Program Semantics_ would need both branches total (the oracle's inference from Ch.3 and Ch.7); the
   subset left that regime when it took partial terms under the conditional connectives (ticket 09).
8. Both branches have one type, `bigint` or `boolean` (limbs of one type: _Notes on Data Structuring_ §3.1, stated).

### The reframing

The ticket asked for a rule for an expression. The round found none in any entry, within the parts each oracle read
(the limits are under the table below), and found the same practice in three of them: a choice between values is taken
to code as an alternative with an assignment under each guard (Morgan Ch.4; Gries Ch.14; _A Discipline of Programming_
Ch.8; stated, as practice). None of the three argues against the expression form: an absence each oracle observed,
within the parts it read. And all four uses in ticket 35's functions are the whole operand of a `return` (measured, see the body).
So the question is no longer "what is the rule for `?:`" but "does `lower` take `?:` where it is a whole right side,
and write the alternative for the programmer".

### What the decision turns on

In statement position `?:` needs no new form in the calculus: `lower` writes the two-guard alternative, and items 6 to
8 follow from rules the subset already has. Anywhere else (inside a larger expression, a guard, a contract call) it
needs an expression form of its own with a definedness formula that no entry states; every oracle that offered one
marked it as its inference. Each construct added to `lower` also widens the unverified lowering, the spec's first risk
(Claude's reading).

### What each source gives

Limits: Morgan, Gries, the EWD manuscripts and _Predicate Calculus and Program Semantics_ were read in part (the body
names the parts); each "none" and each "never" below is an absence the oracle observed within what it read.

| Source                                     | Has a value-choosing expression                                                                                              | A rule or definedness condition for it                                                                         | Statement or expression                                                                                                                    |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| _Notes on Data Structuring_                | Uses if-then-else in an example (§4.1) and in axioms (§12), stated by use; never defines it (an absence the oracle observed) | None; chosen limb only is the oracle's inference from one law                                                  | Allows both (§3.1, stated)                                                                                                                 |
| Gries, _The Science of Programming_        | In the reasoning notation only (§4.1, §5.1, stated); none in programs                                                        | None; chosen branch only is the oracle's inference                                                             | Derives a choice of value as an alternative command (Ch.14, stated); never weighs it against an expression                                 |
| Morgan, _Programming from Specifications_  | None in programs; values by cases in the mathematics (Ch.9, Ch.10, stated)                                                   | None; every expression denotes some value (Ch.6, stated)                                                       | Codes a choice of value as an alternation (Ch.4, stated, as practice); never weighs it against an expression                               |
| _A Discipline of Programming_              | None                                                                                                                         | None; the two-guard alternative's rule (Ch.5, stated)                                                          | Codes a choice of value by guarded commands (Ch.8, stated, as practice); never weighs it against an expression                             |
| EWD manuscripts                            | One two-guard alternative used as a value (EWD737, 1980; oracle's reading)                                                   | None; two-way selection's rule (EWD372, 1973, stated)                                                          | Selection is a statement (EWD372, stated)                                                                                                  |
| _Predicate Calculus and Program Semantics_ | None                                                                                                                         | None; both branches total is the oracle's inference (Ch.3, Ch.7)                                               | Rejects limiting assignments to invertible ones, partly because that forces an alternative construct for an absolute value (Ch.12, stated) |
| _Hints on Programming Language Design_     | Counts it an advance (§6, stated)                                                                                            | None; a new feature ideally comes with a simple proof rule (§12, stated; applying it to `?:` is Claude's step) | Statements judged by how far they keep the expression's structure (§7, stated)                                                             |
| Prior art (not gated)                      | LemmaScript, ACSL, SPARK, Dafny and Why3 have one (read; see the body)                                                       | Dafny and Ada evaluate the chosen branch only (read)                                                           | An expression form in each                                                                                                                 |

The store does not fall short for this decision: the absence is the finding, and the statement form's rule is stated.

### What only Lars can decide

1. **Whether the subset takes `?:`, and when.** (a) At step 4, with the wider control. (b) After ticket 35's run, as one
   of its findings. (c) Never: the port by `if`/`else` stands.
   - Ruling: (a), Claude's recommendation. Lars, 2026-11-28: "T40R1: OK".
2. **Where it may stand.** (a) Only as the whole operand of a `return`, of an assignment or of a `const` or `let`
   initialiser, lowered to the two-guard alternative; a branch may itself be a `?:`. (b) Anywhere an expression may
   stand, contract calls included, as an expression form of its own.
   - Ruling: (a), Claude's recommendation. Lars, 2026-11-28: "T40R2: OK".

Neither row involves an array, so the array form changes no option.

### What belongs to other tickets

[Ticket 35, "Real-world programs for the verifier"](35-real-world-programs-for-the-verifier.md) owns the run and its
baseline. [Ticket 41, "Loop exits"](41-loop-exits.md) is the other construct that run exposed.

## Question

No step of the roadmap admits the conditional expression `c ? a : b`. Should the subset take it, and at which step?
If so: what is its weakest-precondition rule in this repository's notation, what must hold of the condition and of
each branch for the expression to be defined, and may it nest?

Opened by Claude on 2026-11-28 while resolving
[ticket 35, "Real-world programs for the verifier"](35-real-world-programs-for-the-verifier.md). Lars, 2026-11-28,
answered "T35R4: OK" to the recommendation: a ticket now for `?:` only, and the other two gaps of that row (bitwise
operators with `**`, and `number | bigint` parameters) recorded as findings of the M006 run.

## What is known

- Ticket 35 counts `?:` among the refusal reasons of its 20 real functions (its refusal code R5), in 4 of them by
  Claude's reading of each function; no verifier has run on them yet.
- A port removes the refusal by rewriting the expression as `if`/`else` with an assignment, so `?:` blocks no
  function for good. It decides how many functions pass unmodified and how many edits a port lists.
- Ticket 35's run sets a baseline: the share of the set that is proved, which later runs are held to (ticket 35,
  row 3). Whether `?:` is admitted before that run changes where the baseline starts (Claude's inference).
- The store has a source for an expression that chooses a value: Hoare's _Notes on Data Structuring_ (1972) has a
  case discrimination that yields a value, and Hoare's _Hints on Programming Language Design_ (1973) and _The
  Emperor's Old Clothes_ (1981) name the conditional expression (per the oracle, ticket 35, The oracle round; each
  gate passed). _A Discipline of Programming_ has a conditional conjunction (same round). No rule for `?:` has been
  asked for yet.
- The array form does not bear on this ticket: the expression involves no array (Claude's inference).

## The four uses (2026-11-28)

Measured by Claude from the published packages (unpkg, the versions ticket 35 pins): each of the four functions that
ticket 35 marks R5 uses `?:` once, as the whole operand of its final `return`, with `bigint` branches and a comparison
as the condition. None nests one, and none places one inside a larger expression, a guard or a call.

| Function                         | The `return`                          | Read from                                                        |
| -------------------------------- | ------------------------------------- | ---------------------------------------------------------------- |
| `max`, `bigint-mod-arith` 3.3.1  | `(a >= b) ? a : b`                    | `src/ts/max.ts`                                                  |
| `toZn`, `bigint-mod-arith` 3.3.1 | `(aZn < 0n) ? aZn + n : aZn`          | `src/ts/toZn.ts`                                                 |
| `mod`, `@noble/curves` 2.4.0     | `result >= _0n ? result : b + result` | `src/abstract/modular.ts`                                        |
| `floorDiv`, `extra-bigint` 1.4.1 | `x >= 0n ? x / y : (x - y + 1n) / y`  | the published `index.js`; the package ships no TypeScript source |

So a `?:` taken only as a whole right side removes R5 from all four. Whether each then passes unmodified depends on
its other refusal codes.

## Oracle round (2026-11-28)

One question per entry, on an expression that chooses one of two values by a condition: whether the work has one, when
it is defined, any rule for it, nesting, and any preference for the statement form. Each block is the oracle's answer in
Claude's words; "stated", "inferred" and "an absence the oracle observed" are the oracle's marks. Every block passed its gate on round 2 (2026-11-28).

### Hoare, _Notes on Data Structuring_ (1972)

The oracle read the whole entry, so each absence covers the work as the store holds it.

- The work uses an if-then-else expression that yields a value: in a date-validity example (§4.1), and through the
  axioms for array update (§12.4) and for sets (§12.5). Stated, by use.
- It never introduces, names or defines that form, and never says the Boolean case is a special form of the
  value-yielding case discrimination of §3.1. An absence the oracle observed. That a case discrimination over a Boolean
  selector would behave like it, and that its meaning is the usual one, are the oracle's inferences.
- No rule says when either form is defined, and nothing is said of undefined limbs. An absence the oracle observed. The
  work does name many partial operations (§7.1, §12.1, §12.3, §12.5, §12.6; stated).
- One set law in §12.5 has a limb that is undefined in exactly the case where the condition picks the other limb, so the
  author reads the conditional as needing only the chosen limb defined. The oracle's inference from that one law.
- No axiom or proof rule covers either form, and the work has no axiom for assignment at all. An absence the oracle
  observed. The nearest thing is an abbreviation by substitution for the discriminating `with` construct on a union
  value, which the work says holds for its expression variant too (§12.3, stated).
- Nothing is said on nesting (an absence the oracle observed). The examples place an if-then-else expression inside a
  statement condition and as an operand of a set operation (§4.1, §12.5, stated by example). No example nests one case
  expression in another (an absence the oracle observed).
- The work states no preference between the statement form and the value-yielding form (an absence the oracle
  observed); §3.1 allows both (stated).

### Morgan, _Programming from Specifications_ (second edition, 1994)

Limit: the oracle read the book's index, Ch.2, 3, 4, 6, 9, 10, 13, 14, 15, 18, 20, 23 and two appendices; thirteen
parts were not opened, so each absence holds for the parts read only.

- The work has no conditional expression: its terms are variables, constants and function applications (Ch.2), and its
  own index sends every if-then-else entry to alternation, a statement. An absence the oracle observed, in the parts
  read.
- `if`/`then`/`else` is shorthand for a two-branch alternation with a guard and its negation (Ch.4, stated).
- A value chosen by cases appears in the mathematical layer: the element of a sequence with one index replaced
  (Ch.10), function overriding (Ch.9), one equation per tag (Ch.15). Stated. None appears in program text (an absence
  the oracle observed, in the parts read). A propositional law in the appendix of
  laws is the one the work names for a definition by cases: a disjunction of two guarded cases equals a conjunction of
  two implications (stated).
- Every expression denotes some value and its evaluation terminates; a division by zero is some number the reader does
  not know (Ch.6, stated). Where a target language's operator really fails, the assignment is code only after an
  assumption that the operand is in range (Ch.6, stated). So under the work's convention the question of which branch
  must be defined does not arise; it would under a strict compiler (the oracle's inference).
- No law covers an assignment or postcondition holding such an expression (an absence the oracle observed, in the
  parts read). The weakest precondition of an assignment is the postcondition with the expression substituted (Ch.23,
  stated). That the two together give "the condition implies the postcondition with the first branch, and its negation
  implies it with the second" is the oracle's inference, not the work's.
- Nothing on nesting such expressions (an absence the oracle observed, in the parts read); a law merges an alternation
  nested in another into one (Ch.18, stated, about statements).
- No discussion of expression against statement (an absence the oracle observed, in the parts read). The work
  takes its maximum example to code as an alternation with an assignment in each branch (Ch.4, stated); the oracle saw
  no value choice coded otherwise in the parts read. That it treats choosing between values as control flow in code is the oracle's inference.

### Gries, _The Science of Programming_ (1981)

Limit: the oracle read Ch.4, 5, 9, 10, 14 and two appendices, seven of the entry's 28 parts, so each absence holds for
those parts only.

- Value-choosing expressions appear in the work's reasoning notation only. It explains the conditional connectives by
  if-then-else expressions (§4.1), glosses the absolute value with one (an appendix), and defines an array changed at
  one position by two guarded cases (§5.1). Stated. That last form is for definitions and proofs; programs never hold
  it (§9.3, stated).
- The programming notation has no value-choosing expression; choice in programs is the alternative command (Ch.10). An
  absence the oracle observed, in the parts read.
- No definedness rule for a conditional expression (an absence the oracle observed, in the parts read). The conditional
  connectives take three values, and a false left operand of the conjunction, or a true left operand of the
  disjunction, settles the result even when the right operand is undefined (§4.1, stated). Since the work glosses them
  by if-then-else, the conditional it has in mind needs only the condition and the chosen branch defined: the oracle's
  inference.
- The weakest precondition of an assignment joins, by the conditional conjunction, a well-definedness predicate for the
  right side and the postcondition with the expression substituted; that predicate is left informal, and the small
  grammar an exercise defines it over has no conditional expression (§9.1, stated). The alternative command by contrast
  needs every guard well defined (Ch.10, stated).
- No rule for an assignment whose right side is an if-then-else (an absence the oracle observed, in the parts read).
  The work does split a predicate over the changed array on whether the two indices are equal, and uses that split to
  compute preconditions of element assignments (§5.1, §9.3, §9.4, stated): the split-on-condition rule, for the array
  case expression only (the oracle's reading).
- Array changes may be stacked, the last-written pair winning (§5.1, stated). Nothing on nesting if-then-else
  expressions (an absence the oracle observed, in the parts read).
- The work never weighs a conditional expression against an alternative command (an absence the oracle observed, in
  the parts read). It derives "the larger of two" as an alternative command with one assignment per guard, and prefers
  guarded commands because equal operands then need no arbitrary pick (Ch.14, stated).

### Dijkstra, _A Discipline of Programming_ (1976)

The oracle read every chapter of the entry, so each absence covers the work as the store holds it.

- The work's language has no conditional expression and no case form that yields a value; every if-then-else in the
  text is a statement. An absence the oracle observed. Values defined by cases appear only in the work's own
  mathematics, for instance the array after one element changes (Ch.11, stated).
- No definedness rule for such an expression (an absence the oracle observed). For an assignment whose right side may
  be partial, the weakest precondition is the right side's domain condition joined by the conditional conjunction to
  the postcondition with the expression substituted; the domain conjunct usually goes unwritten (Ch.4, stated). A guard
  is presumed evaluable; where one is not, a guard-domain condition goes in front, joined the same way (Ch.4, stated).
- A command whose guard is false places no demand through its statement (Ch.4, stated). That an expression form would
  therefore need only the condition and the chosen alternative defined, and the formula for it, are the oracle's
  inference.
- No rule for an assignment or postcondition holding such an expression (an absence the oracle observed). For an
  alternative of two commands whose guards are each other's negation, the weakest precondition is "the guard and the
  first command's, or its negation and the second command's", which the work links to Hoare's meaning for the
  if-then-else statement (Ch.5, stated). That substituting a conditional expression and splitting on its condition
  gives exactly that form, for total operands, is the oracle's inference.
- Nothing on nesting such expressions (an absence the oracle observed). On statements, the work cautions that a case
  split multiplies the cases to consider (Ch.14, stated).
- The work never weighs the statement form against a value-choosing expression (an absence the oracle observed). The
  author came to distrust the two-branch if-then-else statement because one arm acts as a default (Ch.27, stated). A
  note says that with a maximum function as a primitive, one assignment would have been enough (Ch.8, stated). That the
  work accepts an expression-level function where the language has one, and argues nowhere against a value-choosing
  expression, is the oracle's reading.

### Hoare, _Hints on Programming Language Design_ (1973)

The oracle read the whole paper, so each absence covers the paper as the store holds it.

- The conditional expression comes up once: ALGOL 60 extended the arithmetic expression with it, and the paper counts
  that among the advances over assembly code (§6, stated). The reasons it then gives are for expressions in general:
  they embody structuring principles, such as a whole whose meaning follows from its parts, parts understood
  independently, a narrow interface, and a structure visible in the text (§6, stated). The paper never applies those
  principles to the conditional form by name; that they cover it is the oracle's reading.
- §7 names ALGOL 60's conditional statement, not the conditional expression (stated); ticket 35 reads it the same way.
- Nothing on when a conditional expression is defined, on evaluating only the chosen branch, or on nesting conditional
  expressions (an absence the oracle observed). Subexpressions may themselves be complex, the same analysis applying
  inside each, which the paper presents as a strength (§6, stated).
- Statements are a departure from the expression that updating the environment makes unavoidable, to be judged by how
  far they keep the expression's structuring principles (§7, stated). The paper never compares a conditional statement
  with a conditional expression (an absence the oracle observed). That it leans toward expressions wherever no update
  is needed is the oracle's inference.
- For a new language feature the paper sets requirements, among them that it leaves no trap a compile-time check
  cannot catch and, ideally, comes with a simple proof rule (§12, stated). It also lists side effects of function
  calls as a defect that undoes much of the benefit of expressions (§10, stated). Applying either to `?:` is Claude's
  step, not the paper's.

### Dijkstra and Scholten, _Predicate Calculus and Program Semantics_ (1990)

Limit: the oracle read the preface, Ch.1 to Ch.5, Ch.7, Ch.9, Ch.10, Ch.12 and the subject index; Ch.6, Ch.8 and
Ch.11 were not opened, so each absence holds for the parts read only.

- The work has no conditional expression and no conditional connectives; its Boolean operators are all total, and its
  index lists neither. An absence the oracle observed, in the parts read.
- A theorem of the Boolean calculus equates two forms, "(not P, or Q) and (P, or R)" and "(P and Q), or (not P and
  R)" in the oracle's letters, included because the shape recurs in the semantics of loops (Ch.5, Ch.9, stated). That
  both express a Boolean choice is the oracle's inference; the work names no such operator.
- Every function is total, and the right side of an assignment may be neither partial nor multivalued, so that the
  two predicate transformers stay total functions of the postcondition (Ch.3, Ch.7, stated). That a conditional
  expression would then need its condition and both alternatives total, with no place for "only the chosen branch", is
  the oracle's inference.
- No special rule (an absence the oracle observed, in the parts read). For an assignment both transformers yield the
  postcondition with the expression put in place of the variable (Ch.7, stated).
- Nothing on nesting (an absence the oracle observed, in the parts read).
- The work never weighs a value-choosing expression against an alternative construct (an absence the oracle observed,
  in the parts read). It uses an assignment with a maximum operator and notes its symmetry (Ch.7, stated), and it
  rejects a ban on information-destroying assignments partly because the programmer would then write an alternative
  construct where an absolute value could be assigned directly, which only moves the complication into the program
  text (Ch.12, stated). That it treats the two forms as interchangeable is the oracle's inference.

### Dijkstra, EWD manuscripts

Limit: the oracle read 18 manuscripts in full (EWD372, 413, 418, 472, 550, 581, 592, 597, 636, 737, 813, 816, 821,
835, 1060, 1237, 1239, 1300); about 25 others, mostly essays, were not read, so each absence holds for those 18 only.

- None of them defines, names or discusses a conditional expression as part of an expression language. An absence the
  oracle observed, in the manuscripts read.
- One guarded alternative stands where a value is expected: the recursive definition of a quantified count has, on its
  right side, a two-guard alternative whose guards negate each other and whose arms are numbers (EWD737: A notational
  alternative for quantification, 1980; stated, without comment by its author). That this is a value-yielding case
  expression in guarded-command notation is the oracle's reading.
- Selection is a statement: the rule for a two-way selection says its precondition holds where the condition is true
  and the first branch's holds, or where it is false and the second's does, and extends to any finite list of mutually
  exclusive alternatives (EWD372: A simple axiomatic basis for programming language constructs, 1973; stated).
- A law equates a conjunction of two guarded cases with a disjunction of them (EWD835: Lecture notes "Predicate
  transformers" (Draft), 1982; stated). That it works as a predicate-level if-then-else is the oracle's reading.
- No manuscript read says which arms of a conditional expression must be defined (an absence the oracle observed). A
  total predicate marks the states where an expression has a value; the weakest precondition of an assignment is that
  predicate joined by the conditional conjunction to the postcondition with the expression substituted; the two
  conditional connectives let the right operand be partial (EWD835, stated). That a value-yielding conditional would by
  analogy need the condition and the selected arm defined is the oracle's inference.
- No rule for an assignment or postcondition holding one, and nothing on nesting (an absence the oracle observed).
- No objection to value-choosing expressions and no weighing of them against guarded statements (an absence the oracle
  observed). Guards are unordered and an overlap leaves the choice open (EWD418, 1973; EWD472, 1975; stated); that a
  deterministic conditional in value position cannot model that openness is the oracle's reading. With a maximum
  primitive one assignment would do (EWD413: The formal treatment of some small examples, c. 1974; stated). Large
  savings in length come from structural measures such as fewer case splits (EWD1300: The notational conventions I
  adopted, and why, 2000; stated); that this favours total operators over explicit conditionals is the oracle's
  reading.

## Prior art (2026-11-28)

Not oracle material. Lars: "When the oracle doesn't hold an opinion, consider prior art as inspiration."

- LemmaScript takes `c ? a : b` and lowers it to an `if c then a else b` expression for both of its backends, Lean and
  Dafny (read: its `SPEC.md` at commit `0716641`, the expression table). For Lean it keeps the conditional as it is
  where a Boolean simplification would lose what the termination check needs (same file).
- ACSL's logic has the ternary `c ? p : q`, and SPARK writes a conditional expression `(if A then B)` where other
  languages write an implication (read by the researcher of ticket 31, "The GCL grammar":
  `.scratch/research/31-gcl-prior-art.md`).
- Dafny has `if c then a else b` with a mandatory `else`; its reference manual says only the selected expression is
  evaluated and accepts a division guarded by the condition, and its examples use the form in `requires` and
  `decreases` clauses (read by a researcher agent, 2026-11-28: Dafny Reference Manual, the section on the if
  expression).
- Ada 2012, which SPARK builds on, evaluates at most one of the dependent expressions, allows an `elsif` chain, and
  lets the `else` go only for a Boolean; SPARK's user guide uses the form in a postcondition (read: Ada 2012 Reference
  Manual 4.5.7; SPARK user guide, specification features). Not confirmed from a primary source: that SPARK proves a
  branch's run-time checks under that branch's condition only.
- Why3's terms have `if`/`then`/`else` with a mandatory `else`, and chains nest (read: its syntax reference). Not
  confirmed: how it treats a branch's definedness.
- All of these are expression forms, usable anywhere a term is; none is limited to a whole right side.

## Candidate answer

Claude's, not decided, and not checked against any source: admit `?:` at step 4 with `bigint` or `boolean` branches
of one type, defined when the condition is defined and the chosen branch is defined, with the rule that the
postcondition holds of the first branch under the condition and of the second under its negation. An oracle round on
the entries above comes before any row goes to Lars.

After the round (Claude's, not decided): take `?:` at step 4 only where it is the whole operand of a `return`, of an
assignment or of an initialiser, and have `lower` write the two-guard alternative. The brief's items 6 to 8 give the
rule, the definedness condition and the branch types for that form.

## Answer

Decided by Lars on 2026-11-28, one row at a time, and by Claude from the gated sources where they leave nothing to
choose (the brief's items 5 to 8).

1. **The subset takes `?:` at step 4, with the wider control.** "T40R1: OK".
2. **It stands only as a whole right side.** It may be the whole operand of a `return`, of an assignment or of a
   `const` or `let` initialiser, and a branch may itself be a `?:`. Anywhere else (inside a larger expression, a guard,
   a call's argument, a contract call) `lower` refuses it with a position. "T40R2: OK".
3. **`lower` writes the two-guard alternative.** `x = c ? a : b` becomes an alternative with the guards `c` and `¬c`
   and one assignment under each; a branch that is a `?:` becomes a nested alternative. The calculus gets no new
   form. Its rule is the alternative's: `D(c) cand ((c ∧ wp(x := a, R)) ∨ (¬c ∧ wp(x := b, R)))`, in this
   repository's notation (the rule for two negating guards: _A Discipline of Programming_ Ch.5, and EWD372, 1973;
   writing it out for the lowered form is Claude's step).
4. **Only the condition and the chosen branch need be defined**, as JavaScript runs it and as the alternative's rule
   gives it.
5. **Both branches have one type**, `bigint` or `boolean`; a mismatch is refused.

What changes: the spec's "Later" list names the form, for step 4. The agreement test covers it like any other
lowering. In ticket 35's set, refusal code R5 no longer applies to the four functions that carry it; whether each then
passes unmodified depends on its other codes.

What is left open: a conditional expression as a form of its own, anywhere an expression may stand, as Dafny, Why3,
SPARK and ACSL have it. No entry of the store states a definedness rule for one. It can be added later without breaking
this answer, and a use that this answer refuses in ticket 35's run or in the lint run is the evidence that would
reopen it.

## Errata

Repairs after the first gates of 2026-11-28, each made in the brief and in the body where both held the claim.

- Brief, settled item 4: §12 no longer stands behind the case discrimination's three properties; it is cited for the
  if-then-else used in the axioms (gate on _Notes on Data Structuring_).
- Brief, table row for _Notes on Data Structuring_: §4.1 is an example and not an axiom, and "never defines it" is
  marked as an absence.
- Body, block on _Notes on Data Structuring_: "the authors" became "the author", and "no example nests one case
  expression in another" is marked as an absence.
- Brief, settled item 6: the domain condition is cited to Ch.4 by name, not as "the same chapter" (gate on _A
  Discipline of Programming_); EWD372 is said to state the rule for the if-then-else statement (gate on the EWD
  manuscripts).
- Brief, the reframing: "none in any entry" carries its parts-read limit, and "none argues against the expression" is
  marked as an absence (gate on Gries).
- Brief, settled item 4: _Hints_ is said to count the conditional expression an advance (stated), and the approval
  inference is tied to _The Emperor's Old Clothes_ alone; the _Hints_ table row's proof-rule cell carries "ideally",
  its "stated" mark and the note that applying it to `?:` is Claude's step (gate on _Hints_).
- Brief, table row for _Predicate Calculus and Program Semantics_: the last cell names what Ch.12 rejects, a limit of
  assignments to invertible ones, and keeps "partly" (gate on that work).
- Morgan, body block and table row: "only in the mathematical layer" is split into the stated examples and an observed
  absence in program text; "always" is gone, the maximum example being what Ch.4 states; the row's last cell says "as
  practice" and that the work never weighs the two forms (gate on Morgan).
- Brief, table rows for Gries and _A Discipline of Programming_: the last cell carries its "stated" mark and says the
  work never weighs the statement form against an expression. The EWD manuscripts row's last cell gained its "stated"
  mark.
