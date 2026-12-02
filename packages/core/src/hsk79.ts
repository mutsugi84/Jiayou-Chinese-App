export type Hsk79Form = { id: string; revision: number; label: string; sections: readonly string[]; source: string; rights: string; hash: string };
export function validateHsk79Form(form: Hsk79Form): { ok: true } | { ok: false; issues: readonly string[] } {
  const required = ["listening", "reading", "writing", "translation", "speaking"];
  const issues: string[] = [];
  if (form.sections.length !== 5 || required.some((section) => !form.sections.includes(section))) issues.push("five-sections");
  if (!form.id || !form.source || !form.rights || !form.hash) issues.push("immutability");
  if (!form.label.includes("Luyện tập mô phỏng")) issues.push("simulation-label");
  return issues.length ? { ok: false, issues } : { ok: true };
}
export function scoreForm5(form: Hsk79Form, answers: Record<string, number>) {
  void validateHsk79Form(form);
  return { total: Object.values(answers).reduce((sum, value) => sum + value, 0), sections: { ...answers }, predictedLevel: null, label: "Điểm thô mô phỏng" };
}
