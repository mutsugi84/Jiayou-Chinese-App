import { NextRequest, NextResponse } from "next/server";
import { appOrigin, supabaseServer } from "@/platform/supabase";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  let destination = "/tai-khoan?status=invalid_link";
  if (code && !request.nextUrl.searchParams.has("error")) {
    const client = await supabaseServer();
    if (client) {
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (!error) destination = "/tai-khoan";
    }
  }
  return NextResponse.redirect(new URL(destination, appOrigin()), {
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
