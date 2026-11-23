# Test runner, browser testing and benchmarks

Type: prototype
Status: open
Blocked by:

## Question

The packages run in Node.js 26 and in browsers. Lars's standing preference is the Node.js built-ins (`node:test`,
`node:assert/strict`, `node:bench`) unless something speaks for Vitest and its `bench` fixture, for example Vitest
Browser Mode. Which test runner, browser-testing setup and benchmark tool should the packages use, measured in a
spike in this workspace on Node.js 26 and the TypeScript 7.1 beta toolchain?
