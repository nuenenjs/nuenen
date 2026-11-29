# Shared memory under a read-only array

Type: prototype
Status: open
Blocked by: 38

## Question

A `ReadonlyBigInt64Array` parameter is a premise that nothing changes the array while the function runs (ticket 38,
"Mutable array parameters"). A `BigInt64Array` whose buffer is a fixed-length `SharedArrayBuffer` passes the
boundary check's guards, yet another thread can store into it during the call. Should the boundary check refuse a
shared buffer, and can it tell one apart cheaply and in every realm?

## What is known

- Raised while writing the step 5 spec (`tracker/read-only-arrays/spec.md`) on 2026-11-30; no earlier ticket covers
  it. Lars, 2026-11-30, on opening this ticket: "2: OK".
- Measured on Node.js 26.13.1, 2026-11-30: `SharedArrayBuffer` and `Atomics` are globals; for a `BigInt64Array` over a
  `SharedArrayBuffer`, `a.buffer instanceof SharedArrayBuffer` is `true` and `Object.prototype.toString` of the buffer
  gives `[object SharedArrayBuffer]`; a growable one reports `growable: true`, which the guard already refuses.
- Not measured here: browsers expose `SharedArrayBuffer` only on a cross-origin-isolated page, served with the
  `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers (`crossOriginIsolated` is `true`); elsewhere
  the global is missing. Claude's reading of the platform documentation, to be measured in the spike.

## The spike

Measure, in Node.js and in Chromium with and without cross-origin isolation:

1. Which test tells a shared buffer apart without `instanceof` (the guard avoids it, ticket 18) and across realms (a
   worker's or an iframe's buffer), and whether it still works when the global is missing.
2. Its cost in a call against the guard as it stands.
3. Whether a store from a worker during a call can make a proved function break its `ensures`, as the case for
   refusing.

Done when the ticket can recommend refusing a shared buffer, accepting it with a stated premise, or something else,
with the measurements behind it.
