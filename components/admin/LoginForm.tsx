"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/lib/admin-actions";
export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="grid gap-4">
      <label className="field">Email<input name="email" type="email" autoComplete="username" required className="input" /></label>
      <label className="field">Password<input name="password" type="password" autoComplete="current-password" required className="input" /></label>
      {state.error && <p role="alert" className="text-alert">{state.error}</p>}
      <button className="btn btn-blue" disabled={pending}>{pending ? "Logging in" : "Log in"}</button>
      <Link href="/admin/forgot" className="py-2 text-center font-medium underline underline-offset-4">Forgot password?</Link>
    </form>
  );
}
