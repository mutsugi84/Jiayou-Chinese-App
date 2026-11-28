import { NextRequest, NextResponse } from "next/server";
import { appOrigin, supabaseServer } from "@/platform/supabase";

export async function GET(request: NextRequest) {
  const origin = appOrigin();
  const token_hash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const client = await supabaseServer();
  let destination = "/tai-khoan?status=invalid_link";

  if (client && token_hash && (type === "email" || type === "recovery")) {
    const { error } = await client.auth.verifyOtp({ token_hash, type });
    if (!error) destination = type === "recovery" ? "/tai-khoan?mode=password" : "/tai-khoan";
  }
  return NextResponse.redirect(new URL(destination, origin), { headers: {
    "Cache-Control": "no-store", "Referrer-Policy": "no-referrer",
  } });
}
