/**
 * Speaking Gym Labels (P3-4, §6.10)
 *
 * Nhãn hiển thị đúng nghĩa — KHÔNG gọi là "điểm phát âm".
 * Chỉ "Đo được" khi có đo thật (đường cao độ + độ dài).
 */

export type ShadowingLabel = "Đo được" | "Chưa đo được";
export type ReflexLabel = "Đã thử" | "Chưa thử";
export type DataSufficiency = "Đo được" | "Chưa đủ dữ liệu để góp ý phát âm";

export const SHADOWING_LABELS: Record<ShadowingLabel, string> = {
  "Đo được": "Đo được",
  "Chưa đo được": "Chưa đo được",
};

export const REFLEX_LABELS: Record<ReflexLabel, string> = {
  "Đã thử": "Đã thử",
  "Chưa thử": "Chưa thử",
};

export const DATA_SUFFICIENCY_LABELS: Record<DataSufficiency, string> = {
  "Đo được": "Đo được",
  "Chưa đủ dữ liệu để góp ý phát âm": "Chưa đủ dữ liệu để góp ý phát âm",
};

/** Ngưỡng khoảng cách (semitone) để coi là "gần mẫu" */
export const SHADOWING_DISTANCE_THRESHOLD = 2.0;

export function shadowingLabel(distance: number): ShadowingLabel {
  return distance <= SHADOWING_DISTANCE_THRESHOLD ? "Đo được" : "Chưa đo được";
}

export function dataSufficiencyLabel(hasReliablePitch: boolean): DataSufficiency {
  return hasReliablePitch ? "Đo được" : "Chưa đủ dữ liệu để góp ý phát âm";
}