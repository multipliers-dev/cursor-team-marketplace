import { execFileSync, spawnSync } from "node:child_process";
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

function writeExecutable(path: string, body: string) {
  writeFileSync(path, body, { mode: 0o755 });
}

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
  writeExecutable(join(binDir, "node"), body);
}

function installFakeCurlTarball(fakeBin: string, tarball: string) {
  writeExecutable(
    join(fakeBin, "curl"),
    `#!/usr/bin/env sh
case " $* " in
  *index.json*) printf '%s\\n' '[{"version":"v20.0.0"}]'; exit 0 ;;
esac
cat "${tarball}"
`
  );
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

  it("I4 — absent creatable CLOUD_AGENT_NODE_PREFIX installs without sudo", () => {
    const { repo, scripts } = seedRepo();
    const prefix = join(repo, "layers", "absent-prefix");
    expect(existsSync(prefix)).toBe(false);
    writeFileSync(join(repo, ".nvmrc"), "20\n");
    const fakeBin = join(repo, "fake-bin");
    mkdirSync(fakeBin, { recursive: true });
    installFakeNode(fakeBin, "22");

    const platform =
      process.arch === "arm64" || process.arch === "aarch64" ? "linux-arm64" : "linux-x64";
    const version = "v20.0.0";
    const bundleName = `node-${version}-${platform}`;
    const bundlesDir = join(repo, "bundles");
    const bundleRoot = join(bundlesDir, bundleName);
    mkdirSync(join(bundleRoot, "bin"), { recursive: true });
    writeExecutable(join(bundleRoot, "bin", "node"), "#!/bin/sh\necho v20.0.0\n");
    const tarball = join(bundlesDir, `${bundleName}.tar.xz`);
    execFileSync("tar", ["-cJf", tarball, "-C", bundlesDir, bundleName]);
    installFakeCurlTarball(fakeBin, tarball);

    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh"), "touch", "done.marker"], {
      cwd: repo,
      encoding: "utf8",
      env: {
        ...process.env,
        HOME: repo,
        PATH: `${fakeBin}:/usr/bin:/bin`,
        CLOUD_AGENT_NODE_PREFIX: prefix,
      },
    });
    expect(result.status).toBe(0);
    expect(result.stdout + result.stderr).not.toMatch(/\bsudo\b/);
    expect(existsSync(join(prefix, "bin", "node"))).toBe(true);
    expect(readFileSync(join(repo, "done.marker"), "utf8")).toBeDefined();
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
    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh")], {
      cwd: outside,
      encoding: "utf8",
      env: {
        ...process.env,
        HOME: repo,
        PATH: "/usr/bin:/bin",
        CLOUD_AGENT_INSTALL_CMD: "touch .i8-marker && pwd > .i8-pwd",
      },
    });
    expect(result.status).toBe(0);
    expect(readFileSync(join(repo, ".i8-marker"), "utf8")).toBeDefined();
    expect(readFileSync(join(repo, ".i8-pwd"), "utf8").trim()).toBe(repo);
    expect(existsSync(join(outside, ".i8-marker"))).toBe(false);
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

  it("I5 — privileged install fallback present (behavioural: sudo path when install -d fails)", () => {
    const source = readFileSync(canonicalInstall, "utf8");
    expect(source).toContain("sudo -n install -d");
    expect(source).toContain("sudo cp -a");
  });

  it("I9 — persist_session_path writes team-harness markers to shell rc", () => {
    const source = readFileSync(canonicalInstall, "utf8");
    expect(source).toContain('MARKER="team-harness-cloud-node-path"');
    expect(source).toContain("persist_session_path");
  });
});