"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { CarFront, House, SearchX, Settings, UserRound } from "lucide-react";

const items = [
  { href: "/admin", label: "Home", Icon: House },
  { href: "/admin/cars", label: "Cars", Icon: CarFront },
  { href: "/admin/searches", label: "Searches", Icon: SearchX },
  { href: "/admin/requests", label: "Requests", Icon: UserRound },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];
/** Tabs along the bottom on phones, a side menu on computers. */
export function AdminNav({ open }: { open: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 bg-ink pb-[env(safe-area-inset-bottom)] lg:static lg:flex lg:flex-col lg:gap-1">
      {items.map(({ href, label, Icon }) => {
        const on = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined}
            className="relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs text-mist aria-[current]:text-white lg:min-h-12 lg:flex-row lg:justify-start lg:gap-4 lg:rounded-lg lg:px-4 lg:text-base lg:hover:text-white">
            {on && <motion.span layoutId="tab" className="absolute inset-x-3 top-0 h-[3px] rounded-full bg-white lg:inset-0 lg:h-full lg:rounded-lg lg:bg-steel" transition={{ duration: 0.3 }} />}
            <span className="relative"><Icon size={21} />
              {label === "Requests" && open > 0 && <span className="absolute -right-3 -top-2 grid min-w-5 place-items-center rounded-full bg-blue px-1 text-xs font-bold leading-5 text-white">{open}<span className="sr-only"> new</span></span>}
            </span>
            <span className="relative font-medium">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
