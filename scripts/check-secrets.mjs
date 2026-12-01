import { spawnSync } from "node:child_process";

function git(args) {
  const result = spawnSync("git", args, { encoding: "utf8" });
  if (result.error || result.status === null || result.status > 1) {
    throw new Error("Could not inspect the tracked files.");
  }
  return result.stdout.trim();
}

const trackedEnv = git(["ls-files", "--", ".env.local", ":(glob)**/.env.local"]);
if (trackedEnv) {
  console.error("Tracked local environment file found:\n" + trackedEnv);
  process.exit(1);
}

const matches = git(["grep", "-l", "-I", "-E",
  "BEGIN (RSA |OPENSSH |EC |DSA )?PRIVATE KEY|sb_secret_[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{25,}|github_pat_[A-Za-z0-9_]{30,}"]);
if (matches) {
  console.error("Tracked files with possible credentials (values hidden):\n" + matches);
  process.exit(1);
}
console.log("No tracked .env.local or matching credential pattern.");
