import { z } from "zod";

export const hsk23PackSchema = z.object({
  version: z.literal(1),
  status: z.literal("auto-checked"),
  level: z.enum(["HSK2", "HSK3"]),
  label: z.literal("Bản xem trước"),
  source: z.string().trim().min(1),
  license: z.string().trim().min(1),
  vocabulary: z.array(z.object({
    id: z.string().min(1),
    hanzi: z.string().min(1),
    pinyin: z.string().min(1),
    meaningVi: z.string().min(1),
    example: z.string().min(1),
  }).strict()).min(1),
  grammar: z.array(z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    correct: z.string().min(1),
    commonError: z.string().min(1),
    explanationVi: z.string().min(1),
  }).strict()).min(1),
  reading: z.array(z.object({
    id: z.string().min(1),
    titleVi: z.string().min(1),
    passage: z.string().min(1),
    question: z.string().min(1),
    answer: z.string().min(1),
  }).strict()).min(1),
  listening: z.array(z.object({
    id: z.string().min(1),
    cue: z.string().min(1),
    transcript: z.string().min(1),
    question: z.string().min(1),
    answer: z.string().min(1),
  }).strict()).min(1),
}).strict();

export type Hsk23Pack = z.infer<typeof hsk23PackSchema>;
