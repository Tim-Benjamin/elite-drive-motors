import Image from "next/image";
import Link from "next/link";
import { prettyPhone, telLink } from "@/lib/format";
import type { Settings } from "@/lib/types";

export function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="bg-ink pb-28 pt-12 text-white lg:pb-12">
      <div className="shell flex flex-col justify-between gap-9 md:flex-row md:items-center">
        <Image src={settings.logo_url ?? "/brand/logo.png"} alt="Elite Drive Motors" width={900} height={362} unoptimized={Boolean(settings.logo_url)} className="h-auto w-44" />
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-7 gap-y-3 text-mist">
          <Link href="/cars" className="hover:text-white">Cars</Link>
          <Link href="/#request" className="hover:text-white">Request a car</Link>
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
          <a href={telLink(settings.phone)} className="hover:text-white">{prettyPhone(settings.phone)}</a>
          <span>© {new Date().getFullYear()} Elite Drive Motors</span>
        </nav>
      </div>
    </footer>
  );
}
