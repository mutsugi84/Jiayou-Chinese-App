export type HskLevel = "HSK1" | "HSK2" | "HSK3";
export type HskPlanInput = { level: HskLevel; goalMinutes: number; examDate: string | null; timezone: string; offDays: readonly string[]; now: string };
export type HskPlanBlock = { skill: "听" | "读" | "说" | "写"; label: "Nghe" | "Đọc" | "Nói" | "Viết"; minutes: number };
export type HskPlan = { policyVersion: "jiayou-hsk-plan-v1"; level: HskLevel; totalMinutes: number; timezone: string; examDate: string | null; offDays: readonly string[]; blocks: HskPlanBlock[]; startsAt: string };

export function buildHskPlan(input: HskPlanInput): HskPlan {
  if (!Number.isInteger(input.goalMinutes) || input.goalMinutes < 10) throw new Error("goalMinutes must be at least 10.");
  if (!input.timezone || (input.timezone !== "UTC" && !/^[A-Za-z]+(?:\/[A-Za-z_-]+)+$/.test(input.timezone))) throw new Error("timezone is invalid.");
  if (input.examDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(input.examDate)) throw new Error("examDate is invalid.");
  const weights = input.level === "HSK1" ? [0.30, 0.30, 0.20, 0.20] : input.level === "HSK2" ? [0.30, 0.30, 0.25, 0.15] : [0.25, 0.35, 0.25, 0.15];
  const raw = weights.map((weight) => input.goalMinutes * weight);
  const minimum = input.goalMinutes >= 20 ? 5 : 1;
  const floors = raw.map((value) => Math.max(minimum, Math.floor(value)));
  if (floors.reduce((sum, value) => sum + value, 0) > input.goalMinutes) {
    const excess = floors.reduce((sum, value) => sum + value, 0) - input.goalMinutes;
    for (let index = floors.length - 1; index >= 0 && excess > 0; index--) {
      const removable = floors[index] - minimum;
      const remove = Math.min(removable, excess);
      floors[index] -= remove;
    }
  }
  const remaining = input.goalMinutes - floors.reduce((sum, value) => sum + value, 0);
  const remainders = raw.map((value, index) => ({ index, remainder: value - floors[index] })).sort((a, b) => b.remainder - a.remainder);
  for (const item of remainders.slice(0, remaining)) floors[item.index]++;
  const labels: readonly ["Nghe", "Đọc", "Nói", "Viết"] = ["Nghe", "Đọc", "Nói", "Viết"];
  const skills: readonly ["听", "读", "说", "写"] = ["听", "读", "说", "写"];
  return {
    policyVersion: "jiayou-hsk-plan-v1",
    level: input.level,
    totalMinutes: input.goalMinutes,
    timezone: input.timezone,
    examDate: input.examDate,
    offDays: [...input.offDays],
    blocks: floors.map((minutes, index) => ({ skill: skills[index], label: labels[index], minutes })),
    startsAt: input.now,
  };
}
