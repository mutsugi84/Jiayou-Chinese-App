import type { Phase2Vocab } from "@jiayou/content-schema/phase2-content";

export type Sense = Phase2Vocab["senses"][0];

let vocabCache: { senses: Sense[]; sensesById: Map<string, Sense> } | null = null;

export function setVocab(senses: Sense[]) {
  const sensesById = new Map(senses.map(s => [s.senseId, s]));
  vocabCache = { senses, sensesById };
}

export function getSense(senseId: string): Sense | undefined {
  return vocabCache?.sensesById.get(senseId);
}

export function searchVocab(query: string): Sense[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return vocabCache?.senses.filter(sense => 
    [sense.headword, sense.meaningVi, sense.pinyin, sense.hanViet ?? ""].some(v => v.toLowerCase().includes(q))
  ) ?? [];
}

export const senses: Sense[] = [];