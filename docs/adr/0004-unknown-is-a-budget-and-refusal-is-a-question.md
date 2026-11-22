# `unknown` is a spent budget; `refusal` is a question not asked

The checker has to answer something for every obligation, and two of the answers mean "not proved". They are not the
same answer, and collapsing them would make the report act on it wrongly.

- **`unknown`** — the check ran and did not finish. A solver timed out, or an enumeration exceeded its budget. The
  obligation may well hold; nothing was established either way.
- **`refusal`** — the check did not run, because the question cannot be asked in the form supplied. A quantifier with no
  declared binder set, a free variable with no domain, a domain with more states than the budget, an empty domain, a
  loop whose entry state cannot be computed, a term outside the linear fragment.

Each refusal carries a code naming which of those it is, and the code is the part a caller can act on. The distinction
has one consumer that matters: `allProved` is true only when every verdict is `proved`, so both of these are correctly
not-proved. What differs is what a report should _say_.

## Consequences

**A refusal is actionable and an `unknown` is not.** "Declare a domain for `m`" is a next step. "The solver spent its
budget" is a statement about the run. A report that printed one as the other would either send a caller to hunt for a
missing declaration that is not missing, or hide a real gap behind an explanation about timeouts.

**Neither is ever `proved`.** This is the invariant the whole package exists to preserve, and it is stated in the type
rather than in a comment: `Verdict` has no path from either to `proved`, and the solver translation is the only place a
`solver` answer becomes a verdict, so an `unsat` is the only route in.

**A refusal code with no producer is a defect.** Two were found and removed: `'division'` on the emitter and
`'invariant' | 'decreases'` on a contract violation. A code nothing emits is a promise a consumer can branch on and never
receive, and the emitter's fallback then labelled anything unrecognised as a quantifier problem — a wrong cause, which
is worse than no cause.

## Considered options

**One "not proved" answer.** Simpler to report, and it destroys the only actionable information in the pair. It was the
shape the first version leaned towards, and the refusal codes are what replaced it.

**Treat a refusal as an error and throw.** A refusal is an expected outcome of a well-formed request — a caller who has
not declared a domain has not made a mistake, they have asked a question this checker cannot answer yet. Throwing would
force every caller to catch it, and the common caller is a report that wants to print it.

**Give a refusal the solver's `unknown` reason string.** Loses the code, so the caller is back to parsing prose to learn
which declaration is missing.
