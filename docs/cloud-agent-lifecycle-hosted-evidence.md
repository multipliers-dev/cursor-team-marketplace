# Cloud Agent lifecycle — hosted verification reference

Public engineering reference for Cloud Agent hook reconciliation, hosted verification contracts, and aggregate outcomes after team-harness **1.18.1** consumer alignment. This document describes **contracts and methodology** only. It does not cite Cloud session ids, environment Build ids, consumer repository names, or per-repository merge SHAs.

Detailed per-repository tables, merged-PR inventory, and transcript-level evidence belong in **gitignored operator evidence** under `.agent-runs/` (see [Operator evidence boundary](#operator-evidence-boundary)).

Script authority for byte identity is the vendored files under `plugins/team-harness/scripts/` at release **1.18.1**. Node detect/recover behaviour for agents is in [`docs/engineering-invariants.md`](engineering-invariants.md).

**Labels:** **OBSERVED** = directly recorded in a hosted session or file read. **INFERRED** = derived with stated basis. **UNKNOWN** = not established.

**Status vocabulary:** **VERIFIED**, **FAILED**, **UNVERIFIED**, **N/A** for hook execution, downstream completion, and runtime separately.

---

## Hosted verification contracts

### H-C1 — shared-dispatcher hook clone (classified fence)

Hosted verification uses a disposable clone whose `core.hooksPath` points at the VM shared `~/.cursor/agent-hooks/*` dispatcher (copied from the primary checkout). Record **three verdicts** per applicable consumer: hook invocation, downstream completion, and actual Node runtime (pinned / platform / mixed). Run A uses explicit session-path where the repository pins Node; Run B in plain shell is informational where applicable.

| Fence verdict | Criteria |
| --- | --- |
| **PASS (unchanged)** | All fenced fields equal, including shared `.cursor-original-hooks-path`. |
| **PASS (canonical reconciliation)** | Only delta: primary checkout `.husky/_` (no newline) → `/home/ubuntu/.cursor/husky-bridge` + newline; bridge **content** hashes, dispatcher symlink targets, gitconfig, and primary local config, status, HEAD, and `.husky/_` tree unchanged. |
| **FAIL** | Bridge → primary shim during the window; unexpected path values; bridge content change; symlink retarget; collateral primary or gitconfig change. |

**Starting state:** A primary `.husky/_` value in `.cursor-original-hooks-path` is an **observed** outcome (often platform installer ordering), **not** the multi-checkout reconciled steady state. The bridge path remains the target after team-harness `ensure-hooks` runs.

**Bridge mtimes:** Record `~/.cursor/husky-bridge/*` mtimes after each step as an **informational** sensor that `ensure-hooks` ran on the real `HOME`. Mtime movement is not an H-C1 pass/fail criterion.

**Packaging in the clone:** Do **not** add standalone `npm pack` or `verify` probes beyond what the repository’s real pre-commit chain executes. Hooks that run `npm test`, `npm run verify`, or indirect `prepare` (including `npm pack --dry-run` on npm 10.9.9) are in scope.

**Dispatch support (primary, no commit):** `git hook run --ignore-missing commit-msg` with `commit-msg` absent or message-only supports dispatcher → shim resolution. It does **not** prove a full lifecycle-bearing `pre-commit` body executed in the primary checkout.

**Primary checkout rule:** Do not run `npm ci`, lifecycle-bearing `npm pack`, or `npm run prepare` in the primary Cloud checkout to establish or “fix” a fence baseline.

### H-PKG — lifecycle-bearing packaging (isolated)

For consumers whose release contract requires strict `JSON.parse` on **full** `npm pack --json` stdout:

- Run outside the H-C1 shared-dispatcher clone.
- Use isolated `HOME` (no `~/.cursor/agent-hooks`), checkout-local `core.hooksPath`, full `npm pack --json`, and `npm run verify` where applicable.
- **Strict shared-state fence** on the real `HOME`: compared fields unchanged at end, including **unchanged husky-bridge mtimes** (proves no `ensure-hooks` on shared metadata during H-PKG).
- Layer-1 diagnostics must remain on **stderr**; machine-readable output must not be prefixed on stdout.

---

## Verification methodology (summary)

| Check | Purpose |
| --- | --- |
| **H-A0** | Ordinary agent shell: `command -v node` vs pin (pinned repos expect mismatch with `/exec-daemon/node` on Cloud). |
| **H-A1** | Same-command recovery: `. scripts/cloud-agent-session-path.sh && …` resolves pinned major (pinned repos only). |
| **H-A2** | Record whether recovery persists to the **next** independent agent Shell command (may persist; wording “may not persist”). |
| **H-A3** | Clone hook chain with recovery vs plain shell (pinned repos). |
| **H-C1** | Shared-dispatcher clone commits + classified fence. |
| **H-PKG** | Isolated packaging strict JSON (where applicable). |
| **Start log** | `~/.cursor/team-harness-cloud-node-path.log` describes **start process only**, not ordinary agent commands. |

---

## Platform and tooling limitations (generic)

| Topic | Verdict | Notes |
| --- | --- | --- |
| Ordinary agent shell Node | OBSERVED | Platform PATH often lists `/exec-daemon` first; pinned major differs until explicit session-path in the same command. |
| PATH after recovery | OBSERVED / INFERRED | Same-command recovery works on pinned majors; next Shell command may still show pinned PATH (agent Shell persistence). |
| Unpinned consumers | OBSERVED | No `cloud-agent-session-path.sh`; invariants detect/recover block does not apply by design (**F-1**). |
| Startup `.cursor-original-hooks-path` | OBSERVED + INFERRED | `cloud-agent-start` → `ensure-hooks` writes bridge; a separate writer (inferred: Cursor agent-hooks installer) may write primary `.husky/_` later; last writer wins. Evidence: two sub-second boot timelines + single-point samples (**INFERRED** race; n limited). |
| sessionStart logs | UNKNOWN | No execution log found on some probe VMs; frozen bridge mtimes suggest no post-boot ensure-hooks until verification steps. |
| npm 10.9.9 `npm pack --dry-run` | OBSERVED | May still run `prepare` / `ensure-hooks` despite `--ignore-scripts` and `npm_config_ignore_scripts=true`. |
| Shared dispatcher + real HOME | OBSERVED | Clone steps that run ensure-hooks on inherited `HOME` can update VM-wide metadata by design; classified fence separates canonical reconciliation from collateral harm. |
| H-PKG symlink inventory | UNVERIFIED | Some probes compared selected fence fields only; agent-hooks entry/symlink equality was not always printed. |

---

## Aggregate hosted outcomes (amended classified contract)

Six Cloud-enabled Husky consumers were migrated to team-harness **1.18.1** and re-verified on promoted environment Builds after re-sync.

| Dimension | Summary |
| --- | --- |
| **Consumers** | 6 |
| **Pinned Node (`.nvmrc`)** | 4 |
| **Unpinned** | 2 |
| **Hook execution** | 6 / 6 **VERIFIED** |
| **Downstream completion** | 6 / 6 **VERIFIED** |
| **Run A runtime (pinned repos)** | 4 / 4 **pinned** after session-path |
| **Run A runtime (unpinned)** | 2 / 2 **platform** (expected) |
| **H-A1 recovery (pinned)** | 4 / 4 **VERIFIED** |
| **H-C1 fence (amended)** | 5 **PASS (unchanged)**; 1 **PASS (canonical reconciliation)** |
| **H-PKG** | 1 applicable consumer: **VERIFIED** under isolated hooks + strict JSON |
| **Vendored script parity vs 1.18.1** | 6 / 6 **match** (3 public `main` raw hash, 3 private hosted H-P) |
| **Raw-hash H-C1 contract (historical round 3)** | **NOT satisfied** (one consumer fence FAILED; packaging JSON FAILED until stderr fix) |
| **Amended gate (current contract)** | **Satisfied** for all six, with documented caveats below |

**Caveats (criteria unchanged):** Round 3 fences for five consumers did not demonstrate isolation from a non-bridge baseline (all started at bridge). One consumer’s commit path runs ensure-hooks on real `HOME` inside tests/pre-commit; first writer in failing windows is **INFERRED**, not step-isolated. Probe sessions included **authority deviations** (unrequested Notion/MCP); see operator evidence.

---

## Findings F-1–F-5 (dispositions)

| ID | Disposition |
| --- | --- |
| **F-1** | Engineering Invariants scope — unpinned consumers and detection without recovery path |
| **F-2** | Record for H-A2 — PATH may persist across agent Shell turns |
| **F-3** | Evidence limitation — recovery text present in plan prompt and User Rules (non-blind) |
| **F-4** | Standalone `npm pack` misattribution **corrected**; under classified fence **PASS (canonical reconciliation)** when R→bridge only |
| **F-5** | Full-pack strict JSON **runtime VERIFIED** after packaging stdout fix; clone `verify` in pre-commit was in disposable clone |

---

## Canonical script fingerprints (1.18.1)

SHA-256 prefixes for infrastructure scripts vendored from this marketplace release (verify with `sha256sum` on `plugins/team-harness/scripts/`):

| Script | Prefix |
| --- | --- |
| `cloud-agent-start.sh` | `129a4b07…` |
| `ensure-hooks.sh` | `1f2d85b5…` |
| `husky-shim-repair.sh` | `e95632a6…` |
| `prepare-git-hooks.sh` | `5e59fe87…` |
| `session-ensure-git-hooks.sh` | `e90ee33e…` |
| `verify-git-hooks.sh` | `2d7466b9…` |
| `.cursor/hooks/ensure-git-hooks.sh` (standard exec wrapper) | `6284160f…` |

Consumers vendor a subset (start-only + Layer-1 where applicable). **Mismatch:** none identified at hosted verification time.

---

## Convergence checklist (public view)

| Criterion | Status |
| --- | --- |
| Vendored scripts byte-identical to 1.18.1 canonical | **Met** (aggregate) |
| No unexplained Layer-1 forks | **Met** (hosted parity) |
| Cloud-enabled consumers use `cloud-agent-start.sh` as `start` | **Met** |
| Explicit session-path where required | **Met** (4 pinned) |
| Hosted hook execution recorded per applicable consumer | **Met** (none omitted in operator record) |
| Downstream + runtime recorded separately | **Met** |
| Pinned detect + same-command recovery | **Met** (4/4) |
| Layer-1 stdout → stderr (X-1) | **Met** |
| Public hosted reference on `main` | **Met** (this file) |
| Plan archive / shipped consolidation | **Pending** (`plan-closure`) |

---

## Operator evidence boundary

| Location | Contents |
| --- | --- |
| **`docs/cloud-agent-lifecycle-hosted-evidence.md`** (this file) | Contracts, methodology, platform limits, aggregate outcomes |
| **`.agent-runs/cloud-agent-lifecycle-operator-evidence.md`** (gitignored) | Per-repo rows, session/Build ids, SHAs, PR inventory, timelines, authority deviations |

Independent agents must not treat gitignored paths as the **sole** source of truth; the public doc plus operator-maintained `.agent-runs/` evidence together support human plan-closure.

---

## Open items (generic)

- Whether pinned consumers started at bridge before round 3 baseline or were reconciled earlier: **UNKNOWN** without boot-time orig telemetry in every session.
- Whether all `npm test` paths that invoke `npm pack` use isolated `HOME`: **UNKNOWN** for at least one pinned consumer.
- npm **11.x** hook-path behaviour for dry-run pack + `prepare`: **UNKNOWN** (verification used npm 10.9.9 on unpinned path).
- Multi-checkout effect of steady-state primary `.husky/_` orig value: **INFERRED**, not observed failure.
- Primary-checkout `git hook run` dispatch for all pinned consumers: **UNKNOWN**; shared-dispatcher clone commits **VERIFIED** for all six.