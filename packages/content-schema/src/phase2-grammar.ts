import { z } from "zod";

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);

export const grammarFunctions = [
  "statement", "negation", "question", "possession", "location", "desire",
  "ability", "time", "quantity", "comparison", "politeness", "word-order",
] as const;

const example = z.object({ hanzi: text, pinyin: text, vietnamese: text }).strict();

const mistake = z.object({
  wrong: z.object({ hanzi: text, pinyin: text.optional() }).strict(),
  right: z.object({ hanzi: text, pinyin: text }).strict(),
  reasonVi: text,
}).strict();

const choosePractice = z.object({
  id,
  kind: z.literal("choose"),
  prompt: text,
  choices: z.array(z.object({ id, text }).strict()).min(2).max(5),
  answerIds: z.array(id).min(1),
  explanationVi: text,
}).strict();

const reorderPractice = z.object({
  id,
  kind: z.literal("reorder"),
  prompt: text,
  tokens: z.array(text).min(2),
  accepted: z.array(text).min(1),
  explanationVi: text,
}).strict();

const fixPractice = z.object({
  id,
  kind: z.literal("fix"),
  prompt: text,
  given: text,
  accepted: z.array(text).min(1),
  explanationVi: text,
}).strict();

export const grammarPracticeSchema = z.discriminatedUnion("kind", [choosePractice, reorderPractice, fixPractice]);

export const grammarPointSchema = z.object({
  id,
  title: text,
  pattern: text,
  function: z.enum(grammarFunctions),
  level: z.literal("HSK 1"),
  explanationVi: text,
  examples: z.array(example).length(3),
  commonMistakes: z.array(mistake).min(1).max(3),
  limitsVi: text.optional(),
  contrast: z.object({ withPointId: id.optional(), noteVi: text }).strict().optional(),
  relatedSenseIds: z.array(id),
  practice: z.array(grammarPracticeSchema).min(3).max(4),
}).strict();

export const grammarSchema = z.object({
  version: z.literal(1),
  source: z.literal("jiayou"),
  license: text,
  status: z.literal("auto-checked"),
  points: z.array(grammarPointSchema).min(1),
}).strict();

export type GrammarPoint = z.infer<typeof grammarPointSchema>;
export type GrammarPractice = z.infer<typeof grammarPracticeSchema>;
export type Grammar = z.infer<typeof grammarSchema>;
