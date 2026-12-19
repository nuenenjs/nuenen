# @nuenen/smt

The words of the package that writes an obligation as SMT-LIB text and has z3 decide it.

## Language

**Emitter**:
The part of the package that writes an obligation's negation as SMT-LIB text.

**Definedness condition**:
The condition under which every partial term in an obligation has a value, which the **emitter** conjoins with the
obligation.

**Adapter**:
The object that decides SMT-LIB text with one z3 instance, one decision at a time, until it is disposed.

**Watchdog**:
The **adapter**'s stop of z3 when a decision runs a second past its budget, after which the adapter decides nothing
more.
