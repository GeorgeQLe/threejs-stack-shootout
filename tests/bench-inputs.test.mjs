import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { readCountParam } from "../packages/shared/dist/bench.js";

const cli = path.resolve(import.meta.dirname, "../packages/bench-cli/dist/index.js");
const options = { fallback: 100, min: 0, max: 1000 };
const read = (query) => readCountParam(new URLSearchParams(query), "uiWidgets", options);

test("zero is a valid count, not a missing one", () => {
  assert.equal(read("uiWidgets=0"), 0);
});

test("missing and malformed counts use the fallback; others are clamped", () => {
  assert.equal(read(""), 100);
  assert.equal(read("uiWidgets="), 100);
  assert.equal(read("uiWidgets=many"), 100);
  assert.equal(read("uiWidgets=-5"), 0);
  assert.equal(read("uiWidgets=5000"), 1000);
});

test("the aggregator accepts the '--' that pnpm forwards", (t) => {
  const dir = mkdtempSync(path.join(tmpdir(), "bench-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const run = path.join(dir, "run.json");
  const stats = { mean: 60, p50: 60, p95: 60 };
  writeFileSync(run, JSON.stringify({
    app: { id: "demo", name: "Demo", version: "1.0.0" },
    summary: { fps: stats, frameTimeMs: { mean: 16, p95: 17, worst: 20, max: 20 } },
  }));
  const result = spawnSync(process.execPath, [cli, "--", run, "--out-dir", dir], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.match(readFileSync(path.join(dir, "bench-summary.csv"), "utf8"), /demo/);
});
