<!-- team-harness:cloud-agent-node:begin — canonical block vendored from team-harness; do not edit in place -->
### Cursor Cloud: ordinary agent shells may not use the pinned Node

Cursor Cloud controls the environment of ordinary agent commands and may restore its own
PATH after shell startup files and `BASH_ENV` have run. Observed on this repo's Build: the
pinned Node is installed in `/usr/local/bin`, but an ordinary agent command can still resolve
`/exec-daemon/node` (Node 22) and an nvm npm. This repository does **not** guarantee PATH
correction in those shells. It guarantees that the Build installs the pinned Node, that
`start` and the applicable terminals run with `/usr/local/bin` first, and that the start log
(`~/.cursor/team-harness-cloud-node-path.log`) describes the **start process only**, not your
commands.

**Detect** before Node-sensitive work (install, test, typecheck, lint, build, or a commit
that runs hooks). From the repository root:

```sh
want=$(grep -v '^[[:space:]]*#' .nvmrc | grep -v '^[[:space:]]*$' | head -1 | tr -d '[:space:]' | sed 's/^v//' | cut -d. -f1)
have=$(node -v | sed 's/^v//' | cut -d. -f1)
echo "pin=$want node=$have path=$(command -v node)"
```

If `want` differs from `have` (or `path` is `/exec-daemon/node`), you are on the platform Node.

**Recover** by sourcing the canonical script in the **same command invocation**:

```sh
. scripts/cloud-agent-session-path.sh && npm run typecheck
```

After sourcing, rerun `node -v` (or the detect one-liner) in that **same** command. If the
pinned major still does not match, say so in your report and do not claim recovery succeeded —
this is a manual check, not a session gate.

- The correction applies only to that command, its npm scripts and child processes (including
  git hooks started by a `git commit` in that command). It may **not** persist to your next,
  independent command. Source it again every time.
- Do not set `BASH_ENV`, edit shell rc files, wrap `node`/`npm`, or rewrite
  `/exec-daemon/node`.
- When you report a verification result, state which Node major ran it. A pass on the platform
  Node does not prove a pass on the pinned major.
<!-- team-harness:cloud-agent-node:end -->