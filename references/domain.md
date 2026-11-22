# Domain docs

How the engineering skills (`mattpocock-skills:*`) read this repository's domain documents. When and how the documents
change: [`glossary-and-adrs.md`](glossary-and-adrs.md).

## Read these before exploring

- `GLOSSARY.md` at the root, or `GLOSSARY-MAP.md` at the root once it exists: it then lists one `GLOSSARY.md` per
  context. Read each one relevant to the topic.
- `docs/adr/`: the ADRs that touch the area of the work.

The repository is single-context for now. It becomes multi-context when the first package under `packages/` brings a
`GLOSSARY.md` of its own, which is when `GLOSSARY-MAP.md` is added (`AGENTS.md`, Words and decisions). Package-scoped
decisions then go in `packages/<name>/docs/adr/`.

When a file is missing, proceed without flagging it; the domain-modeling skill creates them when a term or decision is
resolved.

## Use the glossary's words

Name a domain concept in an issue title, a proposal, a test name or a commit with the term `GLOSSARY.md` defines, and
not a word its _Avoid_ list names. A concept the glossary lacks is either invented language (reconsider it) or a gap to
note for the domain-modeling skill.

## Flag ADR conflicts

When output contradicts an ADR, say so and why it is worth reopening, instead of overriding it silently.
