"use server";
import { headers } from "next/headers";
import { getAdmin } from "./auth";
import { addRequest, getCars, recordMissedSearch, recordView } from "./data";
import { describeSearch, parseFilters } from "./format";
import { tooMany } from "./limit";
import { isDemo } from "./supabase";

export type FormState = { ok?: boolean; error?: string };

/** Called by the "no results" page. The server repeats the search, so only real misses are saved. */
export async function logMissedSearch(raw: Record<string, string>) {
  const f = parseFilters(raw);
  const label = describeSearch(f);
  if (!label || (await tooMany("miss", 40)) || (await getCars(f)).length) return;
  await recordMissedSearch(label.slice(0, 160), f.maxPrice);
}

/** Counts a visit to a car page. Search engines, link previews and the admin don't count. */
export async function countView(slug: string) {
  const agent = (await headers()).get("user-agent") ?? "";
  if (typeof slug !== "string" || !agent || /bot|crawl|spider|facebookexternal|headlesschrome|lighthouse/i.test(agent)) return;
  if (await tooMany("view", 120)) return;
  if (!isDemo && (await getAdmin())) return;
  await recordView(slug.slice(0, 200));
}

export async function sendRequest(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("website")) return { ok: true }; // hidden field that only bots fill in
  const text = (k: string, n: number) => String(fd.get(k) ?? "").trim().slice(0, n);
  const name = text("name", 80), phone = text("phone", 20), wanted = text("wanted", 300);
  if (!wanted) return { error: "Tell us which car you want." };
  if (!name) return { error: "Enter your name." };
  if (!/^[+\d\s()-]+$/.test(phone) || phone.replace(/\D/g, "").length < 9) return { error: "Enter a full phone number, for example 024 123 4567." };
  if (await tooMany("request", 5)) return { error: "You've sent several requests already. Try again in 10 minutes, or message us on WhatsApp." };
  try {
    await addRequest({ name, phone, wanted });
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { error: "Your request wasn't saved. Try again, or message us on WhatsApp." };
  }
}
