"use server";

import { redirect } from "next/navigation";
import { appOrigin, supabaseServer } from "@/platform/supabase";
import { learnerProfileSchema } from "@jiayou/content-schema/study";
import { getLocalAccountAdmin } from "@/platform/account-admin";
import { takeRateLimit } from "@/platform/rate-limit";
import { createHash } from "node:crypto";

export async function accountAction(form: FormData) {
  const client = await supabaseServer();
  if (!client) redirect("/tai-khoan?status=unavailable");
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");

  switch (form.get("intent")) {
    case "delete-account": {
      const admin = getLocalAccountAdmin();
      const { data: { user } } = await client.auth.getUser();
      if (!admin || !user || form.get("confirmDelete") !== "on") redirect("/tai-khoan?status=unavailable");
      const signedIn = Date.parse(user.last_sign_in_at ?? "");
      if (!Number.isFinite(signedIn) || Date.now() - signedIn > 10 * 60_000) {
        redirect("/tai-khoan?status=delete_reauthenticate");
      }
      const { error: reportError } = await admin.from("reports").delete().eq("user_id", user.id);
      if (reportError) redirect("/tai-khoan?status=unavailable");
      const { error } = await admin.auth.admin.deleteUser(user.id, false);
      if (error) redirect("/tai-khoan?status=unavailable");
      await client.auth.signOut({ scope: "local" });
      redirect("/tai-khoan?status=deleted");
    }
    case "profile": {
      const { data: { user } } = await client.auth.getUser();
      if (!user) redirect("/tai-khoan?status=unavailable");
      const parsed = learnerProfileSchema.safeParse({
        address_style: form.get("addressStyle"),
        display_name: form.get("displayName"),
        goal: form.get("goal") || null,
        level: form.get("level"),
        minutes_per_session: Number(form.get("minutes")),
      });
      if (!parsed.success) redirect("/tai-khoan?status=invalid_name");
      const { error } = await client.from("profiles").update(parsed.data).eq("user_id", user.id).select("user_id").single();
      redirect(error ? "/tai-khoan?status=profile_failed" : "/");
    }
    case "magic": {
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/tai-khoan?status=magic_failed");
      const fingerprint = createHash("sha256").update(email.toLowerCase()).digest("hex");
      if (!takeRateLimit("magic:" + fingerprint, 3, 60_000) ||
          !takeRateLimit("magic:total", 40, 60_000)) redirect("/tai-khoan?status=rate_limited");
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: new URL("/auth/callback", appOrigin()).href },
      });
      redirect(error ? "/tai-khoan?status=magic_failed" : "/tai-khoan?status=check_mail");
    }
    case "google": {
      if (process.env.JIAYOU_ENABLE_GOOGLE_OAUTH !== "1") redirect("/tai-khoan?status=unavailable");
      const { data, error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: new URL("/auth/callback", appOrigin()).href },
      });
      if (error || !data.url) redirect("/tai-khoan?status=google_failed");
      redirect(data.url);
    }
    case "login": {
      const { error } = await client.auth.signInWithPassword({ email, password });
      redirect(error ? "/tai-khoan?status=login_failed" : "/");
    }
    case "register": {
      if (password.length < 8 || password.length > 72) redirect("/tai-khoan?status=password");
      await client.auth.signUp({
        email, password,
        options: { emailRedirectTo: appOrigin() },
      });
      redirect("/tai-khoan?status=check_mail");
    }
    case "recover": {
      await client.auth.resetPasswordForEmail(email, { redirectTo: appOrigin() });
      redirect("/tai-khoan?status=check_mail");
    }
    case "password": {
      if (password.length < 8 || password.length > 72) redirect("/tai-khoan?mode=password&status=password");
      const { error } = await client.auth.updateUser({ password });
      redirect(error ? "/tai-khoan?mode=password&status=update_failed" : "/tai-khoan?status=updated");
    }
    case "logout": {
      const { error } = await client.auth.signOut({ scope: "local" });
      redirect(error ? "/tai-khoan?status=logout_failed" : "/");
    }
    default: redirect("/tai-khoan");
  }
}
