"use client";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Eye, Pencil, Rocket } from "lucide-react";
import { deleteCar, setBoost, setFeatured, setStatus } from "@/lib/admin-actions";
import { carName, cedis, daysLeft, isBoosted, viewsText } from "@/lib/format";
import { STATUSES, type Car, type Status } from "@/lib/types";
import { CarImage } from "../CarImage";
import { ConfirmButton } from "./ConfirmButton";

export function CarRow({ car, week }: { car: Car; week: number }) {
  const [now, patch] = useOptimistic(car, (c, p: Partial<Car>) => ({ ...c, ...p }));
  const [failed, setFailed] = useState(false);
  const [, start] = useTransition();
  const run = (p: Partial<Car>, save: () => Promise<void>) =>
    start(async () => { patch(p); setFailed(false); try { await save(); } catch { setFailed(true); } });
  const name = `${car.year} ${carName(car)}`;
  const boosted = isBoosted(now);
  const boost = () => run({ boosted_until: boosted ? null : new Date(Date.now() + 7 * 86_400_000).toISOString() }, () => setBoost(car.id, !boosted));
  return (
    <li className="grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3 py-5 sm:grid-cols-[9rem_1fr]">
      <div className="relative aspect-[4/3] self-start overflow-hidden rounded-lg sm:row-span-2"><CarImage src={car.photos[0]} alt="" sizes="150px" /></div>
      <div className="min-w-0 sm:flex sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h2 className="font-semibold leading-snug sm:text-lg"><Link href={`/cars/${car.slug}`} className="underline-offset-4 hover:underline">{name}</Link></h2>
          <p className="mt-0.5">{cedis(car.price)}</p>
        </div>
        <p className="mt-1 text-sm text-slate sm:text-right"><span className="inline-flex items-center gap-1.5 font-semibold text-ink"><Eye size={16} aria-hidden /> {viewsText(car.views)}</span><span className="max-sm:ml-2 sm:block">{week} in 7 days</span></p>
      </div>
      <div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-1 sm:col-start-2">
        {now.status !== "Sold" && <button type="button" onClick={boost} aria-pressed={boosted} aria-label={boosted ? `Stop boosting ${name}` : `Boost ${name} for 7 days`}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors ${boosted ? "bg-blue text-white" : "border-[1.5px] border-edge hover:border-ink"}`}>
          <Rocket size={17} /> {boosted ? `Boosted, ${daysLeft(now.boosted_until!) === 1 ? "1 day" : `${daysLeft(now.boosted_until!)} days`} left` : "Boost"}
        </button>}
        <select aria-label={`Status of ${name}`} value={now.status} onChange={(e) => { const v = e.target.value as Status; run({ status: v }, () => setStatus(car.id, v)); }} className="input !min-h-11 !w-32 !py-1 !text-sm">
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 px-1 text-sm">
          <input type="checkbox" className="size-5 accent-blue" checked={now.featured} onChange={(e) => { const v = e.target.checked; run({ featured: v }, () => setFeatured(car.id, v)); }} /> In slideshow
        </label>
        <span className="flex items-center sm:ml-auto">
          <Link href={`/admin/cars/${car.id}`} aria-label={`Edit ${name}`} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-fog"><Pencil size={17} /> Edit</Link>
          <ConfirmButton name={name} action={deleteCar.bind(null, car.id)} />
        </span>
        {failed && <p role="alert" className="w-full text-sm text-alert">That change wasn&apos;t saved. Try again.</p>}
      </div>
    </li>
  );
}
