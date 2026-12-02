import { z } from "zod";
export const hsk79Schema = z.object({
  outcomeVersion: z.literal(1),
  level: z.enum(["HSK7", "HSK8", "HSK9"]),
  label: z.literal("Bản xem trước"),
  source: z.string().min(1),
  rights: z.string().min(1),
  canDo: z.array(z.object({ id: z.string(), title: z.string(), rubric: z.array(z.string()).min(1) }).strict()).min(1),
}).strict();
