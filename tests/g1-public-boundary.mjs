import assert from "node:assert/strict";

const origin = process.env.JIAYOU_TEST_ORIGIN;
assert.match(origin ?? "", /^http:\/\/127\.0\.0\.1:\d+$/);

const response = await fetch(origin, { redirect: "error", signal: AbortSignal.timeout(5000) });
assert.equal(response.status, 200);
assert.equal(response.headers.get("x-content-type-options"), "nosniff");
assert.equal(response.headers.get("referrer-policy"), "no-referrer");
assert.equal(response.headers.get("x-frame-options"), "DENY");
assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
console.log("GET /: 200; nosniff, no-referrer, DENY and CSP frame-ancestors present");

for (const path of [
  "/packs/goi-mon-r2.wav",
  "/dev/p1-lesson",
  "/data_hsk_2025/New-HSK-3.0-Word-List-and-Grammar.pdf",
]) {
  const asset = await fetch(origin + path, { redirect: "error", signal: AbortSignal.timeout(5000) });
  assert.equal(asset.status, 404, path);
  console.log(`GET ${path}: 404`);
}
