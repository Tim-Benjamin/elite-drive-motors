import Link from "next/link";
import { Eye, Fuel, Gauge, Waypoints } from "lucide-react";
import { carChat, carName, cedis, isBoosted, viewsText } from "@/lib/format";
import type { Car } from "@/lib/types";
import { CarImage } from "./CarImage";
import { WhatsAppIcon } from "./icons";

export type Contact = { whatsapp: string; base: string };

export function CarCard({ car, contact, eager }: { car: Car; contact: Contact; eager?: boolean }) {
  const name = `${car.year} ${carName(car)}`;
  const label = car.status !== "Available" ? car.status : isBoosted(car) ? "Featured" : "";
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl bg-white text-ink">
      <Link href={`/cars/${car.slug}`} tabIndex={-1} aria-hidden className="relative block aspect-[3/2] overflow-hidden">
        <CarImage src={car.photos[0]} alt="" eager={eager} sizes="(min-width: 1280px) 420px, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        {label && <span className={`absolute left-3.5 top-3.5 rounded-md px-3 py-1.5 text-sm font-semibold text-white ${label === "Featured" ? "bg-blue" : "bg-ink"}`}>{label}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-snug"><Link href={`/cars/${car.slug}`} className="underline-offset-4 hover:underline">{name}</Link></h3>
          <span className="whitespace-nowrap pt-0.5 text-[0.95rem] text-slate">{car.condition}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-3">
          <p className="wide text-2xl">{cedis(car.price)}</p>
          {car.views > 0 && <p className="flex items-center gap-1.5 whitespace-nowrap text-sm text-slate"><Eye size={16} aria-hidden /> {viewsText(car.views)}</p>}
        </div>
        <ul className="mb-4 mt-4 flex flex-wrap justify-between gap-x-3 gap-y-1 border-t border-line pt-3.5 text-[0.95rem] text-steel">
          {car.mileage !== null && <li className="flex items-center gap-1.5"><Gauge size={17} className="text-slate" aria-hidden />{car.mileage.toLocaleString("en-GH")} km</li>}
          <li className="flex items-center gap-1.5"><Waypoints size={17} className="text-slate" aria-hidden />{car.transmission}</li>
          <li className="flex items-center gap-1.5"><Fuel size={17} className="text-slate" aria-hidden />{car.fuel}</li>
        </ul>
        <div className="mt-auto flex gap-2.5">
          <a href={carChat(car, contact.whatsapp, contact.base)} target="_blank" rel="noopener" aria-label={`WhatsApp us about the ${name}`} className="btn btn-blue flex-1 !px-3"><WhatsAppIcon size={18} /> WhatsApp</a>
          <Link href={`/cars/${car.slug}`} aria-label={`View details of the ${name}`} className="btn btn-line flex-1 !px-3">View details</Link>
        </div>
      </div>
    </article>
  );
}
