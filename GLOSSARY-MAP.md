# Glossaries: the calculus and the package that decides its obligations

`GLOSSARY.md` at the root defines the workspace's own words. `packages/calculus/GLOSSARY.md` defines the calculus's,
by what each thing is in the package. `packages/check/GLOSSARY.md` defines the decider's.

The calculus builds on nothing here. `check` builds on the calculus and shares its `Predicate`, `Obligation` and
`Verdict` types rather than declaring parallel ones, which is why the shared vocabulary lives in the calculus and the
decider adds only the words for deciding.
