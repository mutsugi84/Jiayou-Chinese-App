import { z } from "zod";

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const text = z.string().trim().min(1);

export const readingTokenSchema = z.object({
  text,
  senseId: z.string().regex(kebab).optional(),
}).strict();

export const readingChoiceSchema = z.object({ id: z.string().regex(kebab), text }).strict();

export const readingQuestionSchema = z.object({
  id: z.string().regex(kebab),
  prompt: text,
  choices: z.array(readingChoiceSchema).min(3).max(4),
  answerId: z.string().regex(kebab),
  explanation: text,
}).strict();

export const readingSentenceSchema = z.object({
  id: z.string().regex(kebab),
  speaker: z.string().trim().min(1).max(8).optional(),
  hanzi: text,
  pinyin: text,
  vietnamese: text,
  tokens: z.array(readingTokenSchema).min(1),
}).strict();

export const readingPassageSchema = z.object({
  id: z.string().regex(kebab),
  title: z.object({ hanzi: text, pinyin: text, vietnamese: text }).strict(),
  level: z.literal("HSK 1"),
  topic: text,
  kind: z.enum(["monologue", "dialogue"]),
  minutes: z.number().int().min(1).max(3),
  sentences: z.array(readingSentenceSchema).min(4).max(8),
  questions: z.array(readingQuestionSchema).min(2).max(3),
}).strict();

export const readingSchema = z.object({
  version: z.literal(1),
  passages: z.array(readingPassageSchema).min(8),
}).strict();

export type Reading = z.infer<typeof readingSchema>;
export type ReadingPassage = z.infer<typeof readingPassageSchema>;
export type ReadingSentence = z.infer<typeof readingSentenceSchema>;
