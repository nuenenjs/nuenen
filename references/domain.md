# Domain docs

How the engineering skills (`mattpocock-skills:*`) read this repository's domain documents. When and how the documents
change: [`glossary-and-adrs.md`](glossary-and-adrs.md).

## Read these before exploring

- `GLOSSARY-MAP.md` at the root: it lists one `GLOSSARY.md` per context, the workspace's at the root and each
  package's at `packages/<name>/GLOSSARY.md`, and says how the contexts relate. Read each one relevant to the topic.
- `docs/adr/`: the ADRs that touch the area of the work.

The repository is multi-context: the workspace and each package that brings words of its own is a context
(`AGENTS.md`, Words and decisions). Package-scoped decisions go in `packages/<name>/docs/adr/`.

When a file is missing, proceed without flagging it; the domain-modeling skill creates them when a term or decision is
resolved.

## Use the glossary's words

Name a domain concept in an issue title, a proposal, a test name or a commit with the term `GLOSSARY.md` defines, and
not a word its _Avoid_ list names. A concept the glossary lacks is either invented language (reconsider it) or a gap to
note for the domain-modeling skill.

## Flag ADR conflicts

When output contradicts an ADR, say so and why it is worth reopening, instead of overriding it silently.
