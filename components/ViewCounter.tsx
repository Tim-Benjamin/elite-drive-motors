"use client";
import { useEffect } from "react";
import { countView } from "@/lib/actions";

/** Counts one view per person, per car, per day, after 2 seconds on the page. */
export function ViewCounter({ slug }: { slug: string }) {
  useEffect(() => {
    const t = setTimeout(() => {
      const key = `viewed:${slug}`;
      const today = new Date().toISOString().slice(0, 10);
      try {
        if (localStorage.getItem(key) === today) return;
        localStorage.setItem(key, today);
      } catch {}
      countView(slug).catch(() => {});
    }, 2000);
    return () => clearTimeout(t);
  }, [slug]);
  return null;
}
