"use client";
import Link from "next/link";
import { useActionState } from "react";
import { changePassword, sendReset } from "@/lib/admin-actions";

export function ForgotForm() {
  const [state, action, pending] = useActionState(sendReset, {});
  if (state.ok) return <><p role="status" className="leading-relaxed">If that email belongs to an admin, a reset link is on its way. Open it in this same browser. Check your spam folder too.</p><Link href="/admin/login" className="btn btn-line">Back to login</Link></>;
  return (
    <form action={action} className="grid gap-4">
      <label className="field">Admin email<input name="email" type="email" autoComplete="username" required className="input" /></label>
      {state.error && <p role="alert" className="text-alert">{state.error}</p>}
      <button className="btn btn-blue" disabled={pending}>{pending ? "Sending" : "Send reset link"}</button>
      <Link href="/admin/login" className="py-2 text-center font-medium underline underline-offset-4">Back to login</Link>
    </form>
  );
}
export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="mt-6 grid max-w-md gap-4 rounded-xl bg-white p-5 sm:p-7">
      <label className="field">New password<input name="password" type="password" autoComplete="new-password" minLength={10} required className="input" /></label>
      <label className="field">New password again<input name="again" type="password" autoComplete="new-password" minLength={10} required className="input" /></label>
      <p className="text-sm text-slate">Use at least 10 characters.</p>
      {state.error && <p role="alert" className="text-alert">{state.error}</p>}
      {state.ok && <p role="status" className="font-semibold">Password changed</p>}
      <button className="btn btn-blue" disabled={pending}>{pending ? "Saving" : "Change password"}</button>
    </form>
  );
}
