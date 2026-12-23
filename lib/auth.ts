import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { adminDb, isDemo } from "./supabase";

/** Returns the admin's email, or null when nobody (or a non-admin) is logged in. */
export const getAdmin = cache(async (): Promise<string | null> => {
  // Without Supabase there is no login, so the dashboard opens on your own computer only.
  if (isDemo) return process.env.NODE_ENV === "development" ? "Demo mode" : null;
  const db = await adminDb();
  const { data } = await db.auth.getUser();
  if (!data.user) return null;
  const { data: row } = await db.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  return row ? (data.user.email ?? "Admin") : null;
});

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
