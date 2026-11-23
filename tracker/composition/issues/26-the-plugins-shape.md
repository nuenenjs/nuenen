# The plugin's shape

Type: grilling
Status: proposed
Blocked by: 16, 20

## Question

Which skills, subagents, hooks, mods and workflow scripts make up the Claude Code plugin, and which loop do they run
(specify, derive, check, repair)? Do derivations become artifacts of their own, such as a derivation record or a
teaching tool? How does the plugin pair with lz-tdd and with pstack's statechart skill?

## Answer (proposed, 2026-11-23; Lars confirms)

Resolved through the oracle where it settles the question (Lars, 2026-11-23: "When grilling tickets can be resolved
via the oracle, do so"). The plugin is product direction, so the ticket stays proposed. It builds on ticket 16, "How far proof
reaches ordinary TypeScript" and ticket 20, "The shape of contract calls", both confirmed by Lars on 2026-11-23. The consults are condensed in
`.scratch/research/oracle-books-2026-11-23.md` (git-ignored).

**What the sources settle: which steps a tool can take, and which need a person.** Per the oracle, _A Discipline of
Programming_ and _The Science of Programming_ split a derivation the same way. "Stated" marks a row a book states, and
"inferred" marks one the oracle or Claude inferred:

| A tool can do it                                                                                                                        | A person or a model chooses (stated)                                                |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Compute weakest preconditions and the assertions between statements (stated)                                                            | Which weakening of the goal becomes the invariant                                   |
| Discharge the five loop obligations (inferred)                                                                                          | The variant, starting from a plain description of what shrinks                      |
| Derive a guard as the part of a step's precondition that the invariant does not give (stated)                                           | An algorithmic idea, such as halving an interval or an easier subproblem            |
| List candidate invariants by dropping a conjunct or turning a constant into a ranged variable (inferred; the few candidates are stated) | Adding a disjunct (unguided), choosing a representation, adding redundant variables |
| Turn a decreasing tuple into one integer variant (stated: a theorem gives the formula)                                                  |                                                                                     |

_The Science of Programming_ Ch.22 says the remaining assertions could be generated once the specification, each
loop's invariant and its variant are given. _A Discipline of Programming_ Ch.8 says its guards follow from the goal
with little invention. Both, per the oracle.

**The loop.** Specify, derive, check, repair. The packages do each mechanical step, and the model chooses in each
"person" step:

1. Specify: write `requires` and `ensures` for the function.
2. Derive: the plugin lists candidate invariants from the goal. The model picks one and states a variant. `calculus`
   derives each step's guard.
3. Check: `check` decides the obligations and names any failure by its obligation.
4. Repair: a refuted obligation becomes a failing test (the lz-tdd red step). The fix is a recalculation from the
   failed obligation, not a patch to the code.

**Proposed parts:**

- Skills: `specify`, `derive` (the loop above), and `explain-a-result` (what "proved, of the lowered model" covers,
  and its premises).
- One subagent that runs a derivation in its own context and returns the program and its derivation record. No
  oracle access: it works from the packages' docs. Only the repository's development uses the store.
- Workflow scripts: none in the first plugin. A derivation is one agent's work.
- Exporters, later: the LemmaScript exporter for a second proof in Dafny or Lean, and the TLA+ exporter (Pairing,
  below). The spec lists both under the plugin.
- Hooks and mods: none proposed. Each would cover every tool call and needs Lars's yes. A candidate for later is a
  `PostToolUse` check that runs `verifiable` on an edited file holding contract calls.

**Derivations as artifacts.** Yes: a derivation record beside each verified file, next to its manifest. It follows
the calculational proof layout of _Predicate Calculus and Program Semantics_ Ch.4, per the oracle. Each step records
its expression, its relation (equivalence or one direction of implication) and a hint naming the law. The
record also lists which invariant candidates were rejected and why. A teaching tool built on the record is later, not
first.

**Pairing:**

- With lz-tdd: a refuted obligation enters the cycle at `lz-tdd:lz-red` as the failing test. The derivation, not
  `lz-tdd:lz-tpp`, picks the change. Ticket 14, "Derivation and test-driven development" decided the same.
- With pstack's statechart skill: through the TLA+ exporter, which is later. A program value with nondeterministic
  guards is exported as a TLA+ model, which the skill checks and draws. Nothing in the first plugin depends on it.
