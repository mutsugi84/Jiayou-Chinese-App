export type ExamStatus = "ready" | "in_progress" | "submitting" | "submitted" | "scored_partial" | "complete" | "interrupted" | "expired";

export type ExamChoice = { id: string; text: string };
export type ExamQuestion = { id: string; prompt: string; choices: ExamChoice[]; answerId: string };
export type ExamSection = { id: string; title: string; questions: ExamQuestion[] };
export type ExamForm = {
  id: string;
  blueprintId: string;
  revision: number;
  durationMs: number;
  label: string;
  sections: ExamSection[];
  source: string;
  rights: string;
  hash: string;
};

export type ExamAttempt = {
  attemptId: string;
  formId: string;
  formRevision: number;
  formHash: string;
  status: ExamStatus;
  startedAt: number | null;
  submittedAt: number | null;
  expiresAt: number | null;
  answers: Record<string, string>;
};

export function validateFormVersion(form: ExamForm): { ok: true } | { ok: false; issues: string[] } {
  const issues: string[] = [];
  if (!form.id || !form.blueprintId || !Number.isInteger(form.revision) || form.revision < 1) issues.push("identity");
  if (!Number.isInteger(form.durationMs) || form.durationMs <= 0) issues.push("duration");
  if (!form.source || !form.rights || !form.hash) issues.push("source-rights-hash");
  if (!form.label.includes("Luyện tập mô phỏng")) issues.push("simulation-label");
  if (form.sections.length === 0) issues.push("sections");
  for (const section of form.sections) {
    if (section.questions.length === 0) issues.push(`empty:${section.id}`);
    for (const question of section.questions) {
      if (!question.choices.some((choice) => choice.id === question.answerId)) issues.push(`answer:${question.id}`);
    }
  }
  return issues.length ? { ok: false, issues } : { ok: true };
}

export function createExamAttempt(form: ExamForm, attemptId: string): ExamAttempt {
  if (validateFormVersion(form).ok === false) throw new Error("Invalid immutable exam form.");
  return {
    attemptId,
    formId: form.id,
    formRevision: form.revision,
    formHash: form.hash,
    status: "ready",
    startedAt: null,
    submittedAt: null,
    expiresAt: null,
    answers: {},
  };
}

export function startExam(attempt: ExamAttempt, form: ExamForm, now: number): ExamAttempt {
  if (attempt.status !== "ready") return attempt;
  if (attempt.formHash !== form.hash || attempt.formRevision !== form.revision) throw new Error("Form changed during attempt.");
  return { ...attempt, status: "in_progress", startedAt: now, expiresAt: now + form.durationMs };
}

export function saveExamAnswer(attempt: ExamAttempt, questionId: string, choiceId: string, now: number): ExamAttempt {
  if (attempt.status === "submitted" || attempt.status === "expired") return attempt;
  if (attempt.status !== "in_progress") return attempt;
  if (attempt.answers[questionId] !== undefined) return attempt;
  if (attempt.expiresAt !== null && now >= attempt.expiresAt) return expireExam(attempt, now);
  return { ...attempt, answers: { ...attempt.answers, [questionId]: choiceId } };
}

export function expireExam(attempt: ExamAttempt, now: number): ExamAttempt {
  if (attempt.status === "submitted" || attempt.status === "expired") return attempt;
  if (attempt.expiresAt === null || now < attempt.expiresAt) return attempt;
  return { ...attempt, status: "expired" };
}

export function submitExam(attempt: ExamAttempt, now: number): ExamAttempt {
  if (attempt.status === "submitted") return attempt;
  if (attempt.status === "expired") return attempt;
  if (attempt.expiresAt !== null && now >= attempt.expiresAt) return expireExam(attempt, now);
  return { ...attempt, status: "submitted", submittedAt: now };
}

export function scoreObjective(form: ExamForm, answers: Record<string, string>): {
  correct: number;
  total: number;
  label: "Tự chấm khách quan";
  predictedHskLevel: null;
} {
  const questions = form.sections.flatMap((section) => section.questions);
  return {
    correct: questions.filter((question) => answers[question.id] === question.answerId).length,
    total: questions.length,
    label: "Tự chấm khách quan",
    predictedHskLevel: null,
  };
}
