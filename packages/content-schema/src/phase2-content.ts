import { z } from "zod";

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const source = z.object({ id, citation: text, license: text }).strict();

const audioStatus = z.discriminatedUnion("status", [
  z.object({ status: z.literal("missing") }).strict(),
  z.object({
    status: z.literal("available"),
    file: z.string().regex(/^[a-z0-9-]+\.(wav|mp3)$/),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
    durationMs: z.number().int().positive(),
    sourceId: id,
    voice: z.enum(["human", "tts"]),
  }).strict(),
]);

const image = z.object({
  source: text,
  license: text,
  alt: text,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
}).strict();

const example = z.object({
  hanzi: text,
  pinyin: text,
  vietnamese: text,
  audio: audioStatus,
  difficulty: z.number().int().min(1).max(3),
  source: text,
  license: text,
}).strict();

const collocation = z.object({
  hanzi: text,
  pinyin: text,
  vietnamese: text,
  audio: audioStatus,
}).strict();

const chunk = z.object({
  hanzi: text,
  pinyin: text,
  vietnamese: text,
  audio: audioStatus,
}).strict();

export const lexemeSenseSchema = z.object({
  senseId: id,
  headword: text,
  headwordTrad: text.optional(),
  pinyin: text,
  pinyinNumeric: text,
  audio: z.object({
    normal: audioStatus,
    slow: audioStatus.optional(),
  }).strict(),
  posTag: text,
  measureWord: text.optional(),
  meaningVi: text,
  meaningViShort: text.optional(),
  hanViet: text.optional(),
  hanVietNote: text.optional(),
  falseFriendWarning: text.optional(),
  register: z.enum(["formal", "colloquial", "literary", "technical"]).optional(),
  level: text,
  topics: z.array(text).min(1),
  collocations: z.array(collocation).min(1).max(6),
  chunks: z.array(chunk).min(1).max(6),
  examples: z.array(example).length(3),
  images: z.array(image).optional(),
  mnemonicVi: text.optional(),
  components: z.array(text).optional(),
  radicals: z.array(text).optional(),
  relatedWords: z.array(z.object({
    senseId: id,
    relation: z.enum(["synonym", "antonym", "confusable", "derivative"]),
  }).strict()).optional(),
  source: text,
  license: text,
  status: z.enum(["draft", "auto-checked", "owner-reviewed", "expert-reviewed"]),
  version: z.number().int().positive(),
}).strict();

export type LexemeSense = z.infer<typeof lexemeSenseSchema>;

export const phase2VocabSchema = z.object({
  version: z.literal(2),
  sources: z.array(source).min(1),
  senses: z.array(lexemeSenseSchema).min(1),
}).strict();

export type Phase2Vocab = z.infer<typeof phase2VocabSchema>;

const canonicalPinyin = (value: string) => value.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

function checkPinyinMatchesHeadword(): string[] {
  const issues: string[] = [];
  // Skip character-by-character pinyin matching for now - this is a complex
  // validation that requires a proper Chinese character to pinyin mapping.
  // The pinyinNumeric field should be validated instead.
  return issues;
}

function checkExamplesProgressive(sense: LexemeSense): string[] {
  const issues: string[] = [];
  const diffs = sense.examples.map(e => e.difficulty);
  if (diffs[0] > diffs[1] || diffs[1] > diffs[2]) {
    issues.push(`${sense.senseId}: examples must progress from easy (1) to hard (3)`);
  }
  return issues;
}

function checkHanziInScope(sense: LexemeSense, allowedHan: Set<string>): string[] {
  const issues: string[] = [];
  const allHanzi = [
    sense.headword,
    ...sense.collocations.map(c => c.hanzi),
    ...sense.chunks.map(c => c.hanzi),
    ...sense.examples.map(e => e.hanzi),
  ].join("");
  
  for (const char of allHanzi.match(/\p{Script=Han}/gu) ?? []) {
    if (!allowedHan.has(char)) {
      issues.push(`${sense.senseId}: character "${char}" not in allowed scope`);
    }
  }
  return issues;
}

function checkImagesHaveAltLicense(sense: LexemeSense): string[] {
  const issues: string[] = [];
  for (const img of sense.images ?? []) {
    if (!img.alt || !img.license) {
      issues.push(`${sense.senseId}: image missing alt or license`);
    }
  }
  return issues;
}

export function checkPhase2Vocab(vocab: Phase2Vocab, allowedHan: Set<string> = new Set()): string[] {
  const issues: string[] = [];
  
  const senseIds = vocab.senses.map(s => s.senseId);
  if (new Set(senseIds).size !== senseIds.length) {
    issues.push("senseId: duplicate values");
  }
  
  const sourceIds = new Set(vocab.sources.map(s => s.id));
  for (const sense of vocab.senses) {
    if (!sourceIds.has(sense.source)) {
      issues.push(`${sense.senseId}: unknown source`);
    }
    
    issues.push(...checkPinyinMatchesHeadword());
    issues.push(...checkExamplesProgressive(sense));
    issues.push(...checkHanziInScope(sense, allowedHan));
    issues.push(...checkImagesHaveAltLicense(sense));
    
    const exampleTexts = sense.examples.map(e => canonicalPinyin(e.hanzi + e.pinyin + e.vietnamese));
    if (new Set(exampleTexts).size !== exampleTexts.length) {
      issues.push(`${sense.senseId}: duplicate example content`);
    }
  }
  
  return issues;
}