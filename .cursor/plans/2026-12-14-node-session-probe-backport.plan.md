---
name: Node session probe backport
overview: "Portable team-harness cloud-agent-start compare line (Codenames #678 structure; authoritative outcome table below). [UNPINNED] only when no REPO_ROOT .nvmrc and actual Node is establishable; actual failures → [INDETERMINATE] always. Byte-copy to portfolio/savepoints after upstream merge. Open PR only; batched downstream-plan-status in this repo. No Codenames PR."
todos:
  - id: plan-review
    content: "Plan-only PR — commit plan artifact and open PR for review; do not implement"
    status: completed
  - id: marketplace-probe
    content: "PR (cursor-team-marketplace): cloud-agent-start compare + vitest probe + team-harness 1.17.1 bump + version docs"
    status: completed
  - id: portfolio-sync
    content: "PR (portfolio): byte-identical cloud-agent-start.sh + behavioural probe tests after marketplace-probe merges"
    status: pending
  - id: savepoints-sync
    content: "PR (savepoints): byte-identical cloud-agent-start.sh + unpinned behavioural probes after marketplace-probe merges"
    status: pending
  - id: downstream-plan-status
    content: "PR (cursor-team-marketplace): batched frontmatter — mark portfolio-sync and/or savepoints-sync completed with merged implementation PR links (Open PR only)"
    status: pending
  - id: plan-closure
    content: "Docs-only PR after last slice: # Shipped (merged work only), move plan to .cursor/plans/archive/2026-12-14-node-session-probe-backport.plan.md"
    status: pending
isProject: false
---

# Node session probe backport (team-harness + consumers)

## Recommended execution authority

| Slice | Recommended authority | Agent instruction |
| ----- | --------------------- | ----------------- |
| plan-review | Plan-only PR | Do not implement. Stop after opening the plan-only PR. |
| marketplace-probe | Open PR only | Implement, open PR, **stop** — do not merge; do not start other slices. |
| portfolio-sync | Open PR only | Implement in portfolio, open PR, **stop** — do not merge; do not edit this plan file. |
| savepoints-sync | Open PR only | Implement in savepoints, open PR, **stop** — do not merge; do not edit this plan file. |
| downstream-plan-status | Open PR only | Plan frontmatter/links only in cursor-team-marketplace, open PR, **stop** — do not merge. |
| plan-closure | Open PR only | Docs-only archive PR, **stop** — do not merge. |

Repo default: **Open PR only** (see `/planning-methodology`). **No slice** continues work “after opening the PR” (no follow-on plan-status in the same agent session for cross-repo implementation slices).

## Repository topology (default)

Multi-slice plans stack execution order, not Git branches. Integration branch is `main`.

**Before implementation:** start from latest `origin/main`.

**Before opening the PR:** branch represents only this slice — prior-slice work is on the integration branch, not via branch ancestry.

**After opening the PR:** GitHub PR base is `main`; diff excludes prior-slice work except through merged `main`.

## Behavioural reference and authority

[Codenames AI #678](https://github.com/multipliers-dev/codenames-ai-guesser/pull/678) is **illustrative structure** (compare line shape, POSIX parsing helpers, diagnostic-only exit codes). **This plan’s portable outcome table, precedence, stable labels, log contract, and `[UNPINNED]` semantics override Codenames** where they differ. Do not copy Codenames log fields or missing-`.nvmrc` tagging into team-harness.

After sourcing session PATH, append a single line:

```text
Node: expected major=<…>, actual=<…>, binary=<…> [OK|MISMATCH|UNPINNED|INDETERMINATE]
```

### Portable outcome rules (authoritative)

**Precedence:** resolve **actual** readiness first. **Diagnostic only** — compare outcomes never change start exit status; **[`ENSURE_HOOKS_MODE=wait`](../../plugins/team-harness/scripts/cloud-agent-start.sh)** and install enforcement stay unchanged.

| Outcome | When |
| -------- | ----- |
| `[INDETERMINATE]` | `node` **not** on PATH, **`node -v` unparseable**, **or** `.nvmrc` **exists** but pin is empty / comment-only / non-numeric — **including unpinned repos with no establishable actual** |
| `[UNPINNED]` | **No** `.nvmrc` at `REPO_ROOT` **and** actual runtime **established** (`node` found, major parsed from `node -v`) — no major comparison |
| `[OK]` | Numeric pin at `REPO_ROOT`; actual major parses; majors **equal** (patch/minor drift allowed) |
| `[MISMATCH]` | Numeric pin; actual major parses; majors **differ** |

### `.nvmrc` parsing contract (compare path)

- **Same comment-aware line semantics** as [`read_nvmrc_major`](../../plugins/team-harness/scripts/cloud-agent-install.sh) (first non-comment, non-empty line; `v` strip; numeric major).
- **Not** the install helper verbatim: read **`"$REPO_ROOT/.nvmrc"`** (not cwd); **never `exit 1`** on invalid/missing pins in start — map to labels and tags above.
- **No** new shared parsing module in this plan (inline in `cloud-agent-start.sh` only).

### Stable labels (behavioural tests)

| Case | Expected major fragment | Tag |
| ---- | ------------------------ | --- |
| No file, actual ready | `unpinned (no .nvmrc)` | `[UNPINNED]` |
| No file, actual not ready | `unpinned (no .nvmrc)` | `[INDETERMINATE]` |
| Empty / comment-only file | `unavailable (.nvmrc empty)` | `[INDETERMINATE]` |
| Invalid pin (e.g. `lts`) | `unavailable (.nvmrc invalid:` | `[INDETERMINATE]` |

### Log and platform invariants

- **Preserve** existing append log fields: `=== cloud-agent-start … ===`, `PATH=`, `node=` / `node -v` or `node=not found`; add compare line inside the same append block.
- **`#!/usr/bin/env sh`**, `set -eu` — POSIX `sh` only; no `BASH_ENV`.
- **Hook readiness:** blocking `ensure-hooks` wait (default 120s) unchanged; tests use stub `ensure-hooks.sh` and absent agent-hooks socket so CI does not block.

```mermaid
flowchart TD
  pathPrep[Source session PATH]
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

### Codenames vs portable (divergence)

| Aspect | Codenames #678 | Portable team-harness |
| ------ | -------------- | --------------------- |
| Authority | Product repo | **This plan’s outcome table** |
| Log | `${TMPDIR}` + `tee`, extra npm/exec-daemon fields | `${HOME}/.cursor/team-harness-cloud-node-path.log` append |
| Missing `.nvmrc` | `[INDETERMINATE]` if file missing | `[UNPINNED]` only if **actual ready**; else `[INDETERMINATE]` |
| Parsing | `tr` whole file; repo root | Comment-aware **rules** from install; **`REPO_ROOT` path**; no fatal compare |
| `exec-daemon` WARN | Yes | Omit |

**Codenames:** no PR in this plan.

Out of scope: shared parsing extract file, `BASH_ENV`, install/start enforcement changes, failing start on version skew.

---

## Behavioural regression matrix (marketplace + consumer probes)

All cases: **behavioural** (isolated temp repo, stub session-path + `ensure-hooks.sh`, controlled `PATH`/`HOME`, read log, assert **exit 0** unless ensure-hooks fails in a dedicated hook test). **No** static “source contains `format_node_compare`” as the only behaviour proof.

| # | Case | Setup | Assert |
| --- | ------ | ------- | ------ |
| 1 | Patch drift OK | `REPO_ROOT/.nvmrc` `26`, fake `v26.15.0` | `[OK]` |
| 2 | Major mismatch | pin `26`, fake `v22.24.0` | `[MISMATCH]`; exit 0 |
| 3 | Missing node (pinned) | pin `26`, no `node` | `[INDETERMINATE]`; `binary=missing` |
| 4 | Missing node (unpinned) | no `.nvmrc`, no `node` | `[INDETERMINATE]`; **not** `[UNPINNED]` |
| 5 | Unparseable actual | pin or unpinned; fake `node` emits garbage | `[INDETERMINATE]` |
| 6 | Unpinned + actual ready | no `.nvmrc`, fake `v22.0.0` | `[UNPINNED]`; `unpinned (no .nvmrc)` |
| 7 | Empty `.nvmrc` | empty file, fake node | `.nvmrc empty`; `[INDETERMINATE]` |
| 8 | Invalid `.nvmrc` | `lts`, fake node | `.nvmrc invalid`; `[INDETERMINATE]` |
| 9 | Comment-aware pin | `# pin\n26`, fake `v26.1.0` | `[OK]` |
| 10 | Outside repo root | pinned tree; `cwd` outside; fake node | `[OK]`; uses `scripts/..` root |
| 11 | Hook enforcement | read/start contract test | `ENSURE_HOOKS_MODE=wait`, `ENSURE_HOOKS_START_WAIT_SECS:-120`, invokes `ensure-hooks.sh` — unchanged |

**Test harness notes (marketplace):** stub `cloud-agent-session-path.sh` (`:`) so `/usr/local/bin` does not shadow fake nodes; set `CURSOR_AGENT_SOCKET` to nonexistent path; stub `ensure-hooks.sh` `exit 0` (see Codenames `cloud-agent-environment.test.ts` pattern). Optional: dedicated test that wait block is still present in script source — does **not** replace behavioural matrix.

---

## Slice — marketplace-probe

**Recommended authority:** Open PR only

**Rationale:**

- Canonical portable scripts; consumers byte-copy after merge.

**Agent instruction:** Do not merge. Stop immediately after opening the PR.

**Goal:** Compare line in [`plugins/team-harness/scripts/cloud-agent-start.sh`](../../plugins/team-harness/scripts/cloud-agent-start.sh); [`scripts/cloud-agent-start-probe.test.ts`](../../scripts/cloud-agent-start-probe.test.ts) covering matrix rows 1–11; docs below; **1.17.0 → 1.17.1**.

**Acceptance:**

- Implements authoritative outcome table and parsing contract (inline only).
- Matrix rows 1–11 pass in Vitest.
- Existing log fields + POSIX + ensure-hooks wait unchanged.
- Version metadata **all** updated: [`plugins/team-harness/plugin.json`](../../plugins/team-harness/plugin.json), [`plugins/team-harness/.cursor-plugin/plugin.json`](../../plugins/team-harness/.cursor-plugin/plugin.json), [`.cursor-plugin/marketplace.json`](../../.cursor-plugin/marketplace.json) `metadata.version`, [`plugins/team-harness/docs/versioning.md`](../../plugins/team-harness/docs/versioning.md) table.
- Docs: [`plugins/team-harness/README.md`](../../plugins/team-harness/README.md) compare outcomes; [`plugins/team-harness/skills/cloud-hooks-bootstrap/SKILL.md`](../../plugins/team-harness/skills/cloud-hooks-bootstrap/SKILL.md) step 9 re-copy note.
- Mark `marketplace-probe` `completed` in plan frontmatter **in this PR** (same repo).

**Verification:**

```bash
cd cursor-team-marketplace
npm test
sh scripts/check.sh
npm run validate:plans   # when plan frontmatter changes in implementation PR
```

---

## Slice — portfolio-sync

**Recommended authority:** Open PR only

**Rationale:**

- Portfolio vendors `cloud-agent-start.sh`; must match merged team-harness bytes.

**Prerequisite:** `marketplace-probe` merged to `main`.

**Required repositories:**

- `multipliers-dev/cursor-team-marketplace` — read-only source at `plugins/team-harness/scripts/cloud-agent-start.sh`
- `multipliers-dev/portfolio` — write

**Agent instruction:** Do not merge. Stop immediately after opening the portfolio PR. **Do not** edit the plan file.

**Goal:** Replace [`portfolio/scripts/cloud-agent-start.sh`](https://github.com/multipliers-dev/portfolio/blob/main/scripts/cloud-agent-start.sh) with **byte-identical** copy from merged marketplace script.

**Acceptance:**

- **Byte-identity:** `cmp` or test equivalence vs `plugins/team-harness/scripts/cloud-agent-start.sh` at marketplace merge commit (document SHA or copy in PR).
- Behavioural probes: add [`scripts/cloud-agent-start-probe.test.ts`](https://github.com/multipliers-dev/portfolio) **or** extend [`tests/cloud-agent-hooks.test.ts`](https://github.com/multipliers-dev/portfolio/blob/main/tests/cloud-agent-hooks.test.ts) with matrix rows **1–11** against vendored `scripts/cloud-agent-start.sh`.
- `npm test`, `npm run lint`, `npm run typecheck` pass.
- **Do not** mark `portfolio-sync` in this PR — use slice `downstream-plan-status` in marketplace after merge.

**Verification:**

```bash
cd portfolio
npm test
npm run lint
npm run typecheck
```

**Hosted (operator):** promote Cursor environment Build after merge.

---

## Slice — savepoints-sync

**Recommended authority:** Open PR only

**Rationale:**

- Savepoints has no `.nvmrc`; must prove `[UNPINNED]` and unpinned+missing-node cases after byte-copy.

**Prerequisite:** `marketplace-probe` merged to `main`.

**Required repositories:**

- `multipliers-dev/cursor-team-marketplace` — read-only
- `multipliers-dev/savepoints` — write

**Agent instruction:** Do not merge. Stop immediately after opening the savepoints PR. **Do not** edit the plan file.

**Goal:** Byte-identical `scripts/cloud-agent-start.sh`; behavioural coverage for rows **4, 5, 6** minimum (unpinned missing node, unparseable actual, unpinned + ready) plus **11** if not covered elsewhere.

**Acceptance:**

- Byte-identity vs merged marketplace `cloud-agent-start.sh`.
- New [`scripts/cloud-agent-start-probe.test.ts`](https://github.com/multipliers-dev/savepoints) (preferred) for behavioural probes; **reconcile** existing static checks in [`scripts/git-hooks.test.ts`](https://github.com/multipliers-dev/savepoints/blob/main/scripts/git-hooks.test.ts): keep **ensure-hooks / wait / no cloud-agent-install** coverage; remove or narrow static assertions that duplicate behavioural compare-line content (do not drop unrelated hook smoke).
- `npm test`, `npm run verify` pass.
- Plan todo updated only via `downstream-plan-status`.

**Verification:**

```bash
cd savepoints
npm test
npm run verify
```

**Hosted (operator):** promote Cursor environment Build after merge (savepoints uses `cloud-agent-start.sh` in `.cursor/environment.json`).

---

## Slice — downstream-plan-status

**Recommended authority:** Open PR only

**Rationale:**

- Cross-repo implementation PRs cannot mark todos in the plan-owning repo; **one batched** marketplace PR updates frontmatter when downstream work lands (avoids per-consumer plan-status PR sprawl).

**Prerequisite:** For each todo marked `completed`: matching implementation PR **merged** to that repo’s `main`.

**Agent instruction:** Do not merge. Stop after opening the plan-status PR. **Do not** implement product code.

**Goal:** In cursor-team-marketplace only: mark `portfolio-sync` and/or `savepoints-sync` `completed`; add PR links in slice body or PR description reference.

**Acceptance:**

- Frontmatter updates only (+ optional one-line links under slice headings).
- Each `completed` todo has a merged implementation PR link.
- **`cancelled` slices:** set `status: cancelled` with reason in todo `content` or slice note — **do not** mark `completed`.
- `npm run validate:plans` pass.

**Verification:**

```bash
cd cursor-team-marketplace
npm run validate:plans
```

---

## Out of scope

| Repo | Reason |
| ---- | ------ |
| `codenames-ai-guesser` | #678 already merged; no follow-up |
| `resumes`, `renovate-workflow`, `editorial-workflow`, `savepoints-lite` | `ensure-hooks` only — no `cloud-agent-start.sh` |

---

## Plan closure (docs-only PR)

**Recommended authority:** Open PR only

**Rationale:**

- Archive when work is finished or explicitly cancelled; do not claim shipped scope for cancelled slices.

**Agent instruction:** Do not merge. Stop after opening the archive PR.

**Prerequisites:**

- `marketplace-probe` **merged** and todo `completed`.
- `portfolio-sync` and `savepoints-sync` each **`completed`** (merged + recorded in `downstream-plan-status`) **or** `cancelled` with documented reason.
- `downstream-plan-status` **`completed`** when any consumer slice was completed (skip or mark `cancelled` if both consumers cancelled before any status PR needed — document in `# Shipped`).

**Deliverables:**

- `# Shipped` lists **merged implementation PRs only**; **Cancelled** subsection for deferred/cancelled slices (not counted as shipped).
- Move to `.cursor/plans/archive/2026-12-14-node-session-probe-backport.plan.md`; mark `plan-closure` `completed`.

**Acceptance:** No implementation todo remains `pending`/`in_progress`; cancelled work not described as delivered.

---

## Agent prompts (copy/paste for Cursor)

### marketplace-probe

```text
@.cursor/plans/2026-12-14-node-session-probe-backport.plan.md

Implement slice marketplace-probe only. Do not start portfolio-sync, savepoints-sync, downstream-plan-status, or plan-closure. Do not archive the plan.

Authority: Open PR only — implement and open the PR; do not merge; stop after the PR is open.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: plugins/team-harness/scripts/cloud-agent-start.sh per plan authoritative outcome table (actual-first precedence; REPO_ROOT .nvmrc; install parsing rules without cwd lookup or exit 1); scripts/cloud-agent-start-probe.test.ts covering behavioural regression matrix rows 1–11; preserve existing log fields, POSIX sh, ensure-hooks wait; bump 1.17.1 in plugin.json, .cursor-plugin/plugin.json, marketplace.json metadata.version, versioning.md table; minimal README + cloud-hooks-bootstrap note. Mark marketplace-probe completed in plan frontmatter in this PR.

Verification: npm test; sh scripts/check.sh; npm run validate:plans if plan frontmatter edited.
```

### portfolio-sync

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-node-session-probe-backport.plan.md

Implement slice portfolio-sync only in multipliers-dev/portfolio. Prerequisite: marketplace-probe merged. Do not start savepoints-sync, downstream-plan-status, or plan-closure.

Authority: Open PR only — implement and open the portfolio PR; do not merge; stop after the PR is open. Do not edit the plan file in this session.

Topology: start from portfolio latest origin/main; branch represents only this slice; PR base must be main.

Repositories: multipliers-dev/cursor-team-marketplace (read-only byte-copy source), multipliers-dev/portfolio (write).

Deliverables: byte-identical scripts/cloud-agent-start.sh from merged team-harness; behavioural probe tests (matrix rows 1–11) in scripts/cloud-agent-start-probe.test.ts or tests/cloud-agent-hooks.test.ts.

Verification: npm test; npm run lint; npm run typecheck.
```

### savepoints-sync

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-node-session-probe-backport.plan.md

Implement slice savepoints-sync only in multipliers-dev/savepoints. Prerequisite: marketplace-probe merged. Do not start downstream-plan-status or plan-closure.

Authority: Open PR only — implement and open the savepoints PR; do not merge; stop after the PR is open. Do not edit the plan file.

Topology: start from savepoints latest origin/main; branch represents only this slice; PR base must be main.

Repositories: multipliers-dev/cursor-team-marketplace (read-only), multipliers-dev/savepoints (write).

Deliverables: byte-identical cloud-agent-start.sh; scripts/cloud-agent-start-probe.test.ts for unpinned behavioural cases (rows 4, 5, 6 minimum) + hook contract; reconcile git-hooks.test.ts static guards per plan (keep ensure-hooks coverage, drop duplicate compare-line string guards).

Verification: npm test; npm run verify.
```

### downstream-plan-status

```text
@.cursor/plans/2026-12-14-node-session-probe-backport.plan.md

Execute slice downstream-plan-status only. Do not start plan-closure or implementation slices. Do not archive the plan.

Authority: Open PR only — frontmatter/links only; do not merge; stop after the PR is open.

Topology: start from latest origin/main; PR base must be main.

Deliverables: mark portfolio-sync and/or savepoints-sync completed in plan frontmatter with merged implementation PR links; use cancelled status with reason for deferred work — never mark cancelled slices completed. Mark downstream-plan-status completed in this PR.

Verification: npm run validate:plans.
```

### plan-closure

```text
@.cursor/plans/2026-12-14-node-session-probe-backport.plan.md

Execute only plan-closure.

Authority: Open PR only — docs-only archive PR; do not merge; stop after the PR is open.

Topology: start from latest origin/main; PR base must be main.

Deliverables: verify marketplace-probe merged; portfolio-sync/savepoints-sync completed or cancelled; downstream-plan-status completed when applicable; add # Shipped (merged PRs only) and Cancelled notes; move plan to archive; mark plan-closure completed; update prompt paths to archived file.

Verification: no implementation todo pending/in_progress; cancelled slices not listed as shipped; npm run validate:plans.
```