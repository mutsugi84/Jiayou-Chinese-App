import { buildPlan } from "@jiayou/core";
export { reviewAfter } from "@jiayou/core";

export const steps = ["listen", "words", "character", "speak", "write", "transfer"] as const;
export const stepLabels = ["Nghe hội thoại", "Tra và ôn cụm từ", "Luyện chữ", "Tập nói", "Viết yêu cầu", "Thử tình huống mới"];
export const goals = [
  { id: "communication", label: "Giao tiếp hằng ngày" },
  { id: "travel", label: "Đi du lịch" },
  { id: "foundation", label: "Xây nền tiếng Trung" },
] as const;

export type Goal = (typeof goals)[number]["id"];
export type Checkpoint = { id: string; revision: number; step: number; writing: string; scriptAnswer: string };
export type Profile = {
  goal: Goal | "";
  minutes: 10;
  checkpoint: Checkpoint | null;
  reviews: Record<string, { dueAt: number; rounds: number }>;
};

export const emptyProfile: Profile = { goal: "", minutes: 10, checkpoint: null, reviews: {} };

export function planFor(goal: Goal, minutes: 10) {
  const emphasis: Record<Goal, string> = {
    communication: "Tập nói yêu cầu trọn câu và xác nhận đúng món.",
    travel: "Chú ý số lượng, giá và cách đổi món khi cần.",
    foundation: "Ôn lượng từ 杯, 碗 và phân biệt 一 với 两.",
  };
  return buildPlan(goal, minutes, { title: "Gọi món", explanations: emphasis, blocks: [
    { label: "Nghe và tra cụm từ", minutes: 4 },
    { label: "Luyện chữ, nói và viết", minutes: 4 },
    { label: "Tình huống mới và phản hồi", minutes: 2 },
  ] });
}
