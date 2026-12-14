import { execFileSync } from "node:child_process";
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
};

function writeExecutable(path: string, body: string) {
  writeFileSync(path, body, { mode: 0o755 });
  chmodSync(path, 0o755);
}

function createHarness(): Harness {
  const repoRoot = mkdtempSync(join(tmpdir(), "th-probe-repo-"));
  const home = mkdtempSync(join(tmpdir(), "th-probe-home-"));
  cleanupDirs.add(repoRoot);
  cleanupDirs.add(home);
  const scriptsDir = join(repoRoot, "scripts");
  const fakeBin = join(repoRoot, "fake-bin");
  mkdirSync(scriptsDir, { recursive: true });
  mkdirSync(fakeBin, { recursive: true });

  copyFileSync(canonicalStart, join(scriptsDir, "cloud-agent-start.sh"));
  writeFileSync(join(scriptsDir, "cloud-agent-session-path.sh"), "#!/usr/bin/env sh\n:\n");
  writeFileSync(join(scriptsDir, "ensure-hooks.sh"), "#!/usr/bin/env sh\nexit 0\n");
  chmodSync(join(scriptsDir, "cloud-agent-session-path.sh"), 0o755);
  chmodSync(join(scriptsDir, "ensure-hooks.sh"), 0o755);

  return {
    repoRoot,
    home,
    logPath: join(home, ".cursor", LOG_MARKER),
    scriptsDir,
    fakeBin,
  };
}

function installFakeNode(fakeBin: string, body: string) {
  writeExecutable(join(fakeBin, "node"), body);
}

function runStart(
  harness: Harness,
  options: { cwd?: string; pathPrefix?: string; env?: NodeJS.ProcessEnv } = {}
) {
  const cwd = options.cwd ?? harness.repoRoot;
  const pathPrefix = options.pathPrefix ?? harness.fakeBin;
  execFileSync("sh", [join(harness.scriptsDir, "cloud-agent-start.sh")], {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      HOME: harness.home,
      PATH: `${pathPrefix}:/usr/bin:/bin`,
      CURSOR_AGENT_SOCKET: "/tmp/cursor-agent-socket-absent-for-probe-tests",
      ...options.env,
    },
  });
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
  it("1 — patch drift OK", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "26\n");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.15.0; fi\nexit 0\n'
    );
    runStart(h);
    expect(lastCompareLine(readLog(h))).toMatch(
      /expected major=26, actual=26, binary=.* \[OK\]/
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
    expect(lastCompareLine(readLog(h))).toMatch(/\[MISMATCH\]/);
  });

  it("3 — missing node (pinned)", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "26\n");
    const emptyBin = join(h.repoRoot, "empty-bin");
    mkdirSync(emptyBin);
    runStart(h, { pathPrefix: emptyBin });
    const line = lastCompareLine(readLog(h));
    expect(line).toMatch(/\[INDETERMINATE\]/);
    expect(line).toContain("binary=missing");
  });

  it("4 — missing node (unpinned)", () => {
    const h = createHarness();
    mkdirSync(join(h.repoRoot, "empty-bin"));
    runStart(h, { pathPrefix: join(h.repoRoot, "empty-bin") });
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

  it("8 — invalid .nvmrc", () => {
    const h = createHarness();
    writeFileSync(join(h.repoRoot, ".nvmrc"), "lts\n");
    installFakeNode(
      h.fakeBin,
      '#!/usr/bin/env sh\nif [ "$1" = "-v" ]; then echo v26.0.0; fi\nexit 0\n'
    );
    runStart(h);
    const line = lastCompareLine(readLog(h));
    expect(line).toContain(".nvmrc invalid");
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
});