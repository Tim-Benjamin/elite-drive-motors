import type { Car, Filters } from "./types";

export const cedis = (n: number) => "GH₵ " + n.toLocaleString("en-GH", { maximumFractionDigits: 0 });
export const carName = (c: Pick<Car, "make" | "model">) => `${c.make} ${c.model}`;

/** 0554528235 -> 233554528235 (the form WhatsApp and tel: links need) */
export function toInternational(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) return d.slice(2);
  if (d.length === 10 && d.startsWith("0")) return "233" + d.slice(1);
  return d;
}
/** 0554528235 -> 055 452 8235 */
export function prettyPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : phone;
}
export const telLink = (phone: string) => `tel:+${toInternational(phone)}`;
export const whatsappLink = (phone: string, text: string) =>
  `https://wa.me/${toInternational(phone)}?text=${encodeURIComponent(text)}`;

type Raw = Record<string, string | string[] | undefined>;
/** Turns the address bar (?q=corolla&maxPrice=200000) into clean filters. */
export function parseFilters(raw: Raw): Filters {
  const text = (k: string) => {
    const v = raw[k];
    const s = (Array.isArray(v) ? v[0] : v)?.trim().replace(/\s+/g, " ").slice(0, 60);
    return s || undefined;
  };
  const num = (k: string) => {
    const n = Number(text(k));
    return Number.isInteger(n) && n > 0 && n < 1e9 ? n : undefined;
  };
  return {
    q: text("q"), make: text("make"), body: text("body"), condition: text("condition"), fuel: text("fuel"),
    transmission: text("transmission"), minYear: num("minYear"), minPrice: num("minPrice"), maxPrice: num("maxPrice"), sort: text("sort"),
  };
}
/** A short description of a search, e.g. "Toyota Tacoma, Pickup, 2020 or newer" */
export function describeSearch(f: Filters) {
  const name = [f.make, f.q].filter(Boolean).join(" ");
  const label = [name, f.body, f.condition, f.fuel, f.transmission, f.minYear && `${f.minYear} or newer`,
    f.minPrice && (f.maxPrice ? `${cedis(f.minPrice)} to ${cedis(f.maxPrice)}` : `above ${cedis(f.minPrice)}`)].filter(Boolean).join(", ");
  return label || (f.maxPrice ? "Any car" : "");
}
export const viewsText = (n: number) => (n === 1 ? "1 view" : `${n.toLocaleString("en-GH")} views`);
export const isBoosted = (c: Pick<Car, "boosted_until">) => Boolean(c.boosted_until && new Date(c.boosted_until).getTime() > Date.now());
export const daysLeft = (iso: string) => Math.max(1, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));

/** WhatsApp link that already names the car, its price and its page. */
export function carChat(car: Car, whatsapp: string, base: string) {
  const name = `${car.year} ${carName(car)}`;
  const url = `${base}/cars/${car.slug}`;
  return whatsappLink(whatsapp, car.status === "Sold"
    ? `Hello Elite Drive Motors, I saw the ${name} is sold. Do you have a similar car?\n${url}`
    : `Hello Elite Drive Motors, I'm interested in the ${name} (${cedis(car.price)}).\n${url}`);
}
export function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} h ago`;
  if (mins < 2880) return "yesterday";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
