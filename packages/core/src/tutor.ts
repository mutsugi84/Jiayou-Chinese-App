export type TutorLesson = {
  id: string;
  sourceId: string;
  title: string;
  explanation: string;
  checkQuestion: string;
  acceptedAnswers: readonly string[];
};

const lessons: readonly TutorLesson[] = [
  {
    id: "greet",
    sourceId: "P1-greet",
    title: "Chào hỏi cơ bản",
    explanation: "你好 thường dùng để chào một người trong ngữ cảnh thân thiện; theo câu này, đáp lại bằng 你好 hoặc 你好!.",
    checkQuestion: "Bạn sẽ nói gì để chào một người bằng tiếng Trung?",
    acceptedAnswers: ["你好", "xin chào", "chào"],
  },
];

export function getTutorLesson(id: string): TutorLesson | null {
  return lessons.find((lesson) => lesson.id === id) ?? null;
}

export function gradeTutorCheck(answer: string, acceptedAnswers: readonly string[]): "matched" | "missed" {
  const normalized = answer.normalize("NFC").trim().toLowerCase().replace(/[!！。?？]/g, "").replace(/\s+/g, "");
  if (!normalized) return "missed";
  return acceptedAnswers.some((item) => item.normalize("NFC").trim().toLowerCase().replace(/[!！。?？]/g, "").replace(/\s+/g, "") === normalized) ? "matched" : "missed";
}

export function compactTutorContext(input: {
  sourceId: string;
  summary: string;
  turns: readonly unknown[];
}) {
  return {
    sourceId: input.sourceId,
    summary: input.summary.slice(0, 300),
    turnCount: input.turns.length,
  };
}
