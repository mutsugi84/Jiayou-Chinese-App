import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, extname } from "node:path";

const out = new URL("../docs/evidence/final/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const pnpm = process.env.npm_execpath;
if (!pnpm || !basename(pnpm).toLowerCase().includes("pnpm")) {
  throw new Error("Run the gate with pnpm g1:verify.");
}
const isScript = [".mjs", ".cjs", ".js"].includes(extname(pnpm));
const executable = isScript ? process.execPath : pnpm;
const prefix = isScript ? [pnpm] : [];
const steps = [
  ["install", ["install", "--frozen-lockfile"]],
  ["typecheck"], ["lint"], ["test:coverage"], ["content-check"], ["contrast"],
  ["test:rls"], ["test:e2e"], ["test:e2e:ai-off"], ["test:axe"], ["test:visual"],
  ["lighthouse:ci"], ["build"], ["test:g1-friction"], ["test:g1-security"],
];
const criteria = {
  A: ["content-check", "test:e2e", "build"],
  B: ["test:e2e"], C: ["test:e2e:ai-off"], D: ["test:rls"],
  E: ["test:g1-friction"], F: ["test:axe", "contrast"], G: ["test:visual"],
  H: ["lighthouse:ci"], I: ["content-check"], J: ["test:coverage"], K: ["test:g1-security"],
};
const results = new Map();
await mkdir(out, { recursive: true });

for (const [name, args] of steps) {
  let output = "";
  let code = 1;
  if (!args && !Object.hasOwn(manifest.scripts, name)) {
    output = `Required verification script is missing: ${name}\n`;
  } else {
    code = await new Promise((resolve) => {
      const child = spawn(executable, [...prefix, ...(args ?? ["run", name])], { stdio: ["ignore", "pipe", "pipe"] });
      for (const stream of [child.stdout, child.stderr]) stream.on("data", (data) => { output += data.toString(); });
      child.once("error", (error) => { output += error.message + "\n"; resolve(1); });
      child.once("close", (exitCode) => resolve(exitCode ?? 1));
    });
  }
  const filename = "g1-verify-" + name.replaceAll(":", "-") + ".log";
  const safeOutput = output
    .replace(/([?&](?:token_hash|token|code|access_token|refresh_token)=)[^&\s]+/g, "$1[redacted]")
    .replace(/sb_secret_[A-Za-z0-9_-]+/g, "[redacted]")
    .replace(/\x1b\[[0-9;]*m/g, "")
    .replace(/[\t ]+$/gm, "");
  await writeFile(new URL(filename, out), safeOutput + `\nExit: ${code}\n`);
  results.set(name, code === 0 ? "PASS" : "FAIL");
  console.log(`${name}: ${results.get(name)} (docs/evidence/final/${filename})`);
  if (code !== 0) break;
}

const rows = Object.entries(criteria).map(([id, required]) => ({
  criterion: id,
  result: required.every((step) => results.get(step) === "PASS") ? "PASS" :
    required.some((step) => results.get(step) === "FAIL") ? "FAIL" : "NOT RUN",
}));
console.table(rows);
process.exitCode = rows.every(({ result }) => result === "PASS") && results.size === steps.length ? 0 : 1;
