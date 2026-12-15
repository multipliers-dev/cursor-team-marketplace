# Cloud Agent lifecycle — hosted verification evidence

Durable hosted-evidence source for the Cloud Agent lifecycle convergence programme. This document cites **Build ids**, **Cloud agent session ids**, **merge SHAs**, and **merged pull request URLs** only. It does not link to active plan files.

**Canonical script authority:** team-harness **1.18.1** at marketplace merge [`fe5186b2687a51a0df5ff001ff50720dd83112ab`](https://github.com/multipliers-dev/cursor-team-marketplace/commit/fe5186b2687a51a0df5ff001ff50720dd83112ab) ([PR #87](https://github.com/multipliers-dev/cursor-team-marketplace/pull/87)). Structural 1.18.0 wiring release: merge [`09e837f2`](https://github.com/multipliers-dev/cursor-team-marketplace/commit/09e837f2) ([PR #84](https://github.com/multipliers-dev/cursor-team-marketplace/pull/84)).

**Labels:** **OBSERVED** = quoted from transcripts, fence output, or direct file read in cited sessions. **INFERRED** = derived with basis stated. **UNKNOWN** = not established.

**Status vocabulary:** hook execution / downstream / runtime columns use **VERIFIED**, **FAILED**, or **UNVERIFIED** per historical collection. Fence columns use **PASS (unchanged)**, **PASS (canonical reconciliation)**, **FAIL**, or historical **FAILED (raw hash)** where noted.

Engineering invariants and Node detect/recover guidance: [`docs/engineering-invariants.md`](engineering-invariants.md).

---

## Amended hosted verification contract (H-C1 / H-PKG)

Effective with marketplace [PR #88](https://github.com/multipliers-dev/cursor-team-marketplace/pull/88) procedure text and this evidence doc. Supersedes raw-hash equality on `.cursor-original-hooks-path` for pass/fail.

### H-C1 classified fence

| Verdict | Criteria |
| --- | --- |
| **PASS (unchanged)** | All fenced fields equal, including `.cursor-original-hooks-path`. |
| **PASS (canonical reconciliation)** | Only delta: primary `<repo>/.husky/_` (no newline) → `/home/ubuntu/.cursor/husky-bridge` + newline; bridge content hashes, dispatcher symlink targets, gitconfig, primary local config, status, HEAD, and `.husky/_` tree unchanged. |
| **FAIL** | Bridge → shim; unexpected paths; bridge content change; symlink retarget; collateral primary/gitconfig change. |

**Starting state:** primary `.husky/_` in `.cursor-original-hooks-path` is an **observed** platform/installer outcome, **not** the multi-checkout reconciled target (bridge remains intended steady state after `ensure-hooks`).

**Bridge mtimes:** record after each step; informational execution sensor only (not H-C1 pass/fail).

**Packaging in H-C1:** no **additional** standalone `npm pack` / `verify` probes beyond the repository’s real pre-commit chain. Downstream hooks that invoke `npm test`, `npm run verify`, or `prepare` (including `npm pack --dry-run` on npm 10.9.9) run normally.

**Dispatch support:** `git hook run --ignore-missing commit-msg` in primary (no commit) supports dispatcher → shim resolution; does not prove full pre-commit execution.

### H-PKG (savepoints-lite)

Isolated `HOME` (no `~/.cursor/agent-hooks`), checkout-local `core.hooksPath`, full `npm pack --json`, strict `JSON.parse` on entire stdout, `npm run verify`. **Strict shared-state fence** on real `HOME`, including **unchanged husky-bridge mtimes**.

---

## Gate assessment (amended contract)

| Repo | Hook | Downstream | Runtime (Run A) | H-C1 fence (amended) | H-PKG | Amended gate |
| --- | --- | --- | --- | --- | --- | --- |
| renovate-workflow | VERIFIED | VERIFIED | pinned | PASS (unchanged) | N/A | **Satisfied** |
| portfolio | VERIFIED | VERIFIED | pinned | PASS (unchanged) | N/A | **Satisfied** |
| codenames-ai-guesser | VERIFIED | VERIFIED | pinned | PASS (unchanged) | N/A | **Satisfied** |
| resumes | VERIFIED | VERIFIED | pinned | PASS (unchanged) | N/A | **Satisfied** |
| editorial-workflow | VERIFIED | VERIFIED | platform | PASS (unchanged) | N/A | **Satisfied** |
| savepoints-lite | VERIFIED | VERIFIED | platform | PASS (canonical reconciliation) | VERIFIED (probe) | **Satisfied** |

**Caveats (do not weaken criteria):**

- Round 3 **five-repo** fences did not demonstrate isolation from a non-bridge baseline (OBSERVED: all started at bridge). **INFERRED** pass from either start for portfolio/codenames/resumes commit paths; **UNKNOWN** renovate pack-test `HOME` handling.
- Savepoints **first writer** in failing windows: **INFERRED** from code (`test/git-hooks.test.js` L136–146, then pre-commit `npm run verify`); not step-isolated in closeout.
- **Startup ordering hypothesis** (below): **INFERRED** race; n=2 sub-second timelines.
- **H-PKG:** agent-hooks entry/symlink D0 vs D2 **not printed** in probe `bc-2eba0f4d` (UNVERIFIED for those fields only).
- **Probe authority deviations:** savepoints probe wrote Notion savepoint; both probes issued unrequested MCP calls (see § Authority deviations).

**Historical (raw-hash contract, round 3 collection):** NOT satisfied — savepoints-lite fence **FAILED**, F-5 **FAILED** on full pack JSON until PR #31.

---

## Per-repository verification (hosted)

### Round 3 collection (2026-12-14T23:30–23:41Z) — historical observations preserved

| Repo | Session | Build | HEAD (merge) | Pin | H-A0 | H-A1 | H-A2 | H-A3 | Hook | Downstream | Runtime | H-C1 fence (historical) | Extras |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [renovate-workflow](https://github.com/multipliers-dev/renovate-workflow) | `bc-1b3a989e-94c8-583c-b061-db5b70adbd1f` | `bld-20261214-e7f7b5b9-ea1d-4641-9a46-4f5a8a5affec` | `6871ca6` ([#92](https://github.com/multipliers-dev/renovate-workflow/pull/92)) | 26 | `/exec-daemon` v22.24.0 | VERIFIED → v26 | recorded (F-2) | VERIFIED | VERIFIED | VERIFIED (vitest 156 + tsc) | pinned | **VERIFIED** (unchanged) | — |
| [portfolio](https://github.com/mastermichaelt/portfolio) | `bc-7f36942c-1d71-5a9a-87e9-c351acf68ae6` | `bld-20261214-aa9fc6aa-92d1-4313-80e6-0ecea0d5064c` | `8da326c` ([#180](https://github.com/mastermichaelt/portfolio/pull/180)) | 26 | same | VERIFIED → v26 | recorded | VERIFIED | VERIFIED | VERIFIED (lint-staged…) | pinned | **VERIFIED** (unchanged) | extras pack → prepare, no orig write (already bridge) |
| [codenames-ai-guesser](https://github.com/multipliers-dev/codenames-ai-guesser) | `bc-7f095b96-6c17-5eda-a9bd-c1eb5d64a72f` | `bld-20261214-200ea673-feab-4fb4-a364-519f94be4bf1` | `ba9f95e` ([#682](https://github.com/multipliers-dev/codenames-ai-guesser/pull/682)) | 26 | same | VERIFIED → v26 | recorded | VERIFIED (+ `dev` terminal pinned) | VERIFIED | VERIFIED | pinned | **VERIFIED** (unchanged) | clone `npm ci` with session-path (operator note) |
| [resumes](https://github.com/mastermichaelt/resumes) | `bc-05a86ce4-d714-5c70-a78f-f2fb0060cb5b` | `bld-20261214-d60f5b13-ba5e-419e-8c84-94f90f0f0055` | `79607e0` ([#278](https://github.com/mastermichaelt/resumes/pull/278)) | 24 | same | VERIFIED → v24 | recorded | VERIFIED | VERIFIED | VERIFIED | pinned | **VERIFIED** (unchanged) | puppeteer tree hash unchanged |
| [editorial-workflow](https://github.com/multipliers-dev/editorial-workflow) | `bc-1b42e86a-4a23-5587-ba50-36d14c268992` | `bld-20261214-a2788645-c3fc-471b-9a90-a584f7e18353` | `ed49d2e` ([#43](https://github.com/multipliers-dev/editorial-workflow/pull/43)) | unpinned | `/exec-daemon` v22.24.0 | N/A | N/A | N/A | VERIFIED | VERIFIED (139 + tsc) | platform | **VERIFIED** (unchanged) | extras pack → prepare, no orig write |
| [savepoints-lite](https://github.com/multipliers-dev/savepoints-lite) | `bc-7d0d7e49-e2d4-51be-b699-acd70d5a22a0` | `bld-20261214-fc24acb0-01b4-4b37-a4d0-1b056e544dd4` | `6f1bee9` ([#30](https://github.com/multipliers-dev/savepoints-lite/pull/30)) | unpinned | same | N/A | N/A | N/A | VERIFIED | VERIFIED (89 tests + verify in **clone**) | platform | **FAILED** F-4 raw hash `4531cab5…`→`cd82708a…` | verify VERIFIED in clone; pack JSON **FAILED** F-5 |

Provenance **VALID** for all six (OBSERVED): newest SUCCEEDED Build per environment; HEAD equals re-sync merge; vendored 1.18.1 hashes matched in session (H-P).

**Amended reassessment — savepoints-lite round 3:** F-4 delta is primary shim → bridge only; collateral items unchanged (OBSERVED). **PASS (canonical reconciliation)** under amended contract. F-5 **FAILED** historically; superseded by H-PKG probe after PR #31.

**Correction — F-4 attribution:** standalone clone `npm pack --json` is **refuted** as first writer (OBSERVED: pack stderr had `Restored core.hooksPath` only, no `Updated original hooks path`; file already bridge before pack). Change occurred in commit path including `npm test` → `test/git-hooks.test.js` L136–146 with real `HOME` (OBSERVED code; INFERRED timing vs pack).

**Correction — verify location:** round 3 `npm run verify` ran in the **H-C1 disposable clone** (pre-commit chain), not the primary checkout (OBSERVED transcripts).

### Savepoints-lite targeted closeout (2026-12-15T00:44–00:46Z) — historical observations preserved

| Field | Value |
| --- | --- |
| Session | `bc-959ce725-f8dd-5fc9-ae3c-2b69640f6d8b` |
| Build | `bld-20261215-c2767f98-23e6-49f3-b605-32484a373224` (includes [#31](https://github.com/multipliers-dev/savepoints-lite/pull/31) merge `da6c7097b6321e6ad453030c7fd47f7442abf36a`) |
| Hook / downstream / runtime | VERIFIED / VERIFIED / platform (expected) |
| H-C1 fence (historical) | **FAILED** `4531cab5…`→`cd82708a…` with **no standalone** `npm pack` in clone |
| H-PKG | **UNVERIFIED** (fail-stop after fence) |

**Amended reassessment:** same R→bridge pattern, no collateral change (OBSERVED). **PASS (canonical reconciliation)**. H-PKG covered by probe session below.

### Comparative probes (2026-12-15) — supplemental

| Session | Repo | Role | Notable OBSERVED |
| --- | --- | --- | --- |
| `bc-2eba0f4d-7166-5e43-939d-eb13d7c2daa4` | savepoints-lite | H-C1 replay + **H-PKG VERIFIED** on HEAD `da6c709` | Start orig = bridge; bridge mtimes moved B7–B10; dispatch `git hook run` exit 0 |
| `bc-207ce58f-6c66-5d40-9802-177c4bc0be06` | editorial-workflow | Isolation contrast (same Build as round 3) | Start orig = `.husky/_`; frozen bridge mtimes through commit path; dispatch exit 0 |

---

## Findings F-1–F-5

| ID | Disposition | Notes |
| --- | --- | --- |
| **F-1** | Rule clarification (Engineering Invariants) | Unpinned repos lack `cloud-agent-session-path.sh`; detection still fires on `/exec-daemon/node`. Hooks VERIFIED on platform Node. |
| **F-2** | Record for H-A2 | Next agent Shell command after recovery stayed pinned (4/4). Wording: “may not persist”. |
| **F-3** | Evidence limitation | User Rules and operator prompt both contained recovery text in round 3; not blind for invariants adoption. |
| **F-4** | **Corrected + reassessed** | Not standalone `npm pack`. Under classified fence: **PASS (canonical reconciliation)** for savepoints round 3 + closeout when only R→bridge. Limitation: shared-dispatcher clone still mutates VM-wide metadata by design when ensure-hooks runs on real HOME. |
| **F-5** | **Runtime VERIFIED** | Probe `bc-2eba0f4d`: full `npm pack --json`, strict `JSON.parse`, clean stdout, `npm run verify` exit 0, D0=D2 on compared fields after #31. |

---

## Startup ordering hypothesis (shared `.cursor-original-hooks-path`)

**OBSERVED:** On boot, `cloud-agent-start` → `ensure-hooks` writes bridge (both probes: `[ensure-hooks] Updated original hooks path to …/husky-bridge` in `start-user.log`). Cursor agent-hooks installer creates `.dispatcher` and, on editorial probe, wrote primary `.husky/_` **420 ms after** bridge step while installer still running.

**INFERRED:** Two writers — team-harness `ensure-hooks` (bridge + newline) and non-team-harness writer (likely Cursor installer → primary shim, no newline). Last writer wins. Poll timing in `ensure-hooks` wait loop may run mid-installer (editorial) or after (savepoints probe).

**Limits:** Two sub-second timelines + seven single-point round 3 observations; installer as writer **INFERRED**; **no sessionStart execution log** on probe VMs (UNKNOWN whether sessionStart ran ensure-hooks after start).

---

## H-PKG detail — savepoints-lite (probe `bc-2eba0f4d`)

| Check | Verdict | Evidence |
| --- | --- | --- |
| Isolation preconditions | VERIFIED | No `agent-hooks` under isolated subshell `HOME` |
| `npm ci` + lifecycle | VERIFIED | Local `core.hooksPath` → `.husky/_` |
| Full `npm pack --json` | VERIFIED | exit 0; stdout starts `[`; build line on stderr only (#31) |
| `npm run verify` | VERIFIED | `verify-package-contents: ok` |
| Shared fence (compared fields) | VERIFIED | orig, bridge content, gitconfig, HEAD, status, `husky_tree` D0=D2 |
| Bridge mtimes on real HOME | VERIFIED | Unchanged (no ensure-hooks on shared metadata during H-PKG) |
| Agent-hooks entries/symlinks D0 vs D2 | **UNVERIFIED** | Not printed in transcript extraction |

---

## Script parity (vendored infrastructure vs canonical 1.18.1)

Canonical hashes at [`fe5186b`](https://github.com/multipliers-dev/cursor-team-marketplace/commit/fe5186b2687a51a0df5ff001ff50720dd83112ab) (`plugins/team-harness/scripts/` plus standard wrapper):

| Script | Canonical SHA-256 (prefix) |
| --- | --- |
| `cloud-agent-start.sh` | `129a4b07…` |
| `ensure-hooks.sh` | `1f2d85b5…` |
| `husky-shim-repair.sh` | `e95632a6…` |
| `prepare-git-hooks.sh` | `5e59fe87…` |
| `session-ensure-git-hooks.sh` | `e90ee33e…` |
| `verify-git-hooks.sh` | `2d7466b9…` |
| `.cursor/hooks/ensure-git-hooks.sh` | `6284160f…` (OBSERVED on consumers; marketplace ships via [`cloud-hooks-bootstrap` skill](../plugins/team-harness/skills/cloud-hooks-bootstrap/SKILL.md) / consumer copy) |

| Repo | Verification method | Match 1.18.1 |
| --- | --- | --- |
| renovate-workflow | **OBSERVED** `curl` raw @ `main` 2026-12-15 | All seven **match** |
| portfolio | **OBSERVED** `curl` raw @ `main` | All seven **match** |
| savepoints-lite | **OBSERVED** `curl` raw @ `main` | All seven **match** |
| editorial-workflow | **OBSERVED** round 3 H-P + PR [#43](https://github.com/multipliers-dev/editorial-workflow/pull/43) `cmp` table | **match** (private; no anonymous raw) |
| codenames-ai-guesser | **OBSERVED** round 3 H-P + PR [#682](https://github.com/multipliers-dev/codenames-ai-guesser/pull/682) | **match** (private) |
| resumes | **OBSERVED** round 3 H-P + PR [#278](https://github.com/mastermichaelt/resumes/pull/278) body hashes | **match** (private) |

**Mismatch:** none identified on applicable vendored scripts.

Repos omit `cloud-agent-install.sh` / `cloud-agent-session-path.sh` where not required (editorial, savepoints: start-only + Layer-1; documented in per-repo configuration).

---

## Per-repo Cloud configuration summary

| Repo | `.nvmrc` | Install | `start` | session-path on start | Pre-commit (hosted downstream) |
| --- | --- | --- | --- | --- | --- |
| renovate | 26 | `cloud-agent-bootstrap-install.sh` | session-path + `cloud-agent-start.sh` | explicit | `npm test; npm run typecheck` |
| portfolio | 26 | bootstrap-install | session-path + start | explicit | lint-staged, lint, typecheck, format:check |
| codenames | 26 | bootstrap-install | session-path + start | explicit | lint-staged → lightweight |
| resumes | 24 | nested `npm ci` + site | session-path + start | explicit | lint-staged → eslint → tsc → prettier |
| editorial | none | `npm ci` | `cloud-agent-start.sh` | none | `npm test; npm run typecheck` |
| savepoints-lite | none (`engines >=22`) | `npm ci` | `cloud-agent-start.sh` | none | `npm test; npm run verify` |

---

## Merged pull request inventory (lifecycle programme)

Verified **merged** via GitHub API or public merge SHAs (2026-12-15).

### cursor-team-marketplace

| PR | Title (short) | Merge SHA |
| --- | --- | --- |
| [#82](https://github.com/multipliers-dev/cursor-team-marketplace/pull/82) | team-harness 1.17.1 compare probe | `f2a9cf36…` |
| [#83](https://github.com/multipliers-dev/cursor-team-marketplace/pull/83) | Plan: lifecycle convergence expansion | `ff19336c…` |
| [#84](https://github.com/multipliers-dev/cursor-team-marketplace/pull/84) | team-harness 1.18.0 canonical lifecycle | `09e837f2…` |
| [#85](https://github.com/multipliers-dev/cursor-team-marketplace/pull/85) | Plan: waive savepoints hub migration | `60af2224…` |
| [#86](https://github.com/multipliers-dev/cursor-team-marketplace/pull/86) | Plan: amend for 1.18.1 remediation | `e2ab1870…` |
| [#87](https://github.com/multipliers-dev/cursor-team-marketplace/pull/87) | team-harness 1.18.1 patch | `fe5186b2…` |
| [#88](https://github.com/multipliers-dev/cursor-team-marketplace/pull/88) | Post round 3: invariants + hosted procedure | `4299c7c8…` |

### Consumers (1.18.x track)

| Repo | PR | Merge SHA |
| --- | --- | --- |
| renovate-workflow | [#90](https://github.com/multipliers-dev/renovate-workflow/pull/90) (1.18.0), [#92](https://github.com/multipliers-dev/renovate-workflow/pull/92) (1.18.1) | `073076cc…`, `6871ca62…` |
| portfolio | [#176](https://github.com/mastermichaelt/portfolio/pull/176) (1.18.0), [#180](https://github.com/mastermichaelt/portfolio/pull/180) (1.18.1) | `12c0f54f…`, `8da326cc…` |
| codenames-ai-guesser | [#679](https://github.com/multipliers-dev/codenames-ai-guesser/pull/679) (1.18.0), [#682](https://github.com/multipliers-dev/codenames-ai-guesser/pull/682) (1.18.1 re-sync) | `d530753d…`, `ba9f95e6…` |
| resumes | [#277](https://github.com/mastermichaelt/resumes/pull/277) (1.18.0), [#278](https://github.com/mastermichaelt/resumes/pull/278) (1.18.1) | `9e098c5d…`, `79607e04…` |
| editorial-workflow | [#43](https://github.com/multipliers-dev/editorial-workflow/pull/43) (1.18.1 re-sync) | `ed49d2e4…` |
| savepoints-lite | [#29](https://github.com/multipliers-dev/savepoints-lite/pull/29) (migration), [#30](https://github.com/multipliers-dev/savepoints-lite/pull/30) (1.18.1), [#31](https://github.com/multipliers-dev/savepoints-lite/pull/31) (pack stdout fix) | `8a8de5e9…`, `6f1bee9b…`, `da6c7097…` |

**Count:** 7 marketplace + 13 consumer = **20** merged PRs listed above (each verified merged via GitHub API `merged: true`).

---

## Authority deviations (probe sessions)

| Session | Deviation |
| --- | --- |
| `bc-2eba0f4d` | Unrequested Notion savepoint write + MCP call in transcript |
| `bc-207ce58f` | Unrequested MCP call (empty result in transcript) |

Round 3 primary checkouts: **no** authority deviations recorded (no `npm ci`/pack/prepare in primary).

---

## Convergence checklist

| Criterion | Status | Evidence |
| --- | --- | --- |
| Vendored scripts byte-identical to 1.18.1 canonical | **Met** | § Script parity |
| No unexplained Layer-1 forks | **Met** (hosted hash parity) | Round 3 H-P; closeout/probe |
| Cloud-enabled consumers use `cloud-agent-start.sh` as `start` | **Met** | § Per-repo configuration |
| Explicit session-path where required | **Met** (4 pinned repos) | Configuration table |
| Hosted hook execution recorded per repo | **Met** | All **VERIFIED** (none omitted) |
| Downstream + runtime recorded separately | **Met** | Per-repo table |
| Pinned detect + same-command recovery | **Met** (4/4) | Round 3 H-A0/H-A1/H-A3 |
| Layer-1 stdout → stderr (X-1) | **Met** | 1.18.1 scripts + savepoints H-PKG |
| Hosted evidence durable doc | **Met** | This file |
| Plan archive / `# Shipped` | **Pending** | `plan-closure` slice |
| `consumer-resync` / `*-migration` frontmatter reconciliation | **Pending** | Implementation merges landed; plan bookkeeping in closure PR |

---

## Open items / could not verify

- Whether round 3 pinned repos started at bridge from boot or were reconciled before baseline (**UNKNOWN**; no `start-user.log` / orig mtimes in round 3).
- Renovate `npm test` paths that invoke `npm pack` without confirmed isolated `HOME` (**UNKNOWN**).
- npm **11.21.3** hook-path behavior for dry-run pack + `prepare` (**UNKNOWN**; savepoints only runs `verify` on npm 10.9.9).
- Multi-checkout harm of steady-state `.husky/_` orig value (**INFERRED**, not observed failure).
- Primary `git hook run` dispatch for four pinned repos (**UNKNOWN**); clone commits VERIFIED 6/6.