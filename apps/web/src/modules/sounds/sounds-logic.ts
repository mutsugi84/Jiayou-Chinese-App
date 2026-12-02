import type { SoundDrill, SoundConfusablePair, Sounds } from "../../../../../packages/content-schema/src/phase2-sounds.ts";

/** Logic thuần cho giao diện phát âm: chấm bài nhận biết, sổ "âm tôi hay nhầm", gợi ý luyện lại. Không chạm DOM. */

export type NotebookKind = "initial" | "final" | "tone" | "pair" | "drill";
export type NotebookEntry = { key: string; kind: NotebookKind; refId: string; label: string; misses: number; at: string };

export const NOTEBOOK_KEY = "jiayou-sounds-notebook:1";
const MAX_ENTRIES = 200;
const kinds: readonly string[] = ["initial", "final", "tone", "pair", "drill"];

export const entryKey = (kind: NotebookKind, refId: string) => `${kind}:${refId}`;

/** id kebab-case hợp lệ cho nút báo lỗi: "ü" -> "v", "-i (z c s)" -> "i-z-c-s". */
export function slugId(prefix: string, raw: string): string {
  const body = raw.normalize("NFC").toLowerCase().replace(/ü/g, "v").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return body ? `${prefix}-${body}` : prefix;
}

export function parseNotebook(raw: string | null): NotebookEntry[] {
  if (!raw) return [];
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: NotebookEntry[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) continue;
    const { kind, refId, label, misses, at } = item as Record<string, unknown>;
    if (typeof kind !== "string" || !kinds.includes(kind) || typeof refId !== "string" || typeof label !== "string") continue;
    const key = entryKey(kind as NotebookKind, refId);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ key, kind: kind as NotebookKind, refId, label, misses: typeof misses === "number" && misses >= 0 ? Math.floor(misses) : 0, at: typeof at === "string" ? at : "" });
  }
  return out.slice(0, MAX_ENTRIES);
}

/** Thêm mục (hoặc cộng thêm một lần nhầm nếu đã có). Mục mới nhất đứng đầu. */
export function addEntry(list: readonly NotebookEntry[], kind: NotebookKind, refId: string, label: string, miss: boolean, now: Date): NotebookEntry[] {
  const key = entryKey(kind, refId);
  const existing = list.find((entry) => entry.key === key);
  const next: NotebookEntry = { key, kind, refId, label, misses: (existing?.misses ?? 0) + (miss ? 1 : 0), at: now.toISOString() };
  return [next, ...list.filter((entry) => entry.key !== key)].slice(0, MAX_ENTRIES);
}

export function removeEntry(list: readonly NotebookEntry[], key: string): NotebookEntry[] {
  return list.filter((entry) => entry.key !== key);
}

export function hasEntry(list: readonly NotebookEntry[], kind: NotebookKind, refId: string): boolean {
  return list.some((entry) => entry.key === entryKey(kind, refId));
}

export type DrillResult = { correct: boolean; answerLabel: string; chosenLabel: string };

export function gradeDrill(drill: SoundDrill, choiceId: string): DrillResult | null {
  const chosen = drill.choices.find((choice) => choice.id === choiceId);
  const answer = drill.choices.find((choice) => choice.id === drill.answerId);
  if (!chosen || !answer) return null;
  return { correct: chosen.id === answer.id, answerLabel: answer.label, chosenLabel: chosen.label };
}

const tokens = (label: string) => label.toLowerCase().split(/[\s/,()]+/).map((part) => part.replace(/^-+|-+$/g, "")).filter(Boolean);

/** Nhóm dễ lẫn liên quan tới một mục trong sổ, để gợi ý luyện lại đúng chỗ. */
export function relatedPairs(sounds: Pick<Sounds, "confusablePairs" | "drills" | "tones">, entry: Pick<NotebookEntry, "kind" | "refId">): SoundConfusablePair[] {
  const { confusablePairs } = sounds;
  if (entry.kind === "pair") return confusablePairs.filter((pair) => pair.id === entry.refId);
  if (entry.kind === "initial" || entry.kind === "final") {
    const id = entry.refId.replace(/^-i \(.*\)$/, "i").toLowerCase();
    return confusablePairs.filter((pair) => tokens(pair.label).includes(id) || pair.id.split("-").includes(id));
  }
  if (entry.kind === "tone") {
    const tone = sounds.tones.find((item) => item.id === entry.refId);
    return tone ? confusablePairs.filter((pair) => pair.id.startsWith("tone-") && pair.label.includes(`thanh ${tone.number}`)) : [];
  }
  const drill = sounds.drills.find((item) => item.id === entry.refId);
  if (!drill) return [];
  const byChar = confusablePairs.filter((pair) => pair.items.some((item) => item.hanzi !== undefined && [...drill.hanzi].includes(item.hanzi)));
  if (byChar.length) return byChar;
  return drill.kind === "tone-pick" ? confusablePairs.filter((pair) => pair.id.startsWith("tone-")) : [];
}

/** Từ ngắn (từ 2 chữ Hán trở lên) lấy từ các ví dụ đã kiểm, không trùng. */
export function shortWords(sounds: Pick<Sounds, "initials" | "finals">) {
  const seen = new Set<string>();
  const out: Array<{ hanzi: string; pinyin: string; meaningVi: string }> = [];
  for (const group of [...sounds.initials, ...sounds.finals]) {
    for (const example of group.examples) {
      if ([...example.hanzi].length < 2 || seen.has(example.hanzi)) continue;
      seen.add(example.hanzi);
      out.push(example);
    }
  }
  return out;
}

/** Toạ độ SVG cho đường cao độ: contour là bậc 1-5, bậc 5 ở trên cùng. */
export function contourPoints(contour: readonly number[], width = 120, height = 80, pad = 14): Array<[number, number]> {
  const n = contour.length;
  return contour.map((level, index) => {
    const x = n === 1 ? width / 2 : pad + (index * (width - 2 * pad)) / (n - 1);
    const y = height - pad - ((level - 1) * (height - 2 * pad)) / 4;
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  });
}
