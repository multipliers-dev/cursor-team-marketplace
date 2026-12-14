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
const canonicalSessionPath = resolve(
  marketplaceRoot,
  "plugins/team-harness/scripts/cloud-agent-session-path.sh"
);
const canonicalStart = resolve(
  marketplaceRoot,
  "plugins/team-harness/scripts/cloud-agent-start.sh"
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

function runSessionPath(pathEnv: string, extraEnv: Record<string, string> = {}) {
  const result = execFileSync(
    "sh",
    ["-c", `. "${canonicalSessionPath}" && printf %s "$PATH"`],
    {
      encoding: "utf8",
      env: { ...process.env, PATH: pathEnv, ...extraEnv },
    }
  );
  return result.split(":").filter(Boolean);
}

function startRanMarkerPath(repo: string) {
  return join(repo, "start-ran.marker");
}

function makeRepoWithStart(useMarkerStub = false): string {
  const repo = mkdtempSync(join(tmpdir(), "th-path-repo-"));
  cleanupDirs.add(repo);
  const scripts = join(repo, "scripts");
  mkdirSync(scripts, { recursive: true });
  if (useMarkerStub) {
    writeFileSync(
      join(scripts, "cloud-agent-start.sh"),
      `#!/usr/bin/env sh
printf started >"$CLOUD_AGENT_START_RAN_MARKER"
exit 0
`,
      { mode: 0o755 }
    );
  } else {
    copyFileSync(canonicalStart, join(scripts, "cloud-agent-start.sh"));
    chmodSync(join(scripts, "cloud-agent-start.sh"), 0o755);
  }
  writeFileSync(join(scripts, "ensure-hooks.sh"), "#!/usr/bin/env sh\nexit 0\n", {
    mode: 0o755,
  });
  return repo;
}

function runComposed(
  repo: string,
  env: Record<string, string | undefined> = {}
) {
  const marker = startRanMarkerPath(repo);
  return spawnSync(
    "sh",
    ["-c", ". ./scripts/cloud-agent-session-path.sh && sh ./scripts/cloud-agent-start.sh"],
    {
      cwd: repo,
      encoding: "utf8",
      env: {
        ...process.env,
        HOME: repo,
        PATH: "/usr/bin:/bin",
        CURSOR_AGENT_SOCKET: "/nonexistent/cursor-agent.sock",
        CLOUD_AGENT_START_RAN_MARKER: marker,
        ...env,
      },
    }
  );
}

describe("cloud-agent-session-path (behavioural matrix P1–P10)", () => {
  it("P1 — explicit source puts /usr/local/bin first", () => {
    const parts = runSessionPath("/exec-daemon:/usr/bin:/bin");
    expect(parts[0]).toBe("/usr/local/bin");
    expect(parts).toContain("/exec-daemon");
  });

  it("P2 — start alone does not source session-path (D16 companion)", () => {
    const source = execFileSync("cat", [canonicalStart], { encoding: "utf8" });
    expect(source).not.toMatch(/\. \"\$SCRIPT_DIR\/cloud-agent-session-path\.sh\"/);
  });

  it("P3 — /usr/local/bin later on PATH still wins first after source", () => {
    const parts = runSessionPath("/exec-daemon:/usr/bin:/usr/local/bin:/bin");
    expect(parts[0]).toBe("/usr/local/bin");
    expect(parts.filter((p) => p === "/usr/local/bin")).toHaveLength(1);
  });

  it("P4 — repeated sourcing is idempotent", () => {
    const first = runSessionPath("/usr/bin:/bin").join(":");
    const second = execFileSync(
      "sh",
      [
        "-c",
        `. "${canonicalSessionPath}"; . "${canonicalSessionPath}"; printf %s "$PATH"`,
      ],
      { encoding: "utf8", env: { ...process.env, PATH: "/usr/bin:/bin" } }
    );
    expect(second).toBe(first);
  });

  it("P5 — reorder failure propagates when sourced (hash -r does not mask)", () => {
    const dir = mkdtempSync(join(tmpdir(), "th-path-fail-"));
    cleanupDirs.add(dir);
    const broken = readFileSync(canonicalSessionPath, "utf8").replace(
      "  return 0\n}",
      "  return 1\n}"
    );
    const sessionPathScript = join(dir, "cloud-agent-session-path.sh");
    writeFileSync(sessionPathScript, broken, { mode: 0o755 });
    const result = spawnSync(
      "sh",
      ["-c", `. "${sessionPathScript}" && echo after`],
      {
        encoding: "utf8",
        env: { ...process.env, PATH: "/usr/bin:/bin" },
      }
    );
    expect(result.status).not.toBe(0);
    expect(result.stdout).not.toContain("after");
  });

  it("P10 — CLOUD_AGENT_NODE_PREFIX honoured", () => {
    const prefix = mkdtempSync(join(tmpdir(), "th-prefix-"));
    cleanupDirs.add(prefix);
    mkdirSync(join(prefix, "bin"), { recursive: true });
    const parts = runSessionPath("/usr/bin:/bin", { CLOUD_AGENT_NODE_PREFIX: prefix });
    expect(parts[0]).toBe(`${prefix}/bin`);
  });
});

describe("composed PATH correction (P6–P8)", () => {
  it("P6 — missing session-path prevents start from running", () => {
    const repo = makeRepoWithStart(true);
    const marker = startRanMarkerPath(repo);
    const result = runComposed(repo);
    expect(result.status).not.toBe(0);
    expect(existsSync(marker)).toBe(false);
  });

  it("P7 — session-path exits non-zero prevents start", () => {
    const repo = makeRepoWithStart(true);
    const marker = startRanMarkerPath(repo);
    writeFileSync(
      join(repo, "scripts", "cloud-agent-session-path.sh"),
      "#!/usr/bin/env sh\nexit 1\n",
      { mode: 0o755 }
    );
    const result = runComposed(repo);
    expect(result.status).not.toBe(0);
    expect(existsSync(marker)).toBe(false);
  });

  it("P8 — non-sourceable session-path prevents start", () => {
    const repo = makeRepoWithStart(true);
    const marker = startRanMarkerPath(repo);
    const sessionPath = join(repo, "scripts", "cloud-agent-session-path.sh");
    writeFileSync(sessionPath, "#!/usr/bin/env sh\nexit 0\n", { mode: 0o644 });
    chmodSync(sessionPath, 0o000);
    const result = runComposed(repo);
    expect(result.status).not.toBe(0);
    expect(existsSync(marker)).toBe(false);
    chmodSync(sessionPath, 0o644);
  });

  it("P9 — start alone succeeds when PATH correction not required", () => {
    const repo = makeRepoWithStart();
    const result = spawnSync("sh", [join(repo, "scripts", "cloud-agent-start.sh")], {
      cwd: repo,
      encoding: "utf8",
      env: {
        ...process.env,
        HOME: repo,
        PATH: "/usr/bin:/bin",
        CURSOR_AGENT_SOCKET: "/nonexistent/cursor-agent.sock",
      },
    });
    expect(result.status).toBe(0);
  });
});