"use client";
import { useEffect } from "react";
import { logMissedSearch } from "@/lib/actions";
import { whatsappLink } from "@/lib/format";
import { RequestForm } from "./RequestForm";
import { WhatsAppIcon } from "./icons";

/** Tells the admin that a buyer looked for a car we don't have, then offers to follow up. */
export function NoResults({ label, query, whatsapp }: { label: string; query: Record<string, string>; whatsapp: string }) {
  const id = JSON.stringify(query);
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        // Count each search once per visit, even if the page is refreshed.
        const key = "missed:" + label.toLowerCase();
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch {}
      logMissedSearch(JSON.parse(id)).catch(() => {});
    }, 1200);
    return () => clearTimeout(t);
  }, [id, label]);
  return (
    <div className="max-w-2xl rounded-xl bg-white p-5 sm:p-8">
      <h2 className="wide text-2xl lg:text-3xl">We don&apos;t have this car right now</h2>
      <p className="mb-6 mt-3 text-lg">Leave your number and we&apos;ll contact you when one arrives. You can also change your search or ask us directly.</p>
      <RequestForm wanted={label} />
      <a href={whatsappLink(whatsapp, `Hello Elite Drive Motors, I'm looking for: ${label}. Can you get one?`)} target="_blank" rel="noopener" className="btn btn-blue mt-6"><WhatsAppIcon /> Ask on WhatsApp</a>
    </div>
  );
}
