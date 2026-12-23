import { CarForm } from "@/components/admin/CarForm";
import { requireAdmin } from "@/lib/auth";
export default async function NewCar() {
  await requireAdmin();
  return <><h1 className="wide text-2xl lg:text-4xl">Add car</h1><CarForm /></>;
}
