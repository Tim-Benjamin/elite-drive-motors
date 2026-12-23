"use client";
import Link from "next/link";
import Form from "next/form";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { cedis } from "@/lib/format";
import { BODY_TYPES, CONDITIONS, FUELS, MAKES, PRICES, TRANSMISSIONS, type Filters as F } from "@/lib/types";

function Pick({ name, label, any, value, options }: { name: string; label: string; any?: string; value?: string | number; options: readonly (string | [string | number, string])[] }) {
  return (
    <label className="field">{label}
      <select name={name} defaultValue={value ?? ""} className="input">
        {any && <option value="">{any}</option>}
        {options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
      </select>
    </label>
  );
}

export function Filters({ f, makes, year }: { f: F; makes: string[]; year: number }) {
  const [open, setOpen] = useState(false);
  const used = [f.make, f.body, f.condition, f.fuel, f.transmission, f.minYear, f.minPrice, f.maxPrice].filter(Boolean).length;
  const allMakes = [...new Set([...MAKES, ...makes, ...(f.make ? [f.make] : [])])].sort();
  const prices = [...new Set([...PRICES, ...[f.minPrice, f.maxPrice].filter((p) => p !== undefined)])].sort((a, b) => a - b);
  const years = Array.from({ length: 20 }, (_, i) => String(year - i));
  if (f.minYear && !years.includes(String(f.minYear))) years.push(String(f.minYear));
  return (
    <Form action="/cars" onSubmit={() => setOpen(false)} data-lenis-prevent className="grid gap-4 rounded-xl bg-white p-4 lg:sticky lg:top-28 lg:max-h-[calc(100svh-8rem)] lg:overflow-y-auto lg:p-5">
      <label className="field">Search
        <input name="q" type="search" defaultValue={f.q} placeholder="Model or year" maxLength={60} className="input" enterKeyHint="search" />
      </label>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="filters" className="btn btn-line lg:hidden">
        <SlidersHorizontal size={18} /> {open ? "Hide filters" : used ? `Filters (${used} on)` : "Filters"}
      </button>
      <div id="filters" className={`${open ? "grid" : "hidden"} grid-cols-2 gap-4 lg:grid lg:grid-cols-1`}>
        <Pick name="make" label="Make" any="Any make" value={f.make} options={allMakes} />
        <Pick name="body" label="Body type" any="Any type" value={f.body} options={BODY_TYPES} />
        <Pick name="minPrice" label="Minimum price" any="No minimum" value={f.minPrice} options={prices.map((p) => [p, cedis(p)])} />
        <Pick name="maxPrice" label="Maximum price" any="Any price" value={f.maxPrice} options={prices.map((p) => [p, cedis(p)])} />
        <Pick name="minYear" label="Year from" any="Any year" value={f.minYear} options={years} />
        <Pick name="condition" label="Condition" any="Any condition" value={f.condition} options={CONDITIONS} />
        <Pick name="fuel" label="Fuel" any="Any fuel" value={f.fuel} options={FUELS} />
        <Pick name="transmission" label="Gearbox" any="Any gearbox" value={f.transmission} options={TRANSMISSIONS} />
        <Pick name="sort" label="Sort by" value={f.sort ?? "newest"} options={[["newest", "Newest listing"], ["price-low", "Lowest price"], ["price-high", "Highest price"], ["year", "Newest year"]]} />
      </div>
      <button className="btn btn-ink">Show cars</button>
      {(used > 0 || f.q) && <Link href="/cars" className="py-1 text-center font-medium underline underline-offset-4">Clear search</Link>}
    </Form>
  );
}
