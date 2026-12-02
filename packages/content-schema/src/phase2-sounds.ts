import { z } from "zod";

/** Dữ liệu phát âm nền (PRN) cho người Việt. Nguyên tắc: KHÔNG dạy "âm bồi"; so sánh với tiếng Việt chỉ là gợi ý tham chiếu có cảnh báo khác biệt. */

const text = z.string().trim().min(1);

export const soundExampleSchema = z.object({
  hanzi: text,
  pinyin: text,
  meaningVi: text,
}).strict();

export const soundDiagramSchema = z.object({
  file: z.string().regex(/^[a-z0-9-]+\.svg$/),
  altVi: text,
}).strict();

export const initialGroupSchema = z.enum([
  "môi",
  "đầu lưỡi giữa",
  "gốc lưỡi",
  "mặt lưỡi",
  "đầu lưỡi sau (cong lưỡi)",
  "đầu lưỡi trước",
]);

export const initialSchema = z.object({
  id: z.string().regex(/^[a-z]{1,2}$/),
  symbol: text,
  group: initialGroupSchema,
  aspirated: z.boolean().nullable(),
  descriptionVi: text,
  vietnameseNoteVi: text.optional(),
  examples: z.array(soundExampleSchema).min(2).max(3),
  diagram: soundDiagramSchema.optional(),
}).strict();

export const finalKindSchema = z.enum(["đơn", "kép", "mũi", "ü", "er", "i đặc biệt"]);

export const finalSchema = z.object({
  id: text,
  symbol: text,
  kind: finalKindSchema,
  descriptionVi: text,
  vietnameseNoteVi: text.optional(),
  commonErrorVi: text.optional(),
  examples: z.array(soundExampleSchema).max(4),
  diagram: soundDiagramSchema.optional(),
}).strict();

export const toneSchema = z.object({
  id: text,
  number: z.number().int().min(1).max(5),
  name: text,
  pitchContourVi: text,
  contour: z.array(z.number().int().min(1).max(5)).min(2).max(3),
  tipsVi: text,
  vietnameseNoteVi: text,
  examples: z.array(soundExampleSchema).min(3).max(4),
}).strict();

export const confusableItemSchema = z.object({
  pinyin: text,
  hanzi: text.optional(),
  meaningVi: text.optional(),
}).strict();

export const confusablePairSchema = z.object({
  id: text,
  label: text,
  items: z.array(confusableItemSchema).min(2),
  tipVi: text,
}).strict();

export const tonePairSchema = z.object({
  id: z.string().regex(/^[1-4]-[1-5]$/),
  tones: z.tuple([z.number().int().min(1).max(4), z.number().int().min(1).max(5)]),
  example: soundExampleSchema,
  noteVi: text.optional(),
}).strict();

export const sandhiNoteSchema = z.object({
  id: text,
  ruleVi: text,
  examples: z.array(soundExampleSchema).min(1),
}).strict();

export const spellingNoteSchema = z.object({
  id: text,
  symbol: text,
  textVi: text,
}).strict();

export const soundDrillSchema = z.object({
  id: text,
  kind: z.enum(["minimal-pair", "tone-pick"]),
  hanzi: text,
  prompt: text,
  choices: z.array(z.object({ id: text, label: text }).strict()).min(3).max(5),
  answerId: text,
  explanationVi: text,
}).strict();

export const soundsSchema = z.object({
  version: z.literal(1),
  source: z.literal("jiayou"),
  license: z.literal("Giữ toàn bộ bản quyền theo quyết định D8"),
  status: z.literal("auto-checked"),
  initials: z.array(initialSchema).length(21),
  spellingNotes: z.array(spellingNoteSchema),
  finals: z.array(finalSchema).min(30),
  tones: z.array(toneSchema).length(5),
  confusablePairs: z.array(confusablePairSchema).min(12),
  tonePairs: z.array(tonePairSchema).length(20),
  sandhiNotes: z.array(sandhiNoteSchema).min(3),
  drills: z.array(soundDrillSchema).length(12),
}).strict();

export type SoundExample = z.infer<typeof soundExampleSchema>;
export type SoundInitial = z.infer<typeof initialSchema>;
export type SoundFinal = z.infer<typeof finalSchema>;
export type SoundTone = z.infer<typeof toneSchema>;
export type SoundConfusablePair = z.infer<typeof confusablePairSchema>;
export type SoundTonePair = z.infer<typeof tonePairSchema>;
export type SoundDrill = z.infer<typeof soundDrillSchema>;
export type Sounds = z.infer<typeof soundsSchema>;
