# Nuenen workspace

The workspace that builds the JavaScript and TypeScript packages, and the tooling that keeps the sources they are
researched from sealed. The concepts the packages take from those sources (weakest precondition, predicate transformer,
guarded command and the rest) are defined in the packages' docs, not here.

## Sources

**Store**:
The repository's git-ignored folder of copyrighted sources: manuscripts, books, papers and transcripts.
_Avoid_: corpus, library

**Entry**:
One work, or one set of works, in the store, with an index of its own.

**Collection**:
An entry whose index lists one work per row, so the titles in it are names rather than a work's headings.
_Avoid_: titled entry (except as the name of the overlap tool's setting)

**Sealed**:
Said of an entry whose text no session may read; only the oracle agents open it.

**Oracle**:
The agent that answers a question from one entry in its own words. The **oracle reviewer** gates a draft against one
entry; the **curator** is the only agent that adds to or changes the store.

**Consult**:
A question to the oracle about how a source's author would approach a design question, rather than about what the
source says.

**Decision brief**:
A section above a ticket's question that summarises what is settled, what the decision turns on, and the choices
left for Lars.

**Gate**:
One run of the oracle reviewer on a draft against one entry, ending in pass, revise or blocked.

**Firewall**:
The rules, hooks, mods and tools that keep the store's wording out of every session's context and everything it
writes.

**Overlap**:
A run of words a text shares with the store, long enough that chance does not explain it.
_Avoid_: copy, match

**Permitted phrase**:
A title or an author's name that the overlap check treats as a name, so a run made of it is not overlap.

## Programs

**Logical constant**:
A name in a program value or specification that keeps one value through a run, that no statement or guard reads or
assigns, and that an obligation reads as holding for every value of it.
_Avoid_: ghost variable, free variable (an unbound name in logic), constant alone (a TypeScript `const` local is a
program variable here)

**Entry value**:
The value a variable or parameter has when a function or a specification statement starts.
_Avoid_: old value (`old` is not in the contract vocabulary), initial variable (except when citing Morgan)

## Standing

**Proved**:
Said of a function whose every obligation the solver discharged, relative to the contracts of the functions it calls.
_Avoid_: correct, verified (for this weaker standing)

**Verified**:
Said of a function that is proved and whose every callee is verified, with a current proof for each; the word holds
for everything a function rests on, or not at all.
_Avoid_: proved (for this stronger standing), safe, correct
