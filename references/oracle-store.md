# Oracle store: layout and admissions

`.oracle/` is git-ignored. Its layout:

| Entry | Holds | Index |
| ----- | ----- | ----- |

The store holds no entry yet.

`.oracle/README.md` lists one line per entry: the title and its index path. It holds nothing else (no descriptions, no
chapter lists), because every agent may read it. The curator creates it with the first entry.

## Admitting a source

In one change:

1. The `oracle-curator` agent files the work under its entry, writes the entry's `index.md`, and adds the entry's line
   to `.oracle/README.md`. Lars can do the same by hand.
2. A new entry gets a row in the layout table above and in the tier table in `AGENTS.md`.
3. The work's title and its authors' names go into `permittedPhrases` in `tools/source-overlap.ts`. A collection (one
   work per index row) also goes into `titledEntries` there; a code clone goes into `namedEntries` in
   `tools/store-check.ts`.
4. Run `node tools/store-check.ts` (index and files agree) and `npm run check`.

Admitting a source can make earlier prose overlap with it, above all when the author published the same ideas freely
elsewhere. After an admission, rerun the overlap check on the repository's tracked prose.

Where a source comes from (Lars, 2026-11-21: "When your oracle setup is ready, ask the "refactoring-oracle-05" for a
"Notes on Structured Programming" copy. If you need Markdown conversions of other Dijkstra/related sources, ask me.
Otherwise, use the oracle curator to add sources to the oracle store."):

- A Markdown conversion the `refactoring-oracle` repository already holds: ask its session to deliver it to
  `.oracle/.intake/<slug>/` in this repository; the curator copies it whole into its entry, checks it, and deletes the
  intake folder. The intake folder sits inside the store so that the guard and the scrub cover it: a copy anywhere else
  would be source text no layer protects.
- Any other Markdown conversion of a Dijkstra or related source: ask Lars.
- A freely readable work on the web: the curator fetches it.

## Import record

No source has been imported yet.

### Pending: the three monographs of _Structured Programming_ (1972)

The refactoring-oracle repository builds Markdown of Dahl, Dijkstra and Hoare, _Structured Programming_ (Academic
Press, 1972) from an Internet Archive scan's OCR, one build per monograph: Dijkstra's _Notes on Structured
Programming_, Hoare's _Notes on Data Structuring_, and Dahl and Hoare's _Hierarchical Program Structures_. Its first
build of Dijkstra's monograph still carries OCR errors in formulas and code; a proofreading pass is under way there.
Lars, 2026-11-21: "Import now or wait for the proofread rebuild: Wait for the proofread rebuild." and "The volume's
other two monographs: Add them all for completeness' sae." Each monograph is imported from its proofread rebuild, as
an entry of its own.
