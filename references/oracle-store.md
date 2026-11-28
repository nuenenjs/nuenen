# Oracle store: layout and admissions

`.oracle/` is git-ignored. Its layout:

| Entry                                                                                 | Holds                                                                                            | Index                                                                                                 |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `dijkstra-notes-on-structured-programming/`                                           | Dijkstra's monograph from _Structured Programming_ (1972), one Markdown file plus `images/`      | `.oracle/dijkstra-notes-on-structured-programming/index.md`                                           |
| `hoare-notes-on-data-structuring/`                                                    | Hoare's monograph from the same volume, one Markdown file plus `images/`                         | `.oracle/hoare-notes-on-data-structuring/index.md`                                                    |
| `dahl-hoare-hierarchical-program-structures/`                                         | Dahl and Hoare's monograph from the same volume, one Markdown file plus `images/`                | `.oracle/dahl-hoare-hierarchical-program-structures/index.md`                                         |
| `dijkstra-ewd-manuscripts/`                                                           | A collection: 44 of Dijkstra's manuscripts, one Markdown file per EWD number                     | `.oracle/dijkstra-ewd-manuscripts/index.md`                                                           |
| `dijkstra-a-discipline-of-programming/`                                               | Dijkstra's book (1976), one Markdown file per chapter plus `contents.md` and `images/`           | `.oracle/dijkstra-a-discipline-of-programming/index.md`                                               |
| `dijkstra-scholten-predicate-calculus-and-program-semantics/`                         | Dijkstra and Scholten's book (1990), one Markdown file per chapter plus `contents.md`            | `.oracle/dijkstra-scholten-predicate-calculus-and-program-semantics/index.md`                         |
| `gries-the-science-of-programming/`                                                   | Gries's book (1981), one Markdown file per chapter or appendix plus `contents.md` and `images/`  | `.oracle/gries-the-science-of-programming/index.md`                                                   |
| `hoare-hints-on-programming-language-design/`                                         | Hoare's keynote (1973), one Markdown file                                                        | `.oracle/hoare-hints-on-programming-language-design/index.md`                                         |
| `hoare-the-emperors-old-clothes/`                                                     | Hoare's Turing Award lecture (1980, printed 1981), one Markdown file                             | `.oracle/hoare-the-emperors-old-clothes/index.md`                                                     |
| `meyer-applying-design-by-contract/`                                                  | Meyer's IEEE Computer article (1992), one Markdown file                                          | `.oracle/meyer-applying-design-by-contract/index.md`                                                  |
| `rosenblum-practical-approach-to-programming-with-assertions/`                        | Rosenblum's IEEE TSE article (1995), one Markdown file                                           | `.oracle/rosenblum-practical-approach-to-programming-with-assertions/index.md`                        |
| `morgan-programming-from-specifications/`                                             | Morgan's book (second edition, 1994), front matter, 23 chapters, 3 appendices, references, index | `.oracle/morgan-programming-from-specifications/index.md`                                             |
| `demillo-lipton-perlis-social-processes-and-proofs/`                                  | De Millo, Lipton and Perlis's CACM article (1979), one Markdown file                             | `.oracle/demillo-lipton-perlis-social-processes-and-proofs/index.md`                                  |
| `pollack-how-to-believe-a-machine-checked-proof/`                                     | Pollack's BRICS report (1997), one Markdown file                                                 | `.oracle/pollack-how-to-believe-a-machine-checked-proof/index.md`                                     |
| `roberts-loop-exits-and-structured-programming/`                                      | Roberts's SIGCSE paper (1995), one Markdown file                                                 | `.oracle/roberts-loop-exits-and-structured-programming/index.md`                                      |
| `soloway-bonar-ehrlich-cognitive-strategies-and-looping-constructs/`                  | Soloway, Bonar and Ehrlich's CACM article (1983), one Markdown file                              | `.oracle/soloway-bonar-ehrlich-cognitive-strategies-and-looping-constructs/index.md`                  |
| `knuth-structured-programming-with-go-to-statements/`                                 | Knuth's Computing Surveys article (1974), one Markdown file                                      | `.oracle/knuth-structured-programming-with-go-to-statements/index.md`                                 |
| `huisman-jacobs-java-program-verification-via-a-hoare-logic-with-abrupt-termination/` | Huisman and Jacobs's FASE chapter (2000), one Markdown file                                      | `.oracle/huisman-jacobs-java-program-verification-via-a-hoare-logic-with-abrupt-termination/index.md` |
| `nipkow-hoare-logics-for-recursive-procedures/`                                       | Nipkow's CSL paper (2002), one Markdown file and the PDF                                         | `.oracle/nipkow-hoare-logics-for-recursive-procedures/index.md`                                       |
| `von-oheimb-hoare-logic-for-mutual-recursion/`                                        | von Oheimb's FSTTCS paper (1999), one Markdown file and the PDF                                  | `.oracle/von-oheimb-hoare-logic-for-mutual-recursion/index.md`                                        |
| `america-de-boer-proving-total-correctness-of-recursive-procedures/`                  | America and de Boer's Information and Computation article (1990), one Markdown file and the PDF  | `.oracle/america-de-boer-proving-total-correctness-of-recursive-procedures/index.md`                  |
| `hoare-procedures-and-parameters/`                                                    | Hoare's symposium paper (1971), one Markdown file and the PDF, a scan                            | `.oracle/hoare-procedures-and-parameters/index.md`                                                    |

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

### 2026-11-22: 13 manuscripts from the E. W. Dijkstra Archive

Lars, 2026-11-22: "Source the later works: OK" and "Admit the mid-1970s guarded-command works and Gries: OK". The
curator fetched the archive's volunteer HTML transcriptions (https://www.cs.utexas.edu/~EWD/) with markdown.new into
one collection entry, `dijkstra-ewd-manuscripts/`: 13 files, 309,290 bytes, one per EWD number, and an `index.md` with
one row per work (number, title, year, URL). store-check: all four entries consistent. The archive gives no dates in
its index, so the year column comes from the numbering and the text; two years are approximate.

| EWD | Topic (Claude's label)                        | EWD  | Topic (Claude's label)           |
| --- | --------------------------------------------- | ---- | -------------------------------- |
| 340 | Turing Award lecture, 1972                    | 592  | variant functions combined       |
| 361 | programming as a mathematical activity        | 597  | termination                      |
| 413 | short exercises treated formally              | 667  | programming in natural language  |
| 418 | guarded commands, earlier manuscript          | 737  | a quantifier notation            |
| 472 | guarded commands, the 1975 paper's manuscript | 821  | lemmas on predicate transformers |
| 473 | teaching programming                          | 1300 | his notational conventions       |
| 550 | a larger derivation                           |      |                                  |

Waiting on a Markdown conversion from Lars, who starts a refactoring-oracle session for one (Lars, 2026-11-22: "If it
needs something converted from a document to Markdown and can't easily do it on its own, raise it to me to start a
refactoring-oracle session to do it."):

- Dijkstra, _A Discipline of Programming_ (1976), Gries, _The Science of Programming_ (1981), and Dijkstra and
  Scholten, _Predicate Calculus and Program Semantics_ (1990): books, not freely on the web.
- EWD813, EWD816 and EWD835 (1982, on predicate transformers and weakest preconditions) and EWD372 (1973, an
  axiomatic basis for language constructs; first recorded here as EWD371, corrected on 2026-11-22 from the archive's
  index): scanned PDFs with no transcription.

Converted by the `refactoring-oracle-40` session (reported 2026-11-22, metadata only; the manuscripts were admitted on
2026-11-23, below): Lars approved it fetching
public sources for the three books and starting the manuscripts, in his words as that session relayed them: "1:
Curate them from public sources", "2: OK". EWD372 is typed (19 pages); EWD813 and EWD816 are handwritten (12 pages
each); EWD835 has 44 pages. All four are scans, so each build is a vision transcription proofread against the page
images, and its index says so. The manuscripts land first, then the books.

Transcribed manuscripts on these topics left out to keep the entry small: EWD401, EWD450, EWD554, EWD566, EWD614.

### 2026-11-23: four scanned manuscripts, vision transcriptions

The `refactoring-oracle-40` session delivered EWD372, EWD813, EWD816 and EWD835 to the intake folder, one subfolder
each, Markdown only (none has a figure). Its method, as it reported it: vision transcription from the archive's page
images, not proofread against the scans (Lars ruled the page-by-page pass too expensive, as that session relayed it),
formulas as LaTeX whose arrays were not render-checked, one page marker per page; one word on EWD372 page 9 is in
backticks because of a tooling restriction during conversion. Built outside any repository; its conversion scripts are
refactoring-oracle commit `8da6b9f`, though the final text came from vision transcription, not from them.

The curator copied each into `dijkstra-ewd-manuscripts/`, verified every copy with `cmp` against the intake file,
added one index row each with a format column naming the transcription method and a note on the caveats above, and
deleted the intake subfolders. store-check: all four entries consistent; the collection now holds 17 works.

| EWD | Topic (Claude's label)                               | Year | Scan        | Bytes  |
| --- | ---------------------------------------------------- | ---- | ----------- | ------ |
| 372 | an axiomatic basis for language constructs           | 1973 | typed       | 35,231 |
| 813 | predicate transformers in general (with Scholten)    | 1982 | handwritten | 13,516 |
| 816 | weakest and weakest liberal preconditions (Scholten) | 1982 | handwritten | 16,322 |
| 835 | lecture notes on predicate transformers (draft)      | 1982 | handwritten | 69,726 |

Still waiting: the three books. The `refactoring-oracle-40` session found no public full text (restricted lending
copies or previews only) and asks Lars for book files.

### 2026-11-23: two books and EWD1060, from Lars's scans

Lars put book scans in the git-ignored `.source/` (his words, as the `refactoring-oracle-40` session relayed them: "A
Discipline of Programming is in .source/", "The Science of Programming is in .source/"). That session built Markdown
from each scan's own OCR text layer, rebuilt into paragraphs and code blocks, not proofread against the page images
(Lars ruled the page-by-page pass out), with a page marker per page giving the printed and the PDF page. Formulas and
program text carry OCR errors; a few symbols the OCR always misreads are repaired in code blocks; a figure is cropped
only where the OCR kept its caption. Admission was approved by Lars on 2026-11-22: "Admit the mid-1970s
guarded-command works and Gries: OK".

| Entry                                   | Files | Bytes   | Source scan                          | Build commit (refactoring-oracle)  |
| --------------------------------------- | ----- | ------- | ------------------------------------ | ---------------------------------- |
| `dijkstra-a-discipline-of-programming/` | 34    | 574,107 | Prentice-Hall 1976, 232 pages        | `def9f85`, refactored in `4bad612` |
| `gries-the-science-of-programming/`     | 33    | 806,577 | Springer 1981, 379 pages, no outline | `4bad612`                          |

The curator copied each intake folder whole, checked it with `diff -r`, file counts and byte totals, wrote each
`index.md` and `README.md` line, and deleted the intake folders. In Gries, the references, answers and index after
Appendix 4 stay in the Appendix 4 file, and some displayed formulas are missing.

The file Lars supplied as Dijkstra and Scholten's _Predicate Calculus and Program Semantics_ (1990) is EWD1060, the
three-page course introduction of 1989, not the book. It was transcribed by vision from the handwritten scan, not
proofread, and added to the manuscript collection, which now holds 18 works. The book is still pending with Lars.

### 2026-11-23: Predicate Calculus and Program Semantics

Lars then supplied the 1990 book (his words, as the `refactoring-oracle-40` session relayed them:
".source/predicate-calculus-and-program-semantics/: Look again"). That session built it the same way as the other two
books, from the scan's OCR (Springer 1990, 234 pages), build commit `990a1e4`: 17 files, 413,754 bytes, front matter,
preface, contents, chapters 1 to 12 and the index, and no figures. The prose is reliable; the calculational proofs
lost their layout, and square brackets and some symbols are misread, so the proofs are rough. The curator copied it,
checked it with `diff -r`, file counts and byte totals, wrote its `index.md` and `README.md` line, and deleted the
intake folder. store-check: all seven entries consistent.

### 2026-11-23: four works on run-time checking

Lars, 2026-11-23: "Curation: I want additional source(s) curated", after the consults for ticket 20, "The shape of
contract calls" found no entry that discusses checking assertions in a delivered program. The curator searched the
web for works from 1965 to 2000 on both sides and fetched four, each as the PDF's text layer converted by
markdown.new, one file per work with a header and page markers, not proofread: Hoare's _Hints on Programming Language
Design_ (1973, 29 pages, from cs.princeton.edu), Hoare's _The Emperor's Old Clothes_ (1981, 13 pages, from
cs.princeton.edu), Meyer's _Applying "Design by Contract"_ (1992, 12 pages, from kth.se) and Rosenblum's _A Practical
Approach to Programming With Assertions_ (1995, 13 pages, from cs.toronto.edu). All four copies are hosted by
universities, not by the publishers (ACM and IEEE). store-check: all 11 entries consistent. Not acquired: Randell
(1975) on recovery blocks, a scan with no text layer; a mid-1980s paper on an annotation language for Ada, with no free
copy; Meyer's book on object-oriented software construction, which is paid.

### 2026-11-24: Morgan's _Programming from Specifications_

Lars, 2026-11-24, on ticket 31, "The gcl grammar": "The oracle curator may curate "Programming from Specifications"
from the web edition at https://www.cs.ox.ac.uk/publications/books/PfS/". The author's web edition of the second
edition (1994) is 32 gzipped PostScript files from dvips, with every glyph a bitmap and no text layer, and no
rasteriser was installed. The curator fetched them with curl and extracted the text with a throwaway script that maps
each drawn string through its TeX font's encoding, so the characters are the book's own, not recognition guesses.
The entry is 30 files, 616,014 bytes: front matter, chapters 1 to 23, appendices A to C, references and the book's
index; every printed page from 1 to 331 has its marker. Nobody checked the text against page images: formulas laid out in two dimensions are
flattened to one line, figures drawn from line glyphs are lost, words hyphenated at a line end stay broken, a few
symbols rest on the curator's recollection of TeX font layouts, and six glyphs are bracketed placeholders. The author's
full solutions set, sent by email only, was not acquired. The script and intake folder are deleted. store-check: all
12 entries consistent.

### 2026-11-27: sources on trusting proofs, for ticket 33

The first oracle round on ticket 33, "The LemmaScript exporter and a second prover", found no entry that discusses a
second prover or how far a machine-checked proof may be trusted. Claude proposed a targeted search of the EWD archive
and three papers; Lars, 2026-11-27: "1: OK including the two optional sources." The curator fetched on 2026-11-27:

- **Twelve more EWD manuscripts**, from the archive's HTML transcriptions, into the existing collection, which now
  holds 30: EWD303, EWD450, EWD524, EWD563, EWD574, EWD581, EWD627, EWD636, EWD638, EWD720, EWD1012 and EWD1219, 183,035
  bytes in all. The curator chose them by their titles in the archive's index, not by reading them, so the relevance of
  EWD303, EWD524, EWD574, EWD581 and EWD636 is a judgment from the title. EWD450 opens with a stray fragment left by
  the conversion.
- **De Millo, Lipton and Perlis, _Social Processes and Proofs of Theorems and Programs_ (1979)**: one file, 55,631
  bytes, from the text layer of a university-hosted copy of the ten-page article, with a marker per page. Not
  proofread.
- **Pollack, _How to Believe a Machine-Checked Proof_ (1997)**: one file, 56,062 bytes, from the text layer of the
  report's PDF in its institute's series. Not proofread; formulas and layout may be flattened.

Not acquired: Knight and Leveson's _An Experimental Evaluation of the Assumption of Independence in Multiversion
Programming_ (1986). The curator found no free full text (the publisher's copy is paywalled, and the one open hit was
a third party's three-page summary), and stored nothing.

Waiting on a conversion: EWD360 exists in the archive only as a scan; the curator added a pointer row to the
collection's index with no file. EWD779, EWD825 and EWD946 are scan-only too and marginal by title.

store-check: all 14 entries consistent.

### 2026-11-28: manuscripts on machines, language and convincing proofs, for the plugin

Lars asked how Dijkstra's trust in a proof a person has read carries over to a plugin in which a language model
writes or reads the proof, and whether more manuscripts should be curated. Claude proposed four topics for a search of
the archive's index by title: natural-language programming and anthropomorphic talk about machines; artificial
intelligence; mechanical theorem proving after 1980; teaching and communicating proofs. Lars, 2026-11-28: "Run that
curator round now, in parallel with the remaining tickets, and record its findings on claude-plugin ticket 0: OK".

The curator fetched on 2026-11-28, from the archive's HTML transcriptions, thirteen manuscripts into the existing
collection, which now holds 43: EWD562, EWD729, EWD731, EWD732, EWD889, EWD936, EWD991, EWD1036, EWD1051, EWD1068,
EWD1073, EWD1237 and EWD1239, 195,020 bytes in all. The archive's index lists no dates, so the years in the entry's
index come from the numbering, except EWD936 (its text gives 1985) and EWD1237 (its title gives Fall 1996). The
curator chose by title and, where needed, a manuscript's opening; EWD562 was chosen from its title alone.

Thin topics: no title in the archive's index names a prover, a proof checker or machine verification, so the third
topic rests on EWD562 and on EWD574 and EWD581 from the earlier round.

Waiting on a conversion (scan only, not stored): EWD899, EWD946, EWD999, EWD1065, EWD1090 and EWD1150, beside EWD360.
Fetched and left out as off the topics: EWD854, EWD926 and EWD932c.

store-check: the collection has 43 indexed files, none missing, empty or unindexed; the other entries are consistent.

### 2026-11-28: sources on loop exits, for ticket 41

Lars asked, on ticket 36, "Real code bases for the lint run", "Should we reopen the rule and/or curate additional
sources to the oracle store?". The curator surveyed ten candidate works, metadata only (ticket 41, "Loop exits", The
curator's survey). Lars, 2026-11-28, on admitting five of them, each only after a lawful copy was confirmed: "T41R1:
OK".

Admitted by the curator on 2026-11-28:

- **Roberts, _Loop Exits and Structured Programming: Reopening the Debate_ (1995)**: a new entry, one file, 30,161
  bytes, from the embedded text of the five-page PDF on the author's own university site. Not proofread; the page
  layout is lost.
- **EWD215 (1968)**, into the manuscript collection, which now holds 44: 9,725 bytes, from the archive's HTML
  transcription. The archive's title differs from the title the journal printed, and the entry's header records
  both. The transcription notes that the printed version has passages the typescript lacks.

The curator could not fetch the other three: the publisher's pages refused automated fetching for two and the only
reachable copies were on third-party hosts, and the third is paid. Lars downloaded each himself and delivered the PDF
to the intake folder. Lars, 2026-11-28: "1. Soloway: In intake", "2. Knuth: In intake", "3. Husman and Jacobs:
Chapter PDF in intake", and on the spelling the same day: "\"Huisman\" is correct, I made a typo". The curator filed
each as a new entry with one Markdown file, converted from the PDF's text layer with a marker per page, kept no PDF,
and deleted the intake folders:

- **Soloway, Bonar and Ehrlich, _Cognitive Strategies and Looping Constructs: An Empirical Study_ (1983)**: 41,928
  bytes, 8 pages of 8.
- **Knuth, _Structured Programming with go to Statements_ (1974)**: 167,343 bytes, 41 pages of 41.
- **Huisman and Jacobs, _Java Program Verification via a Hoare Logic with Abrupt Termination_ (2000)**: 52,871 bytes,
  20 pages of 20. The curator identified it as the survey's unnamed chapter. Its conversion is the noisiest of the
  three: the symbols in its rules are probably garbled.

None of the three is proofread; line breaks follow the PDF and formulas are flattened. When an oracle reports
symbols it cannot read in a passage a ticket depends on, the curator proofreads that passage against the delivered
copy. Lars, 2026-11-28: "If the oracle finds garbled symbols where they matter, the curator should proofread them".
The rule holds for every unproofread conversion in the store. From this round on the curator keeps a delivered or
fetched PDF in its entry, beside the conversion, so that a proofread needs no second delivery (Lars, 2026-11-28, to
that recommendation: "2: OK"). The three PDFs of this round were deleted before the rule; Lars delivered them again the same day ("I re-added
Soloway, Knuth, and Huisman PDFs" to the intake folder), and the curator copied each into its entry, verified it byte
for byte, and deleted the intake folders: 609,233, 3,024,029 and 290,809 bytes.

store-check: all 18 entries consistent; the collection has 44 indexed files.

### 2026-11-28: sources on mutual recursion, for ticket 39

The curator surveyed nine candidate works, metadata only (ticket 39, "Mutual recursion", The curator's survey). Lars,
2026-11-28, on admitting four of them, each only after a lawful copy was confirmed: "T39R1: OK".

Admitted by the curator on 2026-11-28, each as a new entry with one Markdown file converted from the PDF's text layer,
a marker per page, and the PDF kept beside it:

- **Nipkow, _Hoare Logics for Recursive Procedures and Unbounded Nondeterminism_ (2002)**: 42,767 bytes, from the PDF
  the author's own university publication page links. 16 pages found against 17 in the printed range; the gap is not
  explained. Mostly clean prose; how the rules came through is not examined.
- **von Oheimb, _Hoare Logic for Mutual Recursion and Local Variables_ (1999)**: 40,074 bytes, from a PDF in the paper
  directory of the author's research group. The author's home page refused the fetch, so no landing page or licence
  statement was seen; the basis is the file's location. A second search on 2026-11-28 found no terms either: no
  notice in the PDF, the group's publication pages refused the fetch, Crossref and OpenAlex list the chapter (DOI
  10.1007/3-540-46691-6_13) as closed access with no licence, and a web search surfaced no other copy. Lars,
  2026-11-28, on finding the terms first and otherwise accepting the copy as the author's group's own distribution
  with terms not seen: "1: A first, then B if A finds nothing". The PDF and the conversion both have 12 pages; the
  13 of the first record is the publisher's page range in a different layout (the curator's inference). The text
  layer is noisy:
  mathematical glyphs became control codes and words split at font changes, so its rules need a proofread against the
  kept PDF before a ticket depends on one.
- **America and de Boer, _Proving Total Correctness of Recursive Procedures_ (1990)**: 65,524 bytes, the final version
  from its institute's repository. 34 pages of 34. Fairly clean; how the rules came through is not examined.

None is proofread. `marker-pdf` is installed and fails on import, so the curator used the text layer.

The curator could not acquire Hoare's _Procedures and Parameters: An Axiomatic Approach_ (1971): the publisher offers
a paid preview only, and no author or institutional copy was found. Lars downloaded it and delivered it to the intake
folder (Lars, 2026-11-28: "Procedures and Parameters PDF placed in intake"). The curator filed it as a new entry:
the PDF, 697,027 bytes, verified byte for byte, and one Markdown file of 25,863 bytes from the scan's own text layer,
15 pages of 15. The prose is mostly readable; the rules and formulas are garbled, with brackets and symbols misread.
Not proofread, and no character recognition was run here.

store-check: all 22 entries consistent.

### 2026-11-29: proofread of two rule passages, for ticket 41

The ticket 41 oracle round found garbled symbols in rules the ticket depends on, and the curator proofread them
against the PDFs kept in the entries, under Lars's rule of 2026-11-28 ("If the oracle finds garbled symbols where they
matter, the curator should proofread them"):

- **Knuth (1974)**: the proof rule for Dahl's loop, PDF page 20; three lines corrected and a separator added. The
  surrounding text that introduces the loop's syntax is not proofread and still drops negation marks.
- **Huisman and Jacobs (2000)**: the `return` rules of §5 and the `break` loop rules of §6.1 and §6.2, PDF pages 15
  to 17; sixteen lines corrected and eight added, so that each rule has premises above a separator and its
  conclusion below, with partial and total judgements told apart as printed.

Each entry's `index.md` row marks the passages as proofread on 2026-11-29. The curator read the pages through
renders it made inside the entries and deleted them afterwards; each entry holds its PDF, `index.md` and conversion.
