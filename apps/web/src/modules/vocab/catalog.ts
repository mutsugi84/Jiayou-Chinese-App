import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { phase2VocabSchema, type Phase2Vocab } from "@jiayou/content-schema/phase2-content";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const phase2Dir = path.join(__dirname, "..", "..", "..", "..", "content", "zh", "phase2");

let vocabCache: { senses: Phase2Vocab["senses"]; sensesById: Map<string, Phase2Vocab["senses"][0]>; sources: Phase2Vocab["sources"] } | null = null;

function loadVocab() {
  const files = fs.readdirSync(phase2Dir)
    .filter(f => f.startsWith("vocab-hsk1-") && f.endsWith(".json"))
    .sort();
  
  const allSenses: Phase2Vocab["senses"] = [];
  const sources: Phase2Vocab["sources"] = [];
  
  for (const file of files) {
    const raw = fs.readFileSync(path.join(phase2Dir, file), "utf8");
    const vocab = phase2VocabSchema.parse(JSON.parse(raw));
    allSenses.push(...vocab.senses);
    sources.push(...vocab.sources);
  }
  
  const sensesById = new Map(allSenses.map(s => [s.senseId, s]));
  const uniqueSources = Array.from(new Map(sources.map(s => [s.id, s])).values());
  
  return { senses: allSenses, sensesById, sources: uniqueSources };
}

export function getVocab() {
  if (!vocabCache) vocabCache = loadVocab();
  return vocabCache;
}

export function getSense(senseId: string) {
  return getVocab().sensesById.get(senseId);
}

export function searchVocab(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return getVocab().senses.filter(sense => 
    [sense.headword, sense.meaningVi, sense.pinyin, sense.hanViet ?? ""].some(v => v.toLowerCase().includes(q))
  );
}

export const { senses, sensesById, sources } = getVocab();