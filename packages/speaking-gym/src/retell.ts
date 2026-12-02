/**
 * Kể lại 3 câu (Retell) — §6.10, P11
 *
 * Sau bài nghe/đọc: tự nói điều vừa xem → tự nghe lại → checklist rubric.
 * Nhãn: Tự đánh giá. KHÔNG chấm điểm.
 */

export type RetellRubricItem = {
  id: string;
  label: string;
};

export type RetellState = {
  /** số câu đã tự nói (mục tiêu 3) */
  spokenCount: number;
  /** các mục rubric đã tự tick */
  checked: Record<string, boolean>;
  completed: boolean;
};

export const DEFAULT_RETELL_RUBRIC: RetellRubricItem[] = [
  { id: "main-idea", label: "Tôi nói được ý chính." },
  { id: "details", label: "Tôi thêm được 1–2 chi tiết." },
  { id: "clear", label: "Tôi nói rõ ràng, không vội." },
];

export function initRetell(target = 3): RetellState {
  return { spokenCount: 0, checked: {}, completed: target <= 0 };
}

export function recordSpoken(state: RetellState, target = 3): RetellState {
  const next = Math.min(target, state.spokenCount + 1);
  return { ...state, spokenCount: next, completed: next >= target };
}

export function toggleRubric(state: RetellState, itemId: string): RetellState {
  return { ...state, checked: { ...state.checked, [itemId]: !state.checked[itemId] } };
}

export function rubricProgress(state: RetellState, rubric: RetellRubricItem[]): number {
  if (rubric.length === 0) return 0;
  const done = rubric.filter((item) => state.checked[item.id]).length;
  return done / rubric.length;
}