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

/** Tra pinyin có dấu từng âm tiết của một chuỗi chữ Hán (bỏ dấu câu). Tiêm từ bên ngoài để gói này không phụ thuộc thư viện. */
export type PinyinOf = (hanzi: string) => string[];

const toneMarks: Record<string, [string, number]> = {};
for (const [plain, marks] of Object.entries({ a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", ü: "ǖǘǚǜ" })) {
  [...marks].forEach((mark, index) => { toneMarks[mark] = [plain, index + 1]; });
}

/** Tách âm tiết "lǎo" thành nền "lao" và thanh 3 (5 = thanh nhẹ). */
export function splitSyllable(syllable: string): { base: string; tone: number } {
  let tone = 5;
  const base = [...syllable.normalize("NFC").toLowerCase()].map((char) => {
    const mapped = toneMarks[char];
    if (!mapped) return char;
    tone = mapped[1];
    return mapped[0];
  }).join("");
  return { base, tone };
}

/** "lǎo shī" -> "lao3 shi1"; thanh nhẹ = 5; ü -> v. Dùng để kiểm pinyinNumeric. */
export function numericPinyin(written: string): string {
  return written.normalize("NFC").toLowerCase().split(/\s+/).filter(Boolean).map((syllable) => {
    const { base, tone } = splitSyllable(syllable);
    return base.replace(/ü/g, "v") + tone;
  }).join(" ");
}

/**
 * Chữ nhiều âm: thư viện tra cứu chọn một cách đọc, nhưng cách đọc khác theo nghĩa vẫn đúng.
 * Số là thanh điệu được chấp nhận thêm (5 = thanh nhẹ) cho âm tiết có chữ đó.
 */
export const alternateTones: Readonly<Record<string, readonly number[]>> = {
  教: [1, 4], 觉: [4, 2], 长: [3, 2], 好: [4, 3], 少: [4, 3], 为: [2, 4], 行: [2, 4], 重: [2, 4], 得: [5, 2, 3],
  了: [3, 5], 的: [5, 2, 4], 还: [2, 4], 干: [1, 4], 间: [1, 4], 中: [1, 4], 会: [4, 5], 传: [2, 4], 数: [3, 4],
};

/** So pinyin đã viết (các âm tiết cách nhau bằng dấu cách) với kết quả tra cứu. Cho phép biến điệu thanh 3,
 *  thanh nhẹ ở âm tiết thứ hai trở đi (xiè xie) và các cách đọc khác của chữ nhiều âm. */
export function pinyinMismatch(hanzi: string, written: string, pinyinOf: PinyinOf): string | null {
  const expected = pinyinOf(hanzi).map(splitSyllable);
  const given = written.normalize("NFC").toLowerCase().replace(/[.,!?;:。，！？；：、"'“”‘’…-]/g, " ").split(/\s+/).filter(Boolean).map(splitSyllable);
  if (expected.length !== given.length) {
    return `pinyin "${written}" có ${given.length} âm tiết nhưng "${hanzi}" có ${expected.length} (viết mỗi âm tiết cách nhau một dấu cách)`;
  }
  const han = [...hanzi].filter((char) => /\p{Script=Han}/u.test(char));
  for (let index = 0; index < expected.length; index++) {
    const want = expected[index];
    const have = given[index];
    if (want.base !== have.base) return `pinyin "${written}" sai âm tiết ${index + 1} (cần "${want.base}")`;
    if (want.tone === have.tone) continue;
    const thirdSandhi = want.tone === 3 && have.tone === 2 && expected[index + 1]?.tone === 3;
    const neutral = have.tone === 5 && index > 0;
    const alternate = han.length === expected.length && (alternateTones[han[index]] ?? []).includes(have.tone);
    if (!thirdSandhi && !neutral && !alternate) return `pinyin "${written}" sai thanh âm tiết ${index + 1} ("${want.base}" cần thanh ${want.tone}, đang ${have.tone})`;
  }
  return null;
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

const templateFrame = (hanzi: string, headword: string) => hanzi.split(headword).join("X");
const placeholderMnemonic = /^[a-züĀ-ɏ ]+\s=\s/iu;

function checkQuality(sense: LexemeSense): string[] {
  const issues: string[] = [];
  const id = sense.senseId;
  if (sense.examples.some((example) => example.hanzi === sense.headword)) issues.push(`${id}: ví dụ chỉ lặp lại đúng từ khóa, cần câu hoặc cụm thật`);
  if (sense.collocations.some((item) => item.hanzi === sense.headword)) issues.push(`${id}: collocation lặp lại đúng từ khóa`);
  if (sense.examples.some((example) => /\s\/\s/.test(example.vietnamese))) issues.push(`${id}: bản dịch ví dụ chứa " / " (chọn một cách dịch)`);
  if (sense.mnemonicVi && placeholderMnemonic.test(sense.mnemonicVi)) issues.push(`${id}: mnemonic chỉ lặp pinyin = nghĩa`);
  for (const example of sense.examples) {
    if (example.difficulty >= 2 && [...example.hanzi.replace(/[^\p{Script=Han}]/gu, "")].length < 3) issues.push(`${id}: ví dụ độ khó ${example.difficulty} quá ngắn ("${example.hanzi}")`);
  }
  return issues;
}

export function checkPhase2Vocab(vocab: Phase2Vocab, allowedHan: Set<string> = new Set(), pinyinOf?: PinyinOf): string[] {
  const issues: string[] = [];
  const frames = new Map<string, number>();
  const sentences = new Map<string, string>();
  
  const senseIds = vocab.senses.map(s => s.senseId);
  if (new Set(senseIds).size !== senseIds.length) {
    issues.push("senseId: duplicate values");
  }
  
  const sourceIds = new Set(vocab.sources.map(s => s.id));
  for (const sense of vocab.senses) {
    if (!sourceIds.has(sense.source)) {
      issues.push(`${sense.senseId}: unknown source`);
    }
    
    if (numericPinyin(sense.pinyin) !== sense.pinyinNumeric.toLowerCase().trim()) {
      issues.push(`${sense.senseId}: pinyinNumeric "${sense.pinyinNumeric}" không khớp pinyin "${sense.pinyin}" (cần "${numericPinyin(sense.pinyin)}")`);
    }
    if (pinyinOf) {
      const head = pinyinMismatch(sense.headword, sense.pinyin, pinyinOf);
      if (head) issues.push(`${sense.senseId}: headword ${head}`);
      for (const example of sense.examples) {
        const mismatch = pinyinMismatch(example.hanzi, example.pinyin, pinyinOf);
        if (mismatch) issues.push(`${sense.senseId}: ví dụ "${example.hanzi}" ${mismatch}`);
      }
      for (const item of [...sense.collocations, ...sense.chunks]) {
        const mismatch = pinyinMismatch(item.hanzi, item.pinyin, pinyinOf);
        if (mismatch) issues.push(`${sense.senseId}: cụm "${item.hanzi}" ${mismatch}`);
      }
    }
    issues.push(...checkQuality(sense));
    for (const example of sense.examples) {
      const frame = templateFrame(example.hanzi, sense.headword);
      frames.set(frame, (frames.get(frame) ?? 0) + 1);
      const owner = sentences.get(example.hanzi);
      if (owner && owner !== sense.senseId) issues.push(`${sense.senseId}: ví dụ "${example.hanzi}" trùng với ${owner}`);
      sentences.set(example.hanzi, sense.senseId);
    }
    issues.push(...checkExamplesProgressive(sense));
    issues.push(...checkHanziInScope(sense, allowedHan));
    issues.push(...checkImagesHaveAltLicense(sense));
    
    const exampleTexts = sense.examples.map(e => canonicalPinyin(e.hanzi + e.pinyin + e.vietnamese));
    if (new Set(exampleTexts).size !== exampleTexts.length) {
      issues.push(`${sense.senseId}: duplicate example content`);
    }
  }
  
  for (const [frame, count] of frames) {
    if (count > 4 && frame.length > 3) issues.push(`khuôn câu "${frame}" lặp ${count} lần (câu mẫu sinh tự động)`);
  }
  return issues;
}

const cardSchema = z.object({
  id: z.string().regex(/^custom-[a-f0-9]{12}$/),
  hanzi: z.string().trim().min(1).max(40),
  pinyin: z.string().trim().min(1).max(120),
  meaning: z.string().trim().min(1).max(200),
  example: z.string().trim().max(200).optional(),
  note: z.string().trim().max(500).optional(),
  createdAt: z.iso.datetime(),
}).strict();
export const customCardsBodySchema = z.object({
  scope: z.uuid(),
  cards: z.array(cardSchema).max(50),
  removed: z.array(z.string().regex(/^custom-[a-f0-9]{12}$/)).max(50).optional(),
}).strict();
