import type { MetadataRoute } from "next";
import { getCars } from "@/lib/data";
import { siteUrl } from "@/lib/site";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await siteUrl();
  return [{ url: base }, { url: `${base}/cars` }, { url: `${base}/privacy` }, ...(await getCars()).map((c) => ({ url: `${base}/cars/${c.slug}`, lastModified: c.created_at }))];
}
