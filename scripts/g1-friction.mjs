import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const evidence = new URL("../docs/evidence/final/g1-verify-test-e2e.log", import.meta.url);
const raw = await readFile(evidence, "utf8");
assert.match(raw, /Exit: 0\s*$/);
const limits = {
  "first-question": 3, "onboarding-screens": 5, "new-lesson": 1, "open-review": 1,
  "answer-and-continue": 2, dictionary: 2, "sign-in": 3, "change-goal": 3, "report-card": 2,
};
const observed = new Map();
for (const match of raw.matchAll(/G1_FRICTION (\{[^\r\n]+\})/g)) {
  const data = JSON.parse(match[1]);
  if (!Object.hasOwn(limits, data.id)) continue;
  assert.ok(Number.isInteger(data.count) && data.count > 0 && data.count <= limits[data.id], data.id);
  observed.set(data.id, Math.max(data.count, observed.get(data.id) ?? 0));
}
for (const id of Object.keys(limits)) assert.ok(observed.has(id), "No measured interaction count for " + id);

const start = "<!-- G1-FRICTION-BEGIN -->";
const end = "<!-- G1-FRICTION-END -->";
const diary = new URL("../docs/friction-log.md", import.meta.url);
const previous = await readFile(diary, "utf8");
const before = previous.includes(start) ? previous.slice(0, previous.indexOf(start)) : previous;
const after = previous.includes(end) ? previous.slice(previous.indexOf(end) + end.length) : "\n";
const table = [
  start, "## Playwright · bản G1 local", "",
  "Lượt đo trên catalog Thử nghiệm, tài khoản và mail fixture. Nguồn là log E2E trong g1:verify. Thao tác báo lỗi đo khi đã đăng nhập.",
  "", "| Luồng | Số thao tác hoặc màn | Ngân sách |", "|---|---:|---:|",
  ...Object.entries(limits).map(([id, maximum]) => `| ${id} | ${observed.get(id)} | ${maximum} |`), end,
].join("\n");
await writeFile(diary, before.trimEnd() + "\n\n" + table + after);
console.log("Friction budgets passed for " + observed.size + " measured flows.");
