import assert from "node:assert/strict";
import test from "node:test";
import { takeRateLimit } from "../apps/web/src/platform/rate-limit.ts";

test("rate windows cap repeated requests and reset after expiration", () => {
  assert.equal(takeRateLimit("test:alice", 2, 100, 1000), true);
  assert.equal(takeRateLimit("test:alice", 2, 100, 1010), true);
  assert.equal(takeRateLimit("test:alice", 2, 100, 1099), false);
  assert.equal(takeRateLimit("test:bob", 2, 100, 1099), true);
  assert.equal(takeRateLimit("test:alice", 2, 100, 1100), true);
});
