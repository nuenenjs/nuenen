# The package family's name and mark

Type: grilling
Status: claimed
Blocked by: 20, 25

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
  - EWD manuscripts (per the oracle): the address Plataanstraat 5, Nuenen heads or signs EWD418, EWD472 and eight
    more manuscripts from 1973 to 1982, beside the Burroughs fellowship; EWD1300 (2000) is dated at Nuenen.
  - Web: his home from 1964 until his death in 2002; his study there was the one-man Burroughs research site
    ([UT Austin memorial resolution](https://www.cs.utexas.edu/~EWD/MemRes%28USLtr%29.pdf),
    [Apt's portrait](https://www.cwi.nl/~apt/ps/dijkstra.pdf),
    [Hoare's obituary](https://physicstoday.aip.org/obituaries/edsger-wybe-dijkstra)).
- Other associations a name or a mark could use (web, fetched 2026-11-23, unless marked as the oracle's):
  - The Volkswagen bus he and his wife toured parks in, and wrote papers in, named the Touring Machine (memorial
    resolution, Hoare's obituary; Apt spells it Turing Machine). A picture, so a candidate mark. Its shape is close to
    Volkswagen's trade dress, unchecked.
  - The Tuesday Afternoon Club, his weekly seminar in Eindhoven (ETAC) and Austin (ATAC); EWD821: From predicate
    transformers to predicates, 1982 is dedicated to it (per the oracle).
  - Mathematics, Inc., his spoof of the software industry in the EWDs (memorial resolution).
  - His Montblanc Meisterstück fountain pen (memorial resolution, Apt); a trademark, so out.
  - Evening walks with his two dogs, on which he worked out programs (EWD413, per the oracle).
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

## Open before grilling

- Check what else the name Nuenen evokes (the village is also known for others who lived there; Claude has not
  checked).
- Availability: the GitHub organisation, and a trademark and wider web search (`nuenen` and `@nuenen` are free on
  npm).
- How the name sits with the packages' own names (`calculus`, `check`, `lang-typescript`, `cli`) and the `dijkstra`
  command decided in ticket 16, "How far proof reaches ordinary TypeScript".
- Whether the name keeps credit to Dijkstra visible, which `ATTRIBUTION.md` and the READMEs carry under `AGENTS.md`.
