import { NextResponse } from "next/server";
import { createAiRouter, loadAiProviderConfig, MockProvider } from "@jiayou/ai-router";
import { buildContext, initConversation, remainingMinutes, isBudgetExhausted, type BudgetState, type ChatTurn } from "@jiayou/speaking-gym/conversation";

export const runtime = "nodejs";

const replySchema = {
  safeParse(value: unknown) {
    if (!value || typeof value !== "object") return { success: false as const, error: new Error("Invalid") };
    const v = value as Record<string, unknown>;
    if (typeof v.text !== "string" || v.text.length === 0 || v.text.length > 120) {
      return { success: false as const, error: new Error("Invalid text") };
    }
    return { success: true as const, data: { text: v.text } };
  },
};

export async function POST(request: Request) {
  let body: { turns?: ChatTurn[]; level?: string; budget?: BudgetState };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID_REQUEST", error: "Body không hợp lệ." }, { status: 400 });
  }

  const level = body.level ?? "HSK1";
  const budget: BudgetState = body.budget ?? { dailyMinutes: 10, usedMinutes: 0, providerQuotaMinutes: 10, activeUsers: 1 };

  // Hết ngân sách → không chặn học: chuyển kịch bản
  if (isBudgetExhausted(budget)) {
    return NextResponse.json({ ok: false, code: "QUOTA", error: "Hết phút nói AI hôm nay.", fallback: "branch" });
  }

  const config = loadAiProviderConfig(process.env);
  const router = createAiRouter({
    providers: config.aiEnabled ? [] : [new MockProvider({ text: "你好! 你今天想聊什么?" })],
    aiEnabled: true,
  });

  const state = (body.turns && body.turns.length > 0)
    ? { turns: body.turns.slice(-4), rollingSummary: "", turnCount: body.turns.length }
    : initConversation();

  const context = buildContext(state, level);
  const result = await router.generate({
    task: "reply",
    input: { context, level },
    schema: replySchema,
    timeoutMs: 8000,
  });

  if (!result.ok) {
    const fallback = result.code === "QUOTA" || result.code === "AI_OFF" || result.code === "NO_PROVIDER" ? "branch" : "retry";
    return NextResponse.json({ ok: false, code: result.code, error: result.error, fallback });
  }

  const usedMinutes = budget.usedMinutes + 0.5; // mỗi lượt ~30s
  return NextResponse.json({
    ok: true,
    text: result.value.text,
    provider: result.provider,
    mock: result.mock,
    remainingMinutes: remainingMinutes({ ...budget, usedMinutes }),
    label: "AI nhận xét, có thể sai",
  });
}