---
name: Node session probe backport
overview: "Backport Codenames AI PR #678 session Node compare into portable team-harness with missing `.nvmrc` → [UNPINNED]; byte-copy to portfolio and savepoints. Codenames unchanged. Open PR only per slice; upstream-first."
todos:
  - id: plan-review
    content: "Plan-only PR — commit plan artifact and open PR for review; do not implement"
    status: completed
  - id: marketplace-probe
    content: "PR (cursor-team-marketplace): cloud-agent-start compare (+ UNPINNED) + vitest probe + team-harness 1.17.1 bump"
    status: pending
  - id: portfolio-sync
    content: "PR (portfolio): byte-copy cloud-agent-start.sh + behavioural probe tests after marketplace-probe merges"
    status: pending
  - id: savepoints-sync
    content: "PR (savepoints): byte-copy cloud-agent-start.sh + unpinned-repo behavioural probe after marketplace-probe merges"
    status: pending
  - id: plan-closure
    content: "Docs-only PR after last slice: add # Shipped note, move plan to .cursor/plans/archive/2026-12-14-node-session-probe-backport.plan.md"
    status: pending
isProject: false
---

# Node session probe backport (team-harness + consumers)

## Recommended execution authority

| Slice | Recommended authority | Agent instruction |
| ----- | --------------------- | ----------------- |
| plan-review | Plan-only PR | Do not implement. Stop after opening the plan-only PR. |
| marketplace-probe | Open PR only | Do not merge. Stop after opening the PR. |
| portfolio-sync | Open PR only | Do not merge. Stop after opening the PR. Prerequisite: marketplace-probe merged. |
| savepoints-sync | Open PR only | Do not merge. Stop after opening the PR. Prerequisite: marketplace-probe merged. |
| plan-closure | Open PR only | Do not merge. Stop after opening the docs-only archive PR. |

Repo default: **Open PR only** (see `/planning-methodology`).

## Repository topology

Multi-slice plans stack execution order, not Git branches. Integration branch is `main`.

**Before implementation:** start from latest `origin/main`.

**Before opening the PR:** branch represents only this slice — prior-slice work is on the integration branch, not via branch ancestry.

**After opening the PR:** GitHub PR base is `main`; diff excludes prior-slice work except through merged `main`.

## Behavioural reference

Merged [codenames-ai-guesser#678](https://github.com/multipliers-dev/codenames-ai-guesser/pull/678): after session PATH, emit:

```text
Node: expected major=<…>, actual=<…>, binary=<…> [OK|MISMATCH|UNPINNED|INDETERMINATE]
```

**Portable outcome rules** (missing `.nvmrc` deliberately diverges from Codenames):

| Outcome | When |
| -------- | ----- |
| `[OK]` | Numeric major from `.nvmrc`; `node -v` parses; majors equal |
| `[MISMATCH]` | Pinned major and actual major both known; differ |
| `[UNPINNED]` | **No** `.nvmrc` at repo root (e.g. savepoints) |
| `[INDETERMINATE]` | Pin present but unusable (empty, comment-only, non-numeric), **or** pinned repo but `node` missing / `node -v` unparseable |

Stable labels for tests:

- Missing file: `expected major=unpinned (no .nvmrc)` … `[UNPINNED]`
- Empty / comment-only: `expected major=unavailable (.nvmrc empty)` … `[INDETERMINATE]`
- Invalid pin: `expected major=unavailable (.nvmrc invalid: <line>)` … `[INDETERMINATE]`

Invariants:

- Resolve `.nvmrc` from repository root (`scripts/..`), not `cwd`.
- Diagnostic only — no non-zero exit for compare outcomes.
- **Enforcement unchanged** — `ENSURE_HOOKS_MODE=wait`, install behaviour, Node install policy unchanged.

```mermaid
flowchart TD
  start[Read REPO_ROOT/.nvmrc]
  missing[File missing]
  unpinned["[UNPINNED]"]
  parse[Comment-aware first line]
  empty[No usable line]
  invalid[Non-numeric major]
  indet["[INDETERMINATE]"]
  pinned[Numeric major ready]
  actual[Parse node -v]
  ok["[OK] or [MISMATCH]"]
  start --> missing --> unpinned
  start --> parse --> empty --> indet
  parse --> invalid --> indet
  parse --> pinned --> actual
  actual -->|actual not ready| indet
  actual -->|actual ready| ok
```

### Codenames vs portable

| Aspect | Codenames #678 | Portable team-harness |
| ------ | -------------- | --------------------- |
| Log | `${TMPDIR}/codenames-cloud-node-session.log` via `tee` | Append `${HOME}/.cursor/team-harness-cloud-node-path.log` |
| Fields | `command -v node:`, `node -v:`, `PATH:`, `command -v npm:` | Keep `=== cloud-agent-start … ===`, `PATH=`, `node=` lines |
| Missing `.nvmrc` | `[INDETERMINATE]` | **`[UNPINNED]`** |
| Expected parsing | `tr` whole file | Match [`read_nvmrc_major`](../../plugins/team-harness/scripts/cloud-agent-install.sh) on `$REPO_ROOT/.nvmrc`; diagnostic path must not `exit 1` |
| `exec-daemon` WARN | Yes | Omit (portable contract) |

**Codenames:** no PR in this plan.

Out of scope: shared extract file, `BASH_ENV`, install enforcement changes, failing start on mismatch.

---

## Slice — marketplace-probe

**Recommended authority:** Open PR only

**Rationale:**

- Canonical portable scripts live in this repo; consumers byte-copy after merge.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Implement compare line in [`plugins/team-harness/scripts/cloud-agent-start.sh`](../../plugins/team-harness/scripts/cloud-agent-start.sh); add [`scripts/cloud-agent-start-probe.test.ts`](../../scripts/cloud-agent-start-probe.test.ts); minimal README/skill doc touch; bump **1.17.0 → 1.17.1**.

**Acceptance:**

- `[UNPINNED]` when `.nvmrc` absent; `[INDETERMINATE]` for empty/invalid pin or bad actual when pinned.
- Behavioural Vitest cases (including unpinned with/without fake `node`); no static source-string-only behaviour tests.
- `npm test` and `sh scripts/check.sh` pass.
- Mark `marketplace-probe` `completed` in plan frontmatter in the implementation PR.

**Verification:**

```bash
cd cursor-team-marketplace
npm test
sh scripts/check.sh
```

---

## Slice — portfolio-sync

**Recommended authority:** Open PR only

**Rationale:**

- Portfolio vendors portable `cloud-agent-start.sh`; must track team-harness after upstream ships compare line.

**Prerequisite:** `marketplace-probe` merged to `main`.

**Required repositories:**

- `multipliers-dev/cursor-team-marketplace` — source for byte-copy (read-only)
- `multipliers-dev/portfolio` — implementation target

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Replace [`portfolio/scripts/cloud-agent-start.sh`](https://github.com/multipliers-dev/portfolio/blob/main/scripts/cloud-agent-start.sh) with marketplace file only; add behavioural probe tests.

**Acceptance:** `npm test`, `npm run lint`, `npm run typecheck` pass. Plan-status PR marks `portfolio-sync` completed (plan lives here).

**Hosted (operator):** promote Cursor environment Build after merge.

---

## Slice — savepoints-sync

**Recommended authority:** Open PR only

**Rationale:**

- Savepoints uses start script without `.nvmrc`; `[UNPINNED]` must be proven behaviourally after byte-copy.

**Prerequisite:** `marketplace-probe` merged to `main`.

**Required repositories:**

- `multipliers-dev/cursor-team-marketplace` — source for byte-copy (read-only)
- `multipliers-dev/savepoints` — implementation target (no `.nvmrc` by design)

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Byte-copy start script; **required** behavioural unpinned-repo probe (temp tree without `.nvmrc`, run start, assert log shows `[UNPINNED]` — not static function-name guards).

**Acceptance:** `npm test`, `npm run verify` pass. Plan-status PR marks `savepoints-sync` completed.

---

## Out of scope

| Repo | Reason |
| ---- | ------ |
| `codenames-ai-guesser` | #678 already merged |
| `resumes`, `renovate-workflow`, `editorial-workflow`, `savepoints-lite` | `ensure-hooks` only in `environment.json` |

---

## Plan closure (docs-only PR)

**Recommended authority:** Open PR only

**Rationale:**

- Archive shipped multi-repo plan; keep `.cursor/plans/` for active work only.

**Agent instruction:** Do not merge. Stop after opening the docs-only archive PR.

After `portfolio-sync` and `savepoints-sync` merge (or cancel if deferred): verify todos, add `# Shipped`, move to `archive/2026-12-14-node-session-probe-backport.plan.md`, mark `plan-closure` completed.

---

## Agent prompts (copy/paste for Cursor)

### marketplace-probe

```text
@.cursor/plans/2026-12-14-node-session-probe-backport.plan.md

Implement slice marketplace-probe only. Do not start portfolio-sync, savepoints-sync, or plan-closure. Do not archive the plan.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: portable compare line in plugins/team-harness/scripts/cloud-agent-start.sh (PR #678 shape, read_nvmrc_major semantics, missing .nvmrc → [UNPINNED], empty/invalid pin or bad actual → [INDETERMINATE], diagnostic-only, ensure-hooks unchanged); scripts/cloud-agent-start-probe.test.ts with behavioural cases; team-harness 1.17.1 bump; minimal README/cloud-hooks-bootstrap note. Mark marketplace-probe completed in plan frontmatter in this PR.

Verification: npm test; sh scripts/check.sh.
```

### portfolio-sync

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-node-session-probe-backport.plan.md

Implement slice portfolio-sync only, in multipliers-dev/portfolio. Prerequisite: marketplace-probe merged. Do not start savepoints-sync or plan-closure.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from portfolio latest origin/main; branch represents only this slice; PR base must be main.

Repositories: multipliers-dev/cursor-team-marketplace (read-only byte-copy source), multipliers-dev/portfolio (write).

Deliverables: byte-copy cloud-agent-start.sh from team-harness; behavioural probe tests. Do not edit the plan file in portfolio — after the implementation PR merges, open a separate plan-status PR in cursor-team-marketplace to mark portfolio-sync completed and link the portfolio PR.

Verification: npm test; npm run lint; npm run typecheck.
```

### savepoints-sync

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-node-session-probe-backport.plan.md

Implement slice savepoints-sync only, in multipliers-dev/savepoints. Prerequisite: marketplace-probe merged. Do not start plan-closure.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from savepoints latest origin/main; branch represents only this slice; PR base must be main.

Repositories: multipliers-dev/cursor-team-marketplace (read-only), multipliers-dev/savepoints (write).

Deliverables: byte-copy cloud-agent-start.sh; behavioural unpinned-repo probe test (no static source-only guards). Do not edit the plan file in savepoints — after merge, plan-status PR in cursor-team-marketplace marks savepoints-sync completed and links the savepoints PR.

Verification: npm test; npm run verify.
```

### plan-closure

```text
@.cursor/plans/2026-12-14-node-session-probe-backport.plan.md

Execute only plan-closure.

Authority: Open PR only — docs-only archive PR; do not merge.

Prerequisites: marketplace-probe, portfolio-sync, and savepoints-sync implementation PRs merged (and plan-status todos completed).

Topology: start from latest origin/main; PR base must be main.

Deliverables: verify slice todos, add # Shipped note, move plan to .cursor/plans/archive/2026-12-14-node-session-probe-backport.plan.md, mark plan-closure completed, update agent prompt references to archived path.

Verification: confirm marketplace-probe, portfolio-sync, and savepoints-sync PRs are merged and plan frontmatter todos are completed before archiving.
```