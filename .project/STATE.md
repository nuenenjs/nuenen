---
pipeline: gsd-path/v2
project: dijkstra-js
milestone: core-calculus-and-check
phase: build
                    # inspect only for brownfield; greenfield starts at define
                    # roadmap only in program flow (CHARTER.md exists)
status: active
branch: gsd-path/M001
                    # the router rebinds before any next-milestone file change
                    # the bound branch is never main; ship integrates it there
archive: null       # persisted archive transaction path; never recomputed
integration_default: direct # direct | pull-request | external-landing; project setting
integration: direct # current milestone; may override the default before build
integration_source: default # default | milestone; preserves override provenance
default_branch: main # origin default branch; initialization records it once, nothing changes it
---

# Project State

One file, always current. The router reads this first; every phase updates
it on completion. If this file and the artifacts disagree, the artifacts win
— fix this file.

## Log

<!-- append one line per transition: date, phase, event -->
- 2026-11-23 — inspect — project initialized
- 2026-11-23 — inspect — router bound initial milestone
- 2026-11-23 — inspect — inspection artifacts passed
- 2026-11-23 — define — definition started
- 2026-11-23 — define — program charter approved
- 2026-11-23 — research — research started
- 2026-11-23 — research — research done: .project/research/RESEARCH.md; dispatched domain, stack, pitfalls, review-panel; skipped similar; 7 questions; orchestrator removed the [RESEARCH] tag from evidence headers and unwrapped charter questions (format only)
- 2026-11-23 — decide — decision synthesis started
- 2026-11-23 — decide — decide done: .project/SYNTHESIS.md (13 decisions; check_handoffs decide exit 0; overlap clean; Lars's rulings recorded: Firewall port OK, Panel write access OK, GLM ledger entry No)
- 2026-11-23 — roadmap — roadmap started
- 2026-11-30 — roadmap — program roadmap approved
- 2026-11-30 — define — definition started
- 2026-11-30 — define — program roadmap re-slice approved
- 2026-11-30 — define — milestone intent approved
- 2026-11-30 — research — research started
- 2026-11-30 — research — research complete: .project/research/RESEARCH.md; dispatched stack; skipped domain, pitfalls, similar; 1 question
- 2026-11-30 — decide — decision synthesis started
- 2026-11-30 — decide — decision synthesis complete: .project/research/SYNTHESIS.md
- 2026-11-30 — plan — planning started
- 2026-11-30 — plan — plan approved
- 2026-11-30 — build — build started
- 2026-12-01 — build — wave 1 cycle 1 blocked: SC10's browser-config clause needs a user ruling (StrykerJS 10.1.1 prints no Chromium launch at the default log level; PLAN.md wave 1 names this a milestone finding that reopens SC10 and the browser-config decision)
- 2026-12-01 — define — build intent corrections requested
- 2026-12-01 — define — build recovery: {"base": "1096150ddaeea07d773240ac8831fd6b89bae09c", "branch": "gsd-path/M001", "kind": "define", "source": "build"}
- 2026-12-01 — define — milestone intent approved
- 2026-12-01 — research — research started
- 2026-12-01 — research — research complete: .project/research/RESEARCH.md reused after the C6 define correction (no new question); dispatched stack; skipped domain, pitfalls, similar; 1 question
- 2026-12-01 — decide — decision synthesis started
- 2026-12-01 — decide — decision synthesis complete: .project/research/SYNTHESIS.md revised for C6 (SC10), check_handoffs decide passed
- 2026-12-01 — plan — planning started
- 2026-12-01 — plan — plan approved
- 2026-12-01 — build — build started
- 2026-12-01 — build — build blocked: T036 landing refused by regression Verifies; T002's Verify stale since T005 (check:targets); plan build-repair approved by Lars (1: OK)
- 2026-12-01 — plan — build plan repair requested
- 2026-12-01 — plan — build recovery: {"base": "98247d436ed70b6dac974e5819ec7fde99697cc6", "branch": "gsd-path/M001", "kind": "plan", "source": "build"}
- 2026-12-04 — plan — plan approved
- 2026-12-04 — build — build started
- 2026-12-05 — build — wave 4 cycle 1 blocked: Lars ruled 2026-12-05 "1: OK" then "1: A" to refuse logical constants anywhere in statements (story 46a), which widens SC4 (target and guard only); an intent correction for define
- 2026-12-05 — define — build intent corrections requested
- 2026-12-05 — define — build recovery: {"base": "8b2e8e8f4f99a446dc5f0841e3bf05e63761644e", "branch": "gsd-path/M001", "kind": "define", "source": "build"}
- 2026-12-05 — define — milestone intent approved
- 2026-12-05 — research — research started
- 2026-12-05 — research — research complete: .project/research/RESEARCH.md reused after the C7 define correction (no new question); dispatched stack; skipped domain, pitfalls, similar; 1 question
- 2026-12-05 — decide — decision synthesis started
- 2026-12-05 — decide — decision synthesis complete: .project/research/SYNTHESIS.md revised for C7 (SC4) and the 2026-12-05 rulings, check_handoffs decide passed
- 2026-12-05 — plan — planning started
- 2026-12-05 — plan — plan approved
- 2026-12-05 — build — build started
- 2026-12-18 — build — build blocked: plan repair before wave 7 for the flaky nested-loop test in packages/check/src/loops.test.ts, check's missing z3-solver cache input and the npm audit / nx migrate chore; Lars approved a plan-only build recovery (1-2: OK, 2026-12-05)
- 2026-12-18 — plan — build plan repair requested
- 2026-12-18 — plan — build recovery: {"base": "a35a038d8e8a86559fa231551882e69c371f1488", "branch": "gsd-path/M001", "kind": "plan", "source": "build"}
- 2026-12-18 — plan — plan review panel skipped: no advertised cross-model families
- 2026-12-18 — plan — plan approved
- 2026-12-18 — build — build started
- 2026-12-19 — build — build blocked: T025 milestone review left 46 open non-cosmetic findings (4 blocker, 25 major, 17 minor) that need fix tasks; Lars approved a plan-only build recovery adding them before T025, refactor findings 14-23, 25, 26 deferred with their price, finding 13 by tightening the one-point guard (1-3: OK, 2026-12-19)
- 2026-12-19 — plan — build plan repair requested
- 2026-12-19 — plan — build recovery: {"base": "b2027f544e92d9e9841c1d18ce723c058cb85a2f", "branch": "gsd-path/M001", "kind": "plan", "source": "build"}
- 2026-12-19 — plan — plan review panel skipped: no advertised cross-model families
- 2026-12-19 — plan — plan approved
- 2026-12-19 — build — build started
- 2026-12-19 — build — build blocked: wave 8 cycle 1 blocked on T023 and T024 CI records that T025 (moved to wave 20) and T059/T060 (wave 19) carry; ready holds waves 13, 18, 19, 20; a fix site lies outside the batch files, so a plan repair is needed
- 2026-12-19 — plan — build plan repair requested
- 2026-12-19 — plan — build recovery: {"base": "701db9146778c3d976732af4b0d4dd36acfd8aa9", "branch": "gsd-path/M001", "kind": "plan", "source": "build"}
- 2026-12-19 — plan — plan review panel skipped: no advertised cross-model families
- 2026-12-19 — plan — plan approved
- 2026-12-19 — build — build started
- 2026-12-19 — build — wave 8 cycle 1 blocked: T023 AC5 and IF4 need a Lars ruling (entry filled after the push)
- 2026-12-19 — define — build intent corrections requested
- 2026-12-19 — define — build recovery: {"base": "3d60a73d11527d144b3a0194480090585cf59162", "branch": "gsd-path/M001", "kind": "define", "source": "build"}
- 2026-12-19 — define — milestone intent approved
- 2026-12-19 — plan — planning started
- 2026-12-19 — plan — plan review panel skipped: no advertised cross-model families
- 2026-12-19 — plan — plan approved
- 2026-12-19 — build — build started
- 2026-12-20 — build — waves 3, 4, 5, 7 re-reviews blocked on defects landed repairs fixed; no repair receipt possible for landings before the history rewrite; needs a Lars ruling
- 2026-12-20 — build — resumed: build-native step 7 fallback (no receipt possible; next review cycle in full at current HEAD), per Lars "1: Consult GSD Path"
- 2026-12-20 — build — plan repair needed: T056 supersedes T033 (T033 Verify greps the --output-style=static flag T056 removes by design), and a task fixing the interpreter mutation shard timeout before T025 (Lars "1: OK")
- 2026-12-20 — plan — build plan repair requested
- 2026-12-20 — plan — build recovery: {"base": "a284c642d2efcdc6a08e78f3fd10c493881af854", "branch": "gsd-path/M001", "kind": "plan", "source": "build"}
- 2026-12-20 — plan — plan review panel skipped: no advertised cross-model families
- 2026-12-20 — plan — plan approved
- 2026-12-20 — build — build started
- 2026-12-20 — build — plan repair needed: a task before T025 that ends the interpreter mutation shard well inside 15 minutes (run 50638103783 finished Stryker at 98.02% in 14m22s and was cancelled at the cap) and reruns mutate.yml (Lars "1: OK")
- 2026-12-20 — plan — build plan repair requested
- 2026-12-20 — plan — build recovery: {"base": "78887004d736f98a512138b590e19f3526104e84", "branch": "gsd-path/M001", "kind": "plan", "source": "build"}
- 2026-12-20 — plan — plan review panel skipped: no advertised cross-model families
- 2026-12-20 — plan — plan approved
- 2026-12-20 — build — build started
- 2026-12-20 — build — T025 closing review blocked: 44 open non-cosmetic findings (2 blockers 53, 54; 8 majors); record parked; awaiting Lars ruling on fix tasks
- 2026-12-20 — plan — build plan repair requested
- 2026-12-20 — plan — build recovery: {"base": "1c2a07000958bb740e3792b3f105403e7d2838bc", "branch": "gsd-path/M001", "kind": "plan", "source": "build"}
- 2026-12-20 — plan — plan review panel skipped: no advertised cross-model families
- 2026-12-20 — plan — plan approved
- 2026-12-20 — build — build started
- 2026-12-21 — build — T025 third attempt blocked: finding 92 (tooling mutation initial test run fails on git ls-files) and open review findings; records parked; awaiting plan repair
- 2026-12-21 — plan — build plan repair requested
- 2026-12-21 — plan — build recovery: {"base": "ecc579d212d5697be840a3f4b32196584d47a673", "branch": "gsd-path/M001", "kind": "plan", "source": "build"}
- 2026-12-21 — plan — plan approved
- 2026-12-21 — build — build started
