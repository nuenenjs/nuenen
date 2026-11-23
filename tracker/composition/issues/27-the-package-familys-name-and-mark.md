# The package family's name and mark

Type: grilling
Status: open
Blocked by: 20, 25, 26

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

## Open before grilling

- Confirm the association with Nuenen from a source, and check what else the name evokes (the village is also known
  for others who lived there; Claude has not checked).
- Availability: the npm scope `@nuenen`, the unscoped `nuenen`, the GitHub organisation, and a trademark and wider web
  search.
- How the name sits with the packages' own names (`calculus`, `check`, `lang-typescript`, `cli`) and the `dijkstra`
  command decided in ticket 16, "How far proof reaches ordinary TypeScript".
- Whether the name keeps credit to Dijkstra visible, which `ATTRIBUTION.md` and the READMEs carry under `AGENTS.md`.
