# dijkstra-lint

**Structured rule**:
A rule that enforces a shape Dijkstra's method needs and that mainstream style guides push against. This package has
two: one exit per function, and one exit per loop. They are **off by default**, because a rule that rejects ordinary
code cannot be enabled by default without being turned off on the first run.

**Recommended config**:
The half of the shared config that rejects nothing ordinary. Adopting the package with it changes no existing build.

**Strict config**:
The half that turns the structured rules on, for a team that wants functions and loops whose obligations a reader can
state beside them.

**Contract-shaped value**:
An exported value carrying a contract condition. Being an ordinary value is what makes an unused one visible: a
comment cannot be enumerated, and an unused export can.

_Avoid_: style rule (a structured rule is about a proof obligation, not about taste).
