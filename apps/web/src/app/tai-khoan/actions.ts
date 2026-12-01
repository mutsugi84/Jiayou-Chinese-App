"use server";

import { redirect } from "next/navigation";
import { appOrigin, supabaseServer } from "@/platform/supabase";

export async function accountAction(form: FormData) {
  const client = await supabaseServer();
  if (!client) redirect("/tai-khoan?status=unavailable");
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");

  switch (form.get("intent")) {
    case "magic": {
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/tai-khoan?status=magic_failed");
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: new URL("/auth/callback", appOrigin()).href },
      });
      redirect(error ? "/tai-khoan?status=magic_failed" : "/tai-khoan?status=check_mail");
    }
    case "google": {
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
