"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Phone, X } from "lucide-react";
import { prettyPhone, telLink, whatsappLink } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { WhatsAppIcon } from "./icons";

const links = [
  { href: "/cars", label: "Cars" },
  { href: "/#brands", label: "Brands" },
  { href: "/#request", label: "Request a car" },
  { href: "/#visit", label: "Visit us" },
];

export function Header({ settings }: { settings: Settings }) {
  const path = usePathname();
  const home = path === "/";
  const [openAt, setOpenAt] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const open = openAt === path; // the menu closes by itself when the page changes
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 30);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  const clear = home && !scrolled && !open; // see-through over the hero photo
  return (
    <header className={`${home ? "fixed" : "sticky"} inset-x-0 top-0 z-40 text-white transition-colors duration-300 ${clear ? "bg-transparent" : "bg-ink"}`}>
      <div className="shell flex h-16 items-center justify-between gap-4 lg:h-[5.2rem]">
        <Link href="/" aria-label="Elite Drive Motors, home">
          {settings.logo_url
            ? <Image src={settings.logo_url} alt="" width={200} height={56} unoptimized className="h-10 w-auto max-w-44 object-contain lg:h-12" />
            : <Image src="/brand/mark.png" alt="" width={600} height={168} loading="eager" className="h-7 w-auto lg:h-9" />}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-9 font-medium lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined} className="py-2 underline-offset-8 hover:underline aria-[current]:underline">{l.label}</Link>
          ))}
          <a href={telLink(settings.phone)} className="inline-flex min-h-12 items-center rounded-lg border-[1.5px] border-white/55 px-5 font-semibold transition-colors hover:border-white hover:bg-white/10">{prettyPhone(settings.phone)}</a>
        </nav>
        <div className="flex gap-1 lg:hidden">
          <a href={telLink(settings.phone)} aria-label={`Call ${prettyPhone(settings.phone)}`} className="grid size-12 place-items-center"><Phone size={21} /></a>
          <button onClick={() => setOpenAt(open ? null : path)} aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} className="-mr-3 grid size-12 place-items-center">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu" aria-label="Main" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }} className="absolute inset-x-0 overflow-hidden bg-ink shadow-2xl lg:hidden">
            <div className="shell grid pb-6">
              {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpenAt(null)} className="wide border-b border-steel py-4 text-xl">{l.label}</Link>)}
              <a href={whatsappLink(settings.whatsapp, "Hello Elite Drive Motors, I'm looking for a car.")} target="_blank" rel="noopener" className="btn btn-blue mt-5"><WhatsAppIcon /> Chat on WhatsApp</a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
