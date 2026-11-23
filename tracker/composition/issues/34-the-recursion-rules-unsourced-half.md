# The recursion rule's unsourced half

Type: grilling
Status: open
Blocked by:

## Question

Step 6 of [the spec](../spec.md) plans recursion with a variant and says the rule needs a source first, or the docs
label it as this project's own. An oracle consult of 2026-11-23 found a partial-correctness rule for recursive
procedures in EWD372 (1973), limited to parameterless, deterministic procedures without local variables, and no
termination rule for recursive calls in the manuscripts read. Do the packages ship recursion with the partial half
credited to EWD372 and the termination half (a variant that falls at each recursive call) and the extension to
parameters and local variables labelled as this project's own? Or does recursion wait for a further source?

Opened by Claude on 2026-11-23 from the charter and roadmap audit (item 6c and finding A18), after Lars's ruling
"Opening the wayfinder tickets: OK. Claimd and resolve them now one-by-one if possible."

## What is known

- Ticket 19, "Recursion and unbounded choice", consulted the three books and found no rule; it did not consult the
  manuscripts.
- Oracle, 2026-11-23, EWD manuscripts entry, condensed in Claude's words: EWD372 gives an invariance theorem for a
  recursive procedure by induction on recursion depth, a partial-correctness rule with termination left as a separate
  conjunct. EWD550 (1976) designs mutually recursive procedures against their callees' specifications, informally.
  Variants appear for loops only (EWD418, EWD472, EWD413, EWD592, EWD597). Stated. That a verifier adds a variant
  falling at each call for termination is the oracle's inference.
- Calls with parameters need the call rule first, so this waits on ticket 30, "Calls across modules and the callee's
  standing", only where the recursive function calls across modules; same-module calls are decided.
- Product direction, so it stays a proposal until Lars confirms it.
