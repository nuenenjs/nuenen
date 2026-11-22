# Spike: one contract, three surfaces

Type: prototype
Status: open
Blocked by:

## Question

Can one contract written as ordinary TypeScript (no annotation comments) serve production code, an ESLint rule and a
test API at once? Build the smallest working version: a function with `requires` and `ensures` and a loop with an
invariant and a bound; the contract checked at run time; an ESLint rule that reads the contract values and reports a
loop with an invariant but no bound; and a test API that turns the contract into property tests over `bigint`. Report
what worked, what TypeScript could not see, and the size of each part.
