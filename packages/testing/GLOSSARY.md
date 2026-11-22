# dijkstra-testing

**Harness**:
The function a generated file calls. It enumerates a declared domain or samples a seeded budget and reports what it
found, so a generated file is a thin shell around one small function rather than a template full of inlined predicates.
A template is where a generator silently stops checking something.

**Basis**:
What a generated file may claim, and it may never claim more. `proved` means every state of a declared domain was
checked; `noCounterexample` means samples were drawn and none broke the contract, which is **not** a proof; `refuted`
means a state was found that breaks it, so the generated file must go red.

**Generation**:
Producing a test file from a contract. Byte-identical for the same inputs, which is what makes regeneration reviewable:
a diff means the contract changed, not that the generator wandered.

_Avoid_: synthesizing a suite (a generated file is one ordinary test, not a framework).
