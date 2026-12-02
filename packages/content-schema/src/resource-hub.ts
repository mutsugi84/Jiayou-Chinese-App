import { z } from "zod";

export const resourceSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1),
  level: z.enum(["HSK1", "HSK2", "HSK3", "HSK4", "HSK5", "HSK6"]),
  platform: z.string().trim().min(1),
  terms: z.string().trim().min(1),
  checkedAt: z.string().regex(/^needs-verification$|^20\d{2}-\d{2}-\d{2}$/),
  status: z.enum(["ok", "redirect", "stale", "broken", "needs_verification"]),
  externalUrl: z.string().url().optional(),
  embedUrl: z.string().url().optional(),
  activity: z.string().trim().min(1),
  keywords: z.array(z.string().trim().min(1)).min(1),
}).strict();

export const resourceHubSchema = z.object({
  version: z.literal(1),
  status: z.literal("auto-checked"),
  resources: z.array(resourceSchema).min(1),
}).strict();

export type ResourceHub = z.infer<typeof resourceHubSchema>;
