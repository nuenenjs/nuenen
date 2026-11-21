# Keeping the glossaries and the ADRs current

`GLOSSARY.md` holds the repository's words, and `docs/adr/` holds the decisions a later reader would otherwise undo.
Both go stale silently: nothing fails when code and words drift apart. This page says when each one changes and how.

## The glossaries

### Contexts

The root `GLOSSARY.md` is the workspace's context: the store, the firewall and the tooling. A package that brings
words of its own gets a `GLOSSARY.md` in its folder. When the first package does, add `GLOSSARY-MAP.md` at the root,
in the format `mattpocock-skills:domain-modeling` gives: one line per context with its path, and how the contexts
relate (which package builds on which, and the types they share).

### When to change one

Change a glossary in the same commit as a change that:

- adds a word a user or an agent reads: a kind of value, a part of an API, a kind of check, a step of a skill;
- gives a defined word a new meaning, or stops using one;
- uses two words for one thing: keep the better one and list the other under `_Avoid_`;
- uses one word for two things: give each its own word, or narrow one use.

Leave out:

- flags, file formats, commands and general programming terms;
- the names of concepts, laws, methods and notations taken from the sources (weakest precondition, predicate
  transformer, guarded command). The packages' docs define those, in their own words and gated by `oracle-reviewer`.
  A glossary entry that defined one would be a second definition to keep faithful to the source. A glossary may still
  hold the project's own word for how a package represents such a concept, defined by what it is in the package.

The packages' docs and the references say how things behave; the glossaries say what the words mean.

### How

- Put each term under the heading it belongs to.
- Write `**Term**:`, then one or two sentences that say what it is, not what code does with it.
- Add `_Avoid_:` with the words it replaces, and a reason in parentheses when the avoided word means something else
  here.
- After a change, search the docs, the code and the instructions for the avoided words, as whole words, and reword any
  hit that means the defined term: `rg -n -i -w -e '<word>|<word>' packages AGENTS.md references`.

## The ADRs

### When to write one

Write an ADR only when a decision passes all three tests:

1. **Hard to reverse.** Changing it later costs something real: a published API consumers rely on, a notation the
   packages share, the store's layout.
2. **Surprising without context.** A reader of the code would ask why, and might "fix" it.
3. **A real trade-off.** There were other options, and they lost for reasons someone stated.

A decision that fails one test gets no ADR. If `AGENTS.md`, a reference, a README, a code comment or a commit body
already gives its reason, that is enough. Example: the oracle firewall, whose reasons `AGENTS.md` and
[`oracle-firewall.md`](oracle-firewall.md) give.

Read the ADRs that cover a change before committing it. When the change reverses part of one, add a dated
`## Update, <YYYY-MM-DD>: <what changed>` section to it. When it reverses all of it, write a new ADR and give the old
one front matter with `status: superseded by ADR-<NNNN>`.

### How

- Name the file `docs/adr/<NNNN>-<slug>.md`, with the next free number. Create `docs/adr/` with the first ADR.
- Make the title the decision, as a sentence.
- Open with one to three sentences: the situation, the decision, and why.
- Add `## Considered Options` only for rejected options a reader would suggest again, each with why it lost. Add
  `## Consequences` only for effects a reader would not expect.
- Take every reason and rejected option from a record: a ruling of Lars's, a commit body, a measurement, a review
  triage. Never invent an alternative to make the record look complete.
- Follow the firewall: cite a source by title and year, never with its wording, and attribute nothing to a source that
  an oracle answer does not state. Run `node tools/source-overlap.ts <file>` on the ADR before committing it.
- Write for a reader outside the project: no planning IDs, no review round numbers, no session names.
