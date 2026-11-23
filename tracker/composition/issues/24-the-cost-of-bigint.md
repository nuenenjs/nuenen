# The cost of `bigint`

Type: prototype
Status: resolved
Resolved: Claude, 2026-11-23. The measurements leave the number model as it is. The faster representations measured
here are recorded as later options, each with the proof it would need.
Blocked by: 21

## Question

Verified code computes in `bigint`, and the spec lists its speed against `number` as unmeasured. What does `bigint`
cost against `number` for the integer algorithms the subset first proves, in Node.js 26 and in a browser, and does it
change the number model or the verifiable subset?

## Answer

**Measured.** The same three algorithms, written once on `bigint` and once on `number`, give the same results.
Node.js 26.13.0 used `node:bench` with 300 samples, two runs. Headless Chromium 159 used Vitest's `bench` fixture,
two runs. Both machines were shared with other sessions, so read the ratios, not the absolute rates. Files:
`.scratch/spikes/21-test-runner/src/cost*.ts` with results in `.scratch/spikes/21-test-runner/RESULTS.md`, and `.scratch/spikes/23-24-browser/` (git-ignored).

| Algorithm, input                      | Node.js: `bigint` / `number` / Wasm `i64` calls a second | `bigint` against `number`, Node.js | `bigint` against `number`, Chromium |
| ------------------------------------- | -------------------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Integer square root of 2^40 + 7       | 1.0M / 14.5M / 16.6M                                     | 14 times slower                    | 6.7 times slower                    |
| gcd of two 15-digit Fibonacci numbers | 1.4M / 1.05M / 3.7M                                      | 1.35 times faster                  | 9 times faster                      |
| Sum of 0 to 999 in a loop             | 71k / 1.48M / 2.4M                                       | 20 times slower                    | 20 times slower                     |

- On the square root and the sum, `bigint` costs 6.7 to 20 times as much as `number`. Each operation allocates.
- On the gcd the picture turns around. Its values leave V8's small-integer path, so `number` falls back to
  floating-point remainder (Claude's inference, not measured), and `bigint` wins. Large values alone do not explain
  it: the square root's input is also above 2^31, and there `bigint` is still slower.
- Wasm `i64`, measured after Lars asked (2026-11-23: "Using the Wasm types would also be an option"), matched or beat
  `number` on all three, even when it took and returned `bigint` at the boundary. It wraps around on overflow
  without an error.
- Read-only `BigInt64Array` reads were 3.4 to 3.5 times slower than `bigint[]` reads. They are weighed in ticket 18, "Arrays
  in the calculus and the verifiable subset".

**Decision: the number model stays.** `bigint` is the integer of verified code. Premise 2 of "proved" depends on it:
the arithmetic of the proof is the arithmetic that runs, and a run that ends without a capacity error meets the
postcondition. For the algorithms the subset proves first, a call costs microseconds. A 6.7 to 20 times slowdown
matters in an inner loop, not at the call boundary of a verified function.

**Later options, each a translation that needs its own proof.** The spec requires a correctness argument of its own
for every translation. That rule is Claude's inference; EWD413 is only the nearest worked case (per the oracle).

- `number` for values proved to stay within the safe integer range. The proof adds a range obligation on every
  intermediate value. `print` emits the `number` version, and `check` proves the printed text again, as for every
  printed program.
- Wasm `i64` for values proved to stay within 64 bits. It wraps around without an error, which _A Discipline of
  Programming_ Ch.26 rules out unless a proof shows the values fit (per the oracle). It would also need a Wasm
  printer and a proof against Wasm semantics, which the project does not have.

Neither option enters the first slice. Both depend on bounded integers, which the number model already treats as
ranges with obligations.
