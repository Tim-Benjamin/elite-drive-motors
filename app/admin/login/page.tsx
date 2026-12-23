import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdmin } from "@/lib/auth";
export default async function Login({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-dvh content-center justify-items-center bg-ink px-4 py-10">
      <Image src="/brand/logo.png" alt="Elite Drive Motors" width={900} height={362} loading="eager" className="h-auto w-52" />
      <div className="mt-8 grid w-full max-w-sm gap-6 rounded-xl bg-white p-6 sm:p-8">
        <h1 className="wide text-2xl">Admin login</h1>
        {(await searchParams).reset && <p role="alert" className="text-alert">That reset link has expired or was opened in a different browser. Ask for a new one below.</p>}
        <LoginForm />
      </div>
    </main>
  );
}
