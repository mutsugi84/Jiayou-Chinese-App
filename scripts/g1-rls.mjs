import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const test = readFileSync(new URL("../supabase/tests/phase1-rls.sql", import.meta.url), "utf8");
const result = spawnSync("docker", [
  "exec", "-i", "supabase_db_jiayou-chinese", "psql", "-X", "-U", "postgres", "-d", "postgres",
  "-v", "ON_ERROR_STOP=1", "-q",
], { input: "BEGIN;\n" + test + "\nROLLBACK;\n", encoding: "utf8" });
if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
