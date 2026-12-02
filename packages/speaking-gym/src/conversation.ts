/**
 * Phòng nói AI — Conversation state (§6.10.2)
 *
 * Tách lượt 15–60s. Nén ngữ cảnh: chỉ 3–4 lượt gần nhất + tóm tắt cuộn.
 * Ngân sách phút nói AI công bằng. Hết ngân sách → chuyển kịch bản (không AI).
 */

export type ChatTurn = {
  role: "user" | "ai";
  text: string;
  /** chunk ID cho độc thoại dài */
  chunkId?: string;
};

export type ConversationState = {
  turns: ChatTurn[];
  /** tóm tắt cuộn, cập nhật mỗi ~6 lượt */
  rollingSummary: string;
  /** số lượt đã dùng */
  turnCount: number;
};

export type BudgetState = {
  /** tổng phút nói AI hôm nay (mục tiêu) */
  dailyMinutes: number;
  /** phút đã dùng */
  usedMinutes: number;
  /** quota nhà cung cấp còn lại (phút) */
  providerQuotaMinutes: number;
  /** số người đang hoạt động */
  activeUsers: number;
};

export function initConversation(): ConversationState {
  return { turns: [], rollingSummary: "", turnCount: 0 };
}

/** Thêm 1 lượt, giữ tối đa 4 lượt gần nhất + tóm tắt */
export function pushTurn(state: ConversationState, turn: ChatTurn, maxRecent = 4): ConversationState {
  const turns = [...state.turns, turn];
  const recent = turns.slice(-maxRecent);
  const older = turns.slice(0, Math.max(0, turns.length - maxRecent));
  const rollingSummary = older.length > 0
    ? `${state.rollingSummary} ${older.map((t) => t.text).join(" ")}`.trim().slice(-300)
    : state.rollingSummary;
  return { turns: recent, rollingSummary, turnCount: state.turnCount + 1 };
}

/** Ngữ cảnh gửi cho LLM: system ≤ ~300 token + 3–4 lượt gần nhất + tóm tắt */
export function buildContext(state: ConversationState, level = "HSK1"): string {
  const summary = state.rollingSummary ? `Tóm tắt: ${state.rollingSummary}\n` : "";
  const recent = state.turns.map((t) => `${t.role === "user" ? "Người học" : "AI"}: ${t.text}`).join("\n");
  return `Bạn là bạn luyện nói tiếng Trung kiên nhẫn. Cấp ${level}. Trả lời ngắn ≤ 40 chữ Hán, đúng cấp.\n${summary}${recent}`;
}

/** Phút nói AI còn lại hôm nay = quota ÷ số người, có sàn mục tiêu */
export function remainingMinutes(budget: BudgetState): number {
  if (budget.activeUsers <= 0) return budget.dailyMinutes;
  const perUser = budget.providerQuotaMinutes / budget.activeUsers;
  return Math.max(0, Math.min(budget.dailyMinutes, perUser) - budget.usedMinutes);
}

export function isBudgetExhausted(budget: BudgetState): boolean {
  return remainingMinutes(budget) <= 0;
}

/** Chia độc thoại dài thành đoạn 30–60s có chunk ID */
export function chunkMonologue(durationMs: number, chunkMs = 45000): Array<{ chunkId: string; startMs: number; endMs: number }> {
  const chunks: Array<{ chunkId: string; startMs: number; endMs: number }> = [];
  let start = 0;
  let idx = 0;
  while (start < durationMs) {
    const end = Math.min(durationMs, start + chunkMs);
    chunks.push({ chunkId: `chunk-${idx}`, startMs: start, endMs: end });
    start = end;
    idx++;
  }
  return chunks;
}