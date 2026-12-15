---
name: Cloud Agent lifecycle convergence
overview: "Byte-identical team-harness Cloud lifecycle + Layer-1 scripts across applicable consumers. Shipped 1.17.1 compare probe (PR #82); canonical 1.18.0 merged (PR #85 lineage). Ordinary agent shells are platform-controlled; the harness makes the expected Node environment available, observable and recoverable (detect + same-command recovery) rather than guaranteeing PATH correction in every agent command. Canonical 1.18.1 patch fixes Layer-1 stdout contamination, removes redundant persisted PATH snippets (H-S1), rewords start-process diagnostics, and extends engineering invariants (User Rules) with Node detect/recover; consumers re-sync in parallel after the amended plan merges."
todos:
  - id: plan-review
    content: "Plan-only PR — original node session probe backport plan review (superseded by convergence-plan-expansion)"
    status: completed
  - id: marketplace-probe
    content: "PR (cursor-team-marketplace): cloud-agent-start compare + vitest probe + team-harness 1.17.1 — merged PR #82"
    status: completed
  - id: convergence-plan-expansion
    content: "Plan-only PR — rename/expand plan for full Cloud Agent lifecycle convergence; do not implement"
    status: completed
  - id: hosted-baseline-gate
    content: "Manual verification gate — Renovate + Resumes hosted baseline (provisioning vs PATH separate); evidence handoff per plan; no PR"
    status: pending
  - id: canonical-lifecycle-release
    content: "PR (cursor-team-marketplace): canonical install/session-path/start + Layer-1 alignment tests, diagnostic isolation, skills/templates/docs, team-harness 1.18.0"
    status: completed
  - id: amend-plan-1.18.1-remediation
    content: "Plan-only PR — amend this plan for Michael-accepted revised remediation (team-harness 1.18.1 scope, hosted evidence, round-3 gate)"
    status: completed
  - id: hosted-path-probe
    content: "Manual gate (Resumes, no PR): H-A0, H-A1 (same-command recovery + NODE_OPTIONS execPath), H-A2, H-S1 (snippet necessity). Evidence recorded in Amendment 2026-12-14 (bc-1e9e545a); snippet removal authorized"
    status: completed
  - id: canonical-patch-release-1.18.1
    content: "PR (cursor-team-marketplace): Layer-1 diagnostics to stderr, remove persist_session_path snippets (H-S1), start-process WARN wording, engineering invariants Node guidance, docs, tests B1–B9/D15′/A-D1–3, team-harness 1.18.1"
    status: completed
  - id: consumer-resync-1.18.1
    content: "PRs (one per consumer, PARALLEL, one cloud agent per repo): renovate, portfolio, codenames, resumes, editorial, savepoints-lite — re-vendor canonical 1.18.1, retarget stdout assertions, update C3 script hashes"
    status: pending
  - id: editorial-migration
    content: "PR (editorial-workflow): re-vendor Layer-1, canonical start, exec sessionStart wrapper, blocking hook wait"
    status: pending
  - id: renovate-migration
    content: "PR (renovate-workflow): Node 26 Cloud parity per baseline, canonical scripts as required, fix AGENTS/tests"
    status: pending
  - id: portfolio-migration
    content: "PR (portfolio): byte-identical lifecycle trio + Layer-1; explicit session-path before start; drop forked install"
    status: pending
  - id: savepoints-migration
    content: "Waived — savepoints hub archived; savepoints-lite-migration covers package consumers (no PR)"
    status: cancelled
  - id: savepoints-lite-migration
    content: "PR (savepoints-lite): canonical start, Layer-1 re-vendor, exec sessionStart wrapper"
    status: pending
  - id: codenames-migration
    content: "PR (codenames-ai-guesser): byte-identical lifecycle + Layer-1; thin install wrapper; migrate log/PATH markers in active docs/tests"
    status: pending
  - id: resumes-migration
    content: "PR (resumes): canonical start + lifecycle per baseline; nested install wrapper; explicit PATH if required"
    status: pending
  - id: hosted-verification-gate
    content: "Manual verification gate — per-repo hook execution + runtime smoke; evidence handoff per plan; no PR"
    status: pending
  - id: convergence-audit
    content: "PR (cursor-team-marketplace): docs/cloud-agent-lifecycle-hosted-evidence.md + hash inventory + convergence checklist"
    status: completed
  - id: plan-closure
    content: "Docs-only PR: verify merged PRs + hosted evidence doc; reconcile all frontmatter; # Shipped; archive plan"
    status: pending
isProject: false
---

# Cloud Agent lifecycle convergence

## Plan evolution

| Phase | Outcome |
| ----- | ------- |
| **Original scope** | Diagnostic compare line in portable `cloud-agent-start.sh` ([Codenames #678](https://github.com/multipliers-dev/codenames-ai-guesser/pull/678) structure) and byte-copy to portfolio/savepoints. |
| **Shipped** | Slice **`marketplace-probe`** merged as [PR #82](https://github.com/multipliers-dev/cursor-team-marketplace/pull/82) — team-harness **1.17.1** (`cloud-agent-start` compare line, [`scripts/cloud-agent-start-probe.test.ts`](../../scripts/cloud-agent-start-probe.test.ts) matrix 1–11). |
| **Investigation** | Cross-repo `origin/main` audit found lifecycle/Layer-1 forks (Codenames install/path/start, portfolio install sudo delta, editorial pre-wait ensure-hooks, renovate Node 26 vs lean Cloud wiring, 1.17.1 auto session-path sourcing, diagnostic/`set -eu` coupling). |
| **Expanded objective** | **Full convergence** on **byte-identical shared infrastructure** vendored from team-harness — not identical `environment.json`, terminals, or install command strings. |

**Supersedes (do not ship as written):** pending **`portfolio-sync` / `savepoints-sync`** 1.17.1-only byte-copy; **`downstream-plan-status`** slice (status recording moves to **`plan-closure`** only).

---

## Amendment 2026-12-14 (team-harness 1.18.1)

**Execution gate (plan review):** **No** `canonical-patch-release-1.18.1` implementation, **no** `consumer-resync-1.18.1` PRs, and **no** team-harness **1.18.1** tag or npm publish may start until this amended plan is **reviewed and merged** on `main`. The slices below are authoritative for 1.18.1; they supersede remediation proposals in older investigation text where they conflict.

**Architectural decision (Michael Truong, 14 Dec 2026):** the harness does **not** guarantee transparent PATH correction inside every platform-controlled agent shell. Cursor should provide that guarantee. This repo makes the expected environment **available, observable and recoverable** (detect + same-command `. scripts/cloud-agent-session-path.sh && <cmd>`).

### Evidence and history (preserved; superseded items labelled)

| Phase | Verdict / outcome | Status |
| ----- | ----------------- | ------ |
| **`hosted-verification-gate` round 1** | Recorded under operator notes / round-1 consolidated report (Dec 2026). | **Historical** — retained; not rewritten. |
| **`hosted-verification-gate` round 2** | **NOT satisfied** — convergence cannot be claimed while D1–D4 (ordinary agent-shell Node on all four pinned repos; savepoints-lite stdout JSON failure; downstream not reached on portfolio/codenames/resumes; exec-daemon WARN never fires on start PATH) remain unresolved per round-2 consolidated report. | **Historical verdict** — informs 1.18.1 scope; round 3 re-runs after re-syncs. |
| **Root-cause investigation** (operator artifact `root-cause-report.md`, Dec 2026) | Finding **B** stdout contamination **CONFIRMED**; Finding **C** verification method gaps; Finding **D** intentional wrapper diffs. Finding **A** attributed PATH override to `__CURSOR_SANDBOX_ENV_RESTORE`. | **Partially superseded** — see correction below. |
| **PATH attribution correction** | Instrumented Resumes session **`bc-f42afc98`** (Build **`bld-20261214-ce164b12`**, env version **`4314737`**): BASH_ENV runs in the same bash pid; PATH after sourcing session-path is correct inside BASH_ENV; **`PATH_in_command`** matches uninstrumented baseline (`/exec-daemon` first). `__CURSOR_SANDBOX_ENV_RESTORE` contains **no PATH** (289 bytes). Wrapper runs `eval` of a saved sandbox snapshot from **fd 3** before user command — **inference:** fd-3 snapshot reapplies PATH. **Withdrawn:** every sentence blaming `__CURSOR_SANDBOX_ENV_RESTORE` for PATH (including root-cause A.4 reconciliation point 3). | **Correction note** on historical RCA; revised remediation is authoritative for 1.18.1. |
| **Instrumented BASH_ENV experiment** | Confirms platform re-applies PATH **after** BASH_ENV and before command body. Legacy Codenames successes depended on older platform behaviour (PATH without cargo/nvm entries). | **Observed** platform limitation for ordinary commands. |
| **`hosted-path-probe` prerequisites** | Resumes session **`bc-1e9e545a-47d7-53e9-81d2-3706b341134a`** (Build **`bld-20261214-c19844a8-f7c1-48b3-a7c5-9d0be768271a`**, env **`4314737`**, HEAD **`9e098c5`**). | See hosted matrix H-A0–H-S1 below; recorded in amendment, not gitignored-only. |

**Hosted prerequisite results (observation vs inference):**

| Check | Verdict | IDs | Notes / residual risk |
| ----- | ------- | --- | --------------------- |
| H-A0 | **Recorded** (mismatch expected) | `bc-1e9e545a` | Baseline ×2: `pin=24 have=22`, `/exec-daemon/node` v22.24.0, npm nvm 10.9.9. **Observation.** |
| H-A1 | **PASS** | same | Same-command recovery: `/usr/local/bin/node` v24.24.0, npm 11.21.3, `npm_node_execpath` and NODE_OPTIONS probe all pinned; `typecheck` exit 0. **Observation** — demonstrates recovery missing from instrumented BASH_ENV-only proof. |
| H-A2 | **Recorded** | same | Next command after recovery still showed v24 in-session; explicit baseline reset returns exec-daemon. Wording stays **“may not persist”**. **Observation** within session; **inference** for fresh-session baseline. |
| H-A3 | **PASS** (clone, fence) | same | Run A recovered: hook chain verified, downstream passed, runtime **pinned**. Run B plain: **mixed/platform** (hooks pass on v22 because `engines` floor only). **Observation** for A; B informational. |
| Clone fence | **PASS** | same | `husky-bridge`, agent-hooks, gitconfig, primary checkout unchanged. **Observation.** |
| `npm rebuild` audit | **Recorded** | same | Root `prepare` not run by `npm rebuild`; deps: esbuild postinstall, puppeteer → `~/.cache/puppeteer`. Recommend `PUPPETEER_SKIP_DOWNLOAD=1` and cache tree hash in fence. Puppeteer on empty cache **not tested**. |
| H-S1 | **REDUNDANT** | same | Snippet never changes `node` in realistic contexts; safe to **remove** `persist_session_path` in 1.18.1. Existing snippets on old Builds **inert**. **Observation** per context table in operator upload `hosted-prerequisites-1.18.1.md`. |

**Superseded remediation (do not implement):** BASH_ENV configuration; persisted-snippet **rewrite** to source session-path (A-R1); Husky `~/.config/husky/init.sh` (P-A3) unless re-open trigger in revised doc; treating ordinary agent-shell Node mismatch as convergence **blocker** without detect/recover criteria; consumer re-sync **sequencing** (savepoints-lite first). **Superseded, not deleted** from investigation artifacts.

**Original consumer `*-migration` slices:** round-2 evidence shows merges landed on pinned Builds; frontmatter for those todos remains until **`plan-closure`** reconciles PR links (per pre-amendment bookkeeping rule).

---

## Convergence acceptance criteria (final)

- Every applicable **vendored** infrastructure script is **byte-identical** to the selected merged canonical team-harness release (**`canonical-lifecycle-release`** merge commit documented in **`convergence-audit`**).
- **No unexplained** lifecycle or Layer-1 implementation forks remain in consumer repos.
- Every Cloud-enabled Husky consumer uses **`sh scripts/cloud-agent-start.sh`** as `environment.json` `start` (PATH enabled via **explicit** leading `. scripts/cloud-agent-session-path.sh &&` where required — not inline ensure-hooks-only).
- Consumers vendor **only** lifecycle scripts they require (install + session-path + start, or start-only).
- **Required PATH correction** is explicit in `environment.json` **`start`** and applicable terminals (lifecycle processes this harness controls) and covered by consumer config tests. **Ordinary agent commands are platform-controlled and are not guaranteed to resolve the pinned Node.**
- **Node provisioning** and **PATH correction** decided separately from baseline evidence: matching installed Node major does **not** exempt a repo from explicit PATH correction for **`start`** / terminals when their resolution is wrong.
- **Detection and recovery:** in every repo that pins Node, hosted evidence shows the ordinary-shell mismatch is **detected** (pin vs `node -v`) and **recoverable** by sourcing `scripts/cloud-agent-session-path.sh` in the **same command invocation** (resolved `/usr/local/bin/node` of the pinned major, including npm children, verified with `npm_node_execpath` and the NODE_OPTIONS execPath probe). Non-persistence between independent commands is **recorded**. No criterion requires automatic correction in every agent command.
- **Node detect/recover instructions:** centralized in [`docs/engineering-invariants.md`](../../docs/engineering-invariants.md); operators regenerate User Rules (`npm run generate:engineering-invariants-local`). Per-repo `AGENTS.md` may carry repo-specific notes but does not byte-sync a team-harness block.
- **Diagnostics scope:** start-process diagnostics (log, compare line, exec-daemon WARN) describe the **start process only** and are never accepted as evidence of ordinary-shell resolution.
- **Layer-1 stdout contract:** lifecycle/hook scripts write diagnostics to **stderr**; stdout is reserved for callers (machine-readable output).
- **Every migrated repository** has hosted **hook execution** recorded as **verified**, **failed**, or **unverified** — **separately** from **downstream completion** and from **actual Node runtime** (pinned / platform / mixed) — convergence claims and normal **plan-closure** are blocked while any applicable repo remains **unverified** (failed may ship only with documented waiver in private operator evidence or a noted exception in the public doc).
- **Diagnostic failures cannot prevent** mandatory hook readiness checks; hook readiness failures **propagate** start exit status.
- Product-specific hooks (e.g. Savepoints capture), terminals, ports, and nested install commands **preserved**.
- **No new** configuration variables beyond existing **`CLOUD_AGENT_INSTALL_CMD`** and **`CLOUD_AGENT_NODE_PREFIX`**.
- Active documentation, bootstrap skills, templates, and tests reflect canonical architecture.
- Tracked **[`docs/cloud-agent-lifecycle-hosted-evidence.md`](../../docs/cloud-agent-lifecycle-hosted-evidence.md)** (created in **`convergence-audit`**) is the **public** hosted-evidence source: contracts, methodology, platform limits, aggregate outcomes, canonical script fingerprints. **Private operator evidence** (`.agent-runs/cloud-agent-lifecycle-operator-evidence.md`, gitignored) holds per-repo hook execution outcomes (verified / failed / unverified), merged-PR inventory, and detailed findings; **unverified** applicable repos must not be omitted from that private record. **`plan-closure`** reviews **both** sources.

---

## Canonical architecture (target — post `canonical-lifecycle-release`)

### Node provisioning

- Retain portable [`cloud-agent-install.sh`](../../plugins/team-harness/scripts/cloud-agent-install.sh) contract: **`CLOUD_AGENT_INSTALL_CMD`** or arguments; comment-aware **`.nvmrc` at `REPO_ROOT`** (not invocation cwd); dependency command with cwd **`REPO_ROOT`**. **1.18.1:** remove **`persist_session_path`** profile.d / rc writes (H-S1 **REDUNDANT**); existing markers on old Builds are inert.
- **Incorporate** portfolio privileged install fallback (`sudo -n` / writable prefix) into canonical install.
- **Preserve** **`CLOUD_AGENT_NODE_PREFIX`** (default `/usr/local`).
- Dependency commands live in **thin wrappers** only (e.g. [`portfolio/scripts/cloud-agent-bootstrap-install.sh`](https://github.com/multipliers-dev/portfolio/blob/main/scripts/cloud-agent-bootstrap-install.sh) pattern).
- **Do not** add custom provisioning where Cloud image already satisfies the repository Node requirement.

### Session PATH correction

- **Single algorithm:** Codenames-style reorder **`/usr/local/bin` first**, dedupe, **`hash -r`** in [`cloud-agent-session-path.sh`](../../plugins/team-harness/scripts/cloud-agent-session-path.sh).
- **`cloud-agent-start.sh` does not source session-path.**
- **Enable PATH** only via explicit shell composition:

  ```text
  . scripts/cloud-agent-session-path.sh && sh scripts/cloud-agent-start.sh
  ```

- **Do not** infer PATH from install-wrapper presence. **No** alternate PATH modes or new env vars.
- **Scope:** correction applies to processes this harness launches (`start`, terminals) and to commands that source session-path **explicitly** in the same invocation. Cursor Cloud restores platform PATH entries (`/exec-daemon` first) after shell startup and `BASH_ENV` for ordinary agent commands (hosted evidence: Resumes `bc-f42afc98`, corrected attribution above). **Do not** add `BASH_ENV`, rc-file, profile.d, Husky `init.sh`, or wrapper mechanisms to compensate. Agents recover per command: `. scripts/cloud-agent-session-path.sh && <cmd>` (correction may **not** persist to the next independent command).
- Consumer tests: repos that **require PATH correction** (documented in migration PR from baseline or static wiring rules) → `start` (and applicable terminals) **must** source session-path; provisioning need does **not** imply PATH need and vice versa.
- Composed startup **must fail closed**: if PATH correction is required and the session-path script is **missing**, **not executable**, or **exits non-zero**, the composed command returns **non-zero** and **`cloud-agent-start.sh` must not run**.

### Session diagnostics and hook readiness

- **`cloud-agent-start.sh`** for every Cloud-enabled Husky consumer (final config — no inline-only ensure-hooks wait).
- **Retain** 1.17.1 compare semantics (outcome table below); log **`${HOME}/.cursor/team-harness-cloud-node-path.log`** append-only (**no tee**).
- **Exec-daemon WARN** (introduced in 1.18.0, reworded in **1.18.1**) when `node` resolves under `exec-daemon` **in the `cloud-agent-start` process**; diagnostic only. It does not observe independently launched agent commands; on hosted Builds the start PATH normally has no `/exec-daemon`. Covered by **D15′**.
- **Best-effort diagnostics** isolated from mandatory **`ENSURE_HOOKS_MODE=wait`** ensure-hooks tail; logging/`mkdir`/compare failures **must not** skip ensure-hooks.
- Start **exit status** follows ensure-hooks failure when hooks fail.

### Layer-1 hooks

- Byte-identical: `ensure-hooks.sh`, `prepare-git-hooks.sh`, `verify-git-hooks.sh`, `husky-shim-repair.sh`, `session-ensure-git-hooks.sh`.
- **Standard** `.cursor/hooks/ensure-git-hooks.sh`:

  ```sh
  #!/usr/bin/env sh
  exec sh "$(git rev-parse --show-toplevel 2>/dev/null)/scripts/session-ensure-git-hooks.sh" "$@"
  ```

- Remove duplicate full session-ensure copies from `.cursor/hooks/` where present.

### Versioning note (1.17.1 → 1.18.0)

| Release | Contract |
| ------- | -------- |
| **1.17.1 (shipped)** | `cloud-agent-start.sh` sources session-path internally; compare line shipped. |
| **1.18.0 (shipped)** | **Breaking consumer wiring:** start no longer sources session-path; PATH + strong reorder session-path; install sudo merge; diagnostic isolation. Consumers migrate **atomically** (scripts + `environment.json` + tests + docs) to **one** canonical release tag. |
| **1.18.1 (this amendment)** | **Patch:** Layer-1 stdout → stderr; remove redundant persist snippets; start WARN describes start process only; engineering invariants Node detect/recover; behavioral A-D1–A-D2 acceptance; isolated-clone hosted method for round 3. **No** `environment.json` wiring change. |

Evaluate **1.18.0** (not patch) in **`canonical-lifecycle-release`** because start wiring contract changes. **1.18.1** is a focused patch in **`canonical-patch-release-1.18.1`**.

---

## Node compare semantics (authoritative — shipped 1.17.1, preserved in 1.18.x)

[Codenames #678](https://github.com/multipliers-dev/codenames-ai-guesser/pull/678) is **illustrative structure** only. **This plan’s portable outcome table, precedence, stable labels, log contract, and `[UNPINNED]` semantics override Codenames** where they differ.

**Precedence:** resolve **actual** readiness first. Compare outcomes are **diagnostic only** — they do not change start exit status except via ensure-hooks (version skew alone does not fail start).

| Outcome | When |
| -------- | ----- |
| `[INDETERMINATE]` | `node` **not** on PATH, **`node -v` unparseable**, **or** `.nvmrc` **exists** but pin is empty / comment-only / non-numeric — including unpinned repos with no establishable actual |
| `[UNPINNED]` | **No** `.nvmrc` at `REPO_ROOT` **and** actual runtime **established** (`node` found, major parsed from `node -v`) — no major comparison |
| `[OK]` | Numeric pin at `REPO_ROOT`; actual major parses; majors **equal** (patch/minor drift allowed) |
| `[MISMATCH]` | Numeric pin; actual major parses; majors **differ** |

### `.nvmrc` resolution and parsing (install + start)

- **Repository root:** both **`cloud-agent-install.sh`** and **`cloud-agent-start.sh`** resolve the pin from **`"$REPO_ROOT/.nvmrc"`** (derive `REPO_ROOT` the same way start does today from script location — **not** invocation `cwd`). Preserve existing comment-aware semantics (first non-comment, non-empty line; `v` strip; numeric major) and install enforcement rules.
- **Compare path:** read `"$REPO_ROOT/.nvmrc"`; **never `exit 1`** on invalid/missing pins in start — map to labels and tags below.
- **Dependency install cwd:** when `CLOUD_AGENT_INSTALL_CMD` (or wrapper arguments) runs, execute it with **working directory `REPO_ROOT`** so repo-local installs remain correct even if the install script was invoked from outside the tree.
- **No** new shared parsing module (inline helpers per script only unless merged in implementation PR).

### Stable labels (behavioural tests)

| Case | Expected major fragment | Tag |
| ---- | ------------------------ | --- |
| No file, actual ready | `unpinned (no .nvmrc)` | `[UNPINNED]` |
| No file, actual not ready | `unpinned (no .nvmrc)` | `[INDETERMINATE]` |
| Empty / comment-only file | `unavailable (.nvmrc empty)` | `[INDETERMINATE]` |
| Invalid pin (e.g. `lts`) | `unavailable (.nvmrc invalid:` | `[INDETERMINATE]` |

### Log and platform invariants

- **Preserve** existing append log fields: `=== cloud-agent-start … ===`, `PATH=`, `node=` / `node -v` or `node=not found`; add compare line inside the same append block.
- Log path: **`${HOME}/.cursor/team-harness-cloud-node-path.log`** append-only (**no tee**).
- **`#!/usr/bin/env sh`**, `set -eu` — POSIX `sh` only; no `BASH_ENV`.
- **Hook readiness:** blocking `ensure-hooks` wait (default 120s) unchanged; tests stub `ensure-hooks.sh` and absent agent-hooks socket so CI does not block.
- **1.18.x:** exec-daemon WARN in canonical start (diagnostic only — **D15′** in 1.18.1).

Log line shape:

```text
Node: expected major=<…>, actual=v<full>, binary=<…> [OK|MISMATCH|UNPINNED|INDETERMINATE]
```

```mermaid
flowchart TD
  pathPrep[Optional explicit session PATH]
  actual[Resolve node_path and node_ver]
  actualReady{Actual ready?}
  indet["[INDETERMINATE]"]
  readNvmrc[Read REPO_ROOT/.nvmrc]
  noFile[No file]
  unpinned["[UNPINNED]"]
  badPin[Empty or invalid pin]
  pinned[Numeric major]
  compare["[OK] or [MISMATCH]"]
  pathPrep --> actual --> actualReady
  actualReady -->|no| indet
  actualReady -->|yes| readNvmrc
  readNvmrc --> noFile --> unpinned
  readNvmrc --> badPin --> indet
  readNvmrc --> pinned --> compare
```

---

## Manual gate evidence handoff

Hosted verification uses **two durable layers** (engineering bar unchanged; storage location split for the public marketplace):

| Layer | Location | Contents |
| ----- | -------- | -------- |
| **Public tracked** | [`docs/cloud-agent-lifecycle-hosted-evidence.md`](../../docs/cloud-agent-lifecycle-hosted-evidence.md) on `main` | Engineering contracts, verification methodology, platform limitations, aggregate outcomes, canonical script fingerprints, convergence checklist. No private consumer identifiers, session/Build ids, or rollout history. |
| **Private operator** | `.agent-runs/cloud-agent-lifecycle-operator-evidence.md` (gitignored; **not** committed) | Complete per-repository verification rows (hook / downstream / runtime), merged-PR inventory, detailed investigation findings (sessions, builds, SHAs, timelines). |

**Independent agents must not depend on gitignored paths as the sole source of truth.** **`plan-closure`** reviews **both** the public doc on `main` **and** the operator-supplied private file (see **Operator private evidence handoff** under **`plan-closure`**). Do not infer per-repo hook outcomes from the public aggregate summary alone.

| Gate | Operator produces | Migration / audit agents consume |
| ---- | ------------------- | -------------------------------- |
| **`hosted-baseline-gate`** | Verdict blocks for **Renovate** and **Resumes** only: observed `node -v`, `command -v node`, PATH order, **provisioning verdict** (custom install required: yes/no), **PATH correction verdict** (explicit session-path required: yes/no) with rationale. Paste into operator chat when invoking **`renovate-migration`** / **`resumes-migration`**. | Migration agent **must** receive the pasted baseline block in the **user prompt**; migration PR body **must** preserve the same block under `## Hosted baseline evidence`. **Do not** require the tracked evidence doc (created later in **`convergence-audit`**) as a migration prerequisite. |
| **`hosted-verification-gate`** (round 3 after **1.18.1** re-syncs) | Per **migrated repository** table: promoted Build id/date, start log (start process only), H-A0/A1/A2 detection/recovery, isolated-clone H-C1 (three verdicts + fence), applicable terminals, **hook execution** / **downstream** / **runtime** columns. | Operator paste when invoking **`convergence-audit`**; audit author copies **per-repo rows** and merged-PR inventory into **`.agent-runs/cloud-agent-lifecycle-operator-evidence.md`** and **contracts + aggregate outcomes** into the public tracked doc. **Durable public doc must not link to this plan file** and must not name private consumers or cite session/Build ids. |
| **Durable record** | Preserve private operator file for **`plan-closure`** handoff (attachment/upload per slice instructions). | **`convergence-audit`** PR lands public doc on `main`. **`plan-closure`** confirms hook-per-repo rule against private file + public doc. No separate status-only PR. |

### Operator private evidence handoff (`plan-closure`)

Gitignored files **do not persist** across Cloud Agent sessions. Before **`plan-closure`** runs, the **operator** must attach or upload the private operator evidence file to the plan-closure session. The agent must write it to **`.agent-runs/cloud-agent-lifecycle-operator-evidence.md`** (gitignored) **before** reviewing merges or reconciling frontmatter. Expected file name: **`cloud-agent-lifecycle-operator-evidence.md`**. If the file is **not** supplied, **stop and report** — do **not** reconstruct it from the public doc or plan text and do **not** proceed to archive on public evidence alone.

**Provisioning vs PATH (baseline columns):** record **available** runtime (Build/session), **resolved** binary after optional PATH correction, pin/engines expectation, then **separate** yes/no for custom **install** and for explicit **session-path** — e.g. matching Node 26 on disk with wrong precedence still requires PATH correction only.

---

## Consumer migration contract (all `*-migration` slices)

Each consumer implementation PR must include in the description:

1. **Canonical provenance:** team-harness **`canonical-lifecycle-release`** merge commit SHA (and release tag, e.g. **1.18.0**).
2. **Byte identity:** `cmp` (or equivalent test) for every vendored Layer-1 script + applicable lifecycle script against that SHA.
3. **Layer-1 set:** `ensure-hooks.sh`, `prepare-git-hooks.sh`, `verify-git-hooks.sh`, `husky-shim-repair.sh`, `session-ensure-git-hooks.sh` when Cloud Husky applies.
4. **sessionStart:** `.cursor/hooks/ensure-git-hooks.sh` is **exec-only** wrapper to `scripts/session-ensure-git-hooks.sh` (no duplicate full implementation under `.cursor/hooks/`).
5. **Repository verification:** run the repo’s documented check recipe (minimum commands listed per slice).
6. **`## Hosted baseline evidence`** (Renovate and Resumes only): full operator baseline paste block (same text as supplied in the migration agent prompt). The tracked evidence doc is a **later** durable copy in **`convergence-audit`**, not an input to opening the migration PR.
7. Any test asserting Layer-1 diagnostics on **stdout** is retargeted to **stderr** (**X-1**).
8. **Optional (same re-sync PR):** remove ordinary-shell PATH overclaims in repo `AGENTS.md` (e.g. Codenames lines 33 and 66); no byte-sync contract to team-harness.

**`consumer-resync-1.18.1` contract:** same items with canonical merge SHA **1.18.1**; grep each repo for stdout assertion strings (`Restored core.hooksPath`, `Skipping husky install`, etc.). Hosted H-A0/H-A1/H-A3 evidence is **not** required to open or merge consumer re-sync PRs (collected in **`hosted-verification-gate` round 3**).

---

## Migration safety

### Codenames legacy references (active — migrate in `codenames-migration`)

| Area | Legacy | Target |
| ---- | ------ | ------ |
| Install persist | `codenames-cloud-node-path`, `/etc/profile.d/codenames-cloud-node.sh`, `/usr/local/etc/codenames-cloud-node-path.sh` | `team-harness-cloud-node-path` markers |
| Session log | `${TMPDIR}/codenames-cloud-node-session.log`, `tee` | `~/.cursor/team-harness-cloud-node-path.log` append |
| Tests | `cloud-agent-environment.test.ts`, `cloud-agent-hooks.test.ts` | Canonical paths + compare contract |
| AGENTS.md | TMPDIR log path | Canonical log path |
| **Archived plans** | e.g. premium-setup smoke TMPDIR log | **Do not rewrite** — historical only |

### Stale persisted PATH on Cloud VMs

- Install migration may leave **old profile.d blocks** (`codenames-*` or duplicate `team-harness-*`). Canonical install should **idempotently** manage `team-harness-cloud-node-path` blocks only.
- Operator: after consumer merge, **promote new environment Build**; document in PR if one-time manual cleanup of obsolete profile snippets is needed (do not auto-delete unknown blocks in scripts without explicit acceptance).

### Unrelated configuration

- Preserve Codenames **terminals**, **ports**, Savepoints **capture hooks**, resumes **site** install command strings.

### Build vs session

- **Do not assume** Build provisioning guarantees ordinary agent-command `command -v node` — verify with hosted ordinary-command probe (**detect**) and same-command recovery (**H-A1**).
- Start-process exports, persisted profile/rc snippets (removed in 1.18.1 canonical patch), and **`BASH_ENV` do not determine** ordinary agent-command PATH.

### Isolated-clone verification (Finding C — round 3 method; amended post-round 3 + HVG contract 2026-12-15)

Hosted ordinary agent commands only. **Never** run `npm ci`, lifecycle-bearing **`npm pack`**, or `npm run prepare` in the **primary** checkout (npm 10 may run `prepare` despite `--ignore-scripts` and rewrite shared hook bridge state). **Never** run `npm run prepare` in the primary Cloud checkout to “fix” an isolation fence baseline.

Split **shared-dispatcher hook verification** from **lifecycle-bearing packaging verification**. They may use different checkouts or configurations; do not combine them in one clone step when `core.hooksPath` points at shared `~/.cursor/agent-hooks/*`.

**Starting state (observed, not manufactured):** record the shared `~/.cursor/agent-hooks/<b64>/.cursor-original-hooks-path` value **before** any verification window. The primary checkout shim (`<repo>/.husky/_`, no trailing newline) is an **accepted observed starting state**, not an equivalent multi-checkout architectural target. The reconciled target remains `/home/ubuntu/.cursor/husky-bridge` with trailing newline (team-harness `ensure-hooks` only writes this value on Cloud). Do not reset shared metadata to establish a fence baseline.

**Bridge mtimes (informational):** after each H-C1 step, record `~/.cursor/husky-bridge/*` mtimes. Movement indicates `ensure-hooks` ran on the real `HOME` in that step; this is **evidence of execution**, not a pass/fail fence criterion for H-C1.

**Dispatch probe (supporting evidence):** in the primary checkout (no disposable commit), `HUSKY=2 GIT_TRACE=1 git hook run --ignore-missing commit-msg` (with `commit-msg` absent or message-only) supports shim-resolution through the shared dispatcher. It is **not** proof that a lifecycle-bearing `pre-commit` body executed in the primary.

#### H-C1 — shared-dispatcher hook clone (all applicable repos)

1. **Classified fence** before/after: `sha256sum` and literal value of `.cursor-original-hooks-path`; content hashes of `~/.cursor/husky-bridge/*`; agent-hooks dispatcher files and symlink targets; gitconfig hashes; primary `git config --local` + `git status --porcelain` + HEAD + `.husky/_` tree. Include **`~/.cache/puppeteer` tree hash** when puppeteer is a dependency. Record bridge mtimes after each step (informational).
2. Clone from primary with `git clone --no-local`, remove `origin`, local `user.name` / `user.email` only.
3. `npm ci --ignore-scripts && npm rebuild` (resumes: also `--prefix site`; when puppeteer present: `PUPPETEER_SKIP_DOWNLOAD=1 npm rebuild`). **`npm rebuild` does not run root `prepare`** — document dependency install scripts observed (esbuild `postinstall`, puppeteer `install.mjs`, etc.).
4. `npx husky` in clone; `git config core.hooksPath` copied from primary (must match `*/.cursor/agent-hooks/*`) — **do not** run standalone `ensure-hooks` in clone except via normal hook commits and repository-defined downstream checks.
5. Two commits with disposable probes: **Run A** `. scripts/cloud-agent-session-path.sh && git commit …` (authoritative where pinned); **Run B** plain env (informational). **NODE_OPTIONS** `--require` probe logs hook child `execPath`.
6. Record **three separate verdicts:** hook invocation; downstream completion; actual Node runtime (pinned / platform / mixed). **Classified fence verdict** (see below).
7. Cleanup clone and re-fence.

**Classified fence (H-C1):** compare before/after fenced items.

| Outcome | When |
| -------- | ----- |
| **PASS (unchanged)** | All compared fields equal (including `.cursor-original-hooks-path` value). |
| **PASS (canonical reconciliation)** | The **only** delta is primary `.husky/_` (no newline) → `/home/ubuntu/.cursor/husky-bridge` + newline; bridge **content** hashes, dispatcher symlink targets, gitconfig, and primary config/status/HEAD/`.husky/_` tree unchanged. |
| **FAIL** | Bridge → primary shim during verification; unexpected path values; bridge content change; symlink retarget; collateral primary or gitconfig change; any other delta. |

**No additional standalone packaging probes in H-C1:** do **not** run extra `npm pack` / `npm run verify` / `prepare` steps **beyond** what the repository’s real hook commit path already executes. Repository-defined downstream checks (e.g. pre-commit `npm test` + `npm run verify` that invoke `prepare` via pack on npm 10.9.9) run normally. Lifecycle-bearing **H-PKG** remains separate (savepoints-lite only).

#### H-PKG — lifecycle-bearing packaging (savepoints-lite only)

Acceptance: strict **`JSON.parse`** on **full** `npm pack --json` stdout (not only `--dry-run --ignore-scripts`). Layer-1 diagnostics must remain on **stderr** (X-1); build/prepack output must not precede the JSON array on stdout.

- Run **outside** the shared-dispatcher H-C1 clone, using **isolated local hook configuration** (e.g. disposable worktree or temp repo with `core.hooksPath` under the checkout — `.husky/_` — and `HOME` without `~/.cursor/agent-hooks`, so `prepare` does not mutate shared Cloud agent-hooks).
- **Strict shared-state isolation:** compared fence fields unchanged at end, including **unchanged `~/.cursor/husky-bridge` modification times** on the real `HOME` (proves no `ensure-hooks` on shared metadata during H-PKG). Agent-hooks directory entry/symlink equality should be compared when feasible; disclose if not printed.
- **Primary Cloud checkout:** round 3 `npm run verify` inside the H-C1 **clone** is retained as historical evidence; it is not a substitute for H-PKG.
- **Do not** use mistaken orchestration extras (e.g. running savepoints pack checks in Renovate) as convergence failures.

#### Round 3 operator evidence (2026-12-15 — retain vs re-verify)

**Gate verdict at collection (historical, raw-hash contract):** NOT satisfied — savepoints-lite **F-4** (fence hash change in H-C1 window), **F-5** (stdout before JSON until savepoints-lite PR #31). **Five other repos:** hook execution, downstream, pinned recovery (4/4), Build provenance, and vendored 1.18.1 hashes — **retain** without re-hosting. **Reassessment under classified fence:** see [`docs/cloud-agent-lifecycle-hosted-evidence.md`](../../docs/cloud-agent-lifecycle-hosted-evidence.md).

| ID | Finding | Disposition |
| ---- | --------- | ----------- |
| F-1 | Unpinned repos: `/exec-daemon/node` detection vs no session-path script | **Rule clarification** (Engineering Invariants); hooks **VERIFIED** on platform Node — not repo defects |
| F-2 | PATH sometimes persisted across agent Shell turns | **Record for H-A2**; Invariants wording → “may not persist” |
| F-3 | Plan prompt + User Rules both contained recovery text | **Evidence limitation** for invariants adoption — document in **`convergence-audit`**; no mandatory blind re-run |
| F-4 | Shared `.cursor-original-hooks-path` changed in H-C1 window (savepoints-lite) | **Misattribution corrected** — not caused by standalone clone `npm pack` (round 3 pack stderr had no `Updated original hooks path`); change aligns with ensure-hooks during commit-path `npm test` (`test/git-hooks.test.js` L136–146, real `HOME`). Under **classified fence**: **PASS (canonical reconciliation)** when R→bridge only, no collateral change — see evidence doc; writer-in-window not always isolated |
| F-5 | Full `npm pack --json` stdout not strict JSON (build `ok built` on stdout) | **Runtime VERIFIED** after savepoints-lite packaging fix (H-PKG isolated probe); round 3 clone `npm run verify` **VERIFIED** in disposable clone, not primary checkout |

**Targeted hosted re-verification (recorded):** savepoints-lite closeout + comparative H-C1/H-PKG and isolation probes — session/Build ids and merge SHAs in **gitignored** operator evidence; amended verdicts in public [`docs/cloud-agent-lifecycle-hosted-evidence.md`](../../docs/cloud-agent-lifecycle-hosted-evidence.md). **Do not** re-run all six repositories unless a shared canonical defect is found (none from round 3).

---

## Recommended execution authority

| Slice | Recommended authority | Agent instruction |
| ----- | --------------------- | ----------------- |
| convergence-plan-expansion | Plan-only PR | Do not implement product code. Stop after opening the PR. |
| amend-plan-1.18.1-remediation | Plan-only PR | Do not implement 1.18.1. Stop after opening the PR; mark todo completed in same PR. |
| hosted-path-probe | Manual verification gate | No commit/PR/tracked edits. Session-local `/tmp` only; record H-A0–H-S1; stop. |
| canonical-patch-release-1.18.1 | Open PR only | Implement 1.18.1 patch; open PR; **stop** — do not merge; mark todo completed in same PR. |
| consumer-resync-1.18.1 | Open PR only | One PR per consumer repo; parallel; do not edit plan file; do not merge. |
| hosted-baseline-gate | Manual verification gate | No commit/PR/tracked edits. Report verdict; stop. |
| canonical-lifecycle-release | Open PR only | Implement, open PR, **stop** — do not merge; mark todo completed in same PR. |
| editorial-migration | Open PR only | Implement in editorial-workflow; **stop** — do not edit plan file; do not merge. |
| renovate-migration | Open PR only | Implement in renovate-workflow; **stop** — do not edit plan file; do not merge. |
| portfolio-migration | Open PR only | Implement in portfolio; **stop** — do not edit plan file; do not merge. |
| savepoints-lite-migration | Open PR only | Implement in savepoints-lite; **stop** — do not edit plan file; do not merge. |
| codenames-migration | Open PR only | Implement in codenames-ai-guesser; **stop** — do not edit plan file; do not merge. |
| resumes-migration | Open PR only | Implement in resumes; **stop** — do not edit plan file; do not merge. |
| hosted-verification-gate | Manual verification gate | Round 3 after all **1.18.1** re-syncs + new Builds. No commit/PR/tracked edits. Report verdict; stop. |
| convergence-audit | Open PR only | Marketplace docs/checklist PR; stop. |
| plan-closure | Open PR only | Docs-only archive PR; reconcile all todos + merged PR links; stop. |

Repo default: **Open PR only**. Cross-repo migration slices **do not** update plan frontmatter (except **`canonical-lifecycle-release`** and **`convergence-audit`** / **`plan-closure`** in marketplace).

## Repository topology

Multi-slice plans stack **execution order**, not Git branches. Integration branch: **`main`**.

**Independence:** **`hosted-baseline-gate`** and **`canonical-lifecycle-release`** may proceed **in parallel** after **`convergence-plan-expansion`** (neither blocks the other).

**Parallel consumer migrations (1.18.0 track)** (after **`canonical-lifecycle-release`** merges): **`editorial-migration`**, **`portfolio-migration`**, **`savepoints-lite-migration`**, **`codenames-migration`**. **`savepoints-migration`** is **waived** (archived hub; **`savepoints-lite-migration`** is the Savepoints track).

**Gated consumers:** **`renovate-migration`** and **`resumes-migration`** require **(a)** merged **`canonical-lifecycle-release`** and **(b)** valid **operator-provided baseline paste** in the migration prompt (copied into the PR body). Baseline gate work may overlap canonical work. **`hosted-baseline-gate` frontmatter may remain `pending`** while those migrations proceed — see **Gate execution readiness vs frontmatter**.

**Patch phase (1.18.1 — after amended plan merges):**

- **`hosted-path-probe`** (Resumes manual gate) may run **before or alongside** **`canonical-patch-release-1.18.1`**; prerequisite evidence is recorded in **Amendment 2026-12-14** (H-A1, H-S1 complete).
- **`consumer-resync-1.18.1`** (six repos) runs **in parallel** after **`canonical-patch-release-1.18.1`** merges and validates; **no ordering** between consumers (one cloud agent per repo). **Consumer PR acceptance is local/CI only** (vendored script hashes, stdout retargeting, etc.) — **not** hosted H-A0/H-A1/H-A3 per repo.
- **`hosted-verification-gate`** **round 3** starts only after **every** re-sync merges and **each** repo has a **new** environment Build; round 3 collects **per-repo** hosted H-A0, H-A1, H-A2, H-A3 (pinned repos), and H-C1.

```mermaid
flowchart TD
  shipped[1.17.1 shipped PR 82]
  plan[convergence-plan-expansion]
  base[hosted-baseline-gate]
  canon[canonical-lifecycle-release 1.18.0]
  par[Parallel 1.18.0 migrations]
  gated[renovate resumes migrations]
  r2[hosted-verification-gate round 2 NOT satisfied]
  amend[amend-plan-1.18.1-remediation]
  probe[hosted-path-probe]
  patch[canonical-patch-release-1.18.1]
  par6[consumer-resync-1.18.1 parallel x6]
  host3[hosted-verification-gate round 3]
  audit[convergence-audit evidence doc]
  close[plan-closure archive]
  shipped --> plan
  plan --> base
  plan --> canon
  canon --> par
  canon --> gated
  base --> gated
  par --> r2
  gated --> r2
  r2 --> amend
  amend --> probe
  amend --> patch
  probe --> patch
  patch --> par6
  par6 --> host3
  host3 --> audit --> close
```

---

## Behavioural regression matrices

### Install (`canonical-lifecycle-release` + consumer install tests)

| ID | Case | Assert |
| -- | ------ | ------ |
| I1 | PATH major matches `.nvmrc` | Skips tarball install; runs `CLOUD_AGENT_INSTALL_CMD` |
| I2 | PATH major mismatch | Installs latest `v${major}.x` under prefix |
| I3 | `.nvmrc` comment-aware / invalid | Enforce/install path matches existing contract |
| I4 | Prefix writable | Direct `cp` into prefix |
| I5 | Prefix not writable, `sudo -n` | Privileged install succeeds |
| I6 | Prefix not writable, no sudo | Clear failure; non-zero exit |
| I7 | Missing `CLOUD_AGENT_INSTALL_CMD` | Clear failure |
| I8 | Wrapper `npm ci` / resumes nested cmd | Declared command executes |
| I9 | Persisted PATH snippets | **1.18.1:** no `persist_session_path` / profile.d / rc writes; install exits 0. **Supersedes** pre-1.18.1 idempotent marker expectation (H-S1 **REDUNDANT**). Existing snippets on old Builds inert. |
| I10 | Legacy `codenames-*` block coexistence | Documented migration behaviour (test or runbook note) |
| I11 | Install outside repo root | Pinned tree; invoke install with `cwd` outside `REPO_ROOT` | Reads pin from `REPO_ROOT/.nvmrc` (not cwd); `CLOUD_AGENT_INSTALL_CMD` runs with working directory **`REPO_ROOT`** |

### Session PATH

| ID | Case | Assert |
| -- | ------ | ------ |
| P1 | Explicit source before start | `/usr/local/bin` first; deduped |
| P2 | Start invoked alone (intentional unpinned / no correction) | Start does **not** reorder PATH internally; diagnostics+hooks run |
| P3 | `/usr/local/bin` later on PATH | After source, `/usr/local/bin` wins |
| P4 | Repeated sourcing | Idempotent order |
| P5 | `hash -r` | Command hash invalidated (behavioural or documented) |
| P6 | Required correction: session-path **missing** | Composed `. scripts/cloud-agent-session-path.sh && sh scripts/cloud-agent-start.sh` exits **non-zero**; **start not executed** |
| P7 | Required correction: session-path **exits non-zero** | Composed command exits **non-zero**; start not executed |
| P8 | Required correction: session-path **not executable** / unreadable | Composed command exits **non-zero**; start not executed |
| P9 | Optional correction omitted (repo does not require PATH) | `sh scripts/cloud-agent-start.sh` alone succeeds (exit 0 when hooks stub OK) |
| P10 | `CLOUD_AGENT_NODE_PREFIX` | Non-default prefix honoured in session-path |

Consumer **`environment.json` / terminal** contract tests must assert P6–P8 for repos that declare required PATH correction (C1).

### Diagnostics and hook readiness (compare matrix D1–D11 + extensions)

All D1–D11 cases: **behavioural** (isolated temp repo, stub session-path + `ensure-hooks.sh`, controlled `PATH`/`HOME`, read log, assert **exit 0** from **start alone** unless ensure-hooks fails in a dedicated hook test). **No** static “source contains compare formatter” as the only proof.

| ID | Case | Setup | Assert |
| -- | ------ | ------- | ------ |
| D1 | Patch drift OK | `REPO_ROOT/.nvmrc` `26`, fake `v26.15.0` | `[OK]` |
| D2 | Major mismatch | pin `26`, fake `v22.24.0` | `[MISMATCH]`; exit 0 |
| D3 | Missing node (pinned) | pin `26`, no `node` | `[INDETERMINATE]`; `binary=missing` |
| D4 | Missing node (unpinned) | no `.nvmrc`, no `node` | `[INDETERMINATE]`; **not** `[UNPINNED]` |
| D5 | Unparseable actual | pin or unpinned; fake `node` emits garbage | `[INDETERMINATE]` |
| D6 | Unpinned + actual ready | no `.nvmrc`, fake `v22.0.0` | `[UNPINNED]`; `unpinned (no .nvmrc)` |
| D7 | Empty `.nvmrc` | empty file, fake node | `.nvmrc empty`; `[INDETERMINATE]` |
| D8 | Invalid `.nvmrc` | `lts`, fake node | `.nvmrc invalid`; `[INDETERMINATE]` |
| D9 | Comment-aware pin | `# pin\n26`, fake `v26.1.0` | `[OK]` |
| D10 | Outside repo root | pinned tree; `cwd` outside; fake node | `[OK]`; uses `scripts/..` root |
| D11 | Hook enforcement | read/start contract test | `ENSURE_HOOKS_MODE=wait`, `ENSURE_HOOKS_START_WAIT_SECS:-120`, invokes `ensure-hooks.sh` — unchanged |

**Harness notes (marketplace):** stub `cloud-agent-session-path.sh` (`:`) so `/usr/local/bin` does not shadow fake nodes; set `CURSOR_AGENT_SOCKET` to nonexistent path; stub `ensure-hooks.sh` `exit 0`.

| ID | Case | Assert |
| -- | ------ | ------ |
| D12 | `node -v` fails once | `[INDETERMINATE]`; ensure-hooks still runs; exit from hooks |
| D13 | Unwritable log / `mkdir` failure | ensure-hooks still runs |
| D14 | ensure-hooks failure | Start exits non-zero |
| D15′ | exec-daemon `node` in **start process** | **1.18.1:** WARN on stderr contains `WARN: node still resolves via /exec-daemon` **and** `start process`; log still contains `exec-daemon/node`; D1–D14 unchanged |
| D16 | Start without PATH source | No PATH reorder in start; compare still emitted per D1–D10 when node resolvable |

### Layer-1 stdout (`canonical-patch-release-1.18.1`)

| ID | Case | Pass condition |
| -- | ------ | -------------- |
| B1 | `ensure-hooks.sh` first configuration | stdout empty; stderr has Restored, Updated, Created; rc 0 |
| B2 | `ensure-hooks.sh` steady state | stdout empty; stderr has Restored; rc 0 |
| B3 | `prepare-git-hooks.sh` husky absent | stdout empty; stderr `Skipping husky install`; exit codes unchanged |
| B4 | husky stub stdout | stdout empty; stub on stderr; exit precedence unchanged |
| B5 | `npm pack --dry-run --json --ignore-scripts` npm 10.9.x and 11.x | strict `JSON.parse(stdout)` succeeds |
| B6 | `ENSURE_HOOKS_MODE=require`, no dispatcher | rc 1; message stderr; stdout 0 bytes |
| B7 | `git commit` through dispatcher chain | hook marker; commit rc follows hook |
| B8 | `session-ensure-git-hooks.sh` | exit 0; banners stderr only |
| B9 | Static guard unredirected echo/printf | supplementary; B1–B5 are proof |

### Detection / recovery (`canonical-patch-release-1.18.1`)

| ID | Case | Pass condition |
| -- | ------ | -------------- |
| A-D1 | Detection one-liner | platform PATH → mismatch; same-command source → match; comment/`v` pin parsing |
| A-D2 | Non-persistence | second independent `bash -c` → mismatch again |
| A-D3 | Engineering invariants | `docs/engineering-invariants.md` includes detect/recover; no ordinary-shell PATH overclaim |

### Hosted checks (manual — `hosted-path-probe` prerequisite on Resumes; **per-repo H-A\*** in round 3 after re-sync Builds)

Per-repo H-A0, H-A1, H-A2, and H-A3 (pinned repos) run in **`hosted-verification-gate` round 3**, not as a gate on each **`consumer-resync-1.18.1`** PR.

| ID | Check | Pass condition |
| -- | ------ | -------------- |
| H-P | Build provenance | Newest SUCCEEDED includes re-sync merge |
| H-A0 | Ordinary-shell baseline ×2 | record flags, PATH, detection line; mismatch **not** a failure |
| H-A1 | Same-command recovery + execPath probe | `/usr/local/bin/node` pinned major; typecheck exit 0 |
| H-A2 | Non-persistence | record next-command behaviour |
| H-A3 | Hooks inherit recovery (clone Run A) | runtime **pinned** |
| H-S1 | Snippet necessity | **Prerequisite completed REDUNDANT** — removal ships in 1.18.1 |
| H-C1 | Shared-dispatcher hook clone per repo | three verdicts + fence unchanged; **no** `npm pack` in clone |
| H-PKG | savepoints-lite packaging (isolated local hooks) | strict `JSON.parse` on full `npm pack --json` stdout |
| H-D | Start log / WARN wording | describes start process only |

### Consumer configuration

| ID | Case | Assert |
| -- | ------ | ------ |
| C1 | Repo requires PATH correction | `start` (and applicable terminals) include session-path source; P6–P8 enforced |
| C2 | Unpinned repo | `start` is `sh scripts/cloud-agent-start.sh` only |
| C3 | Vendored script hashes | `cmp` vs canonical merge SHA |
| C4 | sessionStart hook | Exec wrapper only |
| C5 | Renovate | No test forbidding `cloud-agent` in `start` |
| C6 | Product hooks | Savepoints capture hooks unchanged |
| X-1 | Stdout assertions retargeted | e.g. portfolio `cloud-agent-hooks.test.ts` uses `stderr`; grep-clean in other repos |

**Post–1.18.1 (savepoints-lite only):** build success line on **stderr** so full `npm pack --json` stays strict JSON; `verify-package-contents.sh` may keep `indexOf("[")` defensively. Optional `HUSKY=0` verify tweak remains deferred.

---

## Gate execution readiness vs frontmatter

Manual gates serve two distinct purposes:

| Concern | Rule |
| ------- | ---- |
| **Execution readiness** | **`renovate-migration`** / **`resumes-migration`** may start when **`canonical-lifecycle-release`** is merged **and** the operator pasted baseline block is present in the migration agent prompt (and will be copied into the PR). This does **not** require `hosted-baseline-gate` frontmatter `completed`. |
| **Frontmatter bookkeeping** | `hosted-baseline-gate` and `hosted-verification-gate` todos are marked `completed` in **`plan-closure`** (with evidence summarized in the tracked doc produced by **`convergence-audit`**) — not as a prerequisite for opening gated migration PRs. |

---

## Slice — convergence-plan-expansion

**Recommended authority:** Plan-only PR

**Rationale:** Capture full convergence objective and merge-safe slice graph in one active plan without a successor plan file; supersede 1.17.1-only consumer byte-copy instructions.

**Agent instruction:** Do not implement product slices. Stop after opening the PR.

**Goal:** Rename plan to this file; expand scope per convergence investigations; cancel superseded downstream-byte-copy-only instructions.

**Acceptance:** `npm run validate:plans` pass; mark `convergence-plan-expansion` `completed` in this PR.

---

## Slice — amend-plan-1.18.1-remediation

**Recommended authority:** Plan-only PR

**Rationale:** Record Michael-accepted revised remediation, hosted prerequisite evidence, and 1.18.1 slice graph before any implementation; preserve round-1/round-2 history and corrected PATH attribution.

**Agent instruction:** Do not implement 1.18.1 or consumer re-syncs. Stop after opening the plan-only PR. Mark `amend-plan-1.18.1-remediation` `completed` in frontmatter in this PR. Mark `hosted-path-probe` `completed` when prerequisite evidence is incorporated (H-A0–H-S1).

**Goal:** Amend this plan per **Amendment 2026-12-14**; add todos `hosted-path-probe`, `canonical-patch-release-1.18.1`, `consumer-resync-1.18.1`; re-scope **`hosted-verification-gate`** as round 3.

**Acceptance:** `npm run validate:plans` pass; execution gate paragraph present; no instruction for durable docs to link to this plan file; mark `amend-plan-1.18.1-remediation` **`completed`** in plan frontmatter in the plan-only PR.

**Status:** **`completed`** in plan frontmatter when the plan-only PR merges (mark in the same PR that amends the plan).

---

## Slice — hosted-path-probe

**Recommended authority:** Manual verification gate

**Rationale:** Same-command recovery and snippet necessity (H-S1) must be demonstrated before snippet removal is bundled in 1.18.1.

**Agent instruction:** Do not commit or open a PR. Session-local disposable files only (`/tmp`). Stop after recording H-A0, H-A1, H-A2, H-S1.

**Repositories:** `mastermichaelt/resumes` (read-only Cloud observation)

**Goal:** Run hosted checks per matrices H-A0–H-S1; isolated-clone fence for H-A3; `npm rebuild` audit.

**Acceptance:** Evidence summarized in plan amendment or operator paste; H-A1 **PASS**; H-S1 **REDUNDANT** (snippet removal authorized in **`canonical-patch-release-1.18.1`**). Mark `hosted-path-probe` `completed` in **`amend-plan-1.18.1-remediation`** PR or **`plan-closure`** if recorded only in chat.

**Status:** Prerequisite evidence incorporated in **Amendment 2026-12-14** (session `bc-1e9e545a`, Build `bld-20261214-c19844a8`).

---

## Slice — canonical-patch-release-1.18.1

**Recommended authority:** Open PR only

**Rationale:** Focused patch: Finding B stdout fix; Finding A detect/recover docs + start WARN scope; remove redundant persist snippets (H-S1); no wiring contract change.

**Agent instruction:** Do not merge. Stop after opening the PR. Mark `canonical-patch-release-1.18.1` completed in plan frontmatter in this PR. **Do not start** until amended plan merged.

**Prerequisite:** **`amend-plan-1.18.1-remediation`** merged; **`hosted-path-probe`** evidence satisfies H-A1 and H-S1.

**Goal:** team-harness **1.18.1** per revision proposal: stderr on six Layer-1 sites; delete `persist_session_path`; engineering invariants Node guidance; docs/skills; tests B1–B9, D15′, A-D1–A-D3; `plugin.json` 1.18.1.

**Acceptance:** Matrices B*, D15′, A-D*, I9 (no snippet writes); `npm test`; `sh scripts/check.sh`; savepoints-lite parser hardening **not** included.

---

## Slice — consumer-resync-1.18.1

**Recommended authority:** Open PR only (one PR per repo; parallel)

**Rationale:** Byte-copy canonical 1.18.1; stdout test retarget; C3 script hashes.

**Agent instruction:** Do not merge. Do not edit the plan file. One cloud agent per repo.

**Prerequisite:** **`canonical-patch-release-1.18.1`** merged and validated (document 1.18.1 merge SHA).

**Required repositories (each slice invocation):** one of `multipliers-dev/renovate-workflow`, `mastermichaelt/portfolio`, `multipliers-dev/codenames-ai-guesser`, `mastermichaelt/resumes`, `multipliers-dev/editorial-workflow`, `multipliers-dev/savepoints-lite` (write); marketplace read-only at 1.18.1 SHA.

**Goal:** Re-vendor changed Layer-1 + `cloud-agent-start.sh` + install if snippet removal; optional `AGENTS.md` overclaim fixes (codenames :33,:66); portfolio stderr assertions; grep stdout strings in all repos; savepoints-lite `npm run verify` on npm 10.9.9 Build.

**Acceptance:** Consumer contract items 1–8 at **1.18.1** SHA satisfied via **local/CI** verification (C3 byte hashes, X-1 stdout→stderr retargeting, repo test/typecheck/verify recipe including savepoints-lite `npm run verify` on a valid Build). **Do not** require hosted H-A0/H-A1/H-A3 before opening or merging the consumer PR; per-repo hosted detection/recovery and clone hook runtime (H-A0–H-A3, H-C1) are recorded in **`hosted-verification-gate` round 3** after the re-sync merges and a **new** environment Build succeeds.

---

## Slice — hosted-baseline-gate

**Recommended authority:** Manual verification gate

**Rationale:** Renovate and Resumes **install vs PATH** decisions cannot be inferred from static config; baseline collection may run in parallel with **`canonical-lifecycle-release`**. Execution readiness is operator paste + merged canonical — not frontmatter status.

**Agent instruction:** Do not commit or open a PR. Produce operator paste blocks per **Manual gate evidence handoff**; optional gitignored detail. Stop after verdict.

**Repositories:** `multipliers-dev/renovate-workflow`, `mastermichaelt/resumes` (read-only Cloud observation)

**Goal:** For each repo, record **available** runtime, **resolved** binary, pin/engines expectation, separate **custom install required** and **explicit session-path required** verdicts with observed evidence.

**Acceptance:**

- Verdict blocks suitable to paste into **`renovate-migration`** / **`resumes-migration`** agent prompts and PR `## Hosted baseline evidence` sections.
- Explicit **assumption vs observed** labelling; do not equate major mismatch with install requirement without evidence.
- Frontmatter `hosted-baseline-gate` → `completed` only in **`plan-closure`** after baseline content is copied into the tracked evidence doc from migration PR bodies and/or operator notes (bookkeeping; not a migration opener).

---

## Slice — canonical-lifecycle-release

**Recommended authority:** Open PR only

**Rationale:** Single canonical release avoids repeated consumer migrations; breaks 1.17.1 auto session-path contract deliberately with atomic consumer wiring.

**Agent instruction:** Do not merge. Stop after opening the PR. Mark `canonical-lifecycle-release` completed in plan frontmatter in this PR.

**Prerequisite:** `marketplace-probe` merged (done).

**Goal:** Single canonical team-harness release (**target 1.18.0**) implementing architecture above; expand Vitest matrices (install, PATH, diagnostic isolation); update [`cloud-hooks-bootstrap`](../../plugins/team-harness/skills/cloud-hooks-bootstrap/SKILL.md), [`repo-bootstrap`](../../plugins/team-harness/skills/repo-bootstrap/SKILL.md) template, README, versioning; document 1.17.1 → 1.18.0 consumer migration.

**Acceptance:**

- `cloud-agent-start.sh` does **not** source session-path; diagnostics best-effort; compare semantics preserved; **port Codenames exec-daemon WARN** (not in 1.17.1); unified log path; **D15** passes.
- `cloud-agent-session-path.sh` uses Codenames reorder-first algorithm (replaces 1.17.1 prepend-only behaviour).
- `cloud-agent-install.sh` includes portfolio sudo fallback; unified persist markers; **`REPO_ROOT/.nvmrc`** + install cwd **`REPO_ROOT`** per parsing contract above.
- Matrices I* (through **I11**), P1–P10, D1–D16 documented in PR; D1–D11 match table above.
- `npm test`; `sh scripts/check.sh`; `npm run validate:plans` when plan touched later.
- Mark `canonical-lifecycle-release` `completed` in plan frontmatter **in this PR**.

---

## Slice — editorial-migration

**Recommended authority:** Open PR only

**Rationale:** Editorial carries the most outdated Layer-1 ensure-hooks/prepare behaviour; highest drift risk for silent hook skips.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisite:** `canonical-lifecycle-release` merged.

**Required repositories:** `multipliers-dev/editorial-workflow` (write); marketplace read-only at release tag/SHA.

**Goal:** Re-vendor Layer-1 == canonical; `environment.json` `start`: `sh scripts/cloud-agent-start.sh`; exec sessionStart wrapper; remove outdated ensure-hooks/prepare.

**Acceptance:** Satisfies **Consumer migration contract**; Layer-1 + start byte-identical at canonical SHA; P9; D11; `npm test` + `npm run typecheck`.

---

## Slice — renovate-migration

**Recommended authority:** Open PR only

**Rationale:** Node 26 adoption left Cloud lean wiring, stale AGENTS guidance, and tests forbidding lifecycle scripts — must reconcile with baseline-backed canonical adoption.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisites:** `canonical-lifecycle-release` merged; **operator baseline paste** in migration agent prompt (not tracked evidence doc; `hosted-baseline-gate` frontmatter may still be `pending`).

**Goal:** Node **26** parity across local/CI/Cloud per baseline; byte-copy required lifecycle scripts at canonical SHA; thin bootstrap with `npm ci`; explicit PATH in `start` **only if** baseline requires PATH correction; install script **only if** baseline requires provisioning; fix AGENTS.md; remove obsolete anti-`cloud-agent` test assertions; config tests include P6–P8 when PATH required.

**Acceptance:** **Consumer migration contract** + `## Hosted baseline evidence`; separate install vs PATH vendoring documented with baseline citation; `npm test` + `npm run typecheck`.

---

## Slice — portfolio-migration

**Recommended authority:** Open PR only

**Rationale:** Supersedes deferred 1.17.1 start byte-copy; portfolio forked install/session-path deltas must converge once sudo fallback is upstream.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisite:** `canonical-lifecycle-release` merged.

**Supersedes:** former **`portfolio-sync`** (1.17.1 start-only byte-copy).

**Goal:** Byte-identical lifecycle trio + Layer-1; keep bootstrap wrapper; `start` → `. scripts/cloud-agent-session-path.sh && sh scripts/cloud-agent-start.sh`; exec sessionStart hook; drop forked install body.

**Acceptance:** **Consumer migration contract**; lifecycle trio + Layer-1 `cmp` vs canonical SHA; extend [`tests/cloud-agent-hooks.test.ts`](https://github.com/multipliers-dev/portfolio/blob/main/tests/cloud-agent-hooks.test.ts) for C1/C3/C4 and P1/P6–P8; `npm test`, `npm run lint`, `npm run typecheck`.

---

## Slice — savepoints-migration

**Status: waived (2026-12-14).** The **savepoints** hub repository is effectively archived; **`savepoints-lite-migration`** carries Cloud lifecycle for the published package and marketplace path. Do not open a savepoints hub PR.

**Rationale (historical):** Savepoints needs canonical compare+hook start only; session-path and custom install are unnecessary on image Node.

**Prerequisite:** `canonical-lifecycle-release` merged.

**Supersedes:** former **`savepoints-sync`** (1.17.1 byte-copy).

**Goal:** Vendor canonical **start only**; remove `cloud-agent-session-path.sh`; `environment.json` `start`: `sh scripts/cloud-agent-start.sh`; reconcile [`scripts/git-hooks.test.ts`](https://github.com/multipliers-dev/savepoints/blob/main/scripts/git-hooks.test.ts); preserve capture hooks.

**Acceptance:** **Consumer migration contract**; start-only byte identity; behavioural D4/D6 minimum + D11; `npm test` + `npm run verify`; C2/C3/C4/C6; P9.

---

## Slice — savepoints-lite-migration

**Recommended authority:** Open PR only

**Rationale:** Package hub still uses inline ensure-hooks-only `start` and Layer-1 drift relative to canonical team-harness.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisite:** `canonical-lifecycle-release` merged.

**Goal:** Canonical start; Layer-1 == canonical; exec sessionStart wrapper; replace inline ensure-hooks-only `start`.

**Acceptance:** **Consumer migration contract**; Layer-1 + start byte identity; `npm test` + `npm run verify`; C2/C3/C4; P9; D11.

---

## Slice — codenames-migration

**Recommended authority:** Open PR only

**Rationale:** Codenames is the largest lifecycle fork (install/PATH/start/log markers); behaviour must move upstream into canonical scripts with thin wrappers retained.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisite:** `canonical-lifecycle-release` merged.

**Goal:** Replace forked lifecycle scripts with byte-identical canonical; add `cloud-agent-bootstrap-install.sh` with `CLOUD_AGENT_INSTALL_CMD=npm ci`; explicit PATH in `start` + dev terminal; migrate active tests/docs off codenames log/PATH markers; **preserve** terminals/ports; **do not edit** archived plans.

**Acceptance:** **Consumer migration contract**; full lifecycle + Layer-1 byte identity; environment/hooks tests for canonical log, C1/C3/C4/C6, P1/P6–P8, D1–D11 as applicable; `npm test` + `npm run typecheck` (+ repo CI profile if documented).

---

## Slice — resumes-migration

**Recommended authority:** Open PR only

**Rationale:** Resumes mixes Node 24 pin with engines floor and nested site install; Cloud provisioning must follow hosted baseline, not assumptions.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisites:** `canonical-lifecycle-release` merged; **operator baseline paste** in migration agent prompt (same rules as renovate).

**Goal:** Nested install wrapper; canonical start; vendoring install and/or session-path **independently** per baseline; CI Node 24 pin documented; Cloud wiring per evidence; extend cloud-agent-hooks tests.

**Acceptance:** **Consumer migration contract** + `## Hosted baseline evidence`; preserves site install command; P6–P8 when PATH required; `npm run verify:git-hooks` / cloud-agent tests per AGENTS.md recipe.

---

## Slice — hosted-verification-gate

**Recommended authority:** Manual verification gate

**Rationale:** Build success and static tests do not prove session executable resolution, terminal PATH, or real hook execution across migrated repos.

**Agent instruction:** Do not commit or open a PR. Write gitignored operator report; stop after verdict.

**Prerequisite:** All applicable **1.18.0 `*-migration`** slices **merged**; **`consumer-resync-1.18.1`** complete for all six consumers; **new** environment Build per repo includes re-sync merge.

**Acceptance:** Per **migrated repository** row (editorial, portfolio, savepoints-lite, codenames, renovate, resumes — each applicable; **savepoints hub waived**): hook execution, downstream completion, and Node runtime recorded **separately**; no convergence claim while any applicable repo is **unverified**. Operator paste per **Manual gate evidence handoff**. Round 2 **NOT satisfied** verdict is historical only. **Round 3 (2026-12-15)** collected broad evidence — **retain** valid rows; **amended criteria** require savepoints-lite **fence re-check** (H-C1, hook-only clone) and **H-PKG** strict full-pack JSON after procedure + savepoints-lite packaging fix. Record F-1–F-3 in paste for audit (see **Round 3 operator evidence**).

**Operator responsibilities (round 3 + post-round-3 closeout):**

- Promote environment **Build** per migrated repo; verify provenance (newest SUCCEEDED includes **1.18.1** re-sync merge).
- Fresh Cloud session: **start log** (start process only), start Node resolution.
- **Ordinary-shell detection and same-command recovery** (H-A0, H-A1, H-A2) in each **pinned** repo only (unpinned: detect ok, recovery **N/A**).
- Applicable **terminals** (e.g. Codenames dev terminal).
- **H-C1** shared-dispatcher hook clone per repo with **classified fence** — three **separate** verdicts: hook invocation, downstream completion, actual Node runtime (Run A recovered authoritative where pinned; Run B plain informational). No **additional** standalone packaging probes beyond the repository hook commit path (packaging is **H-PKG** only).
- **H-PKG (savepoints-lite):** strict full `npm pack --json` with **isolated local hook configuration** — separate from H-C1; strict shared-state isolation including unchanged bridge mtimes on real `HOME`.
- **Targeted re-verification:** savepoints-lite only for fence + H-PKG after **`savepoints-lite` PR #31** merges and a **new promoted Build** includes that merge; other five repos — **do not** re-host without canonical defect.
- **Never** run `npm ci` / lifecycle-bearing `npm pack` / `npm run prepare` in the **primary** Cloud checkout; no `npm run prepare` in primary to establish a fence baseline.
- Produce per-repo table for **`convergence-audit`** author (paste); optional gitignored detail; note **F-3** non-blind invariants observation.

---

## Slice — convergence-audit

**Recommended authority:** Open PR only

**Rationale:** Final convergence claim requires a durable hash inventory and explicit separation of verified vs unverified hosted behaviour.

**Agent instruction:** Do not merge. Stop after opening the PR. Mark `convergence-audit` `completed` in plan frontmatter in this PR.

**Prerequisite:** Applicable consumer migrations **merged** to `main`; operator verification paste available from **`hosted-verification-gate`**.

**Goal:** Add/update [`docs/cloud-agent-lifecycle-hosted-evidence.md`](../../docs/cloud-agent-lifecycle-hosted-evidence.md) with public hosted contracts, methodology, platform limits, aggregate verification outcomes, script SHA prefixes, and convergence checklist (no private consumer identifiers, no plan links, no rollout history). Maintain private operator evidence at `.agent-runs/cloud-agent-lifecycle-operator-evidence.md` with complete per-repo verification rows, merged-PR inventory, and detailed findings for **`plan-closure`** handoff (not committed).

**Acceptance:** Public evidence doc on `main` satisfies the public layer in **Manual gate evidence handoff**; private operator evidence lists every applicable repo with hook outcome **verified**, **failed**, or **unverified** (none omitted); aggregate public summary is consistent with private per-repo rows; convergence checklist satisfies criteria except archive; mark `convergence-audit` completed in this PR.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:** Archive active plan after shipped work; consolidate downstream PR links (replaces separate downstream-plan-status slice).

**Agent instruction:** Do not merge. Stop after opening the docs-only archive PR. **Prerequisite:** operator attaches/uploads private operator evidence; agent writes `.agent-runs/cloud-agent-lifecycle-operator-evidence.md` before any review (see **Operator private evidence handoff**). If missing, stop and report.

**Prerequisites (verify, do not require pre-completed frontmatter):**

- **`canonical-lifecycle-release`** and every applicable **`*-migration`** implementation PR **merged** to `main` (or `cancelled` with documented exception in public or private evidence).
- [`docs/cloud-agent-lifecycle-hosted-evidence.md`](../../docs/cloud-agent-lifecycle-hosted-evidence.md) on `main` (from merged **`convergence-audit`**) with public contracts and aggregate outcomes.
- **`.agent-runs/cloud-agent-lifecycle-operator-evidence.md`** present in the session (operator-supplied) with per-repo hook rows — **no applicable repo `unverified`** for a normal closure (failed requires documented waiver).

**Deliverables (single docs-only PR):**

- `# Shipped` — **marketplace** merged PRs and **aggregate** programme outcomes at appropriate abstraction (no private consumer identifiers, session/Build ids, or detailed rollout history in public archive text).
- **Reconcile all frontmatter** todos: confirm merged implementation PRs using **private merged-PR inventory** plus `gh` or GitHub API; mark completed migrations, gates, and **`convergence-audit`** (marketplace PR links in todo `content` or `# Shipped` where public).
- Move to [`.cursor/plans/archive/2026-12-14-cloud-agent-lifecycle-convergence.plan.md`](archive/2026-12-14-cloud-agent-lifecycle-convergence.plan.md); generalize archived plan body where needed so private rollout detail stays in operator evidence only.
- Mark `plan-closure` `completed`.

**Acceptance:** Operator private evidence file was supplied and reviewed; `gh pr view` (or API) confirms cited merges against private inventory; **both** public evidence doc and private operator evidence satisfy hook-per-repo rule (no applicable repo **unverified**); archived plan and `# Shipped` contain no unnecessary private consumer identifiers or session/Build ids; archived plan passes `npm run validate:plans`.

---

## Agent prompts (copy/paste for Cursor)

**Remaining execution order (use these next).** Run slices in this order. Each prompt is self-contained; do not batch unrelated slices in one PR unless the plan explicitly allows it.

1. **`canonical-patch-release-1.18.1`** (marketplace — may be in flight or merged; see frontmatter)
2. **`consumer-resync-1.18.1`** (one consumer repo per agent invocation; parallel across repos after 1.18.1 merges)
3. **`hosted-verification-gate`** (round 3 — manual gate after re-syncs + new Builds)
4. **`convergence-audit`** (marketplace evidence doc)
5. **`plan-closure`** (docs-only archive)

### canonical-patch-release-1.18.1

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement canonical-patch-release-1.18.1 only after amend-plan-1.18.1-remediation is merged. Do not start consumer-resync-1.18.1 in the same PR.

Authority: Open PR only — open PR; do not merge; mark canonical-patch-release-1.18.1 completed in plan frontmatter in this PR.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: team-harness 1.18.1 per Slice — canonical-patch-release-1.18.1; remove persist_session_path; stderr Layer-1; engineering invariants Node guidance; tests B1–B9, D15′, A-D1–A-D3.

Verification: npm test; sh scripts/check.sh.
```

### consumer-resync-1.18.1

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement consumer-resync-1.18.1 for ONE consumer repo only. Prerequisite: canonical-patch-release-1.18.1 merged (document 1.18.1 SHA). Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in target repo; branch represents only this slice; PR base must be main.

Repositories: <one of renovate-workflow | portfolio | codenames-ai-guesser | resumes | editorial-workflow | savepoints-lite> — write; marketplace read-only at 1.18.1 SHA.

Deliverables: Consumer contract items 1–8 at 1.18.1 SHA; X-1 stdout→stderr; optional codenames AGENTS :33/:66 overclaim fixes.

Verification: repo documented local/CI test recipe (C3/X-1); savepoints-lite npm run verify on valid Build. Hosted H-A0/H-A1/H-A3 per repo is round 3 only — not a prerequisite to open or merge this PR.
```

### hosted-verification-gate

*(Round 3 — manual gate after re-syncs + new Builds.)*

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Execute hosted-verification-gate round 3 only after all consumer-resync-1.18.1 PRs merged and each repo has a new Build.

Prerequisite (targeted savepoints-lite re-verification): merged savepoints-lite PR #31 (packaging stderr fix) and a fresh promoted Savepoints Lite environment Build whose snapshot includes that merge — do not reuse the post–#30 re-sync Build alone.

Authority: Manual verification gate — do not commit or open a PR; stop after per-repo operator paste table.

Topology: n/a (no PR).

Targeted scope: re-host savepoints-lite only for H-C1 fence re-check + H-PKG strict full npm pack --json. Retain round 3 operator evidence for the other five migrated repositories (editorial-workflow, portfolio, codenames-ai-guesser, resumes, renovate-workflow) — do not re-run their hosted sessions unless a new shared canonical defect is found (none from round 3).

Deliverables: per migrated repository row with hook execution, downstream completion, and Node runtime (pinned/platform/mixed) recorded separately; savepoints-lite H-C1 hook-only clone (three verdicts + fence unchanged); savepoints-lite H-PKG + fence re-check; retained round 3 rows for the other five repos; H-A0–H-A2 per pinned repo where applicable; F-1–F-3 recorded; paste for convergence-audit per Manual gate evidence handoff.

Verification: operator Cloud sessions; never lifecycle-bearing npm ci/pack/prepare in primary checkout. H-C1 shared-dispatcher clone: classified fence (unchanged or R→bridge canonical reconciliation only); no additional standalone npm pack beyond repository hook commit path; record bridge mtimes per step (informational); optional no-commit `git hook run` dispatch probe in primary. H-PKG: strict JSON.parse on full npm pack --json stdout with isolated HOME and checkout-local hooksPath; unchanged bridge mtimes on real HOME; after savepoints-lite PR #31 on promoted Build.
```

### convergence-audit

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement convergence-audit only in cursor-team-marketplace. Prerequisite: consumer migrations merged; hosted-verification operator paste available.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: docs/cloud-agent-lifecycle-hosted-evidence.md (public contracts, methodology, platform limits, aggregate outcomes, script fingerprints, checklist — no private consumer ids or rollout history); private operator evidence at .agent-runs/cloud-agent-lifecycle-operator-evidence.md (per-repo hook rows, merged-PR inventory, detailed findings — not committed); mark convergence-audit completed in plan frontmatter in this PR.

Verification: npm run validate:plans if plan touched.
```

### plan-closure

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Execute plan-closure only. Do not implement new slices.

Prerequisite: operator must attach/upload cloud-agent-lifecycle-operator-evidence.md to this session. Write it to .agent-runs/cloud-agent-lifecycle-operator-evidence.md (gitignored) before reviewing. If not supplied, stop and report — do not reconstruct from the public doc alone.

Authority: Open PR only — docs-only archive PR; do not merge; stop after PR is open.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: reconcile ALL frontmatter todos; confirm merged implementation PRs via private inventory plus gh or GitHub API; review BOTH docs/cloud-agent-lifecycle-hosted-evidence.md (public) AND .agent-runs/cloud-agent-lifecycle-operator-evidence.md (private) — no applicable unverified hook outcomes; # Shipped (marketplace PRs + aggregate outcomes only — no private consumer identifiers, session/Build ids, or detailed rollout history in public text); archive plan with appropriate abstraction; mark plan-closure completed in this PR. Keep detailed rollout history and private consumer identifiers in private operator evidence only.

Verification: npm run validate:plans; gh pr view or API for cited merges.
```

---

**Completed / historical prompts (do not execute again).** **Archive reference only.** These slices are finished, waived, superseded by **`consumer-resync-1.18.1`**, or recorded as manual gates whose evidence already lives in this plan. **Do not re-run** these agent prompts unless you are deliberately replaying history — use **Remaining execution order** above for active work. Frontmatter `status` remains the bookkeeping source of truth.

*(Slice **`convergence-plan-expansion`** is **completed** on PR #83 — no executor prompt.)*

### amend-plan-1.18.1-remediation

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Execute amend-plan-1.18.1-remediation only. Incorporate Michael-accepted revised remediation and hosted prerequisite evidence. Do not implement 1.18.1.

Authority: Plan-only PR — stop after opening the PR; mark amend-plan-1.18.1-remediation and hosted-path-probe completed in plan frontmatter when evidence is incorporated.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: plan amendments only (Amendment 2026-12-14 section, acceptance criteria, matrices, 1.18.1 slices, round-3 gate, execution gate paragraph).

Verification: npm run validate:plans; validate:plans:template if template referenced.
```

### hosted-path-probe

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Execute hosted-path-probe only on mastermichaelt/resumes (if not already recorded in plan amendment). Do not open PRs.

Authority: Manual verification gate — session-local /tmp only; no tracked edits; stop after H-A0–H-S1 recorded.

Topology: n/a (no PR).

Repositories: mastermichaelt/resumes — read-only Cloud observation.

Deliverables: H-A0, H-A1, H-A2, H-A3 clone fence, H-S1, npm rebuild audit per plan matrices.

Verification: pass conditions in hosted checks table; cite session and Build IDs.
```

### hosted-baseline-gate

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Execute hosted-baseline-gate only. May run in parallel with canonical-lifecycle-release. Produce paste blocks for later migration prompts; do not open migration PRs from this gate session.

Authority: Manual verification gate — do not commit or open a PR; optional gitignored notes only; stop after operator paste blocks are ready.

Topology: n/a (no PR).

Deliverables: per-repo paste blocks for Renovate and Resumes (provisioning required yes/no; PATH correction required yes/no; observed node/path evidence) per Manual gate evidence handoff.

Verification: operator Cloud observation; label assumptions vs observations; do not require custom install merely from pin mismatch without runtime evidence.
```

### canonical-lifecycle-release

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement slice canonical-lifecycle-release only. Do not start consumer migrations or plan-closure. Does not require hosted-baseline-gate.

Authority: Open PR only — implement and open the PR; do not merge; stop after PR is open.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: team-harness 1.18.0 per plan Canonical architecture; Vitest I* through I11, P1–P10, D1–D16 (include new D15 exec-daemon WARN from Codenames); REPO_ROOT install .nvmrc + install cwd; bootstrap skills + repo-bootstrap template; 1.17.1→1.18.0 migration note; record merge SHA for consumer contract; mark canonical-lifecycle-release completed in plan frontmatter in this PR.

Verification: npm test; sh scripts/check.sh; npm run validate:plans if plan edited in same PR.
```

### editorial-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement editorial-migration only in editorial-workflow. Prerequisite: canonical-lifecycle-release merged (document SHA in PR). Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in editorial-workflow; branch represents only this slice; PR base must be main.

Deliverables: Consumer migration contract — byte-identical Layer-1 + canonical start at SHA; exec sessionStart wrapper; blocking canonical start wiring; P9; D11.

Verification: npm test; npm run typecheck.
```

### renovate-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement renovate-migration only in renovate-workflow. Prerequisites: canonical-lifecycle-release merged; hosted baseline paste in this prompt and PR ## Hosted baseline evidence. Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in renovate-workflow; branch represents only this slice; PR base must be main.

Deliverables: Consumer migration contract; install and PATH vendoring decided separately from baseline; thin bootstrap when install required; P6–P8 when PATH required; fix AGENTS/tests.

Verification: npm test; npm run typecheck.
```

### portfolio-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement portfolio-migration only in portfolio. Prerequisite: canonical-lifecycle-release merged (document SHA). Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in portfolio; branch represents only this slice; PR base must be main.

Deliverables: Consumer migration contract; byte-identical lifecycle trio + Layer-1; bootstrap retained; explicit session-path before start; P1/P6–P8; C1/C3/C4.

Verification: npm test; npm run lint; npm run typecheck.
```

### savepoints-migration

*(Waived — do not execute. Use **savepoints-lite-migration** only.)*

### savepoints-lite-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement savepoints-lite-migration only in savepoints-lite. Prerequisite: canonical-lifecycle-release merged (document SHA). Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in savepoints-lite; branch represents only this slice; PR base must be main.

Deliverables: Consumer migration contract; byte-identical Layer-1 + canonical start; exec sessionStart wrapper; P9; D11.

Verification: npm test; npm run verify.
```

### codenames-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement codenames-migration only in codenames-ai-guesser. Prerequisite: canonical-lifecycle-release merged (document SHA). Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in codenames-ai-guesser; branch represents only this slice; PR base must be main.

Deliverables: Consumer migration contract; byte-identical lifecycle + Layer-1; thin install wrapper; explicit PATH in start + dev terminal; migrate active tests/docs; preserve terminals/ports; P1/P6–P8; D1–D11 as applicable.

Verification: npm test; npm run typecheck; cloud-agent environment/hooks tests.
```

### resumes-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement resumes-migration only in resumes. Prerequisites: canonical-lifecycle-release merged; hosted baseline paste in prompt and PR ## Hosted baseline evidence. Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in resumes; branch represents only this slice; PR base must be main.

Deliverables: Consumer migration contract; nested install wrapper; install/PATH vendoring per baseline columns; preserve site install; P6–P8 when PATH required.

Verification: npm run verify:git-hooks; cloud-agent tests per AGENTS.md; npm run typecheck.
```