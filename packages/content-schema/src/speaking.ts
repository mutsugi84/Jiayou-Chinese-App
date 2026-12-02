import { z } from "zod";

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const shadowingCueSchema = z.object({
  id,
  hanzi: z.string().trim().min(1),
  pinyin: z.string().trim().min(1),
  vietnamese: z.string().trim().min(1),
  /** URL audio mẫu (nếu có) — chưa có → so sánh cao độ không khả dụng */
  referenceAudioUrl: z.string().url().optional(),
}).strict();

export const reflexCueSchema = z.object({
  id,
  hanzi: z.string().trim().min(1),
  pinyin: z.string().trim().min(1),
  vietnamese: z.string().trim().min(1),
  hint: z.string().trim().min(1),
}).strict();

export const speakingPackSchema = z.object({
  version: z.literal(1),
  status: z.literal("auto-checked"),
  source: z.string().trim().min(1),
  license: z.string().trim().min(1),
  shadowing: z.array(shadowingCueSchema).min(1),
  reflex: z.array(reflexCueSchema).min(1),
}).strict();

export type SpeakingPack = z.infer<typeof speakingPackSchema>;
export type ShadowingCue = z.infer<typeof shadowingCueSchema>;
export type ReflexCueData = z.infer<typeof reflexCueSchema>;