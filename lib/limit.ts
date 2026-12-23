import "server-only";
import { headers } from "next/headers";

// Simple limit so one visitor can't flood the dashboard. Resets when the server restarts.
const hits = new Map<string, number[]>();
export async function tooMany(kind: string, max: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const id = `${kind}:${ip}`;
  const recent = (hits.get(id) ?? []).filter((t) => Date.now() - t < 600_000);
  if (hits.size > 5000) hits.clear();
  hits.set(id, [...recent, Date.now()]);
  return recent.length >= max;
}
