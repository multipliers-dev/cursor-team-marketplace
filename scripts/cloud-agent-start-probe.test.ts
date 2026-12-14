import { execFileSync, spawnSync } from "node:child_process";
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
const canonicalStart = resolve(
  marketplaceRoot,
  "plugins/team-harness/scripts/cloud-agent-start.sh"
);
const LOG_MARKER = "team-harness-cloud-node-path.log";
const cleanupDirs = new Set<string>();

afterEach(() => {
  for (const dir of cleanupDirs) {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // best-effort temp cleanup
    }
  }
  cleanupDirs.clear();
});

type Harness = {
  repoRoot: string;
  home: string;
  logPath: string;
  scriptsDir: string;
  fakeBin: string;
  emptyBin: string;
  utilBin: string;
};

const UTIL_NAMES = [
  "sh",
  "cat",
  "dirname",
  "grep",
  "sed",
  "cut",
  "head",
  "tr",
  "date",
  "mkdir",
] as const;

function provisionUtilBin(utilBin: string) {
  mkdirSync(utilBin, { recursive: true });
  for (const name of UTIL_NAMES) {
    const link = join(utilBin, name);
    let target = "";
    try {
      target = execFileSync("which", [name], {
        encoding: "utf8",
        env: { ...process.env, PATH: "/usr/bin:/bin:/usr/sbin:/sbin" },
      }).trim();
    } catch {
      continue;
    }
    try {
      execFileSync("ln", ["-sf", target, link]);
    } catch {
      // ignore symlink failures on odd platforms
    }
  }
}

function writeExecutable(path: string, body: string) {
  writeFileSync(path, body, { mode: 0o755 });
  chmodSync(path, 0o755);
}

function isolatedPath(h: Harness, nodeBin: "fake" | "none") {
  const parts =
    nodeBin === "fake"
      ? [h.fakeBin, h.emptyBin, h.utilBin]
      : [h.emptyBin, h.utilBin];
  return parts.join(":");
}

function createHarness(): Harness {
  const repoRoot = mkdtempSync(join(tmpdir(), "th-probe-repo-"));
  const home = mkdtempSync(join(tmpdir(), "th-probe-home-"));
  cleanupDirs.add(repoRoot);
  cleanupDirs.add(home);
  const scriptsDir = join(repoRoot, "scripts");
  const fakeBin = join(repoRoot, "fake-bin");
  const emptyBin = join(repoRoot, "empty-bin");
  const utilBin = join(repoRoot, "util-bin");
  mkdirSync(scriptsDir, { recursive: true });
  mkdirSync(fakeBin, { recursive: true });
  mkdirSync(emptyBin, { recursive: true });
  provisionUtilBin(utilBin);

  copyFileSync(canonicalStart, join(scriptsDir, "cloud-agent-start.sh"));
  writeFileSync(join(scriptsDir, "ensure-hooks.sh"), "#!/usr/bin/env sh\nexit 0\n");
  chmodSync(join(scriptsDir, "ensure-hooks.sh"), 0o755);

  return {
    repoRoot,
    home,
    logPath: join(home, ".cursor", LOG_MARKER),
    scriptsDir,
    fakeBin,
    emptyBin,
    utilBin,
  };
}

function installFakeNode(fakeBin: string, body: string) {
  writeExecutable(join(fakeBin, "node"), body);
}

function runStart(
  harness: Harness,
  options: {
    cwd?: string;
    nodeBin?: "fake" | "none";
    env?: NodeJS.ProcessEnv;
    pathOverride?: string;
    expectFailure?: boolean;
  } = {}
) {
  const cwd = options.cwd ?? harness.repoRoot;
  const nodeBin = options.nodeBin ?? "fake";
  const pathValue = options.pathOverride ?? isolatedPath(harness, nodeBin);
  const result = spawnSync("sh", [join(harness.scriptsDir, "cloud-agent-start.sh")], {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      HOME: harness.home,
      PATH: pathValue,
      CURSOR_AGENT_SOCKET: "/tmp/cursor-agent-socket-absent-for-probe-tests",
      ...options.env,
    },
  });
  if (!options.expectFailure && result.status !== 0) {
    throw new Error(
      `cloud-agent-start exited ${result.status}: ${result.stderr || result.stdout}`
    );
  }
  return result;
}

function readLog(harness: Harness) {
  return readFileSync(harness.logPath, "utf8");
}

function lastCompareLine(log: string) {
  const lines = log.trim().split("\n").filter((line) => line.startsWith("Node: "));
  const last = lines.at(-1);
  expect(last, "compare line missing").toBeDefined();
  return last!;
}

describe("cloud-agent-start probe (behavioural matrix)", () => {
  it("1 — patch drift OK (full actual version in compare line)", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "26\n");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.15.0; fi\nexit 0\n'
    );
    runStart(h);
    expect(lastCompareLine(readLog(h))).toBe(
      `Node: expected major=26, actual=v26.15.0, binary=${join(h.fakeBin, "node")} [OK]`
    );
  });

  it("2 — major mismatch (exit 0)", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "26\n");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v22.24.0; fi\nexit 0\n'
    );
    runStart(h);
    const line = lastCompareLine(readLog(h));
    expect(line).toContain("actual=v22.24.0");
    expect(line).toMatch(/\[MISMATCH\]/);
  });

  it("3 — missing node (pinned), host-independent PATH", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "26\n");
    runStart(h, { nodeBin: "none" });
    const log = readLog(h);
    expect(log).toContain("node=not found\n");
    const line = lastCompareLine(log);
    expect(line).toMatch(/\[INDETERMINATE\]/);
    expect(line).toContain("binary=missing");
  });

  it("4 — missing node (unpinned), host-independent PATH", () => {
    const h = createHarness();
    runStart(h, { nodeBin: "none" });
    const line = lastCompareLine(readLog(h));
    expect(line).toMatch(/\[INDETERMINATE\]/);
    expect(line).not.toMatch(/\[UNPINNED\]/);
    expect(line).toContain("unpinned (no .nvmrc)");
  });

  it("5 — unparseable actual", () => {
    const h = createHarness();
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo not-a-version; fi\nexit 0\n'
    );
    runStart(h);
    expect(lastCompareLine(readLog(h))).toMatch(/\[INDETERMINATE\]/);
  });

  it("6 — unpinned with actual ready", () => {
    const h = createHarness();
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v22.0.0; fi\nexit 0\n'
    );
    runStart(h);
    const line = lastCompareLine(readLog(h));
    expect(line).toMatch(/\[UNPINNED\]/);
    expect(line).toContain("actual=v22.0.0");
    expect(line).toContain("unpinned (no .nvmrc)");
  });

  it("7 — empty .nvmrc", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.0.0; fi\nexit 0\n'
    );
    runStart(h);
    const line = lastCompareLine(readLog(h));
    expect(line).toContain(".nvmrc empty");
    expect(line).toMatch(/\[INDETERMINATE\]/);
  });

  it("8 — invalid .nvmrc retains offending pin", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "lts\n");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.0.0; fi\nexit 0\n'
    );
    runStart(h);
    const line = lastCompareLine(readLog(h));
    expect(line).toContain("unavailable (.nvmrc invalid: lts)");
    expect(line).toMatch(/\[INDETERMINATE\]/);
  });

  it("9 — comment-aware pin", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "# pin\n26\n");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.1.0; fi\nexit 0\n'
    );
    runStart(h);
    expect(lastCompareLine(readLog(h))).toMatch(/\[OK\]/);
  });

  it("10 — uses REPO_ROOT not cwd", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "26\n");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.0.0; fi\nexit 0\n'
    );
    const outside = mkdtempSync(join(tmpdir(), "th-probe-outside-"));
    cleanupDirs.add(outside);
    runStart(h, { cwd: outside });
    expect(lastCompareLine(readLog(h))).toMatch(/\[OK\]/);
  });

  it("11 — ensure-hooks wait contract unchanged", () => {
    const source = readFileSync(canonicalStart, "utf8");
    expect(source).toContain("ENSURE_HOOKS_MODE=wait");
    expect(source).toContain('ENSURE_HOOKS_WAIT_SECS="${ENSURE_HOOKS_START_WAIT_SECS:-120}"');
    expect(source).toContain('sh "$SCRIPT_DIR/ensure-hooks.sh"');
    expect(source).toContain('LOG_FILE="${LOG_DIR}/${MARKER}.log"');
    expect(source).toContain("printf '=== cloud-agent-start");
    expect(source).toContain("printf 'PATH=%s\\n'");
    expect(source).not.toContain("BASH_ENV");
    expect(source).not.toMatch(/\. \"\$SCRIPT_DIR\/cloud-agent-session-path\.sh\"/);

    const h = createHarness();
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.0.0; fi\nexit 0\n'
    );
    const ensurePath = join(h.scriptsDir, "ensure-hooks.sh");
    writeFileSync(
      ensurePath,
      '#!/usr/bin/env sh\nprintf %s "$ENSURE_HOOKS_MODE" >"$ENSURE_HOOKS_PROBE_FILE"\nprintf %s "$ENSURE_HOOKS_WAIT_SECS" >>"$ENSURE_HOOKS_PROBE_FILE"\nexit 0\n'
    );
    chmodSync(ensurePath, 0o755);
    const probeFile = join(h.repoRoot, "ensure-env.txt");
    runStart(h, { env: { ENSURE_HOOKS_PROBE_FILE: probeFile } });
    expect(readFileSync(probeFile, "utf8")).toBe("wait120");
  });

  it("node present but node -v exits non-zero → INDETERMINATE, exit 0", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "26\n");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo broken >&2; exit 1; fi\nexit 0\n'
    );
    runStart(h);
    const log = readLog(h);
    expect(log).toContain("node=");
    expect(lastCompareLine(log)).toMatch(/\[INDETERMINATE\]/);
  });

  it("ensure-hooks runs when Node diagnostic is indeterminate", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "26\n");
    const ensurePath = join(h.scriptsDir, "ensure-hooks.sh");
    writeFileSync(
      ensurePath,
      '#!/usr/bin/env sh\necho invoked >>"$ENSURE_HOOKS_PROBE_FILE"\nexit 0\n'
    );
    chmodSync(ensurePath, 0o755);
    const probeFile = join(h.repoRoot, "ensure-invoked.txt");
    runStart(h, { nodeBin: "none", env: { ENSURE_HOOKS_PROBE_FILE: probeFile } });
    expect(readFileSync(probeFile, "utf8")).toBe("invoked\n");
    expect(lastCompareLine(readLog(h))).toMatch(/\[INDETERMINATE\]/);
  });

  it("rejects malformed numeric-looking Node version (no v prefix)", () => {
    const h = createHarness();
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo 26.15.0; fi\nexit 0\n'
    );
    runStart(h);
    expect(lastCompareLine(readLog(h))).toMatch(/\[INDETERMINATE\]/);
  });

  it("rejects v26.garbage — cannot yield [OK] against matching pin", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "26\n");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.garbage; fi\nexit 0\n'
    );
    runStart(h);
    const line = lastCompareLine(readLog(h));
    expect(line).toMatch(/\[INDETERMINATE\]/);
    expect(line).not.toMatch(/\[OK\]/);
  });

  it("D13 — unwritable log dir still runs ensure-hooks", () => {
    const h = createHarness();
    writeFileSync(join(h.home, ".cursor"), "not-a-directory");
    const probeFile = join(h.repoRoot, "ensure-d13.txt");
    const ensurePath = join(h.scriptsDir, "ensure-hooks.sh");
    writeFileSync(
      ensurePath,
      '#!/usr/bin/env sh\necho d13 >"$ENSURE_HOOKS_PROBE_FILE"\nexit 0\n'
    );
    chmodSync(ensurePath, 0o755);
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.0.0; fi\nexit 0\n'
    );
    runStart(h, {
      env: { ENSURE_HOOKS_PROBE_FILE: probeFile },
    });
    expect(readFileSync(probeFile, "utf8")).toBe("d13\n");
  });

  it("D14 — ensure-hooks failure fails start", () => {
    const h = createHarness();
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.0.0; fi\nexit 0\n'
    );
    const ensurePath = join(h.scriptsDir, "ensure-hooks.sh");
    writeFileSync(ensurePath, "#!/usr/bin/env sh\nexit 1\n");
    chmodSync(ensurePath, 0o755);
    const result = runStart(h, { expectFailure: true });
    expect(result.status).toBe(1);
  });

  it("D15′ — exec-daemon node emits WARN scoped to start process on stderr", () => {
    const h = createHarness();
    const execDir = join(h.repoRoot, "exec-daemon");
    mkdirSync(execDir, { recursive: true });
    writeExecutable(
      join(execDir, "node"),
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v22.24.0; fi\nexit 0\n'
    );
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.0.0; fi\nexit 0\n'
    );
    const result = runStart(h, {
      pathOverride: `${execDir}:${h.fakeBin}:${h.emptyBin}:${h.utilBin}`,
    });
    expect(result.stderr).toContain("WARN: node still resolves via /exec-daemon");
    expect(result.stderr).toContain("start process");
    expect(readLog(h)).toContain("exec-daemon/node");
  });

  it("D16 — start without PATH source does not reorder PATH internally", () => {
    const source = readFileSync(canonicalStart, "utf8");
    expect(source).not.toContain("team_harness_cloud_reorder_path");
    expect(source).not.toMatch(/\. \"\$SCRIPT_DIR\/cloud-agent-session-path\.sh\"/);
    expect(source).toContain("append_start_diagnostics");
  });

  it("invokes node -v only once per start (log has single version line)", () => {
    const h = createHarness();
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\ncountf="${HOME}/.cursor/node-v-count"\nif [ "$1" = "-v" ]; then\n  n=0\n  if [ -f "$countf" ]; then n=$(cat "$countf"); fi\n  n=$((n + 1))\n  echo "$n" >"$countf"\n  echo v26.0.0\nfi\nexit 0\n'
    );
    mkdirSync(join(h.home, ".cursor"), { recursive: true });
    runStart(h);
    expect(readFileSync(join(h.home, ".cursor", "node-v-count"), "utf8").trim()).toBe("1");
    const log = readLog(h);
    const versionLines = log
      .trim()
      .split("\n")
      .filter((line) => /^v[0-9]/.test(line));
    expect(versionLines).toHaveLength(1);
  });
});