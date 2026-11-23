# The `gcl` grammar

Type: grilling
Status: proposed
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. The order of authority. Lars, 2026-11-23: "Generally, oracle takes priority over aligning with prior art,
   especially where they conflict. When the oracle doesn't hold an opinion, consider prior art as inspiration." Items
   3 to 9 below rest on the books, each marking what is Claude's, and stand even where prior art spells them
   otherwise. Prior art informs only the rows in "What only Lars can decide".
2. The shape: a tag that desugars to the builder, holes that carry values and never text, one parse per call site, a
   lint rule for the text, unordered guard sets, brackets when conjunction and disjunction mix (ticket 8, "How
   programs and predicates are written").
3. All three books close the two constructs with reversed keywords, `if` ... `fi` and `do` ... `od`, put a guard, an
   arrow and a statement list in each guarded command, and put the box only between commands (_A Discipline of
   Programming_ Ch.4, _Predicate Calculus and Program Semantics_ Ch.7 and Ch.9, _The Science of Programming_ Ch.10
   and Ch.11, all stated). An empty set is allowed in Gries (Ch.10, Ch.11); Dijkstra and
   Scholten show an empty alternative, equal to abort, but never an empty repetition (Ch.7); Discipline requires at
   least one command and names the empty set's meaning only as a conditional aside (Ch.4). Blocks open
   with `begin` and close with `end` (Discipline Ch.10, stated; Gries §16.5, in use).
4. Assignment is `:=`; a concurrent assignment pairs a list of distinct targets with a list of expressions by position
   (Discipline Ch.4 and Ch.11, Gries §9.2, stated). The semicolon separates statements and does not end them (Gries
   Ch.8, stated; Discipline Ch.4, the oracle's inference).
5. A quantification is a bracketed quantifier, its dummy or dummies (one only in Discipline), a colon, the range, a
   colon and the term (all three, stated). Counting is a quantifier (Discipline Ch.18, Gries Ch.4). Minimum and
   maximum are functions in Gries (Appendix 2, stated); Discipline uses `min` with two arguments (Ch.16) and three
   (Ch.17), and in several formulas writes a minimum over a range in another layout (Ch.21). Leaving them out of the
   quantifiers follows Gries (Claude's choice). The range is required (first-slice spec, required test 4), a
   departure from Dijkstra and Scholten, who let a range of true be left out (Ch.5).
6. Binding power, tightest first: relations, then negation, then conjunction and disjunction on one level, then
   implication and consequence on one level, then equivalence, which is associative (_Predicate Calculus and Program
   Semantics_ Ch.1 and Ch.5, stated). The grammar binds a boolean `!=` as a relation, a departure noted under the
   grammar's rules. Gries ranks conjunction above disjunction (Ch.1, stated); ticket 8's bracket rule follows
   Dijkstra and Scholten.
7. The connectives are written as words: `and`, `or` and `not` are the word names Gries gives beside the symbols
   (Ch.1), `and` and `or` are also Discipline's (Ch.2), and `cand` and `cor` are words in both (Discipline Ch.4 for
   `cand`, Ch.16 and Ch.18 for `cor`; Gries §4.1). So `&&`, `||` and `!` are refused with the word to write, and in
   JavaScript `&&` would mean `cand` anyway. `/` is exact division (Discipline Ch.8, stated); `div`, `mod`, `quot` and
   `rem` are ticket 9's, "The number model".
8. Chained relations such as `0 <= i < n` appear in use in Discipline (Ch.17, Ch.19) and Gries (Ch.4, and expanded
   into conjunctions for arrays in Ch.5); neither states a general rule. Reading every chain as a conjunction is
   Claude's rule, consistent with that use.
   Assertions sit in braces (Discipline Ch.8, Gries Ch.6, stated).
9. A loop's invariant and variant stand in labelled braces immediately before `do`, invariant first (placement and
   order: Gries Ch.11 and Ch.22, stated, where it is advice on style), as `{ invariant: P } { variant: t }`. Requiring
   both is this project's rule (ticket 8); "variant" shortens the established term "variant function", which Dijkstra
   and Scholten use (Ch.9), where Gries speaks of a bound. Guabao, the nearest prior art, places them the same
   way. This retires the earlier proposal to put them after `do`.
10. A throwaway parser of the grammar parses the three examples and refuses the bad forms with positions: 18 of 18
    tests pass (measured, `.scratch/spikes/31-gcl-grammar/`).

### What the decision turns on

The books settle the structure and the connective words (item 7). The table shows where a JavaScript habit means
something else in the calculus; the open rows are equivalence, the box and the books' symbols:

| Concept     | The books                | JavaScript habit | Prior art                                  | Proposed       | Hazard the proposal avoids                   |
| ----------- | ------------------------ | ---------------- | ------------------------------------------ | -------------- | -------------------------------------------- |
| conjunction | a symbol, or the word    | `&&`             | `&&` (Dafny, Boogie), `&` strict (DTU)     | `and`          | `&&` stops early, which is `cand`, not `and` |
| equality    | `=`                      | `===`, `==`      | `==` (Dafny), `=` (DTU, Guabao)            | `=`            | `==` is loose in JavaScript                  |
| equivalence | a symbol, or `=` (Gries) | none             | `<==>` (Dafny, Boogie, ACSL)               | `<==>`         | none; prior art agrees                       |
| the box     | a small box symbol       | none             | `[]` (DTU, TLA+), `\|` (Guabao)            | `[]`           | `\|` reads as JavaScript's or                |
| remainder   | `mod`                    | `%`              | `%` Euclidean (Dafny), truncating (ACSL)   | `mod` or `rem` | `%` means a different thing in each tool     |
| symbols     | non-ASCII                | ASCII            | ASCII only (Dafny, after dropping Unicode) | ASCII only     | two spellings for each symbol                |

### What each source gives

| Source                                             | Position                                                                              | Gated             |
| -------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------- |
| _A Discipline of Programming_                      | Keywords, box, `:=`, `begin` blocks, braces, `A`/`E`/`N` quantifiers, `cand`, `/`     | pass, third gate  |
| _Predicate Calculus and Program Semantics_         | Binding powers, quantifier form, `if`/`fi` and `do`/`od`; no `cand`, no `div`         | pass, fourth gate |
| _The Science of Programming_                       | Keywords, word names, `cand`/`cor`, floor division, invariant and bound before a loop | pass, fifth gate  |
| Prior art, 12 tools (web and one local clone)      | ASCII spellings, Unicode, spec-statement forms, tagged-template holes                 | No                |
| Spike `.scratch/spikes/31-gcl-grammar/` (measured) | The grammar parses, positions point at the operator, one parse per call site          | No                |

The store falls short on four points, which are this project's own and where prior art was the input: the ASCII
spellings, Unicode, the specification statement (no book in the store gives one formal semantics as a statement;
Gries lets a command-comment carry a semi-formal precondition and postcondition, Ch.6 and Ch.22) and how a schema
meets a hole.

### What only Lars can decide

1. **Implication, consequence, equivalence, the box and the quantifiers in ASCII**: (a) `==>`, `<==` and `<==>`
   (Dafny, Boogie), `[]` for the box (the DTU toolkit, TLA+), and `forall`, `exists`, `count`, `sum`, `prod`
   (Dafny, Boogie, Why3), with `==` refused; (b) Gries's word name `imp` for implication (Ch.1) and his equality
   word for equivalence, with `<==` for consequence, which no book names in a word. Recommendation: (a), one family
   of arrows for all three. It departs from Lars's order of authority for implication and equivalence, where Gries
   holds a word for each, so it needs his yes.
   The books print the box and the quantifier letters as symbols; their letters `A`, `E`, `N` would collide with
   variable names.
2. **Unicode**: (a) ASCII only, the books' symbols refused with the ASCII form named; (b) both accepted, as Boogie
   does; (c) Unicode as the main form, as Guabao does. Recommendation: (a). Dafny accepted Unicode once and dropped
   it; accepting Unicode later is a minor release, dropping it a breaking one.
3. **The specification statement**: (a) `x, y: [ pre, post ]`, the frame first, as in Morgan's refinement calculus;
   (b) a hole-like bracket such as Guabao's `[! !]`, with pre and post taken from the assertions around it.
   Recommendation: (a), since the builder holds a pre and post of its own and a frame names what it may change; the
   form is labelled this project's own. Gries's semi-formal command-comment, which names the fixed variables, a
   precondition and a postcondition (Ch.6, Ch.22), is the nearest thing in the books and fits (a).
4. **A user's schema on a hole**: (a) only the notation's own kind checks, published as Standard Schema objects;
   (b) (a), plus a `checked(schema, value)` wrapper for a hole that needs the user's schema; (c) a schema map on the
   tag. Recommendation: (b). No tag in the prior art validates holes with a user schema; Lit's `css` restricts hole
   kinds and names the escape it offers, which (b) mirrors.
5. **The store**: (a) proceed on the current store; (b) curate Carroll Morgan's _Programming from Specifications_
   (2nd edition), which its author offers for private study on his Oxford page, for the specification statement's
   rules. Recommendation: (a) for this ticket, since the notation is a name and free to use; (b) when a ticket
   defines the statement's refinement rules.

Round table: every row is independent, so all five are round 1.

### What belongs to other tickets

- [Ticket 29, "The variant call for a lexicographic variant"](29-the-variant-call-for-a-lexicographic-variant.md):
  a lexicographic variant reaches the tag through a hole until it has a syntax.
- [Ticket 32, "Element assignment"](32-element-assignment.md): array reads and element assignment join the grammar in
  step 5.

## Errata

All from the `oracle-reviewer` gates of 2026-11-23; the commit that records them is the one adding this index.

- Brief item 3 and the Discipline consult: Discipline asks for at least one guarded command and gives the empty set's
  meaning only as a conditional aside (Ch.4); Gries allows the empty set, and Dijkstra and Scholten show only an empty
  alternative.
- Brief item 5 and the Discipline consult: `min` takes two arguments in Discipline Ch.16 and three in Ch.17, and Ch.21
  writes a minimum over a range in several formulas; "two-argument functions, not quantifiers, stated" is retired for
  that book.
- Brief item 5, the quantifier rule and the prior-art table: requiring a range is now declared as a departure from
  Dijkstra and Scholten, who let a range of true be left out (Ch.5).
- Brief item 6: binding powers cite Ch.1 with Ch.5; the boolean `!=` binding as a relation is now declared as a
  departure.
- Brief item 7: `cor` is Discipline Ch.16 and Ch.18, not Ch.4.
- Brief item 8: Discipline writes chained relations without stating how to read them.
- Brief item 9 and the grammar rules: Gries gives the placement and order as style advice; requiring both annotations
  is this project's, and "variant" shortens the established term "variant function", used by Dijkstra and Scholten
  (Ch.9), where Gries says bound.
- Row 1 and the Gries consult: Gries gives word names for the connectives, `not` included (Ch.1); "`not` is this
  project's own spelling" is retired.
- The store-falls-short line, row 3 and the Gries consult: Gries lets a command-comment carry a semi-formal
  precondition and postcondition (Ch.6, Ch.22); "no book gives one a notation" now reads "no formal semantics".
- The second example: replaced twice. The counting loop matched a loop in Gries Ch.10 and §16.3, and its first
  replacement, a search for the largest power of a base, repeats a Gries exercise (Ch.11, Ch.15, Ch.16). It is now a
  server draining two queues; the third example gained the quantifier.
- Brief items 3 and 8: Gries shows `begin` and `end` (§16.5) and chained relations (Ch.4, Ch.5) in use, without a
  rule; "stated" is retired for both.
- The Discipline consult: the block prefixes are private, inherited with a duty to initialise, and inherited without
  one.
- Brief row 1: "no book names equivalence in a word" is withdrawn; Gries's Ch.1 equality word serves as his
  equivalence, so option (a) departs from his words for equivalence as well as implication (Gries gate of
  2026-11-23).

## Question

Step 4 of [the spec](../spec.md) adds `notation`: a `gcl` tagged template that desugars to the `calculus` builder,
with holes validated by Standard Schema and the text parsed once per call site, plus a `lint-calculus` rule that checks
the template's text in the editor. Ticket 8, "How programs and predicates are written", fixed that shape, that guard
sets are unordered and that mixing conjunction and disjunction needs brackets. It did not fix the grammar. What is the
syntax for statements (skip, abort, assignment and concurrent assignment, composition, alternative, repetition, local
declarations, assertions, specification statements), guards, quantifiers with dummy, range and term, `cand` and `cor`,
the division operators, and holes? Which symbols are ASCII and which, if any, have Unicode forms?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (items 4j and 4k), after Lars's ruling "Opening the
wayfinder tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- Ticket 8: programs and predicates are data with a typed builder; the `gcl` tag desugars to it; holes are
  schema-validated; an ESLint rule checks its text; no annotation comments.
- The builder's forms are settled in step 1 (spec, `calculus`), so the grammar has a fixed target.
- The names of notations are free to use; a source's wording, headings and example programs are not (AGENTS.md, What
  you write). The grammar is this project's own text, informed by oracle answers on the notation the sources use.
- This is public surface, so it stays a proposal until Lars confirms it.

## Oracle consults (2026-11-23)

One consult per book, each asking which symbols and layouts the book uses, never its wording. Each copy in the store is
an unproofread conversion of scanned pages, so the oracles named several symbols by their role where the glyph was
damaged. Stated means the book says it; inferred means the oracle worked it out.

**_A Discipline of Programming_** (every chapter read, confidence 85/100):

- The alternative and the repetition close with reversed keywords, `if` ... `fi` and `do` ... `od`. A guarded command
  is a guard, an arrow and a statement list; it is not a statement on its own. A small box, read aloud as "bar",
  separates commands and appears only between them. The syntax asks for at least one command; an aside notes that an
  empty `if fi` would act as abort and an empty `do od` as skip, were it admitted (Ch.4). When a set spans several lines, each further command starts a new line with the box,
  its guard under the first guard; short sets sit on one line (inferred from the book's layout).
- `skip` and `abort` are keywords (Ch.4, stated).
- Assignment is `:=`. A concurrent assignment pairs a list of variables with a list of expressions of the same length
  by position, and the variables must differ (Ch.4 and Ch.11, stated).
- The semicolon composes statements and is associative (Ch.4, stated); it separates rather than ends them (inferred).
- Blocks open with `begin` and close with `end`. Their head names every variable the block uses, under six header
  words built from a variable or constant suffix and one of three prefixes: private; inherited with a duty to
  initialise; and inherited with no such duty. The head carries no types. A private
  variable is initialised exactly once, by a separate initialisation form that carries its type (`int` or `bool`),
  and never inside a repetition (Ch.10, stated).
- Assertions and comments sit in braces in the program text (Ch.8, stated).
- Quantification is a bracketed form: the letter `A` or `E`, the dummy, a colon, the range, a colon, the term. A
  counting quantifier `N` has the same shape (Ch.18). There is no summation quantifier. `min` appears as a function of
  two arguments (Ch.16) and three (Ch.17), and several formulas write a minimum over a range in another layout
  (Ch.21).
- `cand` is defined (Ch.4, stated); `cor` is used in assertions but never defined (Ch.16, Ch.18), and reading it as the
  dual is the oracle's inference.
- `div` halves a non-negative number in Ch.8, and `div` and `mod` are infix words later (Ch.19, Ch.20); `/` is exact
  division, used only when divisibility is known (Ch.8, stated). No sign convention for negative operands.
- The connectives are words (`and`, `or`, and a word for negation), with a double arrow for implication; equivalence
  is usually `=` between predicates. No precedence rule and no bracket rule is stated; chained comparisons are
  shown in use, with no rule for reading them (Ch.17, Ch.19).
- An array is one variable; element assignment is a modifier on the whole array (Ch.11, stated). Not needed here.

**_Predicate Calculus and Program Semantics_** (Ch.0 to 7, 9, 10 and 12 read; Ch.8 and 11 not; confidence 80/100):

- A quantification is a bracketed form: the quantifier, the dummies, a colon, the range, a colon, the term. The
  brackets are compulsory, since they end the dummies' scope. An omitted range means true, or a range given elsewhere.
  Several dummies, comma-separated, mean nested quantifications (Ch.2, Ch.5, stated).
- Binding power, tightest first: function application, then equality and the relations, then negation, then
  conjunction and disjunction on one level, then implication and consequence on one level, then equivalence and its
  negation, the loosest (Ch.1, Ch.5, stated). The equal level for conjunction and disjunction is a deliberate choice
  for symmetry; every mixed formula is bracketed, which amounts to the bracket rule (the oracle's inference).
  Equivalence is associative and its chains go unbracketed (Ch.1, Ch.5, stated).
- Square brackets mean "in every state" (Ch.1, stated); not needed in program text.
- `skip`, `abort`, `:=`, the semicolon, `if` ... `fi` and `do` ... `od` with an arrow and a box between guarded
  commands; empty `if fi` means abort (Ch.7, Ch.9, stated). No concurrent assignment in program text.
- No `cand`, `cor`, `div` or `mod` in the chapters read.

**_The Science of Programming_** (Ch.1, 2, 4 to 16, 18 to 22 and Appendix 2 read; confidence 85/100):

- `if` ... `fi` and `do` ... `od`, a guard, an arrow and a command, the box only between commands, the closing keyword
  on its own line in the construct's column, empty sets allowed (Ch.10, Ch.11, Ch.22, stated).
- `skip` and `abort` are keywords (Ch.8, stated).
- `:=`; a multiple assignment pairs targets and expressions by position and evaluates every expression first; simple
  targets must differ (§9.2, stated). A swap is a multiple assignment (§9.2, §9.4, stated).
- The semicolon separates and does not end statements, argued explicitly (Ch.8, stated).
- Declarations are Pascal-like, `var name: type`, and not formally defined (Part II, §16.5, stated). No block brackets
  other than `begin` and `end`.
- Assertions are predicates in braces, which may carry a name and a colon. A loop's invariant and bound are written as
  labelled brace assertions just before the loop (Ch.6, Ch.11, Ch.22, stated).
- Quantification is a bracketed form with the quantifier, the dummy, a colon, the range, a colon, the term: `A`, `E`,
  `N` for counting, and summation and product in the same form. Minimum and maximum are functions (Ch.4, Appendix 2,
  stated).
- `cand` and `cor` are words in the predicate language (§4.1, stated); their binding power is not stated.
- The division sign is floor division, and `mod` is restricted to a non-negative dividend and a positive divisor
  (Appendix 2, stated). Plain `/` gives a real.
- Five connectives, tightest first: negation, conjunction, disjunction, implication, equality; each has a word name
  beside its symbol (`not`, `and`, `or` among them); equality between propositions serves as equivalence; mixing
  conjunction and disjunction needs no brackets (Ch.1, Ch.2, stated).
- No specification statement with formal semantics: an unrefined part is a command-comment in the program, refined
  below it, and the comment may take a semi-formal form naming the fixed variables, a precondition and a
  postcondition (Ch.6, Ch.22, stated; the gate of 2026-11-23).

## Prior art (2026-11-23)

Lars, 2026-11-23, on ticket 29's TypeScript syntax: "For the TypeScript syntax, consult prior art." The coordinator
applied it to this ticket's spelling rows. Lars, the same day: "Generally, oracle takes priority over aligning with
prior art, especially where they conflict. When the oracle doesn't hold an opinion, consider prior art as
inspiration." So where a book settles a point, the grammar keeps it, and prior art bears only on what the books leave
open.

A researcher agent surveyed the tools below; its notes, with each claim marked read or from memory, are in
`.scratch/research/31-gcl-prior-art.md` (git-ignored). Claude checked two claims against the source: Dafny's
reference manual, section 2.1 and its note on `&&` and `||`, and Guabao's overview page (measured, 2026-11-23).

- **Dafny** ([reference manual](https://dafny.org/latest/DafnyRef/DafnyRef)): `:=` with simultaneous assignment;
  `&&`, `||`, `!`, `==>`, `<==`, `<==>`, with `<==>` loosest; `A && B || C` is an error without parentheses
  (checked). Source is ASCII outside strings and comments; Unicode math symbols, accepted in past versions, are no
  longer recognised (checked). `invariant` and `decreases` clauses stand between the loop head and its body.
  Quantifiers read `forall x: T | range :: term`. No specification statement; `:|`, `assume` and `havoc` come
  closest.
- **Why3 / WhyML** ([syntax reference](https://www.why3.org/doc/syntaxref.html)): logic uses `/\`, `\/`, `not`, `->`,
  `<->`; programs use lazy `&&` and `||`; assignment is `<-`; `invariant` and `variant` clauses on the loop; division
  is a library choice between truncating and Euclidean. ASCII only.
- **Boogie** ([language reference](https://boogie-docs.readthedocs.io/en/latest/LangRef.html)): `:=`, `&&`, `||`,
  `!`, `==>`, `<==`, `<==>`, no mixing of `&&` and `||` without parentheses; accepts Unicode alternatives beside
  ASCII; loop invariants but no variant.
- **Frama-C ACSL** ([acsl-language/acsl](https://github.com/acsl-language/acsl)): `&&`, `||`, `!`, `==>`, `<==>`,
  `\forall integer i; P`; `loop invariant` and `loop variant` in an annotation comment before the loop; C's
  truncating division; UTF-8 forms accepted.
- **SPARK** ([specification features](https://docs.adacore.com/spark2014-docs/html/ug/en/source/specification_features.html)):
  Ada's `and then` and `or else` for the conditional forms; `Loop_Invariant` and `Loop_Variant` as pragmas inside the
  loop body.
- **Refinement calculus and B**: Morgan's specification statement writes the frame, a colon, then the precondition and
  postcondition in brackets (from summaries of York's Refine papers; not opened). Morgan's _Programming from
  Specifications_ is offered for private study on its [author's page](https://www.cs.ox.ac.uk/publications/books/PfS/).
  Classical B's [ASCII table](https://www.atelierb.eu/wp-content/uploads/2023/10/b-language-symbols.pdf) has `&`,
  `or`, `not`, `=>`, `<=>`, and `:|` and `ANY` as nondeterministic specification forms; Rodin translates ASCII into
  Unicode while editing.
- **Promela** ([if](https://spinroot.com/spin/Man/if.html), [do](https://spinroot.com/spin/Man/do.html)):
  `if :: g -> s :: g -> s fi` and `do ... od` with `::` before every option; an `if` with no true guard blocks rather
  than aborts.
- **TLA+** ([summary](https://lamport.azurewebsites.net/tla/summary-standalone.pdf)): ASCII source with `/\`, `\/`,
  `~`, `=>`, `<=>`, `\A`, `\E`, and `[]` as the separator in `CASE`; tools typeset the symbols.
- **Lean and Rocq**: no guarded-command notation with `if ... fi` found.
- **Guarded-command tools**: [Guabao](https://github.com/scmlab/gcl) ([overview](https://scmlab.github.io/guabao/pages/1-gcl-overview.html),
  checked) writes `if B -> S | B -> S fi` and `do ... od` with `->` and `:=`, puts the invariant and the bound in one
  brace assertion just before the loop (`bnd:` for the bound), writes quantifiers with dummy, range and term in angle
  brackets, holes as `[! !]`, and takes Unicode as the main input with ASCII for `<=`, `>=`, `&&` and `||` only. The
  DTU course toolkit ([MadsYar/guarded-command-language-toolkit](https://github.com/MadsYar/guarded-command-language-toolkit))
  writes `if g -> c [] g -> c fi`, `do ... od`, `:=`, `=`, `!=`, strict `&` and `|`, and short-circuit `&&` and `||`.
  [csb6/wp](https://github.com/csb6/wp) writes `->`, `|`, `:=`. No guarded-command parser in JavaScript or
  TypeScript was found on npm or GitHub.
- **Tagged templates**: [postgres.js](https://github.com/porsager/postgres) and
  [sql-template-tag](https://github.com/blakeembrey/sql-template-tag) send holes as values, never text, and offer a
  call form for pieces that are not values. [graphql-tag](https://github.com/apollographql/graphql-tag) splices holes
  as text and caches by normalised text. [Lit](https://github.com/lit/lit) caches a template in a `WeakMap` keyed by
  the strings array, one per call site, and its `css` tag accepts only its own results and numbers in holes, throwing
  with the name of its escape otherwise. [SafeQL](https://github.com/ts-safeql/safeql) is an ESLint rule that selects
  the tag by configured name, needs typed linting, and reports at the template through source maps.
  [gql.tada](https://gql-tada.0no.co/) checks text in the type system and reports through a language-service plugin.
  No logic or verification tag was found.
- **LemmaScript** (local clone `midspiral/LemmaScript`, `SPEC.md`): ASCII `==>` and `<==>`,
  `forall(x, P)` as a call, specifications in comments.

Per row, against the books:

| Row                             | Books                                                        | Prior art                                                                                                    | Effect on the recommendation                                                                         |
| ------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Construct keywords              | `if ... fi`, `do ... od`, `begin ... end`                    | braces in the verifiers; keyword pairs in Guabao, DTU, Promela                                               | none: the books settle it                                                                            |
| Assignment                      | `:=`                                                         | `:=` almost everywhere; `<-` in WhyML                                                                        | none: the books settle it                                                                            |
| Quantifier layout, binding      | dummy, range, term; Dijkstra and Scholten Ch.5               | `forall x :: P` in the verifiers; Guabao keeps the books' layout                                             | none: the books settle it, except the required range and the level of `!=`, which are this project's |
| Connective and box spelling     | words in Discipline; symbols with word names in Gries (Ch.1) | `&&`, `\|\|`, `!`, `==>`, `<==>`; `[]` in DTU and TLA+; Dafny and Boogie refuse mixed `&&`/`\|\|`            | supports `==>`, `<==`, `<==>` and `[]`; the words stay, because `&&` means `cand` in JavaScript      |
| Unicode                         | the books print symbols                                      | ASCII only in Dafny (after dropping Unicode), Why3, Promela; both in Boogie; Unicode first in Guabao         | supports ASCII only                                                                                  |
| Invariant and variant placement | braces before the loop (Gries)                               | braces before the loop in Guabao and ACSL; clauses on the loop in Dafny, WhyML                               | changed: from after `do` to before it                                                                |
| Specification statement         | Gries's semi-formal command-comment                          | Morgan's frame and bracket form; Guabao's `[! !]`; Dafny's `:\|`                                             | supports the frame form                                                                              |
| Schema on a hole                | none                                                         | holes as values (postgres.js); restricted hole kinds with a named escape (Lit `css`); none use a user schema | supports value holes and the wrapper                                                                 |
| Parse once, lint                | none                                                         | `WeakMap` on the strings array (Lit); an ESLint rule by tag name (SafeQL)                                    | supports the design as written                                                                       |

## Answer (proposed)

Prepared by Claude from the three consults, the prior art and the spike. It is public vocabulary, so it waits for
Lars. The grammar is this project's own text. Where a choice follows a book, the citation is given; where it follows
prior art, the tool is named; the rest is Claude's design.

### Grammar

The text is the template's raw parts, with each hole a single token. EBNF, ASCII only:

```ebnf
program        = statements ;
statements     = statement { ";" statement } ;
statement      = "skip" | "abort"
               | names ":=" expressions
               | names ":" "[" expression "," expression "]"
               | "if" arms "fi"
               | invariant variant "do" arms "od"
               | "begin" "var" declaration { "," declaration } ";" statements "end"
               | "{" expression "}"
               | hole ;
arms           = [ arm { "[]" arm } ] ;
arm            = expression "->" statements ;
invariant      = "{" "invariant" ":" expression "}" ;
variant        = "{" "variant" ":" expression "}" ;
declaration    = name ":" ( "int" | "bool" | hole ) ":=" expression ;
names          = name { "," name } ;
expressions    = expression { "," expression } ;

expression     = implication { "<==>" implication } ;
implication    = junction [ ( "==>" | "<==" ) junction ] ;
junction       = negation { ( "and" | "or" | "cand" | "cor" ) negation } ;
negation       = "not" negation | relation ;
relation       = additive { ( "=" | "!=" | "<" | "<=" | ">" | ">=" ) additive } ;
additive       = multiplicative { ( "+" | "-" ) multiplicative } ;
multiplicative = unary { ( "*" | "/" | "div" | "mod" | "quot" | "rem" ) unary } ;
unary          = "-" unary | primary ;
primary        = integer | "true" | "false" | name | hole
               | "(" expression ")"
               | "(" quantifier names ":" expression ":" expression ")" ;
quantifier     = "forall" | "exists" | "count" | "sum" | "prod" ;
```

Rules the EBNF does not show:

- **One connective per chain.** A chain of `and`, `or`, `cand` and `cor` uses one of them; any mix needs brackets
  (ticket 8's rule, extended to `cand` and `cor` by Claude; Dafny and Boogie refuse a mix of `&&` and `||` the same
  way). `==>` and `<==` take one use per level: a second one needs brackets, because Gries groups a chain of
  implications to the left (Ch.1, stated), against the common convention. `<==>` chains freely, since it is
  associative (_Predicate Calculus and Program Semantics_ Ch.5, stated).
- **A relation chain points one way.** All of `<` and `<=`, all of `>` and `>=`, or all `=`; it reads as the
  conjunction of neighbouring pairs. `!=` does not chain. Between booleans, `!=` gives the negated equivalence's value but binds as a relation,
  tighter than every connective; the book gives the negated equivalence the loosest level, beside equivalence
  (_Predicate Calculus and Program Semantics_ Ch.5, stated). This departure is Claude's design: it keeps one `!=`
  for integers and booleans, and `not (a <==> b)` writes the loose form.
- **A repetition carries its invariant and variant** in labelled braces immediately before `do`, invariant first
  (placement and order: Gries Ch.11 and Ch.22, stated, as advice on style). Requiring both is this project's rule (ticket 8);
  the label "variant" shortens the established term "variant function", which Dijkstra and Scholten use (Ch.9),
  where Gries speaks of a bound. They belong to the
  repetition, so no `;` separates them from `do`. A `do` without them is refused. The variant hole carries a summed or, after ticket 29, a lexicographic
  variant.
- **A quantifier needs its range**; `(forall j :: ...)` is refused (first-slice spec, required test 4). Dijkstra and
  Scholten let a range of true be left out (Ch.5); requiring it is this project's departure. Its dummies are
  integers.
- **A local is declared with its initial value.** This simplifies the rule that a private variable is initialised
  exactly once (Discipline Ch.10, stated) to "at its declaration", and keeps the arbitrary-initial-value question out
  (Claude's design). The type is `int`, `bool`, or a hole carrying a subrange type.
- **An assertion is a statement**, separated by `;` like any other. The books place assertions beside statements with
  no separator; one rule for every statement is Claude's choice.
- **Tokens.** An integer is decimal digits with no suffix and no sign. A name is an ASCII letter or `_`, then letters,
  digits and `_`, and is not a keyword. Whitespace and line breaks are free. There are no comments.
- **Refused forms**, each with the form to write: `&&`, `||`, `!`, `==`, `%`, an integer with a suffix such as `5n`,
  any backslash, and any non-ASCII character.
- **Meaning of the operators.** `/` is exact division, with the obligation that the divisor divides the dividend
  (Discipline Ch.8, stated). `div` and `mod` are Euclidean and `quot` and `rem` truncate (ticket 9); Gries's floor
  division agrees with `div` whenever the divisor is positive (Claude's arithmetic). Each emits its definedness
  condition.
- **Kinds.** A name's kind, integer or boolean, follows from where it appears, and a name used as both is an error at
  its second use. This check runs after parsing and is not in the spike.

### Unicode

ASCII only in the first version. The books' symbols (the arrow U+2192, the box U+25A1, the wedge and vee U+2227 and
U+2228, negation U+00AC, the double arrows U+21D2 and U+21D0, equivalence U+2261, U+2260, U+2264 and U+2265, the
quantifier letters U+2200 and U+2203) are refused with the ASCII form named. Accepting them later is additive.

### Three examples, written fresh

Clamp `x` into `[lo, hi]`, three guards, exactly one true when `lo <= hi`:

```text
if x < lo -> x := lo
[] lo <= x <= hi -> skip
[] x > hi -> x := hi
fi
```

A server drains two queues in whatever order it likes, with the starting total a `bigint` hole:

```text
{ invariant: 0 <= a and 0 <= b and a + b + served = ${total} }
{ variant: a + b }
do a > 0 -> a, served := a - 1, served + 1
[] b > 0 -> b, served := b - 1, served + 1
od
```

Round `x` up to the nearest multiple of `k`, left as a specification statement inside a block, with a quantifier and
a `cand`:

```text
begin var d: int := k - 1;
  { k > 0 };
  y: [ k > 0 and d = k - 1,
       y mod k = 0 and x <= y <= x + d and (forall z : x <= z < y : z mod k != 0) ];
  { k != 0 cand y mod k = 0 }
end
```

### Holes

- **Positions.** A hole stands for a statement, an expression or a type. A statement hole takes a statement value
  from the builder. An expression hole takes a `bigint`, a `boolean`, or an expression value from the builder,
  including a variant value. A type hole takes a subrange type. A hole never takes a string or a `number` (ticket 8:
  values, never text; ticket 9: no `number`). postgres.js and sql-template-tag treat holes as values the same way.
- **Validation.** Each position has its own kind check, published as a Standard Schema object, so its failures are
  Standard Schema issues whose path is the hole's index. Row 4 of the brief decides how a user's own schema joins in.
- **Parse once.** The tag caches the parse tree in a `WeakMap` under the template's strings array, which JavaScript
  keeps for each call site, as Lit does; each call fills the holes into the cached tree. Measured in the spike: a
  second and third call at one site parsed nothing.

### Parse errors and the lint rule

- One `parse` function reads the raw text parts. A position is a text part's index and an offset in it. The tag
  throws a syntax error carrying that position on the first call at a bad site, and caches nothing.
- The `lint-calculus` rule selects the tag by name, as SafeQL does, runs the same `parse` on the template literal's
  raw text parts, and reports at the text part's start plus one, for the backtick or the closing brace of the hole
  before it, plus the offset (Claude's design, not measured).
- Raw text keeps the offsets equal to source columns. Since the grammar has no backslash, raw and cooked text agree
  for every valid template (Claude's inference).
- Measured in the spike: an error after a hole reports the second text part; a mixed connective reports the second
  connective's offset.

### Spike

`.scratch/spikes/31-gcl-grammar/parser.ts` and `parser.test.ts`, run with `node --test parser.test.ts` on Node.js
26.13.0, no dependencies: 18 of 18 tests pass (measured, 2026-11-23). It builds a plain tree, not builder values, and
has no kind check.
