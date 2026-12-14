# Cloud Agent lifecycle: 1.17.1 → 1.18.0

Consumer repos that vendored team-harness **1.17.1** `cloud-agent-start.sh` must migrate **atomically** (lifecycle scripts + `environment.json` + consumer tests + docs) to **1.18.0**. **Scripts-only upgrades are insufficient** when PATH correction is required: `persist_session_path` prepends only when `prefix/bin` is absent from PATH; it does not reorder ahead of `/exec-daemon`. Consumers must adopt explicit session-path composition in `start` (and applicable terminals) in the same change set as the byte-copied scripts.

## Breaking wiring change

| Release | `cloud-agent-start.sh` | Session PATH |
| ------- | ---------------------- | ------------ |
| **1.17.1** | Sources `cloud-agent-session-path.sh` internally | Automatic on start |
| **1.18.0** | **Does not** source session-path | Enable only via explicit shell composition when required |

When PATH correction is required:

```text
. scripts/cloud-agent-session-path.sh && sh scripts/cloud-agent-start.sh
```

`environment.json` `start` (and applicable terminals) must include the session-path source. Composed commands **fail closed**: if session-path is missing, not executable, or exits non-zero, `cloud-agent-start.sh` must not run.

When PATH correction is **not** required (image Node sufficient):

```text
sh scripts/cloud-agent-start.sh
```

## Script behaviour changes

- **`cloud-agent-session-path.sh`:** Codenames-style reorder — `${CLOUD_AGENT_NODE_PREFIX:-/usr/local}/bin` **first**, dedupe, `hash -r` (replaces prepend-only 1.17.1).
- **`cloud-agent-install.sh`:** Reads **`REPO_ROOT/.nvmrc`**; runs `CLOUD_AGENT_INSTALL_CMD` with cwd **`REPO_ROOT`**; portfolio-style sudo/writable-prefix install fallback.
- **`cloud-agent-start.sh`:** Best-effort diagnostics isolated from mandatory `ensure-hooks` wait; unified append log `~/.cursor/team-harness-cloud-node-path.log`; **exec-daemon WARN** on stderr when `node` resolves under `exec-daemon` (diagnostic only); compare line semantics unchanged.

## Consumer checklist

1. Byte-copy Layer-1 + applicable lifecycle scripts from the **merged `canonical-lifecycle-release` commit** on `cursor-team-marketplace` `main`.
2. Update `environment.json` `start` (and terminals) per PATH requirement above.
3. Thin install wrappers only for `CLOUD_AGENT_INSTALL_CMD` — preserve repo-specific install strings.
4. Extend repo tests for C1/C3 and P6–P8 when PATH is required.
5. Promote a new Cloud environment **Build** after merge.

Canonical merge SHA for `cmp` is recorded in the **`canonical-lifecycle-release`** PR description and later in `docs/cloud-agent-lifecycle-hosted-evidence.md` (`convergence-audit`).

## Patch: 1.18.0 → 1.18.1

**Wiring contract unchanged** — no `environment.json` composition changes.

| Area | Change |
| ---- | ------ |
| **Layer-1 stdout** | Diagnostics from `ensure-hooks.sh`, `prepare-git-hooks.sh`, and `husky-shim-repair.sh` go to **stderr** only (stdout reserved for callers such as `npm pack --json`). |
| **Install** | Removed `persist_session_path` profile.d / shell rc writes (hosted H-S1 **REDUNDANT**); existing snippets on old Builds are inert. |
| **Start diagnostics** | Exec-daemon WARN and comments describe the **start process only**, not ordinary agent shells. |
| **Agent instructions** | Detect/recover guidance lives in [`docs/engineering-invariants.md`](../../../docs/engineering-invariants.md); operators regenerate User Rules (`npm run generate:engineering-invariants-local`). No per-repo AGENTS block vendoring. |

Re-vendor affected scripts from the **`canonical-patch-release-1.18.1`** merge commit; retarget any Layer-1 stdout test assertions to stderr.