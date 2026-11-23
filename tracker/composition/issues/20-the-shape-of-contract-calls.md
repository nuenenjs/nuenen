# The shape of contract calls

Type: grilling
Status: open
Blocked by: 16, 17

## Question

Contracts are calls in a function body, read as syntax for proof and run as checks. Two points are open: the loop
contract's call name, since "invariant" belongs to loops in the calculus, and how `ensures` sees a function's result
at run time (a wrapper around the function, or a statement form that only tests and proof check). What are the call
names and the call shapes?
