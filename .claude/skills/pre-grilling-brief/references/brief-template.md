# The brief template

Fill in seven sections, in this order, directly above the ticket's `## Question`. Each section names the failure it
prevents, so a section is dropped knowingly or not at all.

## 1. Banner

```markdown
## Decision brief

Written <date> by Claude from this ticket's own body; last revised <date>. It adds no finding and settles nothing
that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.
```

**Prevents:** the brief being read as a ruling, and silent divergence from the body.

State the precedence by direction, as above. The flat form, "the body wins", is true when the brief is written and
false after the first gate repairs the brief. Leave counts out of the banner (rounds, citations, gates). They change on every edit and nothing depends on them.

## 2. What is already settled

Numbered. Each item is something a round would otherwise reopen: a fallen premise of the question, stated positively;
an answer Lars already gave, quoted with its date; a row an oracle answer settled, with its citation.

**Prevents:** re-litigation. Its mirror failure costs more: a false closure produces a decision that has to be
retaken. Before filing an item here, search section 6 for it. An item that depends on a row Lars has not decided
gets a pointer to that row, or stays out.

## 3. The reframing, if there is one

A question that dissolves rather than resolves: the original framing, what the evidence says the question is, and
the support. Not every ticket has one.

**Prevents:** grilling a question whose options are all wrong.

## 4. What the decision turns on

The one table or contrast that carries it. Usually one of: criteria that disagree on the same case, two sources in
conflict on something the spec must state, or a default already in force that nobody chose. If the ticket has none,
the brief is not finished.

**Prevents:** a round that ranges over everything and settles nothing.

## 5. What each source gives

A table, one row per store entry, spike or measurement. State the position, not the round that found it. A source
that declines the question is recorded as declining, not as an answer against. Say which rows an `oracle-reviewer`
gate covers: a row from a spike or the open web is not gated, and a table that mixes them lends the gated rows'
credibility to the rest.

A tally over the table is a claim about every row, so it goes stale when any row changes. Search the body for the
tally's own words before repeating it.

**Prevents:** Lars reconstructing the sources' positions from scattered analysis, and a retracted claim passing
through a table that looks checked.

## 6. What only Lars can decide

Numbered. Each row is a choice between stated options with Claude's recommendation, and only rows the sources leave
open: product direction, a contract, public vocabulary. A row that asks for evidence is a question step 2 never sent;
send it. A row an oracle answer settles moves to section 2.

Where they exist, include the questions deliberately not put to the oracle and why, the prior questions a row hangs
on, and what an option costs, above all when it departs from a source, which this project declares rather than
passes off.

Ask of each row whether it forks, for example by runtime (Node.js or the browser) or by surface (a program value or
TypeScript in the subset). A row written as one answer cannot express a fork; where one is live, make it an option.

Close with a round table: which rows have no open prerequisite (round 1), which round 1 unblocks, and why. Numbers
record the order rows were found, and a reader takes them for the order they can be answered; the round table
corrects that. When a row's dependencies are strong enough that a round cannot take it in order, the row is a
candidate ticket with a `Blocked by:` edge. Grill round 1 once before splitting: rows dissolve.

**Prevents:** a round spent discovering what the questions are.

## 7. What belongs to other tickets

One line, each named by number and title with its link.

**Prevents:** a round drifting into a ticket nobody claimed.

## Then: Errata

After section 7 and before `## Question`, add `## Errata` once the first claim is repaired, in the form
`references/issue-tracker.md` (Errata) gives. A brief with no repairs has no index yet.

## After writing

Run the checks in `SKILL.md`. Add no map entry for a row Lars has not decided.
