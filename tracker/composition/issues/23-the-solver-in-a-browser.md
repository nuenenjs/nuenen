# The solver in a browser

Type: prototype
Status: open
Blocked by: 21

## Question

The z3 adapter loads 39 MB of Wasm and needs a cross-origin-isolated page. What do loading and one check cost in a
browser, measured on a cross-origin-isolated page with the browser-testing setup chosen? Does the cost change the
spec's "optional adapter" decision?
