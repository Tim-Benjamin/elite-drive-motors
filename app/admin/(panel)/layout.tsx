import Image from "next/image";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { signOut } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { adminRequests } from "@/lib/data";
import { isDemo } from "@/lib/supabase";

export default async function Panel({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const open = (await adminRequests()).filter((r) => !r.contacted).length;
  return (
    <div className="min-h-dvh bg-fog lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="flex items-center justify-between bg-ink px-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:p-5">
        <Link href="/admin" className="py-4 lg:px-3" aria-label="Dashboard home"><Image src="/brand/mark.png" alt="" width={600} height={168} loading="eager" className="h-7 w-auto" /></Link>
        <AdminNav open={open} />
        <div className="flex gap-1 lg:mt-auto lg:grid">
          <Link href="/" className="flex min-h-12 items-center gap-2 px-3 text-sm text-mist hover:text-white"><ExternalLink size={18} /> View site</Link>
          {!isDemo && <form action={signOut}><button className="flex min-h-12 items-center gap-2 px-3 text-sm text-mist hover:text-white"><LogOut size={18} /> Log out</button></form>}
        </div>
      </aside>
      <main className="min-w-0 px-4 pb-28 pt-6 sm:px-8 lg:px-10 lg:py-10">
        {isDemo && <p className="mb-6 rounded-lg bg-line px-4 py-3 text-sm">Demo mode: Supabase isn&apos;t connected, so changes disappear when you restart the app. Follow step 2 of the README to save them.</p>}
        {children}
      </main>
    </div>
  );
}
