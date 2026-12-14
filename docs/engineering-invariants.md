# Engineering invariants

## Preferences

- Prefer quality, simplicity, robustness, and long-term maintainability over minimizing development cost.

- Prefer first-class tools that own the domain (`git`, `gh`, `npm`, filesystem) over browser automation or ad-hoc workarounds.

- Never invent secrets, credentials, or unverified claims.

- Communicate directly and concisely.

## PR execution

- Authority (narrowest → broadest): Plan-only PR → Open PR only → Merge granted.

- Default is Open PR only: implement the slice, open a PR targeting `main`, stop after opening. Do not merge unless Merge granted is explicit with rationale.

- Plan-only: plan artifacts only; stop after opening the PR; do not begin implementation; do not merge.

- Topology: start each slice from latest `origin/main`; the PR branch must represent only the current slice; previous-slice work arrives through merged `main`, not branch ancestry. Verify GitHub PR base is `main`.

- If Merge granted is absent or unclear, stop after opening the PR.

- If branch protection blocks merge, stop and escalate.

- Do not defer correctness, lifecycle/reset wiring, persistence boundaries, contract validation, or regression tests for behavior this PR already exposes.

- After pushing to a branch with an open PR, if the PR’s title, summary, execution authority, shipped scope, or verification no longer matches the branch, refresh the metadata with `gh pr edit` **before stopping**. Do not wait to be asked.

- Rebuild from the current PR `base...HEAD` diff, using `gh pr view` to resolve the base branch, plus the repo PR template when present. Review discussion stays in comments.

- Preserve still-valid human-authored notes and links; refresh only stale sections unless the whole body is structurally obsolete.

- Skip bot-owned PRs (Renovate and similar). Skip when title and body still match the branch.

## Checkout identity

- Before any git mutation or `gh` write (commit, push, branch create, `gh pr create` / `edit` / `merge`), prove the intended checkout in **the same Shell command** as the mutation: `cd` to the checkout, then `pwd` and `git remote get-url origin`.

- Do not treat a prior proof, Shell `working_directory`, or the active editor file as cwd. In a multi-root workspace each Shell call can start in the first listed folder.

- Abort if the remote owner/repo is not the intended target. `cd` to the correct checkout and re-prove in the same command before continuing.

## Planning skill (when available)

- When creating or executing staged plans, use the **planning-methodology** skill **if it is installed**.

- Do not restate lightweight-vs-staged, frontmatter, agent-prompt construction, or closure procedure in this rule.

- If the skill is not available on this device/account, follow these PR execution invariants only; do not invent a second full methodology here.

## Cloud hooks

- Marketplace Cloud-hooks scripts are a portable primitive, not automatic Cloud-safety.

- Husky repos still need one-time `prepare` / ensure-hooks wiring per repo.

- **Configured `core.hooksPath` does not prove hooks are runnable.** A checkout can point at `.husky/_` while executable shims are missing (common after `git worktree add`). Run `npm run prepare` or `npm run verify:git-hooks` in each checkout before committing.

- **Plugin / marketplace install ≠ repo wired.** Installing the team-harness plugin distributes scripts; each Husky repo still copies and wires them once.

- **Layer 2a (`afterFileEdit` / format hook) is agent ergonomics only** — not a substitute for Husky, pre-commit checks, or CI.

### Cursor Cloud Node

Ordinary agent command shells are platform-controlled; they may resolve `/exec-daemon/node` even when the Build installed the pinned major under `/usr/local/bin`. Processes you wire in `environment.json` (`start`, applicable terminals with `cloud-agent-session-path.sh`) are not ordinary agent shells. The append log `~/.cursor/team-harness-cloud-node-path.log` describes the **start process only**, not your commands.

**Unpinned repositories** (no `.nvmrc` and no `scripts/cloud-agent-session-path.sh` — e.g. editorial-workflow, savepoints-lite): ordinary shells may still show `/exec-daemon/node` v22.x. **Platform Node is expected.** Do **not** run session-path sourcing or pin recovery; hook and verify recipes run on platform Node unless the repo documents otherwise.

**Detection and recovery apply only** when the repository has **both** a `.nvmrc` pin **and** `scripts/cloud-agent-session-path.sh` at the repo root. Before Node-sensitive work there (install, test, typecheck, lint, build, or a commit that runs hooks), from the **repository root**:

```sh
want=$(grep -v '^[[:space:]]*#' .nvmrc | grep -v '^[[:space:]]*$' | head -1 | tr -d '[:space:]' | sed 's/^v//' | cut -d. -f1)
have=$(node -v | sed 's/^v//' | cut -d. -f1)
echo "pin=$want node=$have path=$(command -v node)"
```

If `want` differs from `have` or `path` is `/exec-daemon/node`, you are on the platform Node. **Recover** in the **same command invocation** (applies only to that command, its npm scripts, and child processes such as hooks from a `git commit` in that command):

```sh
. scripts/cloud-agent-session-path.sh && npm run typecheck
```

Rerun detect in that same command. If the pinned major still does not match, report the mismatch — do not claim recovery succeeded. Sourcing **may not** persist across independent commands — **do not assume** persistence; source again when Node-sensitive work runs in a **new** invocation. (A persistent agent Shell session may keep PATH across turns — record that for hosted H-A2; still source again when unsure or in a fresh invocation.) Do not set `BASH_ENV`, edit shell rc files, wrap `node`/`npm`, or rewrite `/exec-daemon/node`. When you report verification, state which Node major ran; a pass on the platform Node does not prove a pass on the pinned major.

## Session log

Maintain a continuous session log in Notion using the installed team-harness `/savepoints` skill.

**Every engineering session must produce at least one Savepoint.** Sessions can produce multiple Savepoints as work progresses. Do not wait until the end of the session to begin logging.

Write a Savepoint:

- After every finished piece of work, including commits, completed investigations, documentation changes, and PR creation or updates.
- After every decision.
- Whenever we switch tasks.
- After encountering or resolving an error.

Do not combine unrelated work into a single entry merely to reduce the number of Savepoints. Frequent logging is intentional; there is no need to minimize the number of entries.

Every entry must capture:

- **What was done:** commands, files, features
- **Decisions made:** decisions and rationale
- **Open threads:** unfinished work and next steps
- **Errors:** what went wrong and how it was handled

**Before stopping or handing control back to the user, ensure completed work has been logged.** This includes Open PR only boundaries. If no Savepoint has been written during the session, write one before finishing.

This section authorizes ongoing logging without asking for confirmation each time. Use the installed team-harness `/savepoints` skill and the configured destination.

If logging is unavailable or fails, continue the primary task without retry loops or claiming successful persistence.

### Destination

```yaml
savepoints_lite:
  destination:
    data_source_id: "YOUR_NOTION_DATA_SOURCE_ID"
  # Optional — omit to fall through upstream precedence (defaults false
  # unless a consumer .agents override exists). Uncomment in User Rules
  # (or the generated Markdown paste) to opt in; Node ≥ 22; fail-open
  # if unavailable. The local YAML generator does not apply this key.
  # validation:
  #   post_write: true
```
