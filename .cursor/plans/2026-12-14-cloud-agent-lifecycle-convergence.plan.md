---
name: Cloud Agent lifecycle convergence
overview: "Byte-identical team-harness Cloud lifecycle + Layer-1 scripts across applicable consumers. Shipped 1.17.1 compare probe (PR #82); canonical 1.18.x removes auto PATH sourcing, merges Codenames PATH + portfolio sudo install, best-effort diagnostics. Explicit PATH via environment shell composition; CLOUD_AGENT_INSTALL_CMD wrappers only. Hosted baselines before renovate/resumes provisioning decisions."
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
    content: "Manual verification gate — Renovate + Resumes Cloud session Node/PATH baseline (gitignored operator report); no PR"
    status: pending
  - id: canonical-lifecycle-release
    content: "PR (cursor-team-marketplace): canonical install/session-path/start + Layer-1 alignment tests, diagnostic isolation, skills/templates/docs, team-harness 1.18.0"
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
    content: "PR (savepoints): canonical start only; remove session-path script; retain capture hooks"
    status: pending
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
    content: "Manual verification gate — post-migration Cloud smoke matrix (operator report); no PR"
    status: pending
  - id: convergence-audit
    content: "PR (cursor-team-marketplace): cross-repo hash inventory, hosted verification summary, convergence acceptance checklist"
    status: pending
  - id: plan-closure
    content: "Docs-only PR: # Shipped (all merged slices + gates), consumer PR links in frontmatter, archive plan"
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

## Convergence acceptance criteria (final)

- Every applicable **vendored** infrastructure script is **byte-identical** to the selected merged canonical team-harness release (**`canonical-lifecycle-release`** merge commit documented in **`convergence-audit`**).
- **No unexplained** lifecycle or Layer-1 implementation forks remain in consumer repos.
- Every Cloud-enabled Husky consumer uses **`sh scripts/cloud-agent-start.sh`** as `environment.json` `start` (PATH enabled via **explicit** leading `. scripts/cloud-agent-session-path.sh &&` where required — not inline ensure-hooks-only).
- Consumers vendor **only** lifecycle scripts they require (install + session-path + start, or start-only).
- **Required PATH correction** is explicit in `environment.json` / applicable terminals and covered by consumer config tests.
- **Node provisioning** matches repository requirements (no custom install where Cloud image already satisfies pin; provisioning where pin > session Node per baseline/evidence).
- **Diagnostic failures cannot prevent** mandatory hook readiness checks; hook readiness failures **propagate** start exit status.
- Product-specific hooks (e.g. Savepoints capture), terminals, ports, and nested install commands **preserved**.
- **No new** configuration variables beyond existing **`CLOUD_AGENT_INSTALL_CMD`** and **`CLOUD_AGENT_NODE_PREFIX`**.
- Active documentation, bootstrap skills, templates, and tests reflect canonical architecture.
- **`convergence-audit`** records script hashes, canonical release version + merge SHA, per-repo configuration, merged PR links, hosted verification results; **unverified runtime** called out explicitly — never claimed as convergence.

---

## Canonical architecture (target — post `canonical-lifecycle-release`)

### Node provisioning

- Retain portable [`cloud-agent-install.sh`](../../plugins/team-harness/scripts/cloud-agent-install.sh) contract: **`CLOUD_AGENT_INSTALL_CMD`** or arguments; comment-aware `.nvmrc` major; **`team-harness-cloud-node-path`** persist markers only.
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
- Consumer tests: if `install` uses bootstrap/portable install → `start` (and pinned terminals) **must** include session-path source.

### Session diagnostics and hook readiness

- **`cloud-agent-start.sh`** for every Cloud-enabled Husky consumer (final config — no inline-only ensure-hooks wait).
- **Retain** 1.17.1 compare semantics (outcome table below); log **`${HOME}/.cursor/team-harness-cloud-node-path.log`** append-only (**no tee**).
- **Exec-daemon WARN** when `node` resolves under `exec-daemon` after start runs.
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
| **1.18.0 (this plan)** | **Breaking consumer wiring:** start no longer sources session-path; PATH + strong reorder session-path; install sudo merge; diagnostic isolation. Consumers migrate **atomically** (scripts + `environment.json` + tests + docs) to **one** canonical release tag. |

Evaluate **1.18.0** (not patch) in **`canonical-lifecycle-release`** because start wiring contract changes.

---

## Node compare semantics (authoritative — unchanged from shipped 1.17.1)

**Precedence:** resolve **actual** readiness first. Compare outcomes are **diagnostic only** — they do not change start exit status except via ensure-hooks.

| Outcome | When |
| -------- | ----- |
| `[INDETERMINATE]` | `node` not on PATH, `node -v` unparseable, or `.nvmrc` empty/invalid — including unpinned repos with no establishable actual |
| `[UNPINNED]` | No `.nvmrc` at `REPO_ROOT` and actual runtime established |
| `[OK]` | Numeric pin; majors equal (patch/minor drift allowed) |
| `[MISMATCH]` | Numeric pin; majors differ |

Log line shape:

```text
Node: expected major=<…>, actual=v<full>, binary=<…> [OK|MISMATCH|UNPINNED|INDETERMINATE]
```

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

- **Do not assume** Build provisioning guarantees session `command -v node` — verify in **start log** and **hosted gates** (independent agent shell + applicable terminals).

---

## Recommended execution authority

| Slice | Recommended authority | Agent instruction |
| ----- | --------------------- | ----------------- |
| convergence-plan-expansion | Plan-only PR | Do not implement product code. Stop after opening the PR. |
| hosted-baseline-gate | Manual verification gate | No commit/PR/tracked edits. Report verdict; stop. |
| canonical-lifecycle-release | Open PR only | Implement, open PR, **stop** — do not merge; mark todo completed in same PR. |
| editorial-migration | Open PR only | Implement in editorial-workflow; **stop** — do not edit plan file; do not merge. |
| renovate-migration | Open PR only | Implement in renovate-workflow; **stop** — do not edit plan file; do not merge. |
| portfolio-migration | Open PR only | Implement in portfolio; **stop** — do not edit plan file; do not merge. |
| savepoints-migration | Open PR only | Implement in savepoints; **stop** — do not edit plan file; do not merge. |
| savepoints-lite-migration | Open PR only | Implement in savepoints-lite; **stop** — do not edit plan file; do not merge. |
| codenames-migration | Open PR only | Implement in codenames-ai-guesser; **stop** — do not edit plan file; do not merge. |
| resumes-migration | Open PR only | Implement in resumes; **stop** — do not edit plan file; do not merge. |
| hosted-verification-gate | Manual verification gate | No commit/PR/tracked edits. Report verdict; stop. |
| convergence-audit | Open PR only | Marketplace docs/checklist PR; stop. |
| plan-closure | Open PR only | Docs-only archive PR; reconcile all todos + merged PR links; stop. |

Repo default: **Open PR only**. Cross-repo migration slices **do not** update plan frontmatter (except **`canonical-lifecycle-release`** and **`convergence-audit`** / **`plan-closure`** in marketplace).

## Repository topology

Multi-slice plans stack **execution order**, not Git branches. Integration branch: **`main`**.

Parallelism: after **`canonical-lifecycle-release`** merges, **`editorial-migration`**, **`portfolio-migration`**, **`savepoints-migration`**, **`savepoints-lite-migration`** may proceed in parallel. **`renovate-migration`** and **`resumes-migration`** require **`hosted-baseline-gate`** completed + canonical release merged.

```mermaid
flowchart TD
  shipped[1.17.1 shipped PR 82]
  plan[convergence-plan-expansion]
  base[hosted-baseline-gate]
  canon[canonical-lifecycle-release 1.18.0]
  par[Parallel consumer migrations]
  host[hosted-verification-gate]
  audit[convergence-audit]
  close[plan-closure]
  shipped --> plan --> base
  base --> canon
  canon --> par --> host --> audit --> close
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
| I9 | Persisted PATH snippets | `team-harness-cloud-node-path` markers written idempotently |
| I10 | Legacy `codenames-*` block coexistence | Documented migration behaviour (test or runbook note) |

### Session PATH

| ID | Case | Assert |
| -- | ------ | ------ |
| P1 | Explicit source before start | `/usr/local/bin` first; deduped |
| P2 | Start without prior source | Start does **not** reorder PATH internally |
| P3 | `/usr/local/bin` later on PATH | After source, `/usr/local/bin` wins |
| P4 | Repeated sourcing | Idempotent order |
| P5 | `hash -r` | Command hash invalidated (behavioural or documented) |
| P6 | Missing session-path script | Start still runs diagnostics+hooks if invoked; PATH unchanged |
| P7 | `CLOUD_AGENT_NODE_PREFIX` | Non-default prefix honoured |

### Diagnostics and hook readiness

| ID | Case | Assert |
| -- | ------ | ------ |
| D1–D11 | Compare matrix | Rows 1–11 from shipped probe (extend in canonical release) |
| D12 | `node -v` fails once | `[INDETERMINATE]`; ensure-hooks still runs; exit from hooks |
| D13 | Unwritable log / `mkdir` failure | ensure-hooks still runs |
| D14 | ensure-hooks failure | Start exits non-zero |
| D15 | exec-daemon `node` after PATH source | WARN on stderr; log contains probe |
| D16 | Start without PATH source | No PATH reorder in start; exec-daemon WARN policy unchanged |

### Consumer configuration

| ID | Case | Assert |
| -- | ------ | ------ |
| C1 | Pinned provisioning repo | `start` includes session-path source |
| C2 | Unpinned repo | `start` is `sh scripts/cloud-agent-start.sh` only |
| C3 | Vendored script hashes | `cmp` vs canonical merge SHA |
| C4 | sessionStart hook | Exec wrapper only |
| C5 | Renovate | No test forbidding `cloud-agent` in `start` |
| C6 | Product hooks | Savepoints capture hooks unchanged |

---

## Slice — convergence-plan-expansion

**Recommended authority:** Plan-only PR

**Rationale:** Capture full convergence objective and merge-safe slice graph in one active plan without a successor plan file; supersede 1.17.1-only consumer byte-copy instructions.

**Agent instruction:** Do not implement product slices. Stop after opening the PR.

**Goal:** Rename plan to this file; expand scope per convergence investigations; cancel superseded downstream-byte-copy-only instructions.

**Acceptance:** `npm run validate:plans` pass; mark `convergence-plan-expansion` `completed` in this PR.

---

## Slice — hosted-baseline-gate

**Recommended authority:** Manual verification gate

**Rationale:** Renovate and Resumes provisioning decisions cannot be inferred from static repo config; hosted Node/PATH baseline must precede their lifecycle migrations.

**Agent instruction:** Do not commit or open a PR. Write gitignored operator report (e.g. `.agent-runs/cloud-lifecycle-baseline-YYYY-MM-DD.md`). Stop after verdict.

**Repositories:** `multipliers-dev/renovate-workflow`, `mastermichaelt/resumes` (read-only Cloud observation)

**Goal:** Record **hosted** session `node -v`, `command -v node`, PATH head, and (if available) pre-migration hook behaviour for Renovate and Resumes **before** provisioning migrations.

**Acceptance:**

- Report states whether Cloud session satisfies **Node 26** (Renovate) and **Node 24 pin** (Resumes) without custom install.
- Explicit **assumption vs observed** labelling.
- Mark `hosted-baseline-gate` `completed` only in **`plan-closure`** or **`convergence-audit`** when report is linked — **not** in gate session unless operator updates plan in closure PR.

---

## Slice — canonical-lifecycle-release

**Recommended authority:** Open PR only

**Rationale:** Single canonical release avoids repeated consumer migrations; breaks 1.17.1 auto session-path contract deliberately with atomic consumer wiring.

**Agent instruction:** Do not merge. Stop after opening the PR. Mark `canonical-lifecycle-release` completed in plan frontmatter in this PR.

**Prerequisite:** `marketplace-probe` merged (done).

**Goal:** Single canonical team-harness release (**target 1.18.0**) implementing architecture above; expand Vitest matrices (install, PATH, diagnostic isolation); update [`cloud-hooks-bootstrap`](../../plugins/team-harness/skills/cloud-hooks-bootstrap/SKILL.md), [`repo-bootstrap`](../../plugins/team-harness/skills/repo-bootstrap/SKILL.md) template, README, versioning; document 1.17.1 → 1.18.0 consumer migration.

**Acceptance:**

- `cloud-agent-start.sh` does **not** source session-path; diagnostics best-effort; compare semantics preserved; exec-daemon WARN; unified log path.
- `cloud-agent-session-path.sh` uses Codenames reorder-first algorithm.
- `cloud-agent-install.sh` includes portfolio sudo fallback; unified persist markers.
- Matrices I*, P*, D*, documented in PR.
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

**Acceptance:** Atomic PR: scripts, hooks, env, tests; `npm test` + `npm run typecheck`.

---

## Slice — renovate-migration

**Recommended authority:** Open PR only

**Rationale:** Node 26 adoption left Cloud lean wiring, stale AGENTS guidance, and tests forbidding lifecycle scripts — must reconcile with baseline-backed canonical adoption.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisites:** `hosted-baseline-gate` evidence recorded; `canonical-lifecycle-release` merged.

**Goal:** Node **26** parity across local/CI/Cloud per baseline; byte-copy required lifecycle scripts; thin bootstrap with `npm ci`; explicit PATH in `start` **if** baseline requires provisioning; fix AGENTS.md; remove obsolete anti-`cloud-agent` test assertions; add config tests.

**Acceptance:** Document in PR whether install+PATH scripts are vendored or start-only, with baseline citation.

---

## Slice — portfolio-migration

**Recommended authority:** Open PR only

**Rationale:** Supersedes deferred 1.17.1 start byte-copy; portfolio forked install/session-path deltas must converge once sudo fallback is upstream.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisite:** `canonical-lifecycle-release` merged.

**Supersedes:** former **`portfolio-sync`** (1.17.1 start-only byte-copy).

**Goal:** Byte-identical lifecycle trio + Layer-1; keep bootstrap wrapper; `start` → `. scripts/cloud-agent-session-path.sh && sh scripts/cloud-agent-start.sh`; exec sessionStart hook; drop forked install body.

**Acceptance:** `cmp` vs canonical SHA; extend [`tests/cloud-agent-hooks.test.ts`](https://github.com/multipliers-dev/portfolio/blob/main/tests/cloud-agent-hooks.test.ts); C1/C3/C4.

---

## Slice — savepoints-migration

**Recommended authority:** Open PR only

**Rationale:** Savepoints needs canonical compare+hook start only; session-path and custom install are unnecessary on image Node.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisite:** `canonical-lifecycle-release` merged.

**Supersedes:** former **`savepoints-sync`** (1.17.1 byte-copy).

**Goal:** Vendor canonical **start only**; remove `cloud-agent-session-path.sh`; `environment.json` `start`: `sh scripts/cloud-agent-start.sh`; reconcile [`scripts/git-hooks.test.ts`](https://github.com/multipliers-dev/savepoints/blob/main/scripts/git-hooks.test.ts); preserve capture hooks.

**Acceptance:** Unpinned compare probes; C2/C3/C6.

---

## Slice — savepoints-lite-migration

**Recommended authority:** Open PR only

**Rationale:** Package hub still uses inline ensure-hooks-only `start` and Layer-1 drift relative to canonical team-harness.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisite:** `canonical-lifecycle-release` merged.

**Goal:** Canonical start; Layer-1 == canonical; exec sessionStart wrapper; replace inline ensure-hooks-only `start`.

**Acceptance:** `npm test` + `npm run verify`; C2/C3/C4; environment `start` is canonical start only.

---

## Slice — codenames-migration

**Recommended authority:** Open PR only

**Rationale:** Codenames is the largest lifecycle fork (install/PATH/start/log markers); behaviour must move upstream into canonical scripts with thin wrappers retained.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisite:** `canonical-lifecycle-release` merged.

**Goal:** Replace forked lifecycle scripts with byte-identical canonical; add `cloud-agent-bootstrap-install.sh` with `CLOUD_AGENT_INSTALL_CMD=npm ci`; explicit PATH in `start` + dev terminal; migrate active tests/docs off codenames log/PATH markers; **preserve** terminals/ports; **do not edit** archived plans.

**Acceptance:** C1/C3/C4/C6; environment tests updated for canonical log + explicit PATH wiring.

---

## Slice — resumes-migration

**Recommended authority:** Open PR only

**Rationale:** Resumes mixes Node 24 pin with engines floor and nested site install; Cloud provisioning must follow hosted baseline, not assumptions.

**Agent instruction:** Do not merge. Stop after opening the PR. Do not edit the plan file.

**Prerequisites:** `hosted-baseline-gate`; `canonical-lifecycle-release` merged.

**Goal:** Nested install wrapper; canonical start; vendoring install+session-path **only if** baseline requires; CI Node 24 pin documented; Cloud wiring per evidence; extend cloud-agent-hooks tests.

**Acceptance:** PR cites baseline report; atomic scripts+env+tests; preserves site install command; C1 or C2 per baseline outcome.

---

## Slice — hosted-verification-gate

**Recommended authority:** Manual verification gate

**Rationale:** Build success and static tests do not prove session executable resolution, terminal PATH, or real hook execution across migrated repos.

**Agent instruction:** Do not commit or open a PR. Write gitignored operator report; stop after verdict.

**Prerequisite:** All applicable `*-migration` slices **merged** (or explicitly cancelled with documented exception in audit).

**Acceptance:** Report covers promoted Builds, compare log lines, PATH in agent shell and applicable terminals, and at least one hook-execution confirmation per repo class.

**Operator responsibilities:**

- Promote environment **Build** per migrated repo.
- Fresh Cloud session: resolved `node`, compare line, PATH, exec-daemon WARN.
- Exercise **independent** agent command and applicable **terminals** (Codenames dev terminal).
- Confirm hook execution (not only readiness logs / fast commits).
- Record gitignored report; link from **`convergence-audit`**.

---

## Slice — convergence-audit

**Recommended authority:** Open PR only

**Rationale:** Final convergence claim requires a durable hash inventory and explicit separation of verified vs unverified hosted behaviour.

**Agent instruction:** Do not merge. Stop after opening the PR. Mark `convergence-audit` `completed` in plan frontmatter in this PR.

**Prerequisite:** Consumer migrations merged or cancelled; `hosted-verification-gate` report available.

**Goal:** Marketplace checklist PR: per-repo script SHA table vs canonical merge commit; configuration summary; merged PR links; hosted verification status; list **unverified** items explicitly.

**Acceptance:** Checklist satisfies final convergence acceptance criteria except plan archive; audit doc linked from PR.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:** Archive active plan after shipped work; consolidate downstream PR links (replaces separate downstream-plan-status slice).

**Agent instruction:** Do not merge. Stop after opening the docs-only archive PR.

**Prerequisites:** All implementation todos `completed` or `cancelled`; `convergence-audit` merged; hosted gates recorded.

**Deliverables:**

- `# Shipped` — merged PRs only (include PR #82 / 1.17.1 as historical shipped scope).
- Reconcile frontmatter: mark all completed migrations + gates; **embed merged PR URLs** in todo `content` or `# Shipped` (replaces separate downstream-plan-status slice).
- Move to [`.cursor/plans/archive/2026-12-14-cloud-agent-lifecycle-convergence.plan.md`](archive/2026-12-14-cloud-agent-lifecycle-convergence.plan.md).
- Mark `plan-closure` `completed`.

**Acceptance:** Archived plan passes `npm run validate:plans`; all actionable todos `completed` or `cancelled`; downstream status recorded only in `# Shipped` and todo content.

---

## Agent prompts (copy/paste for Cursor)

### convergence-plan-expansion

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Execute slice convergence-plan-expansion only. Do not start canonical-lifecycle-release or consumer migrations.

Authority: Plan-only PR — do not implement product code; stop after opening the PR.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: rename/expand plan file; remove superseded node-session-probe-backport plan name; validate:plans; mark convergence-plan-expansion completed in frontmatter in this PR.

Verification: npm run validate:plans.
```

### hosted-baseline-gate

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Execute hosted-baseline-gate only. Do not start renovate-migration or resumes-migration.

Authority: Manual verification gate — do not commit or open a PR; write only allowed gitignored outputs; report verdict; stop.

Topology: n/a (no PR).

Deliverables: gitignored baseline report for renovate-workflow (Node 26) and resumes (Node 24 pin): session node -v, command -v node, PATH order; label assumptions vs observations.

Verification: operator Cloud session observation only; do not claim convergence from static config.
```

### canonical-lifecycle-release

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement slice canonical-lifecycle-release only. Do not start consumer migrations or plan-closure.

Authority: Open PR only — implement and open the PR; do not merge; stop after PR is open.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: team-harness 1.18.0 per plan Canonical architecture; behavioural matrices I/P/D in Vitest; bootstrap skills + repo-bootstrap template; 1.17.1→1.18.0 migration note; mark canonical-lifecycle-release completed in plan frontmatter in this PR.

Verification: npm test; sh scripts/check.sh; npm run validate:plans if plan edited in same PR.
```

### editorial-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement editorial-migration only in editorial-workflow. Prerequisite: canonical-lifecycle-release merged. Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in editorial-workflow; branch represents only this slice; PR base must be main.

Deliverables: byte-identical Layer-1 at canonical SHA; canonical cloud-agent-start.sh; exec sessionStart wrapper; blocking ENSURE_HOOKS_MODE=wait start wiring.

Verification: npm test; npm run typecheck.
```

### renovate-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement renovate-migration only in renovate-workflow. Prerequisites: hosted-baseline-gate evidence recorded; canonical-lifecycle-release merged. Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in renovate-workflow; branch represents only this slice; PR base must be main.

Deliverables: Node 26 parity; canonical lifecycle scripts per baseline; thin bootstrap; fix AGENTS.md; remove anti-cloud-agent test assertions; cite baseline in PR body.

Verification: npm test; npm run typecheck.
```

### portfolio-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement portfolio-migration only in portfolio. Prerequisite: canonical-lifecycle-release merged. Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in portfolio; branch represents only this slice; PR base must be main.

Deliverables: byte-identical lifecycle trio + Layer-1; retain bootstrap wrapper; start uses explicit session-path source before start; exec sessionStart wrapper.

Verification: npm test; npm run typecheck; extend cloud-agent-hooks tests for C1/C3/C4.
```

### savepoints-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement savepoints-migration only in savepoints. Prerequisite: canonical-lifecycle-release merged. Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in savepoints; branch represents only this slice; PR base must be main.

Deliverables: canonical start only; remove cloud-agent-session-path.sh; preserve capture hooks; update git-hooks tests.

Verification: npm test.
```

### savepoints-lite-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement savepoints-lite-migration only in savepoints-lite. Prerequisite: canonical-lifecycle-release merged. Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in savepoints-lite; branch represents only this slice; PR base must be main.

Deliverables: canonical start; byte-identical Layer-1; exec sessionStart wrapper; replace inline ensure-hooks-only start.

Verification: npm test; npm run verify.
```

### codenames-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement codenames-migration only in codenames-ai-guesser. Prerequisite: canonical-lifecycle-release merged. Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in codenames-ai-guesser; branch represents only this slice; PR base must be main.

Deliverables: byte-identical lifecycle + Layer-1; thin install wrapper with CLOUD_AGENT_INSTALL_CMD=npm ci; explicit PATH in start and dev terminal; migrate active tests/docs off codenames log/PATH markers; preserve terminals/ports; do not rewrite archived plans.

Verification: npm test; npm run typecheck; cloud-agent environment/hooks tests updated.
```

### resumes-migration

```text
@multipliers-dev/cursor-team-marketplace/.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement resumes-migration only in resumes. Prerequisites: hosted-baseline-gate evidence; canonical-lifecycle-release merged. Do not edit the plan file.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main in resumes; branch represents only this slice; PR base must be main.

Deliverables: nested install wrapper; canonical start; vendor install+session-path only if baseline requires; cite baseline in PR; preserve site install command.

Verification: npm run test:cloud-agent-hooks or equivalent cloud-agent tests; npm run typecheck.
```

### hosted-verification-gate

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Execute hosted-verification-gate only after applicable consumer migrations merged.

Authority: Manual verification gate — do not commit or open a PR; write only allowed gitignored outputs; report verdict; stop.

Topology: n/a (no PR).

Deliverables: gitignored post-migration report per migrated repo: promoted Build, compare log, PATH in agent shell and applicable terminals, hook execution confirmation.

Verification: operator Cloud sessions only; link report path for convergence-audit.
```

### convergence-audit

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Implement convergence-audit only in cursor-team-marketplace. Prerequisite: hosted-verification-gate report available.

Authority: Open PR only — open PR; do not merge; stop after PR is open.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: convergence checklist with script hashes, canonical release provenance, merged consumer PR links, hosted verification summary, explicit unverified items; mark convergence-audit completed in plan frontmatter in this PR.

Verification: npm run validate:plans if plan touched.
```

### plan-closure

```text
@.cursor/plans/2026-12-14-cloud-agent-lifecycle-convergence.plan.md

Execute plan-closure only. Do not implement new slices.

Authority: Open PR only — docs-only archive PR; do not merge; stop after PR is open.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: # Shipped (include PR #82 / 1.17.1); reconcile all todos with merged PR URLs; move plan to .cursor/plans/archive/2026-12-14-cloud-agent-lifecycle-convergence.plan.md; mark plan-closure completed.

Verification: npm run validate:plans; gh pr view for each cited merged migration PR.
```