import "server-only";
import { cache } from "react";
import { requireAdmin } from "./auth";
import { isBoosted } from "./format";
import { sampleCars, sampleMisses, sampleRequests, sampleSettings, sampleWeek } from "./sample-data";
import { adminDb, isDemo, publicDb } from "./supabase";
import type { Car, CarInput, CarRequest, Filters, MissedSearch, Settings } from "./types";

/* ---------- Demo store: lives in memory and resets when the server restarts ---------- */
type Demo = { cars: Car[]; misses: MissedSearch[]; requests: CarRequest[]; settings: Settings; week: Record<string, number> };
const g = globalThis as unknown as { __demo?: Demo };
const demo = () =>
  (g.__demo ??= { cars: sampleCars(), misses: sampleMisses(), requests: sampleRequests(), settings: sampleSettings(), week: sampleWeek() });

function check<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(`Supabase: ${r.error.message}`);
  return r.data;
}
const words = (q?: string) => (q ?? "").toLowerCase().split(" ").filter(Boolean);

/** Boosted cars come first, unless the buyer chose their own order. */
const boostedFirst = (cars: Car[], sort?: string) =>
  sort && sort !== "newest" ? cars : [...cars].sort((a, b) => Number(isBoosted(b)) - Number(isBoosted(a)));

/* ---------- Public ---------- */
export async function getCars(f: Filters = {}): Promise<Car[]> {
  if (isDemo) {
    const same = (a: string, b?: string) => !b || a.toLowerCase() === b.toLowerCase();
    const list = demo().cars.filter((c) => {
      const text = `${c.make} ${c.model} ${c.year}`.toLowerCase();
      return c.status !== "Sold" && words(f.q).every((w) => text.includes(w)) && same(c.make, f.make) &&
        same(c.body, f.body) && same(c.condition, f.condition) && same(c.fuel, f.fuel) &&
        same(c.transmission, f.transmission) && (!f.minYear || c.year >= f.minYear) && (!f.minPrice || c.price >= f.minPrice) && (!f.maxPrice || c.price <= f.maxPrice);
    });
    return boostedFirst(list.sort((a, b) =>
      f.sort === "price-low" ? a.price - b.price : f.sort === "price-high" ? b.price - a.price :
      f.sort === "year" ? b.year - a.year : b.created_at.localeCompare(a.created_at)), f.sort);
  }
  let q = publicDb().from("cars").select("*").neq("status", "Sold");
  for (const w of words(f.q)) q = q.ilike("search_text", `%${w.replace(/[\\%_*]/g, "")}%`);
  for (const k of ["make", "body", "condition", "fuel", "transmission"] as const) if (f[k]) q = q.eq(k, f[k]);
  if (f.minYear) q = q.gte("year", f.minYear);
  if (f.minPrice) q = q.gte("price", f.minPrice);
  if (f.maxPrice) q = q.lte("price", f.maxPrice);
  q = f.sort === "price-low" ? q.order("price") : f.sort === "price-high" ? q.order("price", { ascending: false }) :
    f.sort === "year" ? q.order("year", { ascending: false }) : q.order("created_at", { ascending: false });
  return boostedFirst(check(await q) as Car[], f.sort);
}

export const getCar = cache(async (slug: string): Promise<Car | null> => {
  if (isDemo) return demo().cars.find((c) => c.slug === slug) ?? null;
  return check(await publicDb().from("cars").select("*").eq("slug", slug).maybeSingle()) as Car | null;
});

export const getSettings = cache(async (): Promise<Settings> => {
  if (isDemo) return demo().settings;
  const row = check(await publicDb().from("settings").select("phone,whatsapp,logo_url,address,hours,map_url,promise_title,promise_text").eq("id", 1).maybeSingle());
  return (row as Settings | null) ?? sampleSettings();
});

export async function recordMissedSearch(label: string, maxPrice?: number) {
  const key = label.toLowerCase();
  if (isDemo) {
    const now = new Date().toISOString();
    const hit = demo().misses.find((m) => m.key === key);
    if (hit) Object.assign(hit, { times: hit.times + 1, last_searched: now, max_price: maxPrice ?? hit.max_price });
    else demo().misses.push({ key, label, max_price: maxPrice ?? null, times: 1, last_searched: now });
    return;
  }
  check(await publicDb().rpc("record_missed_search", { p_label: label, p_max_price: maxPrice ?? null }));
}

/** Adds one real view. The database has no way to add more than one at a time. */
export async function recordView(slug: string) {
  if (isDemo) {
    const car = demo().cars.find((c) => c.slug === slug);
    if (car && car.status !== "Sold") { car.views++; demo().week[car.id] = (demo().week[car.id] ?? 0) + 1; }
    return;
  }
  check(await publicDb().rpc("record_car_view", { p_slug: slug }));
}

export async function addRequest(r: Pick<CarRequest, "name" | "phone" | "wanted">) {
  if (isDemo) {
    demo().requests.unshift({ ...r, id: crypto.randomUUID(), contacted: false, created_at: new Date().toISOString() });
    return;
  }
  check(await publicDb().from("car_requests").insert(r));
}

/* ---------- Admin: every function checks the login first ---------- */
export async function adminCars(): Promise<Car[]> {
  await requireAdmin();
  if (isDemo) return [...demo().cars].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return check(await (await adminDb()).from("cars").select("*").order("created_at", { ascending: false })) as Car[];
}
/** Views in the last 7 days, by car id */
export async function adminWeekViews(): Promise<Record<string, number>> {
  await requireAdmin();
  if (isDemo) return demo().week;
  const since = new Date(Date.now() - 6 * 86_400_000).toISOString().slice(0, 10);
  const rows = check(await (await adminDb()).from("car_view_days").select("car_id,views").gte("day", since)) as { car_id: string; views: number }[];
  const sum: Record<string, number> = {};
  for (const r of rows) sum[r.car_id] = (sum[r.car_id] ?? 0) + r.views;
  return sum;
}
export async function adminCar(id: string): Promise<Car | null> {
  await requireAdmin();
  if (isDemo) return demo().cars.find((c) => c.id === id) ?? null;
  return check(await (await adminDb()).from("cars").select("*").eq("id", id).maybeSingle()) as Car | null;
}
export async function adminMisses(): Promise<MissedSearch[]> {
  await requireAdmin();
  if (isDemo) return [...demo().misses].sort((a, b) => b.times - a.times || b.last_searched.localeCompare(a.last_searched));
  return check(await (await adminDb()).from("missed_searches").select("*")
    .order("times", { ascending: false }).order("last_searched", { ascending: false }).limit(200)) as MissedSearch[];
}
export async function adminRequests(): Promise<CarRequest[]> {
  await requireAdmin();
  if (isDemo) return [...demo().requests].sort((a, b) => Number(a.contacted) - Number(b.contacted) || b.created_at.localeCompare(a.created_at));
  return check(await (await adminDb()).from("car_requests").select("*")
    .order("contacted").order("created_at", { ascending: false }).limit(200)) as CarRequest[];
}

const BUCKET = "car-photos";
async function removePhotos(urls: string[]) {
  const mark = `/object/public/${BUCKET}/`;
  const paths = urls.filter((u) => u.includes(mark)).map((u) => u.split(mark)[1]);
  if (!isDemo && paths.length) await (await adminDb()).storage.from(BUCKET).remove(paths);
}
export function isOwnPhoto(url: string) {
  if (isDemo) return url.startsWith("/cars/") || /^data:image\/(jpeg|png);/.test(url);
  return url.startsWith(`${process.env.SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`);
}
export async function storePhoto(file: File): Promise<string> {
  await requireAdmin();
  const bytes = Buffer.from(await file.arrayBuffer());
  if (isDemo) return `data:${file.type};base64,${bytes.toString("base64")}`;
  const db = await adminDb();
  const path = `${crypto.randomUUID()}.${file.type === "image/png" ? "png" : "jpg"}`;
  check(await db.storage.from(BUCKET).upload(path, bytes, { contentType: file.type, cacheControl: "31536000" }));
  return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function saveCarRow(id: string | null, input: CarInput) {
  await requireAdmin();
  const slug = `${input.make}-${input.model}-${input.year}`.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + crypto.randomUUID().slice(0, 4);
  if (id) {
    const before = await adminCar(id);
    if (!before) throw new Error("Car not found");
    // The web address stays the same after an edit, so shared links keep working.
    if (isDemo) Object.assign(before, input);
    else check(await (await adminDb()).from("cars").update(input).eq("id", id).select("id").single());
    await removePhotos(before.photos.filter((p) => !input.photos.includes(p)));
  } else if (isDemo) {
    demo().cars.push({ ...input, id: crypto.randomUUID(), slug, views: 0, boosted_until: null, created_at: new Date().toISOString() });
  } else {
    check(await (await adminDb()).from("cars").insert({ ...input, slug }).select("id").single());
  }
}
export async function patchCar(id: string, patch: Partial<Pick<Car, "status" | "featured" | "boosted_until">>) {
  await requireAdmin();
  if (isDemo) Object.assign(demo().cars.find((c) => c.id === id) ?? {}, patch);
  else check(await (await adminDb()).from("cars").update(patch).eq("id", id).select("id").single());
}
export async function removeCar(id: string) {
  const car = await adminCar(id);
  if (!car) return;
  if (isDemo) demo().cars = demo().cars.filter((c) => c.id !== id);
  else check(await (await adminDb()).from("cars").delete().eq("id", id));
  await removePhotos(car.photos);
}
export async function removeMiss(key: string) {
  await requireAdmin();
  if (isDemo) demo().misses = demo().misses.filter((m) => m.key !== key);
  else check(await (await adminDb()).from("missed_searches").delete().eq("key", key));
}
export async function markRequest(id: string, contacted: boolean) {
  await requireAdmin();
  if (isDemo) Object.assign(demo().requests.find((r) => r.id === id) ?? {}, { contacted });
  else check(await (await adminDb()).from("car_requests").update({ contacted }).eq("id", id));
}
export async function removeRequest(id: string) {
  await requireAdmin();
  if (isDemo) demo().requests = demo().requests.filter((r) => r.id !== id);
  else check(await (await adminDb()).from("car_requests").delete().eq("id", id));
}
export async function saveSettingsRow(s: Settings) {
  await requireAdmin();
  const old = await getSettings();
  if (isDemo) demo().settings = s;
  else check(await (await adminDb()).from("settings").update(s).eq("id", 1).select("id").single());
  if (old.logo_url && old.logo_url !== s.logo_url) await removePhotos([old.logo_url]);
}
