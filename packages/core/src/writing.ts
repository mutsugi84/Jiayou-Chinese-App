export type WritingReport = {
  label: "Tự kiểm checklist";
  hanziCount: number;
  complete: boolean;
  needsAi: false;
  checklist: readonly ["Mục tiêu rõ", "Người nhận phù hợp", "Giữ giọng phù hợp", "Không bỏ ý chính"];
};

export function gradeWritingDraft(draft: string, genre: "message" | "email" | "essay"): WritingReport {
  const hanziCount = (draft.match(/\p{Script=Han}/gu) ?? []).length;
  const complete = draft.trim().length >= 20 && hanziCount >= 8 && ["message", "email", "essay"].includes(genre);
  return {
    label: "Tự kiểm checklist",
    hanziCount,
    complete,
    needsAi: false,
    checklist: ["Mục tiêu rõ", "Người nhận phù hợp", "Giữ giọng phù hợp", "Không bỏ ý chính"],
  };
}

export function translationRubric(): readonly ["meaning", "tone", "terminology", "omission"] {
  return ["meaning", "tone", "terminology", "omission"];
}

export function scoreTranslation(answer: { meaning: boolean; tone: boolean; terminology: boolean; omission: boolean }) {
  return {
    complete: answer.meaning && answer.tone && answer.terminology && answer.omission,
    label: "Tự chấm theo rubric",
  };
}
