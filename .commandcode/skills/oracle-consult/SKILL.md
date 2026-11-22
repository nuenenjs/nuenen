---
name: oracle-consult
description: Ask the sealed-source oracle what a stored work states, or how its author would approach a design question, and carry that answer into repository prose or code. Use before writing anything that is attributed to a source, or when a design needs the author's approach rather than your inference.
---

# Consult the oracle

## When this applies

- A question about what a stored work states: a definition, a method, where something is introduced.
- A design question answered as the work's author would approach it.

Not for searching the repository. The repository is read directly.

## The one rule

The store holds copyrighted text that must not reach your context. Only the oracle agents may open it.

**Never** read, list or search the store directory, and never name it in a shell command. **Always** reach it
through an oracle agent, by handing it a question plus one entry's index path as a string.

## Procedure

Follow the steps in order. Do not merge them.

### 1. Pick exactly one entry

One oracle call covers one entry.

If the question spans entries, run one call per entry and merge the answers yourself. Keep every claim tied to
the entry that made it. A merged answer that loses that tie is worth less than two separate answers.

### 2. Write the question

Ask for the specific thing. Name the concept, the method, or the decision.

| Weak                       | Strong                                                                            |
| -------------------------- | --------------------------------------------------------------------------------- |
| "summarize the work"       | "which sections derive a loop from its invariant, and what does each add"         |
| "does it cover invariants" | "is the term used anywhere, and if not, is the idea described under another word" |

Ask for the scope of a negative when you need one. The agent reads rather than searches, so its answer to
"never mentioned" is only as good as the parts it read.

### 3. Dispatch the `oracle` agent

Pass the question and the entry's index path. Ask for the output shape you need: prose, or JSON. If you ask for
JSON, parse it yourself and check the fields are present — structured output is not guaranteed on every route.

### 4. Read its footer before its answer

Every answer ends with: entry, sources, confidence, and what was not covered.

- **Sources** names the parts it actually read. A claim outside them is not supported.
- **Not covered** is the remainder. A broad negative with a large remainder is a guess.
- **Confidence** below about 60 means narrow the question and ask again rather than writing from it.

### 5. Carry the marks into what you write

Three marks must survive into your prose:

1. **Stated versus read.** The agent separates what the source states from its own reading. Keep the second as
   your inference, not as the source's position.
2. **Coined words.** When the agent says the source has no word for something and it is supplying one, do not
   attribute that word to the source.
3. **Scope.** When a negative came from a partial read, say which parts were covered.

A claim credited to a source needs an answer behind it. A design decision this repository makes is ours: say so
plainly instead of dressing it as the source's.

## What you may write

**Names are free.** Concepts, calculi, laws, methods, notations, and the titles of works.

**Expression is not.** Never reproduce a work's prose, the wording of a definition, a heading beyond the bare
name, an example program or its identifiers, a derivation as written, a caption, or a memorable line.

**A law is a mathematical fact.** State it in this repository's own notation and wording, and derive your own
examples. Never copy a worked example or a proof.

## Gate before you commit

Run on the finished draft only, once:

```bash
node tools/source-overlap.ts <file>
```

Exit 0 with `[OK]` means no run of eight or more words is shared with the store. Exit 1 lists the positions and
the draft must be rewritten.

Run it on a finished draft, never on candidate sentences: feeding it phrases to test turns it into a probe that
reconstructs the source one bit at a time. Never lower the threshold.

Then gate the draft's claims with the `oracle-reviewer` agent, as `oracle-draft-gate` describes.

## Stop conditions

Stop and report, do not improvise, when:

- the entry does not exist or cannot be read — report what you asked for, not a guess;
- confidence is low and the question cannot be narrowed;
- a needed claim falls outside every stored entry — say the store does not cover it, and name what would.

Never widen a claim to fit an answer you have. Never present an inference as attested.
