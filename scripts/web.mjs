import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const rootEnv = new URL("../.env.local", import.meta.url);
if (existsSync(rootEnv)) process.loadEnvFile(fileURLToPath(rootEnv));

const cli = new URL("../apps/web/node_modules/next/dist/bin/next", import.meta.url);
const app = fileURLToPath(new URL("../apps/web", import.meta.url));
const [command, ...options] = process.argv.slice(2);
if (!["dev", "build", "start", "typegen"].includes(command)) throw new Error("Lệnh chạy web không hợp lệ.");
process.argv = [process.execPath, fileURLToPath(cli), command, app, ...options];
await import(cli.href);
