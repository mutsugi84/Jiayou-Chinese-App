import assert from "node:assert/strict";
import test from "node:test";
import {
  initConversation,
  pushTurn,
  buildContext,
  remainingMinutes,
  isBudgetExhausted,
  chunkMonologue,
} from "../packages/speaking-gym/src/conversation.ts";

test("pushTurn keeps only recent 4 turns + rolling summary", () => {
  let state = initConversation();
  for (let i = 0; i < 6; i++) state = pushTurn(state, { role: "user", text: `câu ${i}` });
  assert.equal(state.turns.length, 4);
  assert.equal(state.turnCount, 6);
  assert.ok(state.rollingSummary.length > 0);
});

test("buildContext includes level and recent turns, capped summary", () => {
  let state = initConversation();
  state = pushTurn(state, { role: "user", text: "你好" });
  state = pushTurn(state, { role: "ai", text: "你好!" });
  const ctx = buildContext(state, "HSK2");
  assert.ok(ctx.includes("HSK2"));
  assert.ok(ctx.includes("你好"));
});

test("remainingMinutes = quota/active - used, floored at 0", () => {
  const budget = { dailyMinutes: 10, usedMinutes: 2, providerQuotaMinutes: 20, activeUsers: 2 };
  assert.equal(remainingMinutes(budget), 8);
  const exhausted = { dailyMinutes: 10, usedMinutes: 20, providerQuotaMinutes: 20, activeUsers: 2 };
  assert.equal(remainingMinutes(exhausted), 0);
  assert.equal(isBudgetExhausted(exhausted), true);
});

test("chunkMonologue splits into 45s chunks with IDs", () => {
  const chunks = chunkMonologue(120000, 45000);
  assert.equal(chunks.length, 3);
  assert.equal(chunks[0].chunkId, "chunk-0");
  assert.equal(chunks[2].endMs, 120000);
});

test("isBudgetExhausted false when budget remains", () => {
  const budget = { dailyMinutes: 10, usedMinutes: 1, providerQuotaMinutes: 10, activeUsers: 1 };
  assert.equal(isBudgetExhausted(budget), false);
});