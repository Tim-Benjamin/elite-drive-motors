"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "./actions";
import { requireAdmin } from "./auth";
import * as data from "./data";
import { tooMany } from "./limit";
import { siteUrl } from "./site";
import { adminDb, isDemo } from "./supabase";
import { BODY_TYPES, CONDITIONS, FUELS, STATUSES, TRANSMISSIONS, type Status } from "./types";

const refresh = () => revalidatePath("/", "layout");
const text = (fd: FormData, k: string, n = 80) => String(fd.get(k) ?? "").trim().slice(0, n);

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  if (isDemo) {
    if (process.env.NODE_ENV === "development") redirect("/admin");
    return { error: "Supabase isn't connected yet. Add the values from .env.example to your hosting settings." };
  }
  const db = await adminDb();
  const { data: s, error } = await db.auth.signInWithPassword({ email: text(fd, "email", 200), password: String(fd.get("password") ?? "") });
  if (error) return { error: "That email and password don't match. Check both and try again." };
  const { data: row } = await db.from("admins").select("user_id").eq("user_id", s.user.id).maybeSingle();
  if (!row) {
    await db.auth.signOut();
    return { error: "This account isn't an admin. Follow step 2 of the README to add it." };
  }
  redirect("/admin");
}
export async function signOut() {
  if (!isDemo) await (await adminDb()).auth.signOut();
  redirect("/admin/login");
}

export async function sendReset(_: FormState, fd: FormData): Promise<FormState> {
  if (isDemo) return { error: "Supabase isn't connected yet, so there is no password to reset." };
  if (await tooMany("reset", 3)) return { error: "Too many tries. Wait 10 minutes, then try again." };
  const { error } = await (await adminDb()).auth.resetPasswordForEmail(text(fd, "email", 200), { redirectTo: `${await siteUrl()}/admin/auth/callback` });
  if (error) {
    console.error(error);
    return { error: "The email wasn't sent. Try again later, or reset the password in Supabase." };
  }
  return { ok: true };
}
export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (isDemo) return { error: "Supabase isn't connected yet, so there is no password to change." };
  const password = String(fd.get("password") ?? "");
  if (password.length < 10) return { error: "Use at least 10 characters." };
  if (password !== fd.get("again")) return { error: "The two passwords don't match." };
  const { error } = await (await adminDb()).auth.updateUser({ password });
  if (error) return { error: `The password wasn't changed. ${error.message}` };
  return { ok: true };
}

export async function uploadPhoto(fd: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || !["image/jpeg", "image/png"].includes(file.type)) return { error: "Choose a photo file." };
  try {
    return { url: await data.storePhoto(file) };
  } catch (e) {
    console.error(e);
    return { error: "The photo didn't upload. Check your connection and try again." };
  }
}

export async function saveCar(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const pick = (k: string, list: readonly string[]) => (list.includes(text(fd, k)) ? text(fd, k) : list[0]);
  const whole = (k: string) => Number(text(fd, k).replace(/[,\s]/g, "") || NaN);
  const make = text(fd, "make"), model = text(fd, "model"), year = whole("year"), price = whole("price"), mileage = whole("mileage");
  if (!make || !model) return { error: "Enter the make and model." };
  if (!Number.isInteger(year) || year < 1950 || year > new Date().getFullYear() + 1) return { error: "Enter a valid year." };
  if (!Number.isInteger(price) || price < 1 || price > 999_999_999) return { error: "Enter the price in cedis as a whole number." };
  if (text(fd, "mileage") && (!Number.isInteger(mileage) || mileage < 0 || mileage > 5_000_000)) return { error: "Enter the mileage as a whole number, or leave it empty." };
  const photos = fd.getAll("photos").map(String).filter(data.isOwnPhoto).slice(0, 20);
  if (!photos.length) return { error: "Add at least one photo." };
  try {
    await data.saveCarRow(text(fd, "id") || null, {
      make, model, year, price, photos,
      mileage: Number.isNaN(mileage) ? null : mileage,
      body: pick("body", BODY_TYPES), condition: pick("condition", CONDITIONS), fuel: pick("fuel", FUELS),
      transmission: pick("transmission", TRANSMISSIONS), status: pick("status", STATUSES) as Status,
      colour: text(fd, "colour", 40), engine: text(fd, "engine", 40), description: text(fd, "description", 4000),
      featured: fd.get("featured") === "on",
    });
  } catch (e) {
    console.error(e);
    return { error: "The car wasn't saved. Check your connection and try again." };
  }
  refresh();
  redirect("/admin/cars");
}
export async function setStatus(id: string, status: Status) {
  await requireAdmin();
  if (!STATUSES.includes(status)) return;
  await data.patchCar(id, { status });
  refresh();
}
export async function setFeatured(id: string, featured: boolean) {
  await data.patchCar(id, { featured: Boolean(featured) });
  refresh();
}
/** Boosting puts the car first in the lists, with a Featured label, for 7 days. */
export async function setBoost(id: string, on: boolean) {
  await data.patchCar(id, { boosted_until: on ? new Date(Date.now() + 7 * 86_400_000).toISOString() : null });
  refresh();
}
export async function deleteCar(id: string) {
  await data.removeCar(id);
  refresh();
}
export async function deleteMiss(key: string) {
  await data.removeMiss(key);
  refresh();
}
export async function setContacted(id: string, done: boolean) {
  await data.markRequest(id, Boolean(done));
  refresh();
}
export async function deleteRequest(id: string) {
  await data.removeRequest(id);
  refresh();
}
export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const phone = text(fd, "phone", 20), whatsapp = text(fd, "whatsapp", 20), logo = String(fd.get("logo_url") ?? "");
  const bad = (p: string) => !/^[+\d\s()-]+$/.test(p) || p.replace(/\D/g, "").length < 9;
  if (bad(phone) || bad(whatsapp)) return { error: "Enter full phone numbers, for example 055 452 8235." };
  const map_url = text(fd, "map_url", 500);
  if (map_url && !/^https:\/\/(maps\.app\.goo\.gl|goo\.gl|maps\.google\.[a-z.]+|(www\.)?google\.[a-z.]+\/maps)([/?]|$)/.test(map_url))
    return { error: "Paste a Google Maps link, for example https://maps.app.goo.gl/..." };
  const promise_title = text(fd, "promise_title", 80), promise_text = text(fd, "promise_text", 300);
  if (promise_text && !promise_title) return { error: "Give your promise a short title too." };
  try {
    await data.saveSettingsRow({
      phone, whatsapp, map_url, promise_title, promise_text, address: text(fd, "address", 300), hours: text(fd, "hours", 300),
      logo_url: logo && data.isOwnPhoto(logo) ? logo : null,
    });
  } catch (e) {
    console.error(e);
    return { error: "Settings weren't saved. Try again." };
  }
  refresh();
  return { ok: true };
}
