import Link from "next/link";
import { Eye, Fuel, Gauge, Waypoints } from "lucide-react";
import type { Tile } from "@/lib/bento";
import { carChat, carName, cedis, isBoosted, viewsText } from "@/lib/format";
import type { Car } from "@/lib/types";
import { CarImage } from "./CarImage";
import { WhatsAppIcon } from "./icons";

export type Contact = { whatsapp: string; base: string };

/** `tile` says how large the card is on phones and on computers. Small tiles show only the essentials. */
export function CarCard({ car, contact, tile, eager }: { car: Car; contact: Contact; tile: Tile; eager?: boolean }) {
  const name = `${car.year} ${carName(car)}`;
  const label = car.status !== "Available" ? car.status : isBoosted(car) ? "Featured" : "";
  const smallPhone = tile.phone === "small";
  const { desk } = tile;
  const pick = (big: string, small: string, deskBig: string, deskSmall: string) => `${smallPhone ? small : big} ${desk === "small" ? deskSmall : deskBig}`;
  const extra = pick("flex", "hidden", "xl:flex", "xl:hidden"); // details that only fit on larger tiles
  return (
    <article className={`group flex h-full flex-col overflow-hidden rounded-xl bg-white text-ink ${desk === "wide" ? "xl:flex-row" : ""}`}>
      <Link href={`/cars/${car.slug}`} tabIndex={-1} aria-hidden
        className={`relative block overflow-hidden ${smallPhone ? "aspect-[4/3]" : "aspect-[3/2]"} ${desk === "big" ? "xl:aspect-auto xl:min-h-80 xl:flex-1" : desk === "wide" ? "xl:aspect-auto xl:min-h-72 xl:w-1/2 xl:shrink-0" : "xl:aspect-[3/2]"}`}>
        <CarImage src={car.photos[0]} alt="" eager={eager} sizes={`(min-width: 1280px) ${desk === "small" ? "25vw" : "50vw"}, ${smallPhone ? "50vw" : "100vw"}`} className="transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        {label && <span className={`absolute rounded-md font-semibold text-white ${pick("left-3.5 top-3.5 px-3 py-1.5 text-sm", "left-2 top-2 px-2 py-1 text-xs sm:text-sm", "", "")} ${label === "Featured" ? "bg-blue" : "bg-ink"}`}>{label}</span>}
      </Link>
      <div className={`flex min-w-0 flex-col ${pick("p-5", "flex-1 p-3 sm:p-5", "", "xl:p-4")} ${desk === "big" ? "xl:flex-none xl:p-6" : desk === "wide" ? "xl:flex-1 xl:justify-center xl:p-6" : "xl:flex-1"}`}>
        <h3 className={`font-semibold leading-snug ${pick("text-lg", "text-[0.95rem] sm:text-lg", desk === "big" ? "xl:text-2xl" : "xl:text-xl", "xl:text-[1.05rem]")}`}>
          <Link href={`/cars/${car.slug}`} className="underline-offset-4 hover:underline">{name}</Link>
        </h3>
        <p className={`mt-0.5 text-slate ${extra}`}>{car.condition}</p>
        <p className={`wide mt-1 whitespace-nowrap ${pick("text-2xl", "text-[1.05rem] sm:text-2xl", desk === "big" ? "xl:text-3xl" : "xl:text-[1.7rem]", "xl:text-xl")}`}>{cedis(car.price)}</p>
        <ul className={`flex flex-wrap items-center text-steel ${pick("mb-4 mt-3.5 gap-x-5 gap-y-1.5 border-t border-line pt-3.5 text-[0.95rem]", "mb-3 mt-1.5 gap-x-3 gap-y-0.5 text-[0.82rem] sm:text-[0.95rem]", "xl:mb-5 xl:mt-4 xl:gap-x-5 xl:gap-y-2 xl:border-t xl:border-line xl:pt-4 xl:text-[0.95rem]", "xl:mb-4 xl:mt-2 xl:gap-x-4 xl:border-0 xl:pt-0 xl:text-sm")}`}>
          {car.mileage !== null && <li className="flex items-center gap-1.5 whitespace-nowrap"><Gauge size={16} className="text-slate" aria-hidden />{car.mileage.toLocaleString("en-GH")} km</li>}
          <li className={`items-center gap-1.5 ${car.mileage === null ? "flex" : extra}`}><Waypoints size={16} className="text-slate" aria-hidden />{car.transmission}</li>
          <li className={`items-center gap-1.5 ${extra}`}><Fuel size={16} className="text-slate" aria-hidden />{car.fuel}</li>
          {car.views > 0 && <li className="flex items-center gap-1.5 whitespace-nowrap"><Eye size={16} className="text-slate" aria-hidden />{viewsText(car.views)}</li>}
        </ul>
        <div className={`flex gap-2.5 ${desk === "wide" ? "max-xl:mt-auto" : "mt-auto"}`}>
          <a href={carChat(car, contact.whatsapp, contact.base)} target="_blank" rel="noopener" aria-label={`WhatsApp us about the ${name}`} className={`btn btn-blue flex-1 !px-2 ${pick("", "max-sm:!min-h-11 max-sm:text-[0.95rem]", "", "")}`}><WhatsAppIcon size={18} /> WhatsApp</a>
          <Link href={`/cars/${car.slug}`} aria-label={`View details of the ${name}`} className={`btn btn-line flex-1 !px-2 ${pick("", "!hidden", "xl:!inline-flex", "xl:!hidden")}`}>View details</Link>
        </div>
      </div>
    </article>
  );
}
