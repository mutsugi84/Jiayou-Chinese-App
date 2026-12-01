import "server-only";
import { createClient } from "@supabase/supabase-js";
import { appOrigin } from "./supabase";

export function getLocalAccountAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.JIAYOU_LOCAL_SUPABASE_ADMIN_KEY;
  if (url !== "http://127.0.0.1:55321" || !key || new URL(appOrigin()).hostname !== "127.0.0.1") return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
