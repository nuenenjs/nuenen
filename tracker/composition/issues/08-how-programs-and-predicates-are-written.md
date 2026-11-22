# How programs and predicates are written

Type: grilling
Status: open
Blocked by: 01, 02, 03, 06

## Question

How does a user write a program and its specification: as data built with a TypeScript API (programs as values), as
ordinary TypeScript functions with contract calls, as a guarded-command notation in template literals, or a mix? Which
of these can the calculator, the lint rules and the test API all read, and what does each cost a user who only wants
run-time checks?

Lars, 2026-11-22, adds an option: "Another potential idea that could be part of a proposal/API design is a DSL via
tagged template literals with runtime validation (Zod, for example)".
