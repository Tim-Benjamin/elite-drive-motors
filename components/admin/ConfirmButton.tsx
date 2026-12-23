"use client";
import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
/** Delete button that asks again before it does anything. */
export function ConfirmButton({ action, name, label = "Delete" }: { action: () => Promise<void>; name: string; label?: string }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();
  if (!asking)
    return <button type="button" onClick={() => setAsking(true)} aria-label={`${label} ${name}`} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate hover:text-alert"><Trash2 size={17} /> <span className="max-sm:sr-only">{label}</span></button>;
  return (
    <span className="flex items-center gap-1">
      {error && <span role="alert" className="text-sm text-alert">Not deleted. Try again.</span>}
      <button type="button" autoFocus disabled={pending} className="min-h-11 rounded-lg bg-alert px-3 text-sm font-semibold text-white"
        onClick={() => start(async () => { try { await action(); setAsking(false); } catch { setError(true); } })}>{pending ? "Deleting" : "Yes, delete"}</button>
      <button type="button" disabled={pending} onClick={() => { setAsking(false); setError(false); }} className="min-h-11 px-3 text-sm font-medium">Keep</button>
    </span>
  );
}
