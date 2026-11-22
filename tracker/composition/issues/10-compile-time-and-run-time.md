# Compile time and run time

Type: grilling
Status: open
Blocked by: 03, 05, 06

## Question

What is checked before the program runs and what while it runs, and by what: TypeScript's type system, an ESLint
rule, a Babel or Vite plugin, a check command or Nx target, run-time contracts, or a custom runtime (`node:vm`, `srt`,
Workers)? Which of these work in both Node.js and the browser, and which depend on compiler internals?
