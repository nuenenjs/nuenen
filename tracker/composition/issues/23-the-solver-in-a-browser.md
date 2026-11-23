# The solver in a browser

Type: prototype
Status: resolved
Resolved: Claude, 2026-11-23. The measurements confirm the spec's decision that the solver is an optional adapter.
Blocked by: 21

## Question

The z3 adapter loads 39 MB of Wasm and needs a cross-origin-isolated page. What do loading and one check cost in a
browser, measured on a cross-origin-isolated page with the browser-testing setup chosen? Does the cost change the
spec's "optional adapter" decision?

## Answer

**Spike.** `.scratch/spikes/23-24-browser/` (git-ignored; `REPORT.md` there). It used Vitest 5.1.1 Browser Mode with
Playwright's headless Chromium 159, `z3-solver` 5.4.1, two runs, on a machine shared with other sessions.

- Cross-origin isolation came from two response headers set in Vitest's `server.headers`. `crossOriginIsolated` was
  `true` in the test frame. The headers:
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Cross-Origin-Embedder-Policy: require-corp`
- Loading z3 in a browser needs two steps the Node.js adapter does not. `z3-built.js` is loaded as a script first,
  and `global` is defined as `globalThis`, because the package's browser entry reads `global.initZ3`.

| Measure                                                     | Run 1  | Run 2  |
| ----------------------------------------------------------- | ------ | ------ |
| Loading `z3-built.js`                                       | 118 ms | 73 ms  |
| `init()`, which fetches and compiles the Wasm, local server | 210 ms | 161 ms |
| A linear check: `x > 0` implies `x + 1 > 1`, proved         | 176 ms | 126 ms |
| A nonlinear check: an integer square root is unique, proved | 967 ms | 713 ms |

The download size comes from compressing the installed file with Node.js `zlib`:

| `z3-built.wasm`    | Size    |
| ------------------ | ------- |
| Uncompressed       | 39.2 MB |
| gzip, level 9      | 8.9 MB  |
| Brotli, quality 11 | 5.4 MB  |

**Decision: the solver stays an optional adapter, loaded on demand.** Once loaded, z3 costs little: 234 to 328 ms
to load and start, and under a second for each obligation measured (at most 967 ms). The download is the cost. It is 5.4 MB
compressed with Brotli, and the page must be cross-origin isolated, which constrains which other resources it can
embed. So:

- `check` decides by rule and by exhaustive enumeration with no solver. It loads `smt` with z3 only when an obligation
  needs it, and only on a cross-origin-isolated page.
- A page that serves z3 compresses the Wasm and caches it. This spike measured neither the network transfer of a
  compressed file nor a cached second visit, because Vite's development server serves the file uncompressed and the
  test browser starts with an empty profile each run.

**Not measured:** browsers other than Chromium, devices with little memory, and the time a check takes after the
first. The z3 build reserves shared memory and threads, per its build script (read by the spike's agent in the z3
clone).
