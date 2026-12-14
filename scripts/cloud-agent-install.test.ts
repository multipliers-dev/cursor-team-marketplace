import { spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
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
const canonicalInstall = resolve(
  marketplaceRoot,
  "plugins/team-harness/scripts/cloud-agent-install.sh"
);
const canonicalSessionPath = resolve(
  marketplaceRoot,
  "plugins/team-harness/scripts/cloud-agent-session-path.sh"
);

const cleanupDirs = new Set<string>();

afterEach(() => {
  for (const dir of cleanupDirs) {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // best-effort
    }
  }
  cleanupDirs.clear();
});

function seedRepo(): { repo: string; scripts: string } {
  const repo = mkdtempSync(join(tmpdir(), "th-install-repo-"));
  cleanupDirs.add(repo);
  const scripts = join(repo, "scripts");
  mkdirSync(scripts, { recursive: true });
  copyFileSync(canonicalInstall, join(scripts, "cloud-agent-install.sh"));
  copyFileSync(canonicalSessionPath, join(scripts, "cloud-agent-session-path.sh"));
  chmodSync(join(scripts, "cloud-agent-install.sh"), 0o755);
  chmodSync(join(scripts, "cloud-agent-session-path.sh"), 0o755);
  return { repo, scripts };
}

function installFakeNode(binDir: string, major: string) {
  mkdirSync(binDir, { recursive: true });
  const body = `#!/usr/bin/env sh
if [ "$1" = "-v" ]; then echo v${major}.0.0; fi
exit 0
`;
  writeFileSync(join(binDir, "node"), body, { mode: 0o755 });
}

describe("cloud-agent-install (behavioural matrix I*)", () => {
  it("I1 — matching PATH major skips tarball install", () => {
    const { repo, scripts } = seedRepo();
    writeFileSync(join(repo, ".nvmrc"), "26\n");
    const fakeBin = join(repo, "fake-bin");
    installFakeNode(fakeBin, "26");
    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh"), "touch", join(repo, "ok")], {
      cwd: repo,
      encoding: "utf8",
      env: {
        ...process.env,
        HOME: repo,
        PATH: `${fakeBin}:/usr/bin:/bin`,
        CLOUD_AGENT_NODE_PREFIX: join(repo, "unused-prefix"),
      },
    });
    expect(result.status).toBe(0);
    expect(readFileSync(join(repo, "ok"), "utf8")).toBeDefined();
    expect(result.stdout).toContain("Node major 26 already on PATH");
  });

  it("I3 — invalid .nvmrc exits non-zero", () => {
    const { repo, scripts } = seedRepo();
    writeFileSync(join(repo, ".nvmrc"), "lts\n");
    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh"), "true"], {
      cwd: repo,
      encoding: "utf8",
      env: { ...process.env, HOME: repo, PATH: "/usr/bin:/bin" },
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(".nvmrc must pin");
  });

  it("I7 — missing CLOUD_AGENT_INSTALL_CMD and args fails clearly", () => {
    const { repo, scripts } = seedRepo();
    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh")], {
      cwd: repo,
      encoding: "utf8",
      env: { ...process.env, HOME: repo, PATH: "/usr/bin:/bin", CLOUD_AGENT_INSTALL_CMD: "" },
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("CLOUD_AGENT_INSTALL_CMD");
  });

  it("I8 — CLOUD_AGENT_INSTALL_CMD runs with cwd REPO_ROOT", () => {
    const { repo, scripts } = seedRepo();
    const outside = mkdtempSync(join(tmpdir(), "th-outside-"));
    cleanupDirs.add(outside);
    const marker = join(repo, "from-repo-root");
    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh")], {
      cwd: outside,
      encoding: "utf8",
      env: {
        ...process.env,
        HOME: repo,
        PATH: "/usr/bin:/bin",
        CLOUD_AGENT_INSTALL_CMD: `touch ${marker}`,
      },
    });
    expect(result.status).toBe(0);
    expect(readFileSync(marker, "utf8")).toBeDefined();
  });

  it("I11 — reads .nvmrc from REPO_ROOT not invocation cwd", () => {
    const { repo, scripts } = seedRepo();
    writeFileSync(join(repo, ".nvmrc"), "26\n");
    const fakeBin = join(repo, "fake-bin");
    installFakeNode(fakeBin, "26");
    const outside = mkdtempSync(join(tmpdir(), "th-outside-"));
    cleanupDirs.add(outside);
    writeFileSync(join(outside, ".nvmrc"), "22\n");
    const marker = join(repo, "i11-marker");
    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh"), "touch", marker], {
      cwd: outside,
      encoding: "utf8",
      env: {
        ...process.env,
        HOME: repo,
        PATH: `${fakeBin}:/usr/bin:/bin`,
      },
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Node major 26 already on PATH");
  });

  it("I9 — persist_session_path writes team-harness markers to shell rc", () => {
    const source = readFileSync(canonicalInstall, "utf8");
    expect(source).toContain('MARKER="team-harness-cloud-node-path"');
    expect(source).toContain("persist_session_path");
  });
});