import { NextResponse, type NextRequest } from "next/server";
import { siteUrl } from "@/lib/site";
import { adminDb, isDemo } from "@/lib/supabase";

/** The link in the reset email opens this address, which logs you in to choose a new password. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const base = await siteUrl();
  if (!isDemo && code) {
    const { error } = await (await adminDb()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${base}/admin/password`);
  }
  return NextResponse.redirect(`${base}/admin/login?reset=failed`);
}
