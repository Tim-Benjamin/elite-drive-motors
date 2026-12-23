"use client";
import { startTransition, useActionState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { CircleCheck } from "lucide-react";
import { sendRequest } from "@/lib/actions";

export function RequestForm({ wanted = "" }: { wanted?: string }) {
  const [state, action, pending] = useActionState(sendRequest, {});
  if (state.ok)
    return (
      <motion.div role="status" initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-start gap-4 rounded-xl bg-ink p-6 text-white">
        <CircleCheck className="mt-0.5 shrink-0" size={28} />
        <div><p className="text-lg font-semibold">Request sent</p><p className="mt-1 text-mist">We&apos;ll call or WhatsApp you when we have this car.</p></div>
      </motion.div>
    );
  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="grid gap-4 sm:grid-cols-2">
      <label className="field sm:col-span-2">Car you want
        <input key={wanted} name="wanted" className="input" defaultValue={wanted} placeholder="Toyota Tacoma, 2020 or newer" maxLength={300} required />
      </label>
      <label className="field">Your name<input name="name" className="input" autoComplete="name" maxLength={80} required /></label>
      <label className="field">WhatsApp number<input name="phone" type="tel" className="input" autoComplete="tel" placeholder="024 123 4567" maxLength={20} required /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {state.error && <p role="alert" className="font-medium text-alert sm:col-span-2">{state.error}</p>}
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <button className="btn btn-ink" disabled={pending}>{pending ? "Sending" : "Send request"}</button>
        <p className="text-sm text-slate">We only use your number to contact you about this car. <Link href="/privacy" className="underline underline-offset-2">Privacy</Link></p>
      </div>
    </form>
  );
}
