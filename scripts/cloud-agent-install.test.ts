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
  const nodePath = join(binDir, "node");
  const body = `#!/usr/bin/env sh
if [ "$1" = "-v" ] || [ "$1" = "--version" ]; then
  printf '%s\\n' "v${major}.0.0"
fi
exit 0
`;
  writeExecutable(nodePath, body);
  chmodSync(nodePath, 0o755);
}

function nodeBundlePlatform() {
  return process.arch === "arm64" ? "linux-arm64" : "linux-x64";
}

function buildStubTarball(repo: string, major = 20): string {
  const platform = nodeBundlePlatform();
  const version = `v${major}.0.0`;
  const bundleName = `node-${version}-${platform}`;
  const bundlesDir = join(repo, "bundles");
  const bundleRoot = join(bundlesDir, bundleName);
  mkdirSync(join(bundleRoot, "bin"), { recursive: true });
  writeExecutable(join(bundleRoot, "bin", "node"), `#!/bin/sh\necho ${version}\n`);
  const tarball = join(bundlesDir, `${bundleName}.tar.xz`);
  execFileSync("tar", ["-cJf", tarball, "-C", bundlesDir, bundleName]);
  return tarball;
}

function installFakeCurl(fakeBin: string, tarball: string, indexMajor = 20) {
  writeExecutable(
    join(fakeBin, "curl"),
    `#!/usr/bin/env sh
case " $* " in
  *index.json*) printf '%s\\n' '[{"version":"v${indexMajor}.0.0"}]'; exit 0 ;;
esac
cat "${tarball}"
`
  );
}

function sudoStubBody(logFile: string, cpChmodDest: boolean): string {
  const chmodBlock = cpChmodDest
    ? `_dest=""
for _arg in "$@"; do
  _dest="$_arg"
done
chmod u+rwx "$_dest" 2>/dev/null || true
unset _dest _arg
`
    : "";
  return `#!/usr/bin/env sh
log="${logFile}"
if [ "$1" = "-n" ]; then shift; fi
printf 'sudo %s\\n' "$*" >> "$log"
case "$1" in
true) exit 0 ;;
install)
  shift
  exec /usr/bin/install -d "$@"
  ;;
cp)
  shift
  ${chmodBlock}
  exec /bin/cp "$@"
  ;;
tee)
  shift
  _target="$1"
  case "$_target" in
  /etc/profile.d/*)
    mkdir -p "\${HOME}/.th-profile.d"
    _target="\${HOME}/.th-profile.d/team-harness-cloud-node-path.sh"
    ;;
  esac
  cat > "$_target"
  exit 0
  ;;
chmod)
  shift
  exec /bin/chmod "$@"
  ;;
esac
exit 1
`;
}

function installRecordingSudo(fakeBin: string, logFile: string, opts: { cpChmodDest?: boolean }) {
  writeExecutable(join(fakeBin, "sudo"), sudoStubBody(logFile, Boolean(opts.cpChmodDest)));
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

  it("I2 — Node major mismatch triggers provisioning", () => {
    const { repo, scripts } = seedRepo();
    writeFileSync(join(repo, ".nvmrc"), "20\n");
    const fakeBin = join(repo, "fake-bin");
    mkdirSync(fakeBin, { recursive: true });
    installFakeNode(fakeBin, "22");
    const prefix = join(repo, "provisioned");
    const tarball = buildStubTarball(repo, 20);
    installFakeCurl(fakeBin, tarball, 20);

    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh"), "touch", "i2.marker"], {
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
    expect(result.stdout).toContain("Installing Node");
    expect(existsSync(join(prefix, "bin", "node"))).toBe(true);
    expect(readFileSync(join(repo, "i2.marker"), "utf8")).toBeDefined();
  });

  it("I4 — absent creatable CLOUD_AGENT_NODE_PREFIX installs without sudo", () => {
    const { repo, scripts } = seedRepo();
    const prefix = join(repo, "layers", "absent-prefix");
    expect(existsSync(prefix)).toBe(false);
    writeFileSync(join(repo, ".nvmrc"), "20\n");
    const fakeBin = join(repo, "fake-bin");
    mkdirSync(fakeBin, { recursive: true });
    installFakeNode(fakeBin, "22");
    const tarball = buildStubTarball(repo, 20);
    installFakeCurl(fakeBin, tarball, 20);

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

  it("I5 — existing non-writable prefix triggers privileged installation", () => {
    const { repo, scripts } = seedRepo();
    const prefix = join(repo, "locked-prefix");
    mkdirSync(prefix, { recursive: true });
    chmodSync(prefix, 0o555);
    writeFileSync(join(repo, ".nvmrc"), "20\n");
    const fakeBin = join(repo, "fake-bin");
    mkdirSync(fakeBin, { recursive: true });
    installFakeNode(fakeBin, "22");
    const tarball = buildStubTarball(repo, 20);
    installFakeCurl(fakeBin, tarball, 20);
    const sudoLog = join(repo, "sudo.log");
    installRecordingSudo(fakeBin, sudoLog, { cpChmodDest: true });

    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh"), "touch", "i5.marker"], {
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
    const sudoLogText = readFileSync(sudoLog, "utf8");
    expect(sudoLogText).toMatch(/sudo true/);
    expect(sudoLogText).toMatch(/sudo install -d/);
    expect(sudoLogText).toMatch(/sudo cp -a/);
    expect(existsSync(join(prefix, "bin", "node"))).toBe(true);
  });

  it("I6 — privileged installation unavailable fails clearly", () => {
    const { repo, scripts } = seedRepo();
    const prefix = join(repo, "locked-prefix");
    mkdirSync(prefix, { recursive: true });
    chmodSync(prefix, 0o555);
    writeFileSync(join(repo, ".nvmrc"), "20\n");
    const fakeBin = join(repo, "fake-bin");
    mkdirSync(fakeBin, { recursive: true });
    installFakeNode(fakeBin, "22");
    const tarball = buildStubTarball(repo, 20);
    installFakeCurl(fakeBin, tarball, 20);
    writeExecutable(
      join(fakeBin, "sudo"),
      `#!/usr/bin/env sh
if [ "$1" = "-n" ]; then shift; fi
[ "$1" = "true" ] && exit 1
exit 1
`
    );

    const result = spawnSync("sh", [join(scripts, "cloud-agent-install.sh"), "touch", "i6.marker"], {
      cwd: repo,
      encoding: "utf8",
      env: {
        ...process.env,
        HOME: repo,
        PATH: `${fakeBin}:/usr/bin:/bin`,
        CLOUD_AGENT_NODE_PREFIX: prefix,
      },
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("passwordless sudo unavailable");
    expect(existsSync(join(repo, "i6.marker"))).toBe(false);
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
    mkdirSync(fakeBin, { recursive: true });
    installFakeNode(fakeBin, "22");
    const prefix = join(repo, "i11-prefix");
    const tarball = buildStubTarball(repo, 26);
    installFakeCurl(fakeBin, tarball, 26);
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
        CLOUD_AGENT_NODE_PREFIX: prefix,
      },
    });
    expect(result.status).toBe(0);
    expect(result.stdout).not.toContain("major pin 22");
    expect(
      result.stdout.includes("Node major 26 already on PATH") ||
        result.stdout.includes("(major pin 26)")
    ).toBe(true);
  });

  it("I9 — install does not write persisted PATH snippets (H-S1 removal)", () => {
    const source = readFileSync(canonicalInstall, "utf8");
    expect(source).not.toContain("persist_session_path");
    expect(source).not.toContain("/etc/profile.d/");

    const { repo, scripts } = seedRepo();
    writeFileSync(join(repo, ".nvmrc"), "20\n");
    const fakeBin = join(repo, "fake-bin");
    mkdirSync(fakeBin, { recursive: true });
    installFakeNode(fakeBin, "22");
    const prefix = join(repo, "provisioned");
    const tarball = buildStubTarball(repo, 20);
    installFakeCurl(fakeBin, tarball, 20);

    const bashrc = join(repo, ".bashrc");
    const zshrc = join(repo, ".zshrc");
    writeFileSync(bashrc, "# user shell\nexport FOO=1\n");
    writeFileSync(zshrc, "# user zsh\n");
    const beforeBash = readFileSync(bashrc);
    const beforeZsh = readFileSync(zshrc);

    const result = spawnSync(
      "sh",
      [join(scripts, "cloud-agent-install.sh"), "touch", join(repo, "i9.marker")],
      {
        cwd: repo,
        encoding: "utf8",
        env: {
          ...process.env,
          HOME: repo,
          PATH: `${fakeBin}:/usr/bin:/bin`,
          CLOUD_AGENT_NODE_PREFIX: prefix,
        },
      }
    );
    expect(result.status).toBe(0);
    expect(existsSync(join(repo, "i9.marker"))).toBe(true);
    expect(readFileSync(bashrc)).toEqual(beforeBash);
    expect(readFileSync(zshrc)).toEqual(beforeZsh);
    expect(readFileSync(bashrc, "utf8")).not.toContain(
      "team-harness-cloud-node-path"
    );
    expect(readFileSync(zshrc, "utf8")).not.toContain(
      "team-harness-cloud-node-path"
    );
  });
});