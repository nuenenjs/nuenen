# Runtime AI and execution platforms

Type: research
Status: resolved
Blocked by:

## Question

What exists today, in which browsers and runtimes, and with what limits? Anthropic's Sandbox Runtime (`srt`);
`node:vm` and `ShadowRealm`; Web Workers and Wasm, including an SMT solver compiled to Wasm.

Narrowed on 2026-11-22: the browser's Prompt API, its task APIs, small and "System One" models left this ticket when
Lars deferred the AI proposals ("On second thought, we should probably defer the AI proposals and focus on core
Dijkstra APIs first, then discover and conside use cases like combining with AI later."). The title keeps its old
name so links stay valid.

## Answer

Researched 2026-11-22 by a researcher agent; report with sources and measured-versus-inferred marks:
`.scratch/research/runtime-ai-and-execution-platforms.md` (git-ignored). Probes ran on Node.js 24.22.0; nothing ran in
a browser.

- **QuickJS in Wasm** (`quickjs-emscripten`, MIT, 0.5 MB of Wasm) is the only option measured that runs in both
  Node.js and browsers and enforces time and memory limits: a probe stopped an infinite loop and a memory blow-up, and
  10,000 predicate calls took 33 ms.
- **`node:vm` is not a security boundary**: an empty context reached the host's `process` in one line, and a microtask
  escaped the `timeout` (measured).
- **`ShadowRealm`** is at TC39 Stage 2.7, in Node.js 24 only behind a flag; **isolated-vm** is Node.js-only native code
  in maintenance mode.
- **Anthropic's Sandbox Runtime (`srt`)**, Apache-2.0 and a beta research preview (alpha on Windows), sandboxes whole
  processes for files and network, with no CPU or memory limits. It suits running a tool, not a predicate.
- **Workers** (Web Workers, `worker_threads`) give parallel lanes and a way to kill a runaway check, but no isolation.
- **`z3-solver`** 5.4.1: MIT, 39.2 MB of Wasm, needs threads, and in a browser needs COOP and COEP headers; in Node.js it
  settled a small obligation in 67 ms and returned a counterexample for another; one `init()` handles one check at a
  time. **cvc5** 1.4.2 has a 29.2 MB Wasm build, apparently single-threaded, and no npm package (inferred, not run).

Claude's reading for the core: run user predicates in-process by default, offer QuickJS as the optional sandbox when a
predicate comes from an untrusted source or may not terminate, use Workers for parallel obligation checking, and keep
`srt` for the plugin's tool runs. A custom runtime on `node:vm` is ruled out by the measured escape.
