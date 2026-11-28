# The package family's name and mark

Type: grilling
Status: resolved
Blocked by: 20, 25

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. Dismissed: semaphore, guard, dining philosophers (Lars, 2026-11-23).
2. Dijkstra had no nickname: none in the 18 EWD manuscripts (per the oracle) or in eight biographies and memorials.
3. Nuenen is his: his home from 1964 to 2002, the address on the EWDs (per the oracle) and in the UT Austin memorial.
4. `nuenen` and `@nuenen` are free on npm; the GitHub account `nuenen` is taken; no software uses the name (searched
   2026-11-23).
5. Credit stays visible whatever the name: `ATTRIBUTION.md` and the READMEs carry it under `AGENTS.md`.
6. The store has nothing on naming; no curation is proposed.

### What the decision turns on

| Option                   | Findable by "dijkstra"       | Collides with shortest-path packages | Says whose method |
| ------------------------ | ---------------------------- | ------------------------------------ | ----------------- |
| (a) `@layzee/dijkstra-*` | yes                          | yes, in search results               | yes               |
| (b) `@layzee/nuenen-*`   | through keywords and READMEs | no                                   | in the README     |
| (c) `@nuenen/*`          | through keywords and READMEs | no                                   | in the README     |

Most readers will think of Van Gogh, who lived in Nuenen from 1883 to 1885, before Dijkstra.

### What each source gives

| Source                                               | Position                                          | Gated    |
| ---------------------------------------------------- | ------------------------------------------------- | -------- |
| EWD manuscripts                                      | No nickname; the Nuenen address on many sign-offs | Yes      |
| UT Austin memorial, Apt's portrait, Hoare's obituary | Nuenen home, the Touring Machine bus, no nickname | No (web) |
| npm, GitHub, web search                              | Availability as in item 4                         | No       |

### What only Lars can decide

1. **Family name and scope**: (a) `@layzee/dijkstra-*`, (b) `@layzee/nuenen-*`, (c) `@nuenen/*`. Recommendation:
   (c), with Dijkstra named in every README's first line and `dijkstra` among the npm keywords. Creating the npm
   organisation is Lars's action.
2. **The command**: `nuenen` under (b) or (c), `dijkstra` under (a). Recommendation: follow row 1.
3. **The mark**: (a) a generic camper van, the Touring Machine; (b) a plane-tree leaf for Plataanstraat; (c) none until
   the documentation site needs one. Recommendation: (c), with (a) first in line.

Round table: rows 1 and 3 have no prerequisite (round 1); row 2 follows row 1 (round 2, or answered with it).

### What belongs to other tickets

- [Ticket 25, "Publishing and documentation"](25-publishing-and-documentation.md): the release group and the READMEs
  that carry the credit.

## Errata

- 2026-11-23, body, "Nuenen, confirmed": "eight more manuscripts from 1973 to 1982" retired. The EWD gate counts seven
  more with the street address and one, EWD473, with the village alone.
- 2026-11-23, body, "Other associations": EWD821 is a dedication to Hoare signed by the club, not one to the club;
  EWD413 tells of one walk with the dogs, not a habit.

## Question

`dijkstra` is overloaded on npm: `dijkstrajs` is a shortest-path library, and many packages use the name for that
algorithm. Lars, 2026-11-21: "Packages should be named `@layzee/dijkstra-*` or similar". Lars, 2026-11-23, asked
whether a person, name, place, word or object associated with Dijkstra could inspire a name, and possibly a logo or
mascot, for the package family. To Claude's proposal to open this ticket: "Naming: OK. I'm partial to "Nuenen"". What
are the family's name and its mark?

## What is known

- Claude's first survey (2026-11-23, registry lookups measured, associations from memory and unchecked):
  - Concepts, which the firewall leaves free: semaphore (P and V), guarded command, shunting yard, dining
    philosophers, weakest precondition. Unscoped npm names taken: `semaphore`, `guarded`, `wachter`, `shunting-yard`,
    `philosophers`, `ewd`. Free: `nuenen`, `wp-calculus`, `weakest-precondition`, `predicate-transformer`,
    `guardedcommands`, `pv-calculus`, `plataan`.
  - Places: Nuenen, the village Claude believes Dijkstra lived in. Unchecked; a biographical fact must be confirmed
    from a source before any document states it.
  - Marks proposed: a railway semaphore signal (two states, like proved and refuted), a guard or gate, a pen nib.
- Lars's preference: Nuenen.
- Dismissed by Lars, 2026-11-23: "Naming: Dismiss semaphore, guard, dining philosophers."
- Nicknames, asked by Lars on 2026-11-23 ("Did Dijkstra have any nicknames?"; on the route: "This question you (or an
  oracle) may research on the web"). None found, in the EWD manuscripts or in eight biographies and memorials. The
  oracle (all 18 manuscripts read, confidence 87) finds no nickname; the only label on his name is a joking rule of
  thumb, "Dijkstra's Law", about consecutive loops (EWD413: The formal treatment of some small examples, c. 1974).
  The nearest epithet on the web is Tony Hoare's: Dijkstra took the role of Socrates, a gadfly to society.
- Nuenen, confirmed:
  - EWD manuscripts (per the oracle): the street address Plataanstraat 5, Nuenen signs EWD418, EWD472 and seven more
    manuscripts up to 1982, beside the Burroughs fellowship; EWD473 names the village alone; EWD1300 (2000) is dated
    at Nuenen.
  - Web: his home from 1964 until his death in 2002; his study there was the one-man Burroughs research site
    ([UT Austin memorial resolution](https://www.cs.utexas.edu/~EWD/MemRes%28USLtr%29.pdf),
    [Apt's portrait](https://www.cwi.nl/~apt/ps/dijkstra.pdf),
    [Hoare's obituary](https://physicstoday.aip.org/obituaries/edsger-wybe-dijkstra)).
- Other associations a name or a mark could use (web, fetched 2026-11-23, unless marked as the oracle's):
  - The Volkswagen bus he and his wife toured parks in, and wrote papers in, named the Touring Machine (memorial
    resolution, Hoare's obituary; Apt spells it Turing Machine). A picture, so a candidate mark. Its shape is close to
    Volkswagen's trade dress, unchecked.
  - The Tuesday Afternoon Club, his weekly seminar in Eindhoven (ETAC) and Austin (ATAC); in EWD821: From predicate
    transformers to predicates, 1982, the club's members sign a dedication to Hoare (per the oracle, which reads a
    garbled transcription and is about 70 percent sure of the direction).
  - Mathematics, Inc., his spoof of the software industry in the EWDs (memorial resolution).
  - His Montblanc Meisterstück fountain pen (memorial resolution, Apt); a trademark, so out.
  - An evening walk with his two dogs, on which he worked out several programs for a lecture (EWD413, per the
    oracle).
- npm, measured 2026-11-23: free `touring-machine`, `tuesday-afternoon-club`, `mathematics-inc`, `plataanstraat`, and
  the `@nuenen` organisation; taken `ewd` (a 0.0.1 placeholder of 2023) and the `@ewd` organisation.

- Checked 2026-11-23, when the ticket was claimed:
  - GitHub: the name `nuenen` is a personal account (3 repositories, created 2020), so a `nuenen` organisation is not
    available; `touring-machine` is free. 16 repositories carry "nuenen" in their names, none a software library.
  - Web: no software, library or app named Nuenen found. The village is best known as Van Gogh's: he lived and worked
    there from December 1883 to November 1885, and the municipality credits about a quarter of his works to that time
    ([nuenen.nl](https://en.nuenen.nl/vincent-van-gogh); [Wikipedia](https://en.wikipedia.org/wiki/Nuenen)). The
    name evokes Van Gogh before Dijkstra for most readers (Claude's reading).
  - Trademark: a web search found no registration of "NUENEN"; the EUIPO, BOIP and USPTO registers (or TMview) were
    not searched directly, and the municipality markets "Van Gogh Village Nuenen".

- Nuenen landmarks, asked by Lars for the mark on 2026-11-23 ("What are Nuenen landmarks that could be used for the
  logo/mark?"); web, fetched 2026-11-23:
  - Van Gogh's subjects: the Opwetten watermill (North Brabant's largest waterwheel, 9.3 m), De Roosdonck windmill
    (called one of the village's symbols), the small Reformed church of 1824 where his father preached, the weaver's
    house of 1763, the watermill at Kollen, and Saint Clement's church in Gerwen
    ([Van Gogh Brabant](https://vangoghbrabant.com/en/home/nuenen/see-and-do),
    [Visit Brabant](https://www.visitbrabant.com/en/locations/2851531192/de-roosdonck-windmill)). Every one of them
    is marketed as Van Gogh's, so a mark drawn from them says Van Gogh (Claude's reading).
  - The municipal arms of 1998: a Brabant lion and a six-petalled rose, quartered
    ([Wikipedia](https://en.wikipedia.org/wiki/Nuenen,_Gerwen_en_Nederwetten)). Arms are the municipality's emblem,
    so out for a software mark (Claude's reading).
  - No street, plaque or monument for Dijkstra in Nuenen was found; he died at his home there in 2002
    ([UT Austin memorial resolution](https://www.cs.utexas.edu/~EWD/MemRes%28USLtr%29.pdf)).

## Rulings

- Row 1, family name and scope: (c) `@nuenen/*`, with Dijkstra named in every README's first line and `dijkstra`,
  `weakest-precondition` and `predicate-transformer` among the npm keywords. Lars, 2026-11-23: "Q1: OK". Creating
  the npm organisation is Lars's action.
- Row 2, the command: `nuenen`. Lars, 2026-11-23: "Q2: OK".
- Row 3, the mark: open. Lars asked for the Nuenen landmarks first (above), then: "What would a hybrid between a
  camper van and a turing machine look like?". Claude's rough sketch, three variants, is
  `.scratch/sketches/touring-machine.svg` (git-ignored): (A) the van as the head on a road of tape cells, with the
  state on a roof sign; (B) windows as tape cells and wheels as reels; (C) variant A at 128 and 32 pixels.
  Lars, 2026-11-23, redirected it: "It should resemble Alan Turing's "Bombe" machine which broke the Enigma code" and
  "A hybrid between "Bombe" and a camper van". Claude's second sketch is `.scratch/sketches/bombe-mark.svg`: (D) a
  Bombe face alone, three banks of drums; (E) a camper van whose side carries rows of drums in place of windows, its
  wheels two more drums; (F) variant E at 128 and 32 pixels. Bombe facts (web, 2026-11-23): 36 Enigma equivalents,
  each a vertical set of three drums, in three banks ([TNMOC](https://tnmoc.org/bh-10-bombe-description)); a drum's
  colour tells which Enigma wheel it copies, and the rebuild's colours are disputed
  ([Rutherford Journal](https://museum.cs.auckland.ac.nz/rutherfordjournal/article030108.html)).
  Lars, 2026-11-23, narrowed it: "The front of a VW camper van bus but with a single "Bombe" drum instead of the "VW"
  logo". Claude's third sketch is `.scratch/sketches/bus-front-drum.svg`: (G) the split-window front with a V-shaped
  panel, round headlights and a drum badge; (H) a generic bus front, one-piece windscreen and no V, with the same
  badge. Trademark (web summaries, 2026-11-23, primary records not read): Volkswagen holds 3D marks for the T1 bus;
  the EUIPO Board of Appeal let the shape register as an EU 3D mark (R 2421/2020-1, 2021), and upheld an opposition
  against the CULTCAMPER figurative mark because the front's divided windscreen, curved V and round headlights are
  distinctive ([Kluwer Trademark Blog](https://legalblogs.wolterskluwer.com/trademark-blog/clarity-over-the-confusion-about-the-cultcamper-trade-mark/),
  [IPKat](https://ipkitten.blogspot.com/2022/01/volkswagen-is-happy-camper-as-boa.html)). Variant G carries all
  three features, so it invites the same opposition (Claude's reading).
  Lars, 2026-11-23: "It should have a split-window front." and "And a V-shaped panel". Claude's fourth sketch is
  `.scratch/sketches/bus-front-split-v.svg`: (J) split windscreen, V-shaped panel, the drum badge, rectangular
  headlights in place of round ones, and no letter on the drum. J keeps two of the three features the EUIPO Board
  named (Claude's reading); the remaining risk goes to a trademark check before the mark ships.
  Lars, 2026-11-23: "Keep the G camper van look, make the tires taller, make the drum logo as big as on a VW camper
  van". Claude's fifth sketch is `.scratch/sketches/bus-front-k.svg`: (K) variant G's front with round headlights,
  taller tyres, and a drum badge about a third of the front's width, sized by Claude's estimate of the T1 badge. K
  carries all three features the EUIPO Board named; the trademark check before the mark ships covers that.
  Lars, 2026-11-23: "Now give it traditional VW camper bus colors" and "The windows' shape should more closely
  resemble a VW camper bus". Claude's sixth sketch is `.scratch/sketches/bus-front-l.svg`: variant K with the light
  colour above the V and the strong colour below it, as on two-tone buses, in three period schemes (L1 turquoise and
  white, L2 sea blue and white, L3 chestnut brown over sealing-wax red), and windscreen panes that follow the roof's
  curve with rounded outer corners beside a centre pillar. Scheme names from forum and dealer pages (web,
  2026-11-23: [classicregister.com](https://www.classicregister.com/guides/info-guide-1951-1955-volkswagen-deluxe-microbus-samba-bus),
  [TheSamba](https://www.thesamba.com/vw/forum/viewtopic.php?p=8021412)); the hex values are Claude's guesses, not
  factory paint codes. Lars, 2026-11-23: "Turquoise and white colors", so variant L1.
  Lars, 2026-11-23, with two reference photos of split-window buses: "Remove the outlined _list_ between the windows,
  use rounded window corners, match the turqoise color better, invert your triangle shape, aligne the drum size".
  Claude's seventh sketch is `.scratch/sketches/bus-front-m.svg`: (M) a white V from the roof narrowing to a point
  at the bumper, turquoise on both sides, rounded windscreen panes with no pillar outline, indicators and round
  headlights on the turquoise, a white bumper with overriders, and the drum badge about a quarter of the front's
  width, as the photos' roundel is.
  Lars, 2026-11-23: "The triangle should be more arched. Try adding side-view mirrors. The bumper isn't right, it
  needs the additional, thinner , mostly horizontal bar. Add a silver/chrome trim list on the V-shape edges similar to
  what you put around the headlights and blinkers.", then "The drum should be even bigger" and "The windows should be
  lowered to give it a taller roof". Claude's eighth sketch is `.scratch/sketches/bus-front-n.svg`: (N) the V's edges
  arched and trimmed in chrome, a mirror on an arm at each upper corner, a thin upper bumper bar above the thick one
  between the overriders, the drum about a third of the front's width, and the windscreen lowered under a taller
  roof. Then Lars, 2026-11-23: "The side-view mirrors should sit lower, their arms have a different shape, and the
  mirror glass shouldn't be visible. Their shape shouldn't be round.", "The V-shape still has an inverted curve
  compared to the photos" and "The rounded window corners should have a smaller radius". Sketch N now has oblong
  mirror housings seen from behind on cranked arms below the windscreen, V edges that turn inward under the
  windscreen and run down steeply to the point, and tighter window corners; the drum shrank slightly to stay inside
  the narrower V. Then Lars, 2026-11-23: "The window trim/outline should be gray like other outlines not black. The
  V-shape should be wieder, reducing the turqouise surface" and "The side-view mirror arms still don't resemble the
  photos". Sketch N now has grey window rims, a V whose edges start lower down the sides so less turquoise shows, the
  drum back at about a third of the front's width, and each mirror on a thin straight rod that rises diagonally from
  the body's corner to a housing beside the windscreen. Then Lars, 2026-11-23: "Make the side-view mirrors small and
  round instead, similar to the Westfalia photo". Sketch N now has a small round grey housing on a short bent arm at
  each side, level with the bottom of the windscreen.
  Decided: sketch N. Lars, 2026-11-23: "Q3 The mark: Approve sketch N". It is kept as
  [`../assets/27-mark-sketch-n.svg`](../assets/27-mark-sketch-n.svg) (and a PNG beside it), the brief for a designer
  who draws the mark when the documentation site first needs one. Before the mark ships, a trademark check against
  Volkswagen's 3D marks for the T1 front: N carries the split windscreen, the V and the round headlights.
- Row 4, the run-time check setting: `dijkstraRuntimeChecks` of ticket 20, "The shape of contract calls" becomes
  `nuenenRuntimeChecks`. Lars, 2026-11-23: "Q4: OK".
- The repository stays the private `dijkstra-js` repository for now. Lars, 2026-11-23: "We will find a suitable, available
  GitHub organization later, for example `nuenen-js`. For now, we will stay where we are."

## Open before grilling

Done on 2026-11-23, above: what else Nuenen evokes (Van Gogh), GitHub and npm availability, a web search for
software and trademarks. Still open, before anything is published: a direct search of the EUIPO, BOIP and USPTO
registers.

## Proposed answer (2026-11-23, for Lars)

**Family name and scope.** Options:

- (a) Keep `@layzee/dijkstra-<name>`, the rule of 2026-11-21. The scope separates it from `dijkstrajs`, but a search
  for "dijkstra" on npm still lands among shortest-path packages.
- (b) `@layzee/nuenen-<name>`: the new name under Lars's existing scope.
- (c) `@nuenen/<name>`: a new npm organisation, free on 2026-11-23, giving `@nuenen/calculus`, `@nuenen/check`,
  `@nuenen/lang-typescript`, `@nuenen/cli`. The GitHub organisation `nuenen` is taken, so the repository keeps its own
  name or moves to another organisation name.

Recommendation: (c). Lars prefers the name; the scope is free and short; the name is unused by software. Most readers
will think of Van Gogh first, so every README names Dijkstra in its first line and the packages list `dijkstra`,
`weakest-precondition` and `predicate-transformer` as npm keywords, which keeps the family findable and the credit
visible (`AGENTS.md` already requires the credit). Creating the npm organisation is Lars's action.

**The command.** Ticket 16, "How far proof reaches ordinary TypeScript" named it `dijkstra`. If the family takes
Nuenen, the command follows: `nuenen check`. A global `dijkstra` command also risks a clash with shortest-path tools.
Recommendation: `nuenen`, when (b) or (c) is chosen; it stays `dijkstra` under (a).

**The mark.** Options:

- (a) A camper van named the Touring Machine, after the Volkswagen bus Dijkstra and his wife toured in (a pun on the
  Turing machine). Drawn as a generic van, not Volkswagen's shape.
- (b) A plane-tree leaf, after Plataanstraat, the Nuenen street on the EWDs' address line.
- (c) No mark until the documentation site needs one.

Recommendation: (c), with (a) as the first candidate when it is needed: a mark costs a designer's time, and nothing
before the first release shows one.
