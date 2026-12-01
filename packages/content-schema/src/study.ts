import { z } from "zod";

export const studyEventSchema = z.object({
  id: z.uuidv4(),
  packId: z.string().min(1),
  revision: z.number().int().positive(),
  schemaVersion: z.number().int().positive(),
  choiceId: z.string().min(1),
  occurredAt: z.iso.datetime({ precision: 3 }),
});

export const studyBatchSchema = z.object({
  scope: z.uuid(),
  events: z.array(studyEventSchema).min(1).max(50),
});

export type StudyEvent = z.infer<typeof studyEventSchema>;

export const phase1ImportSchema = z.object({
  scope: z.uuid(),
  step: z.number().int().min(0).max(8),
  completed: z.boolean(),
}).strict();

export const phase1ReportSchema = z.object({
  lessonId: z.string().max(100),
  cardId: z.string().max(128),
  description: z.string().trim().max(500),
}).strict();

export const learnerProfileSchema = z.object({
  address_style: z.enum(["to_cau", "minh_ban", "em_anh_chi", "toi_ban", "tu_nhien"]),
  display_name: z.string().transform((value) => value.trim().normalize("NFC"))
    .pipe(z.string().regex(/^[\p{L}\p{M}\p{N} -]{1,24}$/u)),
  goal: z.enum(["communication", "exam", "travel", "work", "heritage", "curious"]).nullable(),
  level: z.enum(["zero", "basic", "elementary", "intermediate", "advanced"]),
  minutes_per_session: z.number().int().refine((value) => [5, 10, 15, 20].includes(value)),
});
