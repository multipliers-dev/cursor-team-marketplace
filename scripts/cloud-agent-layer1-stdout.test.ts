import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const marketplaceRoot = resolve(import.meta.dirname, "..");
const scriptsDir = resolve(
  marketplaceRoot,
  "plugins/team-harness/scripts"
);
const ensureHooks = join(scriptsDir, "ensure-hooks.sh");
const prepareGitHooks = join(scriptsDir, "prepare-git-hooks.sh");
const huskyShimRepair = join(scriptsDir, "husky-shim-repair.sh");
const sessionEnsure = join(scriptsDir, "session-ensure-git-hooks.sh");
const verifyGitHooks = join(scriptsDir, "verify-git-hooks.sh");
const sessionPathScript = join(scriptsDir, "cloud-agent-session-path.sh");
const canonicalAgentsBlock = resolve(
  marketplaceRoot,
  "plugins/team-harness/templates/cloud-agent-node-agents-section.md"
);

const BEGIN_MARKER =
  "<!-- team-harness:cloud-agent-node:begin — canonical block vendored from team-harness; do not edit in place -->";
const END_MARKER = "<!-- team-harness:cloud-agent-node:end -->";

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function envWithoutGit(
  overrides: Record<string, string | undefined>
): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    CURSOR_AGENT_SOCKET: "/nonexistent/cursor-agent.sock",
    ...overrides,
  };
  delete env.GIT_DIR;
  delete env.GIT_WORK_TREE;
  delete env.GIT_COMMON_DIR;
  return env;
}

function setupAgentHooksChain(home: string, work: string) {
  const agentHooks = join(home, ".cursor", "agent-hooks", "test-id");
  mkdirSync(agentHooks, { recursive: true });
  writeFileSync(
    join(agentHooks, ".dispatcher"),
    `#!/usr/bin/env sh
hook=$(basename "$0")
orig=$(cat "$(dirname "$0")/.cursor-original-hooks-path")
exec "$orig/$hook" "$@"
`,
    { mode: 0o755 }
  );
  chmodSync(join(agentHooks, ".dispatcher"), 0o755);

  mkdirSync(join(work, ".husky", "_"), { recursive: true });
  writeFileSync(join(work, ".husky", "pre-commit"), "#!/bin/sh\n");

  const gitInit = spawnSync("git", ["init"], { cwd: work, encoding: "utf8" });
  expect(gitInit.status).toBe(0);
  spawnSync("git", ["-C", work, "config", "core.hooksPath", ".husky/_"], {
    encoding: "utf8",
  });

  return agentHooks;
}

const LAYER1_SCRIPT_NAMES = [
  "prepare-git-hooks.sh",
  "verify-git-hooks.sh",
  "ensure-hooks.sh",
  "husky-shim-repair.sh",
] as const;

function copyLayer1Scripts(
  destDir: string,
  opts?: { ensureHooksBody?: string }
) {
  mkdirSync(destDir, { recursive: true });
  for (const name of LAYER1_SCRIPT_NAMES) {
    const dest = join(destDir, name);
    if (name === "ensure-hooks.sh" && opts?.ensureHooksBody) {
      writeFileSync(dest, opts.ensureHooksBody, { mode: 0o755 });
    } else {
      copyFileSync(join(scriptsDir, name), dest);
      chmodSync(dest, 0o755);
    }
  }
}

/** Pre-1.18.1 ensure-hooks: diagnostics on stdout (savepoints-lite / npm pack regression). */
function ensureHooksPreStdoutFixBody(): string {
  return readFileSync(ensureHooks, "utf8")
    .replace(
      'echo "[ensure-hooks] Restored core.hooksPath to $AGENT_HOOKS_DIR" >&2',
      'echo "[ensure-hooks] Restored core.hooksPath to $AGENT_HOOKS_DIR"'
    )
    .replace(
      'echo "[ensure-hooks] Updated original hooks path to $BRIDGE_DIR" >&2',
      'echo "[ensure-hooks] Updated original hooks path to $BRIDGE_DIR"'
    )
    .replace(
      'echo "[ensure-hooks] Created $hook_name hook symlink" >&2',
      'echo "[ensure-hooks] Created $hook_name hook symlink"'
    );
}

function setupB5AgentHooksPackFixture(home: string, fixture: string) {
  const agentHooks = join(home, ".cursor", "agent-hooks", "pack-bridge");
  mkdirSync(agentHooks, { recursive: true });
  writeFileSync(join(agentHooks, ".dispatcher"), "#!/bin/sh\n", { mode: 0o755 });
  mkdirSync(join(fixture, ".husky"), { recursive: true });
  writeFileSync(join(fixture, ".husky", "pre-commit"), "#!/bin/sh\n");
  expect(spawnSync("git", ["init"], { cwd: fixture, encoding: "utf8" }).status).toBe(
    0
  );
  spawnSync("git", ["-C", fixture, "config", "core.hooksPath", ".husky/_"], {
    encoding: "utf8",
  });
  writeFileSync(
    join(fixture, "package.json"),
    JSON.stringify(
      {
        name: "layer1-pack-fixture",
        private: true,
        version: "0.0.0",
        scripts: { prepare: "sh scripts/prepare-git-hooks.sh" },
      },
      null,
      2
    )
  );
  return agentHooks;
}

function runNpmPackDryRunJson(
  fixture: string,
  home: string,
  npmSpec: string
): ReturnType<typeof spawnSync> {
  return spawnSync(
    "npx",
    ["-y", npmSpec, "pack", "--dry-run", "--json", "--ignore-scripts"],
    {
      cwd: fixture,
      encoding: "utf8",
      env: envWithoutGit({
        HOME: home,
        CI: "true",
        VERCEL: "",
        GITHUB_ACTIONS: "",
        HUSKY: "",
      }),
    }
  );
}

/** Layer-1 scripts: diagnostics go to stderr; stdout is for functional returns only. */
function assertLayer1DiagnosticsOffStdout(scriptPath: string): void {
  const source = readFileSync(scriptPath, "utf8");
  const lines = source.split("\n");
  let inHeredoc = false;

  for (const line of lines) {
    if (line.includes("<<") && !line.includes("<<-") && line.includes("'EOF'")) {
      inHeredoc = true;
      continue;
    }
    if (inHeredoc) {
      if (line.trim() === "EOF") inHeredoc = false;
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed.startsWith("echo ") && !trimmed.startsWith("printf ")) {
      continue;
    }
    // Functional stdout: path discovery, file writes, command substitution.
    if (trimmed.includes(">&2")) continue;
    if (trimmed.includes(">>") || /(^|\s)>(?![&])/.test(trimmed)) continue;
    if (trimmed.startsWith("printf '%s'")) continue;
    if (trimmed.includes("printf '%s\\n'")) continue;
    if (trimmed.includes("/dev/null")) continue;

    expect(trimmed, `${scriptPath}: diagnostic must not use stdout: ${trimmed}`).toMatch(
      />&2|>>|>[^&]|\/dev\/null/
    );
  }
}

function strictJsonParseOk(stdout: string | Buffer): boolean {
  const text = typeof stdout === "string" ? stdout : stdout.toString("utf8");
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

function simulateHuskyResetHooksPath(fixture: string) {
  spawnSync("git", ["-C", fixture, "config", "core.hooksPath", ".husky/_"], {
    encoding: "utf8",
  });
}

function extractAgentsBlock(markdown: string): string {
  const start = markdown.indexOf(BEGIN_MARKER);
  const end = markdown.indexOf(END_MARKER);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(start);
  return markdown.slice(start, end + END_MARKER.length);
}

describe("Layer-1 stdout contract (B*)", () => {
  it("B1 — ensure-hooks first configuration writes diagnostics to stderr only", () => {
    const home = makeTempDir("b1-home-");
    const work = makeTempDir("b1-repo-");
    setupAgentHooksChain(home, work);

    const result = spawnSync("sh", [ensureHooks], {
      cwd: work,
      encoding: "utf8",
      env: envWithoutGit({ HOME: home }),
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("Restored core.hooksPath");
    expect(result.stderr).toContain("Updated original hooks path");
    expect(result.stderr).toContain("Created pre-commit hook symlink");
  });

  it("B2 — ensure-hooks steady state after Husky reset writes Restored to stderr only", () => {
    const home = makeTempDir("b2-home-");
    const work = makeTempDir("b2-repo-");
    const agentHooks = setupAgentHooksChain(home, work);
    spawnSync("sh", [ensureHooks], {
      cwd: work,
      encoding: "utf8",
      env: envWithoutGit({ HOME: home }),
    });

    spawnSync("git", ["-C", work, "config", "core.hooksPath", ".husky/_"], {
      encoding: "utf8",
    });

    const result = spawnSync("sh", [ensureHooks], {
      cwd: work,
      encoding: "utf8",
      env: envWithoutGit({ HOME: home }),
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("Restored core.hooksPath");
    expect(
      spawnSync("git", ["-C", work, "config", "--get", "core.hooksPath"], {
        encoding: "utf8",
      }).stdout.trim()
    ).toBe(agentHooks);
  });

  it("B3 — prepare-git-hooks skips husky on CI with stderr only", () => {
    const home = makeTempDir("b3-home-");
    const work = makeTempDir("b3-repo-");
    mkdirSync(join(work, "scripts"), { recursive: true });
    for (const name of [
      "prepare-git-hooks.sh",
      "verify-git-hooks.sh",
      "ensure-hooks.sh",
      "husky-shim-repair.sh",
    ]) {
      copyFileSync(join(scriptsDir, name), join(work, "scripts", name));
      chmodSync(join(work, "scripts", name), 0o755);
    }
    const gitInit = spawnSync("git", ["init"], { cwd: work, encoding: "utf8" });
    expect(gitInit.status).toBe(0);

    const result = spawnSync("sh", [join(work, "scripts/prepare-git-hooks.sh")], {
      cwd: work,
      encoding: "utf8",
      env: envWithoutGit({
        HOME: home,
        CI: "true",
        VERCEL: "",
        GITHUB_ACTIONS: "",
        HUSKY: "",
      }),
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("Skipping husky install (CI)");
  });

  it("B4 — husky stub stdout is redirected via husky >&2", () => {
    const home = makeTempDir("b4-home-");
    const work = makeTempDir("b4-repo-");
    const binDir = join(work, "bin");
    mkdirSync(binDir, { recursive: true });
    writeFileSync(
      join(binDir, "husky"),
      `#!/usr/bin/env sh
echo HUSKY_STUB_ON_STDOUT
exit "$HUSKY_STUB_EXIT"
`,
      { mode: 0o755 }
    );
    mkdirSync(join(work, ".husky"), { recursive: true });
    writeFileSync(join(work, ".husky", "pre-commit"), "#!/bin/sh\n");
    chmodSync(join(work, ".husky", "pre-commit"), 0o755);
    mkdirSync(join(work, "scripts"), { recursive: true });
    for (const name of [
      "prepare-git-hooks.sh",
      "verify-git-hooks.sh",
      "ensure-hooks.sh",
      "husky-shim-repair.sh",
    ]) {
      copyFileSync(join(scriptsDir, name), join(work, "scripts", name));
      chmodSync(join(work, "scripts", name), 0o755);
    }
    const gitInit = spawnSync("git", ["init"], { cwd: work, encoding: "utf8" });
    expect(gitInit.status).toBe(0);

    const runPrepare = (exitCode: string) =>
      spawnSync("sh", [join(work, "scripts/prepare-git-hooks.sh")], {
        cwd: work,
        encoding: "utf8",
        env: envWithoutGit({
          HOME: home,
          PATH: `${binDir}:${process.env.PATH ?? ""}`,
          HUSKY_STUB_EXIT: exitCode,
          VERCEL: "",
          GITHUB_ACTIONS: "",
          CI: "",
        }),
      });

    const ok = runPrepare("0");
    expect(ok.stdout).toBe("");
    expect(ok.stderr).toContain("HUSKY_STUB_ON_STDOUT");

    const fail = runPrepare("1");
    expect(fail.stdout).toBe("");
    expect(fail.stderr).toContain("HUSKY_STUB_ON_STDOUT");
    expect(fail.status).not.toBe(0);
  });

  it("B5 — agent-hooks Restored during npm pack stays off stdout (pre-fix breaks JSON)", () => {
    const home = makeTempDir("b5-home-");
    const fixture = makeTempDir("b5-fixture-");
    const agentHooks = setupB5AgentHooksPackFixture(home, fixture);
    const fixtureScripts = join(fixture, "scripts");

    copyLayer1Scripts(fixtureScripts, {
      ensureHooksBody: ensureHooksPreStdoutFixBody(),
    });

    const npmSpecs = ["npm@10.9.9", "npm@11.8.0"] as const;

    const contaminatedSteady = runNpmPackDryRunJson(fixture, home, npmSpecs[0]);
    expect(contaminatedSteady.status).toBe(0);
    expect(contaminatedSteady.stdout).toContain(
      "[ensure-hooks] Restored core.hooksPath"
    );
    expect(strictJsonParseOk(contaminatedSteady.stdout)).toBe(false);
    expect(
      spawnSync("git", ["-C", fixture, "config", "--get", "core.hooksPath"], {
        encoding: "utf8",
      }).stdout.trim()
    ).toBe(agentHooks);

    simulateHuskyResetHooksPath(fixture);

    copyLayer1Scripts(fixtureScripts);

    for (const npmSpec of npmSpecs) {
      const pack = runNpmPackDryRunJson(fixture, home, npmSpec);
      expect(pack.status).toBe(0);
      expect(pack.stdout).not.toContain("[ensure-hooks] Restored core.hooksPath");
      expect(strictJsonParseOk(pack.stdout)).toBe(true);
      simulateHuskyResetHooksPath(fixture);
    }
  }, 120_000);

  it("B6 — require mode without dispatcher fails on stderr with empty stdout", () => {
    const home = makeTempDir("b6-home-");
    const work = makeTempDir("b6-repo-");
    mkdirSync(join(home, ".cursor", "agent-hooks"), { recursive: true });
    mkdirSync(join(work, ".husky"), { recursive: true });
    writeFileSync(join(work, ".husky", "pre-commit"), "#!/bin/sh\n");
    spawnSync("git", ["init"], { cwd: work, encoding: "utf8" });
    spawnSync("git", ["-C", work, "config", "core.hooksPath", ".husky/_"], {
      encoding: "utf8",
    });

    const result = spawnSync("sh", [ensureHooks], {
      cwd: work,
      encoding: "utf8",
      env: envWithoutGit({ HOME: home, ENSURE_HOOKS_MODE: "require" }),
    });
    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("agent-hooks");
  });

  function runB7Commit(home: string, work: string, hookExit: number) {
    const agentHooks = setupAgentHooksChain(home, work);
    spawnSync("sh", [ensureHooks], {
      cwd: work,
      encoding: "utf8",
      env: envWithoutGit({ HOME: home }),
    });

    const marker = join(work, ".tmp", "hook-ran.marker");
    mkdirSync(join(work, ".tmp"), { recursive: true });
    rmSync(marker, { force: true });
    writeFileSync(
      join(work, ".husky", "pre-commit"),
      `#!/usr/bin/env sh
touch "${marker}"
exit ${hookExit}
`
    );
    chmodSync(join(work, ".husky", "pre-commit"), 0o755);
    writeFileSync(
      join(work, ".husky", "_", "pre-commit"),
      `#!/usr/bin/env sh
exec "$(git rev-parse --show-toplevel)/.husky/pre-commit"
`,
      { mode: 0o755 }
    );

    const probe = join(work, "probe.txt");
    writeFileSync(probe, "probe\n");
    spawnSync("git", ["-C", work, "add", "probe.txt"], { encoding: "utf8" });

    const commit = spawnSync(
      "git",
      [
        "-C",
        work,
        "-c",
        "user.name=B7",
        "-c",
        "user.email=b7@test",
        "commit",
        "-m",
        "b7",
      ],
      {
        encoding: "utf8",
        env: envWithoutGit({
          HOME: home,
          GIT_CONFIG_NOSYSTEM: "1",
        }),
      }
    );
    return { agentHooks, commit, marker };
  }

  it(
    "B7 — git commit reaches hook through dispatcher chain",
    () => {
      const home = makeTempDir("b7-home-");
      const work = makeTempDir("b7-repo-");
      const { agentHooks, commit, marker } = runB7Commit(home, work, 0);
      expect(
        spawnSync("git", ["-C", work, "config", "--get", "core.hooksPath"], {
          encoding: "utf8",
        }).stdout.trim()
      ).toBe(agentHooks);
      expect(commit.status).toBe(0);
      expect(existsSync(marker)).toBe(true);
    },
    15_000
  );

  it(
    "B7 — failing hook makes git commit exit non-zero",
    () => {
      const home = makeTempDir("b7-fail-home-");
      const work = makeTempDir("b7-fail-repo-");
      const { commit, marker } = runB7Commit(home, work, 1);
      expect(commit.status).not.toBe(0);
      expect(existsSync(marker)).toBe(true);
    },
    15_000
  );

  it("B8 — session-ensure-git-hooks banners on stderr only", () => {
    const home = makeTempDir("b8-home-");
    const work = makeTempDir("b8-repo-");
    mkdirSync(join(work, "scripts"), { recursive: true });
    copyFileSync(sessionEnsure, join(work, "scripts/session-ensure-git-hooks.sh"));
    chmodSync(join(work, "scripts/session-ensure-git-hooks.sh"), 0o755);
    copyFileSync(ensureHooks, join(work, "scripts/ensure-hooks.sh"));
    chmodSync(join(work, "scripts/ensure-hooks.sh"), 0o755);
    copyFileSync(
      join(scriptsDir, "verify-git-hooks.sh"),
      join(work, "scripts/verify-git-hooks.sh")
    );
    chmodSync(join(work, "scripts/verify-git-hooks.sh"), 0o755);
    copyFileSync(huskyShimRepair, join(work, "scripts/husky-shim-repair.sh"));
    chmodSync(join(work, "scripts/husky-shim-repair.sh"), 0o755);
    mkdirSync(join(work, ".husky"), { recursive: true });
    writeFileSync(join(work, ".husky", "pre-commit"), "#!/bin/sh\n");
    spawnSync("git", ["init"], { cwd: work, encoding: "utf8" });

    const result = spawnSync(
      "sh",
      [join(work, "scripts/session-ensure-git-hooks.sh")],
      {
        cwd: work,
        encoding: "utf8",
        env: envWithoutGit({ HOME: home }),
      }
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
  });

  it("B9 — Layer-1 scripts keep diagnostics off stdout", () => {
    const layer1Scripts = [
      ensureHooks,
      prepareGitHooks,
      huskyShimRepair,
      verifyGitHooks,
      sessionEnsure,
    ];
    for (const path of layer1Scripts) {
      assertLayer1DiagnosticsOffStdout(path);
    }
  });
});

describe("Detection / AGENTS block (A-D*)", () => {
  it("A-D1 — detection one-liner reports mismatch and recovers in same command", () => {
    const repo = makeTempDir("ad1-repo-");
    const fakeBin = join(repo, "bin");
    const fake22 = join(repo, "fake22");
    const fake26 = join(repo, "fake26");
    const fake26Bin = join(fake26, "bin");
    mkdirSync(fakeBin, { recursive: true });
    mkdirSync(fake22, { recursive: true });
    mkdirSync(fake26Bin, { recursive: true });
    mkdirSync(join(repo, "scripts"), { recursive: true });
    copyFileSync(sessionPathScript, join(repo, "scripts/cloud-agent-session-path.sh"));
    writeFileSync(join(repo, ".nvmrc"), "# pin\nv26\n");
    writeFileSync(
      join(fake22, "node"),
      `#!/usr/bin/env sh
if [ "$1" = "-v" ]; then echo v22.0.0; fi
exec /bin/sh "$@"
`,
      { mode: 0o755 }
    );
    writeFileSync(
      join(fake26Bin, "node"),
      `#!/usr/bin/env sh
if [ "$1" = "-v" ]; then echo v26.0.0; fi
exec /bin/sh "$@"
`,
      { mode: 0o755 }
    );
    chmodSync(join(fake22, "node"), 0o755);
    chmodSync(join(fake26Bin, "node"), 0o755);

    const detectScript = `
want=$(grep -v '^[[:space:]]*#' .nvmrc | grep -v '^[[:space:]]*$' | head -1 | tr -d '[:space:]' | sed 's/^v//' | cut -d. -f1)
have=$(node -v | sed 's/^v//' | cut -d. -f1)
echo "pin=$want node=$have path=$(command -v node)"
`;

    const platform = spawnSync("sh", ["-c", detectScript], {
      cwd: repo,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${fake22}:${fakeBin}:/usr/bin:/bin`,
        CLOUD_AGENT_NODE_PREFIX: fake26,
      },
    });
    expect(platform.stdout.trim()).toBe(
      `pin=26 node=22 path=${join(fake22, "node")}`
    );

    const recovered = spawnSync(
      "sh",
      ["-c", `. scripts/cloud-agent-session-path.sh && ${detectScript}`],
      {
        cwd: repo,
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: `${fake22}:${fakeBin}:/usr/bin:/bin`,
          CLOUD_AGENT_NODE_PREFIX: fake26,
        },
      }
    );
    expect(recovered.stdout.trim()).toBe(
      `pin=26 node=26 path=${join(fake26Bin, "node")}`
    );
  });

  it("A-D2 — recovery does not persist to the next independent command", () => {
    const repo = makeTempDir("ad2-repo-");
    const fakeBin = join(repo, "bin");
    const fake22 = join(repo, "fake22");
    const fake26 = join(repo, "fake26");
    const fake26Bin = join(fake26, "bin");
    mkdirSync(fakeBin, { recursive: true });
    mkdirSync(join(repo, "scripts"), { recursive: true });
    copyFileSync(sessionPathScript, join(repo, "scripts/cloud-agent-session-path.sh"));
    writeFileSync(join(repo, ".nvmrc"), "26\n");
    mkdirSync(fake22, { recursive: true });
    writeFileSync(
      join(fake22, "node"),
      `#!/usr/bin/env sh
if [ "$1" = "-v" ]; then echo v22.0.0; fi
exec /bin/sh "$@"
`,
      { mode: 0o755 }
    );
    mkdirSync(fake26Bin, { recursive: true });
    writeFileSync(
      join(fake26Bin, "node"),
      `#!/usr/bin/env sh
if [ "$1" = "-v" ]; then echo v26.0.0; fi
exec /bin/sh "$@"
`,
      { mode: 0o755 }
    );
    const basePath = `${fake22}:${fakeBin}:/usr/bin:/bin`;
    const detect = `node -v | sed 's/^v//' | cut -d. -f1`;

    spawnSync(
      "sh",
      ["-c", `. scripts/cloud-agent-session-path.sh && :`],
      {
        cwd: repo,
        env: {
          ...process.env,
          PATH: basePath,
          CLOUD_AGENT_NODE_PREFIX: fake26,
        },
      }
    );

    const next = spawnSync("sh", ["-c", detect], {
      cwd: repo,
      encoding: "utf8",
      env: { ...process.env, PATH: basePath },
    });
    expect(next.stdout.trim()).toBe("22");
  });

  it("A-D3 — canonical AGENTS block template and marker extract hash", () => {
    expect(existsSync(canonicalAgentsBlock)).toBe(true);
    const canonical = readFileSync(canonicalAgentsBlock, "utf8");
    const canonicalHash = createHash("sha256").update(canonical).digest("hex");

    const wrapped = `# Agent instructions

${canonical}

## Other section
`;
    expect(extractAgentsBlock(wrapped)).toBe(canonical);
    expect(createHash("sha256").update(canonical).digest("hex")).toBe(
      createHash("sha256").update(readFileSync(canonicalAgentsBlock)).digest(
        "hex"
      )
    );
    expect(canonical).not.toMatch(
      /profile\.d|bashrc.*ordinary|start log proves/i
    );
  });
});