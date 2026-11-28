import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { appOriginSchema, authEnvSchema } from "@jiayou/content-schema/env";

export async function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const config = authEnvSchema.safeParse({ supabaseUrl: url, publishableKey: key });
  if (!config.success) throw new Error("Cấu hình Supabase local không hợp lệ.");

  const jar = await cookies();
  return createServerClient(config.data.supabaseUrl, config.data.publishableKey, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: appOrigin().startsWith("https://") },
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          for (const { name, value, options } of values) jar.set(name, value, options);
        } catch {
          // A server component cannot write cookies. Its client-side scope check can refresh them.
        }
      },
    },
  });
}

export function appOrigin() {
  const origin = appOriginSchema.safeParse(process.env.JIAYOU_APP_ORIGIN ?? "http://127.0.0.1:3000");
  if (!origin.success) throw new Error("Địa chỉ ứng dụng local không hợp lệ.");
  return new URL(origin.data).origin;
}
