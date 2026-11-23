# The synthesis pass: steps 2 and 3

How to turn the brief's gaps into oracle questions, send them, and get the answers into the ticket without losing or
leaking anything. The firewall rules in `AGENTS.md` and `references/oracle-firewall.md` bind every step.

## Turning a gap into a question

A gap becomes a question once it names what would change the answer.

| Gap as written                              | Question to send                                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| "no source gives a rule for X"              | "Does the entry state a rule for X, or decline it? If it declines, does it say why?" |
| "unclear whether X differs by Y"            | "Does the entry treat X as varying with Y, or state one rule?"                       |
| "Lars's two rulings disagree"               | Not sendable: both answers are his. It goes to section 6 of the brief.               |
| "does the TypeScript API expose X" (a fact) | Not for the oracle: a spike or a researcher agent finds it.                          |

A question whose candidate answers are all Lars's own belongs to the grilling round. Sending it wastes a call and
produces text that reads like evidence.

## Ask questions, not entries

An entry that has been asked something has not been asked this. Start from the ticket's gap, never from a list of
entries still unasked. Do not predict a round's yield: what a source offers beside the question is not bounded by
the answer to it.

## Writing the oracle call

One `oracle` call per entry. A question that spans entries is a fan-out: ask each, and merge only on evidence from
each. Two entries that seem to agree are a finding to check, not a shortcut.

Every call holds:

- the entry's index path, exactly as `.oracle/README.md` lists it, passed as a string;
- the question, scoped, and the ticket it serves, by number and title;
- a request to report scope: which chapters or manuscripts it read and which it did not;
- the instruction to answer in its own words and to mark what is its inference;
- any omission you suspect, not only the question;
- any other queued question for the same entry.

An `oracle-reviewer` result of `blocked` is an instruction, not a result: resubmit with what it names.

Hand `GLOSSARY.md` to `oracle-reviewer` when the brief uses a word this project defines. Never hand it to the plain
`oracle`, which would invite it to report the source back in this project's words.

## Routing what comes back

Read the answer before using it. Anything that reads like a source's prose, a heading or a definition's phrasing is
reported to Lars, not pasted.

1. Write the finding into the ticket, in Claude's words, with the oracle's citation and its stated-versus-inferred
   marks.
2. Run `node tools/source-overlap.ts <ticket>` at once, before the finding reaches a second file.
3. Fold it into the brief and check whether its section 6 row is now a choice between options, or settled.

A survey file written first is the failure this order prevents: findings mined, filed and committed while the
tickets they bore on knew nothing of them.

## When to stop asking

Step 3's done criterion in `SKILL.md` governs. Two rows look unfinished and are not:

- A row no entry answers. Say so, name the entries asked and the names searched, and hand it to Lars as a coinage or
  a ruling. A negative is only as good as its search.
- A row blocked on another ticket. That is a `Blocked by:` edge, the only place the frontier can see it.

## When the store falls short

Lars, 2026-11-23: "For each ticket, consider whether additional oracle store entries should be curated, depending on
the answers and confidence from the oracle based on the existing store entries".

Once the answers are routed, judge each row the sources were asked about. The store falls short of a row when no entry
answers it, when the answer rests mostly on the oracle's or Claude's inference, or when the gates report low confidence
or a source declining. For each such row, name a work that would answer it, why, and whether the `oracle-curator` can
fetch it or Lars must supply a copy. Write the verdict into the brief's section 6 as a row (curate, with the works, or
proceed on the current store); when the store suffices, say so in one line of section 2. Curation itself waits for
Lars's answer, as on ticket 20, "The shape of contract calls".
