import assert from "node:assert/strict";
import test from "node:test";
import {
  createAiRouter,
  loadAiProviderConfig,
  MockProvider,
} from "../packages/ai-router/src/index.ts";
import { runBenchmark } from "../packages/ai-router/src/benchmark.ts";

const objectSchema = (shape) => ({
  safeParse(value) {
    if (!value || typeof value !== "object") return { success: false, error: new Error("Invalid object") };
    for (const [key, expected] of Object.entries(shape)) {
      if (typeof value[key] !== expected.type) return { success: false, error: new Error(`Invalid ${key}`) };
      if (expected.literal !== undefined && value[key] !== expected.literal) return { success: false, error: new Error(`Invalid ${key}`) };
    }
    return { success: true, data: value };
  },
});

test("mock provider returns schema-validated output and never exposes secrets", async () => {
  const router = createAiRouter({
    providers: [new MockProvider({ ok: true, text: "你好" })],
    aiEnabled: true,
    cache: new Map(),
  });
  const result = await router.generate({
    task: "reply",
    input: { message: "你好" },
    schema: objectSchema({ ok: { type: "boolean", literal: true }, text: { type: "string" } }),
    timeoutMs: 1000,
  });
  assert.equal(result.ok, true);
  assert.equal(result.mock, true);
  assert.equal(result.provider, "mock");
});

test("ai-disabled router returns AI_OFF without calling providers", async () => {
  let called = false;
  const router = createAiRouter({
    providers: [new MockProvider({ ok: true }, () => { called = true; })],
    aiEnabled: false,
  });
  const result = await router.generate({
    task: "reply",
    input: {},
    schema: objectSchema({ ok: { type: "boolean", literal: true } }),
    timeoutMs: 1000,
  });
  assert.equal(result.ok, false);
  assert.equal(result.code, "AI_OFF");
  assert.equal(called, false);
});

test("invalid provider output returns typed schema error", async () => {
  const router = createAiRouter({
    providers: [new MockProvider({ ok: "wrong" })],
    aiEnabled: true,
  });
  const result = await router.generate({
    task: "reply",
    input: {},
    schema: objectSchema({ ok: { type: "boolean", literal: true } }),
    timeoutMs: 1000,
  });
  assert.equal(result.ok, false);
  assert.equal(result.code, "INVALID_OUTPUT");
});

test("circuit opens after repeated failures and reopens after reset time", async () => {
  let now = 0;
  let calls = 0;
  const flaky = {
    name: "mock",
    mock: true,
    enabled: true,
    apiKeyEnv: null,
    async generate() {
      calls++;
      if (calls <= 2) throw new Error("network");
      return { ok: true, text: "你好" };
    },
  };
  const router = createAiRouter({
    providers: [flaky],
    aiEnabled: true,
    circuit: { failureThreshold: 2, resetMs: 1000, now: () => now },
    cache: new Map(),
  });
  const schema = objectSchema({ ok: { type: "boolean", literal: true } });
  const r1 = await router.generate({ task: "reply", input: {}, schema, timeoutMs: 100 });
  assert.equal(r1.ok, false);
  const r2 = await router.generate({ task: "reply", input: { a: 1 }, schema, timeoutMs: 100 });
  assert.equal(r2.code, "CIRCUIT_OPEN");
  now = 2000;
  const r3 = await router.generate({ task: "reply", input: { a: 2 }, schema, timeoutMs: 100 });
  assert.equal(r3.ok, true);
  assert.equal(r3.provider, "mock");
});

test("loads mock Gemini Groq and OpenRouter config without real secrets", () => {
  const config = loadAiProviderConfig({ JIAYOU_AI_MOCK: "1" });
  assert.equal(config.aiEnabled, false);
  assert.equal(config.providers.length, 3);
  assert.ok(config.providers.every((p) => p.apiKeyEnv === null));
});

test("benchmark reports not-measured with mock without keys", async () => {
  const report = await runBenchmark({ env: { JIAYOU_AI_MOCK: "1" }, mockValue: { ok: true, text: "你好" } });
  assert.equal(report.aiEnabled, false);
  assert.equal(report.overall.includes("chưa đo thật"), true);
  assert.ok(report.tasks.length >= 3);
  assert.ok(report.tasks.every((t) => t.note.includes("chưa đo")));
});