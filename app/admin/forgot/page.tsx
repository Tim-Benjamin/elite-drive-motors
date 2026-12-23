import Image from "next/image";
import { ForgotForm } from "@/components/admin/PasswordForms";
export default function Forgot() {
  return (
    <main className="grid min-h-dvh content-center justify-items-center bg-ink px-4 py-10">
      <Image src="/brand/logo.png" alt="Elite Drive Motors" width={900} height={362} loading="eager" className="h-auto w-52" />
      <div className="mt-8 grid w-full max-w-sm gap-6 rounded-xl bg-white p-6 sm:p-8">
        <h1 className="wide text-2xl">Reset your password</h1>
        <ForgotForm />
      </div>
    </main>
  );
}
