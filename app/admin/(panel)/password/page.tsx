import { PasswordForm } from "@/components/admin/PasswordForms";
import { requireAdmin } from "@/lib/auth";
export default async function Password() {
  await requireAdmin();
  return <><h1 className="wide text-2xl lg:text-4xl">Change password</h1><PasswordForm /></>;
}
