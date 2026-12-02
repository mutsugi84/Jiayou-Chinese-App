import { z } from "zod";

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const listeningCueSchema = z.object({
  id,
  startMs: z.number().int().nonnegative(),
  endMs: z.number().int().positive(),
  hanzi: z.string().trim().min(1),
  pinyin: z.string().trim().min(1),
  vietnamese: z.string().trim().min(1),
}).strict();

export const listeningQuestionSchema = z.object({
  id,
  prompt: z.string().trim().min(1),
  choices: z.array(z.object({
    id,
    text: z.string().trim().min(1),
  }).strict()).min(2),
  answerId: id,
}).strict();

export const listeningPackSchema = z.object({
  version: z.literal(1),
  status: z.literal("auto-checked"),
  source: z.string().trim().min(1),
  license: z.string().trim().min(1),
  items: z.array(z.object({
    id,
    level: z.enum(["HSK1"]),
    titleVi: z.string().trim().min(1),
    transcriptLabel: z.string().trim().min(1),
    cues: z.array(listeningCueSchema).min(1),
    questions: z.array(listeningQuestionSchema).min(1),
  }).strict()).min(1),
}).strict();

export type ListeningPack = z.infer<typeof listeningPackSchema>;
