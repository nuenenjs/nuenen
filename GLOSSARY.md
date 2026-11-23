# dijkstra-js workspace

The workspace that builds the JavaScript and TypeScript packages, and the tooling that keeps the sources they are
researched from sealed. The concepts the packages take from those sources (weakest precondition, predicate transformer,
guarded command and the rest) are defined in the packages' docs, not here.

## Sources

**Store**:
The repository's git-ignored folder of copyrighted sources: manuscripts, books, papers and transcripts.
_Avoid_: corpus (except as the overlap tool's name for any text it compares against), library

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

**Gate**:
One run of the oracle reviewer on a draft against one entry, ending in pass, revise or blocked.
_Avoid_: hand-back gate (the hook that sends an oracle agent back to rewrite is the hand-back hook)

**Firewall**:
The rules, hooks, mods and tools that keep the store's wording out of every session's context and everything it
writes.

**Overlap**:
A run of words a text shares with the store, long enough that chance does not explain it.
_Avoid_: copy, match

**Permitted phrase**:
A title or an author's name that the overlap check treats as a name, so a run made of it is not overlap.
