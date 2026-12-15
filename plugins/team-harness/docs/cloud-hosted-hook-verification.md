# Cloud hosted hook verification (operators)

Engineering contracts for **hosted** verification of team-harness Layer 1 and Cloud lifecycle wiring on Cursor Cloud Agents. Ordinary agent Shell commands only unless noted. Node detect/recover for agents is in [`docs/engineering-invariants.md`](../../../docs/engineering-invariants.md). Wiring bootstrap is in the [`cloud-hooks-bootstrap`](../skills/cloud-hooks-bootstrap/SKILL.md) skill.

**Labels:** **OBSERVED** — directly recorded in a hosted session or file read. **INFERRED** — derived with stated basis. **UNKNOWN** — not established.

Record **hook execution**, **downstream completion**, and **actual Node runtime** (pinned / platform / mixed) as **separate** verdicts.

---

## H-C1 — shared-dispatcher hook clone (classified fence)

Use a disposable clone whose `core.hooksPath` points at the VM shared `~/.cursor/agent-hooks/*` dispatcher (copied from the primary checkout). Where the repo pins Node, Run A sources `scripts/cloud-agent-session-path.sh` in the same command as `git commit`; Run B in plain shell is informational.

| Fence verdict | Criteria |
| --- | --- |
| **PASS (unchanged)** | All fenced fields equal, including shared `.cursor-original-hooks-path`. |
| **PASS (canonical reconciliation)** | Only delta: primary checkout `.husky/_` (no newline) → `~/.cursor/husky-bridge` + newline; bridge **content** hashes, dispatcher symlink targets, gitconfig, and primary local config, status, HEAD, and `.husky/_` tree unchanged. |
| **FAIL** | Bridge → primary shim during the window; unexpected path values; bridge content change; symlink retarget; collateral primary or gitconfig change. |

**Starting state:** A primary `.husky/_` value in `.cursor-original-hooks-path` is an **observed** outcome (often platform installer ordering), not the reconciled steady state. The bridge path is the target after `ensure-hooks` runs.

**Bridge mtimes (informational):** Record `~/.cursor/husky-bridge/*` mtimes after steps. Movement indicates `ensure-hooks` on real `HOME`; not a pass/fail fence criterion.

**Packaging in the clone:** Do not add standalone `npm pack` or `verify` probes beyond the repository’s real pre-commit chain. Repository-defined downstream (`npm test`, `npm run verify`, indirect `prepare` via `npm pack --dry-run` on npm 10.9.9) is in scope.

**Primary checkout:** Do not run `npm ci`, lifecycle-bearing `npm pack`, or `npm run prepare` in the primary Cloud checkout to establish a fence baseline.

**Dispatch probe (supporting):** `git hook run --ignore-missing commit-msg` in the primary checkout (no commit) supports dispatcher → shim resolution; it does not prove a full `pre-commit` body ran in the primary.

---

## H-PKG — lifecycle-bearing packaging (isolated)

For release contracts that require strict `JSON.parse` on **full** `npm pack --json` stdout:

- Run outside the H-C1 shared-dispatcher clone.
- Use isolated `HOME` (no `~/.cursor/agent-hooks`), checkout-local `core.hooksPath`, full `npm pack --json`, and `npm run verify` where applicable.
- **Strict shared-state fence** on the real `HOME`: compared fields unchanged at end, including **unchanged husky-bridge mtimes** (no `ensure-hooks` on shared metadata during H-PKG).
- Layer-1 diagnostics on **stderr** only; machine-readable output must not be prefixed on stdout.

---

## Platform and tooling limitations (generic)

| Topic | Verdict | Notes |
| --- | --- | --- |
| Ordinary agent shell Node | OBSERVED | Platform PATH often lists `/exec-daemon` first; pinned major differs until explicit session-path in the same command. |
| PATH after recovery | OBSERVED / INFERRED | Same-command recovery works on pinned majors; the next Shell command may still show pinned PATH. |
| Unpinned consumers | OBSERVED | No `cloud-agent-session-path.sh`; engineering-invariants detect/recover does not apply by design. |
| Startup `.cursor-original-hooks-path` | OBSERVED + INFERRED | `cloud-agent-start` → `ensure-hooks` writes bridge; a separate writer (inferred: Cursor agent-hooks installer) may write primary `.husky/_` later. **INFERRED** race when boot timelines are sub-second (limited n). |
| sessionStart logs | UNKNOWN | No execution log on some VMs; frozen bridge mtimes suggest no post-boot ensure-hooks until verification steps. |
| npm 10.9.9 `npm pack --dry-run` | OBSERVED | May still run `prepare` / `ensure-hooks` despite `--ignore-scripts` and `npm_config_ignore_scripts=true`. |
| Shared dispatcher + real `HOME` | OBSERVED | Clone steps that run ensure-hooks on inherited `HOME` can update VM-wide metadata; classified fence separates canonical reconciliation from collateral harm. |

---

## Detection checks (summary)

| Check | Purpose |
| --- | --- |
| **H-A0** | Ordinary shell: `command -v node` vs `.nvmrc` major (pinned: expect `/exec-daemon/node` mismatch). |
| **H-A1** | Same-command recovery via `. scripts/cloud-agent-session-path.sh && …` (pinned repos). |
| **H-A2** | Record whether recovery persists to the next independent Shell command. |
| **H-A3** | Clone hook chain with recovery vs plain shell (pinned repos). |
| **Start log** | `~/.cursor/team-harness-cloud-node-path.log` describes the **start process only**, not ordinary agent commands. |

Per-repo hosted rows and programme merge inventory are **operator records** (gitignored in marketplace repo: `.agent-runs/cloud-agent-lifecycle-operator-evidence.md`); do not commit them to public plugin docs.