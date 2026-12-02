/** "Chỗ vướng": từ người học vừa mở xem, làm sai hoặc đánh dấu mà chưa lưu. Chỉ nằm trên máy. */
export type StickySource = "lookup" | "wrong" | "mark";
export type StickyEntry = { senseId: string; source: StickySource; at: string };

const key = "jiayou-sticky:1";
const dismissedKey = "jiayou-sticky-dismissed:1";
const maxAgeMs = 14 * 86_400_000;
const maxEntries = 60;
export const stickyChanged = "jiayou:sticky";

function read<T>(name: string, fallback: T): T {
  try { const raw = localStorage.getItem(name); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
}
function write(name: string, value: unknown) {
  try { localStorage.setItem(name, JSON.stringify(value)); window.dispatchEvent(new Event(stickyChanged)); } catch { /* không lưu được: bỏ qua, không làm hỏng việc học */ }
}

export function recordSticky(senseId: string, source: StickySource, now: Date = new Date()) {
  const entries = read<StickyEntry[]>(key, []).filter((entry) => entry.senseId !== senseId);
  entries.push({ senseId, source, at: now.toISOString() });
  write(key, entries.slice(-maxEntries));
}

/** Danh sách mới nhất trước, bỏ mục quá 14 ngày, đã bỏ qua hoặc đã lưu. */
export function readSticky(saved: ReadonlySet<string>, now: Date = new Date()): StickyEntry[] {
  const dismissed = new Set(read<string[]>(dismissedKey, []));
  return read<StickyEntry[]>(key, [])
    .filter((entry) => now.getTime() - new Date(entry.at).getTime() <= maxAgeMs && !dismissed.has(entry.senseId) && !saved.has(entry.senseId))
    .sort((a, b) => b.at.localeCompare(a.at));
}

export function dismissSticky(senseId: string) {
  write(dismissedKey, [...new Set([...read<string[]>(dismissedKey, []), senseId])].slice(-200));
}
