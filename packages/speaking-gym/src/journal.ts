/**
 * Nhật ký nói (Speaking journal) — §6.10
 *
 * Ghi âm riêng tư, nghe lại theo tuần, so 1 tiêu chí; xóa từng bản.
 * Nhãn: Tự đánh giá. Lưu cục bộ, không upload ngầm.
 */

export type JournalEntry = {
  id: string;
  createdAt: number;
  /** thời lượng (ms) */
  durationMs: number;
  /** tiêu chí tự đánh giá đã chọn */
  criterion: string;
  /** ghi chú tự đánh giá (tùy chọn) */
  note: string;
};

export const JOURNAL_CRITERIA = [
  "Độ rõ",
  "Ngữ điệu",
  "Tốc độ",
  "Từ vựng",
] as const;

export function createEntry(
  id: string,
  durationMs: number,
  criterion: string,
  note = "",
  createdAt = Date.now(),
): JournalEntry {
  return { id, createdAt, durationMs, criterion, note };
}

export function addEntry(entries: readonly JournalEntry[], entry: JournalEntry): JournalEntry[] {
  return [entry, ...entries];
}

export function removeEntry(entries: readonly JournalEntry[], id: string): JournalEntry[] {
  return entries.filter((entry) => entry.id !== id);
}

/** Lọc các bản ghi trong tuần (7 ngày) gần nhất */
export function entriesThisWeek(entries: readonly JournalEntry[], now = Date.now()): JournalEntry[] {
  const cutoff = now - 7 * 24 * 60 * 60 * 1000;
  return entries.filter((entry) => entry.createdAt >= cutoff);
}

export function formatDuration(ms: number): string {
  const totalSec = Math.round(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}