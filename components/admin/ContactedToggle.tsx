"use client";
import { useOptimistic, useTransition } from "react";
import { setContacted } from "@/lib/admin-actions";
export function ContactedToggle({ id, done }: { id: string; done: boolean }) {
  const [now, set] = useOptimistic(done);
  const [, start] = useTransition();
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm">
      <input type="checkbox" className="size-5 accent-blue" checked={now} onChange={(e) => { const v = e.target.checked; start(async () => { set(v); await setContacted(id, v); }); }} /> Contacted
    </label>
  );
}
