# dijkstra-smt

**Emission**:
Turning a predicate into SMT-LIB 2 text. A refusal where the fragment ends, never an approximation: a guessed binder
domain would answer a question about a different formula.

**Counterexample query**:
The script that asks whether an assertion FAILS. An SMT solver is asked for a model of the negation; `unsat` means the
negation has none, which is a proof; `sat` means the model is the counterexample.

**Adapter**:
The interface a solver implementation satisfies. It is optional-peer by design: the core depends on no solver, and a
caller that has not installed one gets a stated reason rather than an exception.

**Spent budget**:
An `unknown` from a solver, which is a timeout rather than a result. It is never a pass, and the translation from a
solver answer to a verdict is the single place that could make it one.

_Avoid_: solver backend (an adapter is a value a caller passes, not a service the package owns).
