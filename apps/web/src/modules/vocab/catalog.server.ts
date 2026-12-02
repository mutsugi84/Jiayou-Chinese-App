import "server-only";
import { phase2VocabSchema } from "@jiayou/content-schema/phase2-content";
import v1 from "../../../../../content/zh/phase2/vocab-hsk1-1.json";
import v2 from "../../../../../content/zh/phase2/vocab-hsk1-2.json";
import v3 from "../../../../../content/zh/phase2/vocab-hsk1-3.json";
import v4 from "../../../../../content/zh/phase2/vocab-hsk1-4.json";
import v5 from "../../../../../content/zh/phase2/vocab-hsk1-5.json";
import v6 from "../../../../../content/zh/phase2/vocab-hsk1-6.json";
import imageManifest from "../../../../../content/zh/phase2/images-hsk1.json";
import type { IndexEntry, Sense, SenseImage } from "./types";

// Nhập JSON tĩnh để bộ đóng gói đưa dữ liệu vào bản build (không đọc đĩa lúc chạy).
const files = [v1, v2, v3, v4, v5, v6].map((file) => phase2VocabSchema.parse(file));
const images = new Map<string, SenseImage>(
  (imageManifest.images as Array<SenseImage & { senseId: string }>).map(({ senseId, ...image }) => [senseId, image]),
);

export const sources = [...new Map(files.flatMap((file) => file.sources).map((source) => [source.id, source])).values()];

export const senses: Sense[] = files.flatMap((file) => file.senses).map((sense) => {
  const image = images.get(sense.senseId);
  return image ? { ...sense, image } : sense;
});

const byId = new Map(senses.map((sense) => [sense.senseId, sense]));

export function getSense(senseId: string): Sense | undefined {
  return byId.get(senseId);
}

export function getSensesByIds(ids: readonly string[]): Sense[] {
  return ids.flatMap((id) => { const sense = byId.get(id); return sense ? [sense] : []; });
}

export const vocabIndex: IndexEntry[] = senses.map((sense) => ({
  senseId: sense.senseId,
  headword: sense.headword,
  pinyin: sense.pinyin,
  meaning: sense.meaningViShort ?? sense.meaningVi,
  hanViet: sense.hanViet,
  topics: sense.topics,
  level: sense.level,
  hasImage: byId.get(sense.senseId)?.image !== undefined,
  status: sense.status,
}));
