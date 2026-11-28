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
