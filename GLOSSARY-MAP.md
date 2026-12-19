# Glossary Map

## Contexts

- [Nuenen workspace](./GLOSSARY.md): the store, the firewall and the tooling, and the words every package shares
  (logical constant, entry value, proved, verified)
- [@nuenen/calculus](./packages/calculus/GLOSSARY.md): builds program values and computes their obligations
- [@nuenen/check](./packages/check/GLOSSARY.md): decides each obligation and gives one result per obligation
- [@nuenen/smt](./packages/smt/GLOSSARY.md): writes an obligation as SMT-LIB text and has z3 decide it
- [@nuenen/interpreter](./packages/interpreter/GLOSSARY.md): runs program values under a strategy for choosing among
  true guards

## Relationships

- **calculus -> check**: `check` takes a program value and decides each obligation `calculus` computes for it; they
  share the program value, the obligation and the `Expression` type
- **calculus -> smt**: `smt` writes a `calculus` obligation as SMT-LIB; the two share the obligation and its
  expressions
- **smt -> check**: `check` loads `smt` only when an obligation reaches the solver route, and turns the adapter's
  `unsat`, `sat` and `unknown` into its own results
- **calculus -> interpreter**: the interpreter runs the program values `calculus` builds; its report is never a `check`
  result and never a proof
- **Workspace -> every package**: the packages use the workspace's logical constant and entry value as defined there
