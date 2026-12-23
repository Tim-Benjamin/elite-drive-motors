import Link from "next/link";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
export default async function SettingsPage() {
  await requireAdmin();
  return <><h1 className="wide text-2xl lg:text-4xl">Settings</h1><p className="mt-3 text-slate">What you save here shows across the site. <Link href="/admin/password" className="font-medium text-ink underline underline-offset-4">Change your password</Link></p><SettingsForm settings={await getSettings()} /></>;
}
