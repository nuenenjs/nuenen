# Spike: a weakest-precondition calculator and a solver

Type: prototype
Status: open
Blocked by:

## Question

Does a small calculator of weakest preconditions over guarded commands, with `bigint` integers, produce verification
conditions that an SMT solver compiled to Wasm (such as `z3-solver`) proves or refutes, in Node.js and in a browser?
Measure the install size, the load time, the time per condition and whether a counterexample comes back usable as a
test case.
