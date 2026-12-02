/** Tìm kiếm từ điển: Hán tự, pinyin có dấu/số/trần, tiếng Việt có/không dấu, Hán–Việt. Hàm thuần. */
import type { IndexEntry } from "./types.ts";

/** "Lǎo shī" -> "lao shi"; bỏ dấu thanh, ü -> u, bỏ số thanh và khoảng trắng. */
export function plainPinyin(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/ü/g, "u").replace(/[0-9]/g, "").replace(/[^a-z]/g, "");
}

/** Bỏ dấu tiếng Việt: "Giáo viên" -> "giao vien". đ -> d. */
export function plainVietnamese(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase().replace(/\s+/g, " ").trim();
}

export type SearchHit = { entry: IndexEntry; rank: number };

/**
 * Xếp hạng (số nhỏ = chính xác hơn): 0 khớp đúng chữ Hán, 1 khớp đúng pinyin/Hán–Việt/nghĩa,
 * 2 bắt đầu bằng, 3 có chứa. Hạng bằng nhau giữ nguyên thứ tự trong danh mục.
 */
export function searchIndex(entries: readonly IndexEntry[], query: string, limit = 30): SearchHit[] {
  const raw = query.trim();
  if (!raw) return [];
  const han = /\p{Script=Han}/u.test(raw);
  const pinyinQuery = plainPinyin(raw);
  const viQuery = plainVietnamese(raw);
  const hits: SearchHit[] = [];
  for (const entry of entries) {
    let rank = Infinity;
    if (han) {
      if (entry.headword === raw) rank = 0;
      else if (entry.headword.startsWith(raw) || raw.startsWith(entry.headword)) rank = 2;
      else if (entry.headword.includes(raw) || raw.includes(entry.headword)) rank = 3;
    } else {
      const pinyin = plainPinyin(entry.pinyin);
      const meaning = plainVietnamese(entry.meaning);
      const hanViet = entry.hanViet ? plainVietnamese(entry.hanViet) : "";
      const meanings = meaning.split(/[;,]\s*/);
      if (pinyinQuery && pinyin === pinyinQuery) rank = Math.min(rank, 1);
      if (viQuery && (meanings.includes(viQuery) || hanViet === viQuery)) rank = Math.min(rank, 1);
      if (pinyinQuery && pinyin.startsWith(pinyinQuery) && pinyinQuery.length >= 2) rank = Math.min(rank, 2);
      if (viQuery.length >= 2 && (meaning.startsWith(viQuery) || hanViet.startsWith(viQuery))) rank = Math.min(rank, 2);
      if (viQuery.length >= 2 && (meaning.includes(viQuery) || hanViet.includes(viQuery))) rank = Math.min(rank, 3);
      if (pinyinQuery.length >= 3 && pinyin.includes(pinyinQuery)) rank = Math.min(rank, 3);
    }
    if (Number.isFinite(rank)) hits.push({ entry, rank });
  }
  return hits.sort((a, b) => a.rank - b.rank).slice(0, limit);
}
