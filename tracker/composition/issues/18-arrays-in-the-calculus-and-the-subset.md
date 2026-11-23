# Arrays in the calculus and the verifiable subset

Type: prototype
Status: open
Blocked by: 17

## Question

Without arrays the verifiable subset proves integer algorithms only, and the spec makes arrays the step that decides
whether the subset is useful. How do the sources treat arrays in the calculus (assignment to an element, the domain
of an index)? How should the calculus represent them? How does the subset admit a read-only `bigint` array when
JavaScript indexes with `number`? Does a spike prove a small array algorithm from TypeScript source?
