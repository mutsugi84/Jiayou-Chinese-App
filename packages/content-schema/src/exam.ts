import { z } from "zod";

const choice = z.object({ id: z.string().min(1), text: z.string().trim().min(1) }).strict();
const question = z.object({
  id: z.string().min(1),
  prompt: z.string().trim().min(1),
  choices: z.array(choice).min(2),
  answerId: z.string().min(1),
}).strict();
const section = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1),
  questions: z.array(question).min(1),
}).strict();

export const examPackSchema = z.object({
  blueprint: z.object({
    id: z.string().min(1),
    version: z.number().int().positive(),
    label: z.literal("Luyện tập mô phỏng, không phải đề thi chính thức"),
    level: z.enum(["HSK1", "HSK2", "HSK3"]),
    durationMs: z.number().int().positive(),
    source: z.string().min(1),
    rights: z.string().min(1),
    status: z.enum(["draft", "auto-checked"]),
  }).strict(),
  forms: z.array(z.object({
    id: z.string().min(1),
    blueprintId: z.string().min(1),
    revision: z.number().int().positive(),
    durationMs: z.number().int().positive(),
    label: z.literal("Luyện tập mô phỏng, không phải đề thi chính thức"),
    source: z.string().min(1),
    rights: z.string().min(1),
    hash: z.string().min(1),
    sections: z.array(section).min(1),
  }).strict()).min(1),
}).strict();

export type ExamPack = z.infer<typeof examPackSchema>;
