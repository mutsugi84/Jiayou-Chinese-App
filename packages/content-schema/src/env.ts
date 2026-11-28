import { z } from "zod";

export const authEnvSchema = z.object({
  supabaseUrl: z.url(),
  publishableKey: z.string().min(1),
});

export const appOriginSchema = z.url({ protocol: /^https?$/ });
