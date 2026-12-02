import { z } from "zod";
export const hsk46Schema = z.object({
  levels: z.array(z.object({
    level: z.enum(["HSK4", "HSK5", "HSK6"]),
    label: z.literal("Bản xem trước"),
    topics: z.array(z.string().min(1)).min(1),
    vocabulary: z.array(z.object({ hanzi: z.string().min(1), pinyin: z.string().min(1), meaning: z.string().min(1) })).min(1),
    reading: z.string().min(1),
    listening: z.string().min(1),
  }).strict()).length(3),
}).strict();
