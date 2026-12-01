import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const local = spawnSync("docker", ["exec", "supabase_kong_jiayou-chinese", "cat", "/home/kong/kong.yml"], {
  encoding: "utf8",
});
const publishable = local.stdout?.match(/sb_publishable_[A-Za-z0-9_-]+/)?.[0];
const admin = local.stdout?.match(/sb_secret_[A-Za-z0-9_-]+/)?.[0];
if (!publishable || !admin || local.status !== 0) {
  console.error("The local Jiayou gateway did not provide fixture credentials. Start the dedicated Jiayou Docker stack first.");
  process.exit(1);
}
const cli = fileURLToPath(new URL("../node_modules/@playwright/test/cli.js", import.meta.url));
const suite = process.argv.includes("--axe") ? ["surface.spec.mjs", "--grep", "axe (light|dark|motion)"]
  : process.argv.includes("--visual") ? ["surface.spec.mjs", "--grep", "visual (light|dark)"]
    : process.argv.includes("--security") ? ["surface.spec.mjs", "--grep", "security settings"]
    : ["phase1.spec.mjs"];
const result = spawnSync(process.execPath, [cli, "test", ...suite], {
  stdio: "inherit",
  env: {
    ...process.env,
    JIAYOU_G1_LOCAL_PUBLISHABLE_KEY: publishable,
    JIAYOU_G1_LOCAL_ADMIN_KEY: admin,
    JIAYOU_AI_DISABLED: process.argv.includes("--ai-off") ? "1" : "0",
  },
});
process.exitCode = result.status ?? 1;
