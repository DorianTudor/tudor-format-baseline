// why: the probe stays inline in the reusable workflow so caller runs need no extra fetch from this repo; this test reads it out of the YAML instead of importing it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const workflow = readFileSync(".github/workflows/prettier-baseline.yml", "utf8");
const probe = workflow.match(/node -e '([^']+)' "\$pkg"/)?.[1];

function probeExitCode(contents) {
  const dir = mkdtempSync(join(tmpdir(), "package-json-probe-"));
  try {
    const file = join(dir, "package.json");
    writeFileSync(file, contents);
    return spawnSync(process.execPath, ["-e", probe, file]).status;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("the workflow declares the package.json probe", () => {
  assert.ok(probe, "no node -e '...' \"$pkg\" probe in the workflow");
});

test("a package.json without a prettier key passes", () => {
  assert.equal(probeExitCode('{"name":"app"}'), 0);
});

test("a package.json with a prettier key exits 1", () => {
  assert.equal(probeExitCode('{"prettier":{}}'), 1);
});

test("a package.json with a UTF-8 BOM is read as npm reads it", () => {
  assert.equal(probeExitCode('\uFEFF{"name":"app"}'), 0);
  assert.equal(probeExitCode('\uFEFF{"prettier":{}}'), 1);
});

test("a package.json that is not valid JSON exits 2", () => {
  assert.equal(probeExitCode("{ not json"), 2);
});

test("a package.json that is JSON null exits 2", () => {
  assert.equal(probeExitCode("null"), 2);
});

test("a package.json whose top level is not an object exits 2", () => {
  assert.equal(probeExitCode("[]"), 2);
  assert.equal(probeExitCode("5"), 2);
});
