# dijkstra-check

What deciding an obligation means here. The calculus defines the predicates, obligations and verdicts; this glossary
holds only the decider's own words.

## Deciding

**Domain**:
The finite range each free variable is drawn from. Declaring one is what upgrades a decision from sampling to
enumeration, and it is the only thing that does.

**Enumeration**:
Deciding a formula by visiting every state in a declared domain. It is the only route to a proof here, because a
formula that holds on every state of a declared domain has been checked exhaustively over that domain.
_Avoid_: brute force, exhaustive search.

**Sampling**:
Deciding a formula by visiting a budgeted number of generated states, reproducible from a recorded seed. Sampling
finds counterexamples; it never proves anything, and no report of it may say otherwise.

**Budget**:
The number of states a sampled decision may visit, recorded with the seed so that a failure replays.
_Avoid_: limit, timeout.

## Verdicts

**Proved**:
The formula holds on every state the decision ranged over, and the verdict names which range. It is the only verdict
that is a claim of truth.
_Avoid_: passed, valid, verified.

**Refuted**:
The formula fails at the reported state. The reported state is the least one under a fixed variable order, so the
same input cannot produce a different witness on a later run.

**No counterexample**:
The decision found no failing state inside its budget. It is deliberately not a proof and therefore not a verdict
member that can be read as one; reporting it as `proved` is the quietest way this kind of tool lies.

**Unknown**:
The decision could not be made, with a reason naming what was missing: no declared domain, no sampler installed, a
domain too large to enumerate, or a formula outside the supported fragment. A refusal is a named outcome, never an
exception and never a pass.

**Counterexample**:
The state at which a formula fails, as a total assignment over its free variables so that a caller can replay it.

## Related

**All proved**:
The summary that is true only when every obligation in a set was proved. It exists so a caller cannot accidentally
read a set containing a `no counterexample` or an `unknown` as discharged.
