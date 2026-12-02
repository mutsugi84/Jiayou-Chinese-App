import type { IndexEntry, Sense } from "./types";

let indexPromise: Promise<IndexEntry[]> | undefined;
const senseCache = new Map<string, Sense>();

/** Danh mục rút gọn (công khai, tĩnh). Lỗi mạng thì trả mảng rỗng và cho phép thử lại lần sau. */
export function loadIndex(): Promise<IndexEntry[]> {
  indexPromise ??= fetch("/api/vocab/index", { signal: AbortSignal.timeout(8000) })
    .then(async (response) => {
      if (!response.ok) throw new Error("index");
      const value: { items?: IndexEntry[] } = await response.json();
      return Array.isArray(value.items) ? value.items : [];
    })
    .catch(() => { indexPromise = undefined; return [] as IndexEntry[]; });
  return indexPromise;
}

/** Tải đầy đủ các mục từ theo id (gộp theo lô 40, có bộ nhớ đệm). */
export async function loadSenses(ids: readonly string[]): Promise<Map<string, Sense>> {
  const missing = [...new Set(ids)].filter((id) => !senseCache.has(id) && !id.startsWith("custom-"));
  for (let offset = 0; offset < missing.length; offset += 40) {
    const batch = missing.slice(offset, offset + 40);
    try {
      const response = await fetch("/api/vocab/senses?ids=" + batch.join(","), { signal: AbortSignal.timeout(8000) });
      if (!response.ok) continue;
      const value: { senses?: Sense[] } = await response.json();
      for (const sense of value.senses ?? []) senseCache.set(sense.senseId, sense);
    } catch {
      // Để lần sau thử lại.
    }
  }
  return new Map(ids.flatMap((id) => { const sense = senseCache.get(id); return sense ? [[id, sense] as const] : []; }));
}
