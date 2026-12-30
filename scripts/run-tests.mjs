import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = "invariants";
const files = readdirSync(dir)
  .filter((name) => name.endsWith(".test.ts"))
  .map((name) => join(dir, name))
  .sort();

const nodeFiles = [];
const vitestFiles = [];
for (const file of files) {
  const source = readFileSync(file, "utf8");
  if (source.includes('from "vitest"') || source.includes("from 'vitest'")) {
    vitestFiles.push(file);
  } else {
    nodeFiles.push(file);
  }
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (nodeFiles.length > 0) {
  run(process.execPath, ["--experimental-strip-types", "--test", ...nodeFiles]);
}
if (vitestFiles.length > 0) {
  run("npx", ["vitest", "run", ...vitestFiles]);
}
