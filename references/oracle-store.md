# Oracle store: layout and admissions

`.oracle/` is git-ignored. Its layout:

| Entry                                         | Holds                                                                                       | Index                                                         |
| --------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `dijkstra-notes-on-structured-programming/`   | Dijkstra's monograph from _Structured Programming_ (1972), one Markdown file plus `images/` | `.oracle/dijkstra-notes-on-structured-programming/index.md`   |
| `hoare-notes-on-data-structuring/`            | Hoare's monograph from the same volume, one Markdown file plus `images/`                    | `.oracle/hoare-notes-on-data-structuring/index.md`            |
| `dahl-hoare-hierarchical-program-structures/` | Dahl and Hoare's monograph from the same volume, one Markdown file plus `images/`           | `.oracle/dahl-hoare-hierarchical-program-structures/index.md` |

`.oracle/README.md` lists one line per entry: the title and its index path. It holds nothing else (no descriptions, no
chapter lists), because every agent may read it.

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

### 2026-11-21: the three monographs of _Structured Programming_ (1972)

The refactoring-oracle repository built Markdown of Dahl, Dijkstra and Hoare, _Structured Programming_ (A.P.I.C.
Studies in Data Processing No. 8, Academic Press, 1972, first edition) from the Internet Archive item
`Structured_Programming__Dahl_Dijkstra_Hoare`: text from its OCR, proofread against the page images, and figures cropped
from the scanned PDF. Its first build of Dijkstra's monograph still carried OCR errors in formulas and code. Lars,
2026-11-21: "Import now or wait for the proofread rebuild: Wait for the proofread rebuild." and "The volume's other two
monographs: Add them all for completeness' sae."

That session delivered the proofread builds (build commit 05a33c2) to `.oracle/.intake/`, after Lars approved the path
there ("1: OK", as that session relayed it), and deleted an earlier delivery outside the store. The curator copied each
into an entry of its own, checked it with `diff -r`, file counts and byte totals, and deleted the intake folders:

| Entry                                         | Files | Bytes   |
| --------------------------------------------- | ----- | ------- |
| `dijkstra-notes-on-structured-programming/`   | 5     | 291,634 |
| `hoare-notes-on-data-structuring/`            | 10    | 538,670 |
| `dahl-hoare-hierarchical-program-structures/` | 5     | 206,531 |

Each holds one Markdown file and `images/`; its `index.md` records the source, the build commit and that the text is
proofread OCR, so an odd symbol may be a conversion error. store-check: all three consistent.
