import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedEmbedHost, summarizeResourceStatus } from "../packages/core/src/resource-hub.ts";

test("only approved YouTube hosts can be embedded", () => {
  assert.equal(isAllowedEmbedHost("https://www.youtube.com/embed/abc"), true);
  assert.equal(isAllowedEmbedHost("https://youtu.be/abc"), true);
  assert.equal(isAllowedEmbedHost("https://evil.example/embed/abc"), false);
  assert.equal(isAllowedEmbedHost("javascript:alert(1)"), false);
});

test("summarizes resource verification states without guessing", () => {
  assert.equal(summarizeResourceStatus(["ok", "broken", "needs_verification"]), "needs_verification");
  assert.equal(summarizeResourceStatus(["ok", "ok"]), "ok");
  assert.equal(summarizeResourceStatus([]), "needs_verification");
});
